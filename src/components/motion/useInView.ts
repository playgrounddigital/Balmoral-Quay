'use client'

import { useEffect, type RefObject } from 'react'

/** Sets data-shown on the element the first time it enters the viewport (once). */
export function useShowOnce(ref: RefObject<HTMLElement>, margin = '0px 0px -10% 0px') {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      el.setAttribute('data-shown', '')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.setAttribute('data-shown', '')
          io.disconnect()
        }
      },
      { rootMargin: margin, threshold: 0.01 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
}
