'use client'

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react'
import { isReducedMotion } from '@/lib/media'

type Props = HTMLAttributes<HTMLDivElement> & {
  /**
   * the most the element lags behind the page, in px: it is at rest (no offset) until its top
   * reaches `restTop`, then scrolls slightly slower than the page, drifting down by up to
   * `range / 2`. Subtle: keep it under ~100.
   */
  range?: number
  /** viewport y (in 1440-frame design px) where the offset is zero, e.g. a sticky label's top */
  restTop?: number
  children?: ReactNode
}

/** fraction of the scroll distance past the rest point that the element lags by */
const LAG = 0.06

/**
 * Subtle scroll parallax: once the element's top passes `restTop`, translateY = min(range / 2,
 * distance × 0.06), so it lines up with a sticky neighbour at rest and then trails the page.
 * One passive scroll listener + rAF, attached only while the element is on screen
 * (IntersectionObserver); a ResizeObserver re-measures when its content changes height (an
 * accordion row opening). Off under prefers-reduced-motion, on phones (< 768px), and without JS.
 *
 *   <ScrollParallax range={90} restTop={40}><Accordion …/></ScrollParallax>
 */
/** no parallax below this viewport width (px): phones scroll it normally */
const MIN_WIDTH = 768

export default function ScrollParallax({ range = 80, restTop = 0, children, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || isReducedMotion()) return
    const mq = window.matchMedia(`(min-width: ${MIN_WIDTH}px)`)
    let raf = 0
    let listening = false
    let applied = 0

    const update = () => {
      raf = 0
      if (!mq.matches) {
        applied = 0
        el.style.transform = ''
        el.style.willChange = ''
        return
      }
      el.style.willChange = 'transform'
      // layout top = measured top minus the offset currently applied
      const top = el.getBoundingClientRect().top - applied
      const anchor = (restTop * Math.min(window.innerWidth, 1920)) / 1440
      applied = Math.min(range / 2, Math.max(0, (anchor - top) * LAG))
      el.style.transform = applied ? `translate3d(0, ${applied.toFixed(1)}px, 0)` : ''
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const attach = (on: boolean) => {
      if (on === listening) return
      listening = on
      if (on) {
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
        onScroll()
      } else {
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onScroll)
      }
    }
    const io = new IntersectionObserver((entries) => attach(entries.some((e) => e.isIntersecting)), { rootMargin: '200px 0px' })
    io.observe(el)
    const ro = new ResizeObserver(onScroll)
    ro.observe(el)
    mq.addEventListener?.('change', onScroll)
    return () => {
      io.disconnect()
      ro.disconnect()
      attach(false)
      mq.removeEventListener?.('change', onScroll)
      if (raf) cancelAnimationFrame(raf)
      el.style.transform = ''
      el.style.willChange = ''
    }
  }, [range, restTop])

  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  )
}
