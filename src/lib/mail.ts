import { NextResponse, type NextRequest } from 'next/server'
import nodemailer from 'nodemailer'
import { isEmail } from './email'

/**
 * Shared mail plumbing for /api/contact and /api/subscribe (server only).
 *
 * Abuse guards, so neither endpoint can be scripted into a mail relay:
 *  - honeypot: a hidden `website` field; filled => the route pretends success and sends nothing
 *  - origin: a cross-site Origin header is rejected (403); same-origin or absent passes
 *  - per-IP limit: `max` requests / 10 min per limiter, plus a global cap per hour across all IPs
 *    (a backstop if the per-IP key is spoofed or rotated; only mail actually sent is charged to it)
 *    => 429. The per-IP key needs the platform's client IP: deploy on Vercel, or set TRUST_PROXY=1
 *    behind a proxy that overwrites x-real-ip / X-Forwarded-For; without one only the global cap applies. In-memory and per server instance:
 *    on serverless each cold instance starts empty, so production should add a shared limiter
 *    (Vercel firewall rate limiting on /api/*, or an Upstash/KV store)
 *  - body: exactly application/json, or application/x-www-form-urlencoded for the no-JS fallback
 *    (the forms carry method=post + action; a cross-site form post is still stopped by the Origin
 *    check), else 415; at most 20 kB (413), enforced while it is read
 *
 * Env (see .env.example): SMTP_HOST / _PORT (465) / _SECURE ('true') / _USER / _PASS,
 * SMTP_TO (comma-separated list; defaults to the marina manager's address), TRUST_PROXY=1 when a proxy that overwrites
 * x-real-ip / X-Forwarded-For sits in front (automatic on Vercel).
 */

export const DEFAULT_TO = 'allan@balmoralquay.com.au'
export const SENDER_NAME = 'Balmoral Quay Marina'

const WINDOW_MS = 10 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000

/**
 * One limiter per route, so newsletter sign-ups don't eat into the enquiry budget. `max` per IP per
 * 10 min; `globalMax` per hour across every IP (the backstop against a rotated or spoofed key).
 *
 * `check(ip)` runs first thing: it refuses when the global budget is spent or the IP is over its own
 * limit, and charges only the IP's budget (a refused or junk request never touches the global one).
 * `ip` null (no trustworthy client address, see clientIp) skips the per-IP limit.
 * `charge()` spends one unit of the global budget: call it right before sending mail, after the
 * honeypot and validation, so one noisy client can't use up the budget everyone shares.
 */
export function createRateLimiter(max: number, globalMax = 60) {
  const hits = new Map<string, number[]>()
  let all: number[] = []
  return {
    check(ip: string | null, now = Date.now()): boolean {
      all = all.filter((t) => now - t < HOUR_MS)
      if (all.length >= globalMax) return true
      if (ip === null) return false
      const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
      if (recent.length >= max) {
        hits.set(ip, recent)
        return true
      }
      recent.push(now)
      hits.set(ip, recent)
      if (hits.size > 5000) {
        // keep memory bounded: drop idle entries
        hits.forEach((ts, k) => {
          if (!ts.some((t) => now - t < WINDOW_MS)) hits.delete(k)
        })
      }
      return false
    },
    charge(now = Date.now()) {
      all.push(now)
    },
  }
}

/** proxy headers are only believed behind a proxy that overwrites them (Vercel, or TRUST_PROXY=1) */
const trustProxy = () => process.env.TRUST_PROXY === '1' || !!process.env.VERCEL

let warned = false
/**
 * The rate limiter's key: `req.ip` (set by the platform: Vercel). Only when a trusted proxy is
 * declared (see trustProxy) does it fall back to x-real-ip, then the rightmost X-Forwarded-For hop
 * (the one our own proxy appended; the leftmost is whatever the client sent, so it is never used).
 * Without either there is no trustworthy client address: null, and the routes rely on the global
 * cap alone (one shared 'unknown' bucket would let 5 requests lock out every visitor). Production
 * off Vercel without TRUST_PROXY=1 logs a warning once.
 */
export function clientIp(req: NextRequest): string | null {
  if (req.ip) return req.ip.trim()
  if (!trustProxy()) {
    if (!warned && process.env.NODE_ENV === 'production') {
      warned = true
      console.warn('[mail] no client IP (not on Vercel and TRUST_PROXY is not set): per-IP rate limiting is off, only the global cap applies')
    }
    return null
  }
  const fwd = req.headers.get('x-forwarded-for')
  return (req.headers.get('x-real-ip') ?? fwd?.split(',').pop() ?? '').trim() || null
}

/**
 * An early refusal (403 / 413 / 415 / 429): JSON for the script, or for a native (no-JS) form post
 * the same status as a small HTML page with a link back (formReply), never a bare JSON page.
 */
