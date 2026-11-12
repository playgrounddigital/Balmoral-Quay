import { NextRequest, NextResponse } from 'next/server'
import { clean, clientIp, createRateLimiter, crossOrigin, escapeHtml, isEmail, mailFrom, mailTo, oneLine, formReply, isFormPost, readBody, refuse, REFUSAL_TEXT, transport } from '@/lib/mail'
import { enquiry, vesselLengths } from '@/content/site'

/**
 * POST /api/contact (footer "Enquire about berths or facilities." form)
 *   { firstName, lastName, phone, email, vesselLength?, berth?, message?, subscribe?, website(honeypot) }
 * Required: firstName, lastName, phone, email. vesselLength must be one of content/site
 * vesselLengths (else dropped); berth is the berth picked on the map; subscribe = 'yes' | 'on' |
 * 'true' ticks "Join our mailing list" (noted in the same email, no second request).
 * 200 { success: true } | 400 { error: 'Missing required fields' | 'Invalid email' | 'Invalid phone' }
 * | 403 cross-origin | 413 / 415 body too large / not JSON | 429 rate-limited (5 / 10 min per IP)
 * | 500 { error: 'Failed to send email' }
 * A native form post (no JS / before hydration: application/x-www-form-urlencoded) gets the same
 * status codes as a small HTML page with the outcome and a link back (formReply).
 * Mail: from "Balmoral Quay Marina" <SMTP_USER>, to SMTP_TO (default the marina manager), reply-to
 * the visitor. Guards and env: src/lib/mail.ts.
 */
export const runtime = 'nodejs'

const limiter = createRateLimiter(5)

/** digits, spaces, + ( ) - . only, 6–20 digits */
const isPhone = (s: string) => /^[+()\d\s.-]+$/.test(s) && (s.match(/\d/g)?.length ?? 0) >= 6 && (s.match(/\d/g)?.length ?? 0) <= 20

export async function POST(request: NextRequest) {
  try {
    if (crossOrigin(request)) return refuse(request, 403, 'Forbidden', REFUSAL_TEXT[403])
    if (limiter.check(clientIp(request))) return refuse(request, 429, 'Too many requests', REFUSAL_TEXT[429])
    const read = await readBody(request)
    if (!read.ok) return read.res
    const { body, form } = read
    const reply = (status: number, json: Record<string, unknown>, text: string) =>
      form ? formReply(request, status, text) : NextResponse.json(json, { status })

    // honeypot filled => a bot; answer like a success so it doesn't retry
    if (clean(body?.website, 200)) return reply(200, { success: true }, enquiry.success)
    const firstName = clean(body?.firstName, 100)
    const lastName = clean(body?.lastName, 100)
    const phone = clean(body?.phone, 40)
    const email = clean(body?.email, 320)
    const vl = clean(body?.vesselLength, 40)
    const vesselLength = (vesselLengths as readonly string[]).includes(vl) ? vl : ''
    const berth = clean(body?.berth, 20)
    const message = clean(body?.message, 5000)
    const subscribe = ['yes', 'on', 'true', '1'].includes(clean(body?.subscribe, 10).toLowerCase())

    if (!firstName || !lastName || !phone || !email)
      return reply(400, { error: 'Missing required fields' }, `${enquiry.errors.required} (first name, last name, phone and email)`)
    if (!isEmail(email)) return reply(400, { error: 'Invalid email' }, enquiry.errors.email)
    if (!isPhone(phone)) return reply(400, { error: 'Invalid phone' }, enquiry.errors.phone)

    const name = `${firstName} ${lastName}`
    const rows: [string, string][] = [
      ['Name', name],
      ['Phone', phone],
      ['Email', email],
      ['Vessel length', vesselLength || 'Not given'],
      ...(berth ? ([['Berth', berth]] as [string, string][]) : []),
      ['Mailing list', subscribe ? 'Yes, add me' : 'No'],
    ]

    limiter.charge()
    const info = await transport().sendMail({
      from: mailFrom(),
      to: mailTo(),
      // an address object, so nodemailer never parses the visitor's input as a list
      replyTo: { name: oneLine(name), address: email },
      subject: `New berth enquiry from ${oneLine(name)}${berth ? ` (berth ${oneLine(berth)})` : ''}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}${message ? `\n\nMessage:\n${message}` : ''}`,
      html: `
        <h2>New website enquiry</h2>
        ${rows.map(([k, v]) => `<p><strong>${k}:</strong> ${escapeHtml(v)}</p>`).join('\n        ')}
        ${message ? `<p><strong>Message:</strong></p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>` : ''}
      `,
    })

    console.info('Enquiry sent:', info.messageId)
    return reply(200, { success: true }, enquiry.success)
  } catch (error) {
    console.error('Error sending email:', error)
    if (isFormPost(request)) return formReply(request, 500, enquiry.errors.failed)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }
}
