'use client'

import { useSyncExternalStore } from 'react'

/**
 * Media-query hooks (client). All return false on the server and on the first client render
 * (useSyncExternalStore with a false server snapshot), then track the query live.
 */

const REDUCED = '(prefers-reduced-motion: reduce)'
/** a real hover pointer: hover-to-open for the accordion is desktop-mouse only */
const HOVER = '(hover: hover) and (pointer: fine)'

function mq(q: string): MediaQueryList | null {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(q) : null
}

const serverFalse = () => false

function useQuery(q: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const l = mq(q)
      l?.addEventListener?.('change', cb)
      return () => l?.removeEventListener?.('change', cb)
    },
    () => !!mq(q)?.matches,
    serverFalse,
  )
}

/** prefers-reduced-motion (non-hook form for event handlers) */
export const isReducedMotion = (): boolean => !!mq(REDUCED)?.matches

/** (hover: hover) and (pointer: fine) */
export const useCanHover = (): boolean => useQuery(HOVER)