export function refuse(req: NextRequest, status: number, error: string, text: string): NextResponse {
  return isFormPost(req) ? formReply(req, status, text) : NextResponse.json({ error }, { status })
}

/** the no-JS copy for each early refusal */
export const REFUSAL_TEXT = {
  403: 'Sorry, that request couldn’t be accepted. Please use the form on the site.',
  413: 'Sorry, that message is too long. Please shorten it and try again.',
  415: 'Sorry, that request couldn’t be read. Please try again.',
  429: 'Too many attempts in a short time. Please wait a few minutes and try again.',
} as const

const MAX_BODY = 20_000

type BodyResult = { ok: true; body: Record<string, unknown>; form: boolean } | { ok: false; res: NextResponse }

const FORM = 'application/x-www-form-urlencoded'
const mimeOf = (req: NextRequest) => (req.headers.get('content-type') ?? '').split(';')[0]?.trim().toLowerCase()
/** a native (no-JS) form post */
export const isFormPost = (req: NextRequest) => mimeOf(req) === FORM

/**
 * Reads an object body with hard limits: 415 unless the media type is exactly application/json
 * or application/x-www-form-urlencoded (a native <form method=post>, i.e. no JS or not hydrated
 * yet: `form: true`, answer with formReply), 413 past 20 kB whether or not Content-Length is sent
 * (the stream is read with a byte cap, never buffered unbounded). Malformed JSON reads as {}
 * (the routes then answer 400).
 */
export async function readBody(req: NextRequest): Promise<BodyResult> {
  const mime = mimeOf(req)
  if (mime !== 'application/json' && mime !== FORM) return { ok: false, res: refuse(req, 415, 'Unsupported media type', REFUSAL_TEXT[415]) }
  const tooLarge = () => ({ ok: false as const, res: refuse(req, 413, 'Payload too large', REFUSAL_TEXT[413]) })
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return tooLarge()

  const chunks: Uint8Array[] = []
  let size = 0
  const reader = req.body?.getReader()
  if (reader) {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BODY) {
        await reader.cancel().catch(() => {})
        return tooLarge()
      }
      chunks.push(value)
    }
  }
  const bytes = new Uint8Array(size)
  let at = 0
  for (const c of chunks) {
    bytes.set(c, at)
    at += c.byteLength
  }
  const text = new TextDecoder().decode(bytes)
  if (mime === FORM) return { ok: true, body: Object.fromEntries(new URLSearchParams(text)), form: true }
  try {
    const parsed: unknown = JSON.parse(text)
    return { ok: true, body: parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {}, form: false }
  } catch {
    return { ok: true, body: {}, form: false }
  }
}

/** same-origin page path to send a no-JS visitor back to (from Referer), else '/' */
function backPath(req: NextRequest): string {
  try {
    const ref = new URL(req.headers.get('referer') ?? '')
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
    if (ref.host === host && ref.pathname.startsWith('/') && !ref.pathname.startsWith('/api/')) return ref.pathname
  } catch {}
  return '/'
}

/**
 * The answer to a native (no-JS) form post: a minimal, self-contained HTML page with the outcome
 * and a link back to the page the form was on (the site's pages are static, so they can't show it).
 */
export function formReply(req: NextRequest, status: number, message: string): NextResponse {
  const back = escapeHtml(backPath(req))
  const html = `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${SENDER_NAME}</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:24px;padding:24px;background:#eadfd4;color:#022032;font:18px/1.5 system-ui,sans-serif;text-align:center}a{color:#022032}</style></head><body><p>${escapeHtml(message)}</p><p><a href="${back}">Back to ${SENDER_NAME}</a></p></body></html>`
  return new NextResponse(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })
}

export function crossOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return false
  try {
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
    return new URL(origin).host !== host
  } catch {
    return true
  }
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** trimmed string, capped at `max` chars; anything else => '' */
export const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export { isEmail }

/** strip CR/LF so user input can't inject mail headers via the subject */
export const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ')

function smtpEnv() {
  const missing = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'].filter((k) => !process.env[k])
  if (missing.length) throw new Error(`SMTP env not configured: ${missing.join(', ')} (see .env.example)`)
}

export function transport() {
  smtpEnv()
  const port = parseInt(process.env.SMTP_PORT || '465', 10)
  const sec = process.env.SMTP_SECURE
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    // implicit TLS on 465 unless _SECURE says otherwise (587 / 25 use STARTTLS)
    secure: sec ? sec === 'true' : port === 465,
    // fail fast instead of holding the serverless function (and the visitor) for minutes
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

export const mailFrom = () => {
  smtpEnv()
  return `"${SENDER_NAME}" <${process.env.SMTP_USER}>`
}
/** SMTP_TO may list several recipients, comma separated: `a@x.com, b@y.com`. Invalid entries are dropped. */
export const mailTo = (): string[] => {
  const list = (process.env.SMTP_TO ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && isEmail(s))
  return list.length ? list : [DEFAULT_TO]
}
