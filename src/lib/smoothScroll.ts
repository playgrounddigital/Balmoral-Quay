/**
 * Shared smooth scrolling (client only). One eased rAF tween on the window, rather than CSS
 * scroll-behavior, so every caller gets the same feel and plain window.scrollTo calls stay instant.
 * The duration grows with the distance (900ms → 1800ms) on a soft in-out curve, cubic-bezier(.45,0,.2,1).
 *
 *  - Lands elements at their scroll-margin-top (globals.css gives every [id] 24px; there is no
 *    fixed), else the #header height + 16px.
 *  - Follows the target if the layout shifts mid-flight (the end point is re-read every frame).
 *  - The user wins: wheel, touch, pointer-down or a key cancels it.
 *  - prefers-reduced-motion: an instant jump.
 *
 * API
 *   smoothScrollTo(target, opts?)   target: Element | '#id' | 'id' | y (px). Promise<boolean>
 *                                   (true = arrived, false = interrupted / nothing to scroll to)
 *   cancelSmoothScroll()            stop a running tween
 *   onHashLinkClick(e, opts?)       click handler for an <a href="#id"> (React or DOM event): if the
 *                                   link targets an element on this page, prevents the jump, scrolls,
 *                                   and pushes the hash (then fires HASH_EVENT on window, since
 *                                   pushState fires no hashchange). Returns true when it handled the click.
 *   installHashLinkScroll()         one delegated listener on window for every in-page hash link,
 *                                   site-wide (<HashLinkScroll/> in the root layout mounts it). Returns the uninstall function.
 *
 * Options: { duration?: number (ms, default: by distance), offset?: number (px, overrides the header
 * offset), focus?: boolean (move focus to the target afterwards, without scrolling; default false,
 * true for hash links), updateHash?: boolean (onHashLinkClick only; default true) }
 */

export type SmoothScrollOptions = {
  duration?: number
  offset?: number
  focus?: boolean
}

export type HashLinkOptions = SmoothScrollOptions & { updateHash?: boolean }

/** ms for a trip of `d` px: short hops stay quick, long ones get room to glide */
const durationFor = (d: number) => Math.round(Math.min(1800, Math.max(900, 700 + d * 0.4)))
/** hash links that must keep their native behaviour (the skip link moves focus to <main>) */
const NATIVE_HASHES = new Set(['#main'])
/** hashes that mean "the top of the page" */
const TOP_HASHES = new Set(['#', '#top', '#header'])

