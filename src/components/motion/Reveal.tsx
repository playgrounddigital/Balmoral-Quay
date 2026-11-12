'use client'

import { Children, createElement, useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { stagger as tokens } from '@/lib/motion'
import { useShowOnce } from './useInView'

type Props = HTMLAttributes<HTMLElement> & {
  as?: keyof JSX.IntrinsicElements
  /** seconds before the first item */
  delay?: number
  /**
   * seconds between items (0 = the wrapper reveals as one block). Items are the direct children,
   * or, with `items`, every descendant marked `data-reveal-item` (in DOM order).
   */
  stagger?: number
  /** stagger the `[data-reveal-item]` descendants instead of the direct children */
  items?: boolean
  /** items slide in from the right (x 60 → 0) instead of rising: "ease-in horizontally, post by post" */
  horizontal?: boolean
  /** IntersectionObserver rootMargin (default: trigger 10% above the bottom edge) */
  margin?: string
  children?: ReactNode
}

/**
 * Scroll reveal, once: opacity 0 → 1, y 24 → 0, 900ms, ease [0.22, 1, 0.36, 1] (brief: "Type &
 * Image – ease in loading"). Staggered children by default (120ms). Without JS everything is
 * visible; under reduced motion it is an opacity fade only (globals.css).
 *
 *   <Reveal className="grid gap-6"><Image/><Text/></Reveal>             // image, then type
 *   <Reveal items className="grid md:grid-cols-2">                        // nested items
 *     <figure data-reveal-item>…</figure><div><h2 data-reveal-item>…</h2><p data-reveal-item>…</p></div>
 *   </Reveal>
 */
export default function Reveal({ as = 'div', delay = 0, stagger = tokens.group, items = false, horizontal = false, margin, children, style, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null)
  useShowOnce(ref, margin)
  const group = !items && stagger > 0 && Children.count(children) > 1
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const targets = items ? Array.from(el.querySelectorAll<HTMLElement>('[data-reveal-item]')) : group ? (Array.from(el.children) as HTMLElement[]) : []
    targets.forEach((c, i) => c.style.setProperty('--ri', String(i)))
  }, [group, items, children])
  return createElement(
    as,
    {
      ref,
      'data-reveal': items ? 'items' : group ? 'group' : '',
      'data-reveal-x': horizontal ? '' : undefined,
      style: { '--rd': `${Math.round(delay * 1000)}ms`, '--rs': `${Math.round(stagger * 1000)}ms`, ...style } as CSSProperties,
      ...rest,
    },
    children,
  )
}