/* ---------- cubic-bezier(.45, 0, .2, 1) ---------- */
const X1 = 0.45
const Y1 = 0
const X2 = 0.2
const Y2 = 1
const bez = (t: number, a: number, b: number) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t
const bezD = (t: number, a: number, b: number) => 3 * a * (1 - t) * (1 - t) + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t
function ease(x: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  let t = x
  for (let i = 0; i < 8; i++) {
    const err = bez(t, X1, X2) - x
    if (Math.abs(err) < 1e-5) break
    const d = bezD(t, X1, X2)
    if (Math.abs(d) < 1e-6) break
    t -= err / d
  }
  // Newton can wander on the flat ends of this curve: bisect if it left [0, 1]
  if (t < 0 || t > 1 || Math.abs(bez(t, X1, X2) - x) > 1e-3) {
    let lo = 0
    let hi = 1
    t = x
    for (let i = 0; i < 24; i++) {
      if (bez(t, X1, X2) < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
  }
  return bez(t, Y1, Y2)
}

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** window.scrollTo that ignores any CSS scroll-behavior (a per-frame smooth scroll would fight us) */
function jump(y: number) {
  window.scrollTo({ top: y, left: window.scrollX, behavior: 'instant' as ScrollBehavior })
}

function headerOffset(): number {
  const h = document.getElementById('header')
  return (h ? h.getBoundingClientRect().height : 0) + 16
}

function resolve(target: Element | string | number): Element | number | null {
  if (typeof target === 'number') return target
  if (typeof target !== 'string') return target
  if (TOP_HASHES.has(target) || target === '') return 0
  const id = decodeURIComponent(target.replace(/^#/, ''))
  return document.getElementById(id)
}

function targetY(el: Element | number, offset?: number): number {
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  if (typeof el === 'number') return Math.min(Math.max(0, el), max)
  let off = offset
  if (off === undefined) {
    const sm = parseFloat(getComputedStyle(el).scrollMarginTop)
    off = sm > 0 ? sm : headerOffset()
  }
  const y = el.getBoundingClientRect().top + window.scrollY - off
  return Math.min(Math.max(0, Math.round(y)), max)
}

function focusTarget(el: Element | number) {
  if (typeof el === 'number' || !(el instanceof HTMLElement)) return
  if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

/* ---------- the tween ---------- */
let running: { raf: number; stop: (arrived: boolean) => void } | null = null
const INTERRUPT = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

export function cancelSmoothScroll(): void {
  running?.stop(false)
}

export function smoothScrollTo(target: Element | string | number, opts: SmoothScrollOptions = {}): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)
  const el = resolve(target)
  if (el === null) return Promise.resolve(false)
  cancelSmoothScroll()

  const from = window.scrollY
  const to0 = targetY(el, opts.offset)
  if (reduced() || Math.abs(to0 - from) < 2) {
    jump(to0)
    if (opts.focus) focusTarget(el)
    return Promise.resolve(true)
  }

  const duration = Math.max(0, opts.duration ?? durationFor(Math.abs(to0 - from)))
  return new Promise<boolean>((done) => {
    const t0 = performance.now()
    const onUser = (e: Event) => {
      // modifier keys alone (and the click that started this) shouldn't cancel it
      if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta)$/.test((e as KeyboardEvent).key)) return
      stop(false)
    }
    const stop = (arrived: boolean) => {
      if (!running || running.stop !== stop) return
      cancelAnimationFrame(running.raf)
      running = null
      INTERRUPT.forEach((t) => window.removeEventListener(t, onUser, true))
      if (arrived && opts.focus) focusTarget(el)
      done(arrived)
    }
    const frame = (now: number) => {
      if (!running) return
      const p = duration ? Math.min(1, (now - t0) / duration) : 1
      const to = targetY(el, opts.offset) // re-read: the layout can shift while we travel
      jump(from + (to - from) * ease(p))
      if (p >= 1) return stop(true)
      running.raf = requestAnimationFrame(frame)
    }
    running = { raf: requestAnimationFrame(frame), stop }
    INTERRUPT.forEach((t) => window.addEventListener(t, onUser, { capture: true, passive: true }))
  })
}

/* ---------- in-page hash links ---------- */
type ClickLike = Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'defaultPrevented' | 'preventDefault'>

/** The same-page '#hash' an anchor points at, or null for anything else. */
function samePageHash(a: HTMLAnchorElement): string | null {
  const raw = a.getAttribute('href')
  if (!raw || a.hasAttribute('download')) return null
  if (a.target && a.target !== '_self') return null
  if (raw.startsWith('#')) return raw
  try {
    const u = new URL(raw, window.location.href)
    if (!u.hash || u.origin !== window.location.origin || u.pathname !== window.location.pathname || u.search !== window.location.search)
      return null
    return u.hash
  } catch {
    return null
  }
}

/** fired on window after a same-page hash link updates the URL via pushState (no native hashchange) */
export const HASH_EVENT = 'bq:hash'

export function onHashLinkClick(e: ClickLike & { currentTarget?: EventTarget | null; target?: EventTarget | null }, opts: HashLinkOptions = {}): boolean {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false
  const start = (e.currentTarget instanceof Element ? e.currentTarget : null) ?? (e.target instanceof Element ? e.target : null)
  const a = start?.closest('a')
  if (!a) return false
  const hash = samePageHash(a)
  if (!hash || NATIVE_HASHES.has(hash)) return false
  const el = resolve(hash)
  if (el === null) return false // no such element here: let the browser do whatever it does
  e.preventDefault()
  const { updateHash = true, ...rest } = opts
  if (updateHash) {
    try {
      const url = TOP_HASHES.has(hash) ? `${location.pathname}${location.search}` : `${location.pathname}${location.search}${hash}`
      // keep Next's router state on the entry
      if (`${location.pathname}${location.search}${location.hash}` !== url) {
        window.history.pushState(window.history.state, '', url)
        // pushState fires no hashchange: tell hash listeners (e.g. hash listeners)
        window.dispatchEvent(new Event(HASH_EVENT))
      }
    } catch {
      /* ignore */
    }
  }
  void smoothScrollTo(el, { focus: !TOP_HASHES.has(hash), ...rest })
  return true
}

/**
 * Delegated: every <a href="#…"> on the page smooth-scrolls. Runs on window in the bubble phase, so
 * a component's own onClick (React listens on the root) gets first say: if it called
 * preventDefault, this leaves the click alone.
 */
export function installHashLinkScroll(): () => void {
  if (typeof window === 'undefined') return () => {}
  const on = (e: MouseEvent) => {
    const a = e.target instanceof Element ? e.target.closest('a') : null
    if (!a) return
    onHashLinkClick({
      button: e.button,
      metaKey: e.metaKey,
      ctrlKey: e.ctrlKey,
      shiftKey: e.shiftKey,
      altKey: e.altKey,
      defaultPrevented: e.defaultPrevented,
      preventDefault: () => e.preventDefault(),
      currentTarget: a,
    })
  }
  window.addEventListener('click', on)
  return () => window.removeEventListener('click', on)
}
