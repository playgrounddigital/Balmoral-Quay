'use client'

import { useEffect } from 'react'
import { installHashLinkScroll } from '@/lib/smoothScroll'

/**
 * Every in-page <a href="#…"> smooth-scrolls (src/lib/smoothScroll.ts: eased rAF tween, the user
 * can interrupt, instant under reduced motion). Mounted once in the root layout. Renders nothing.
 *
 *   <a href="#enquire">Enquire now</a>   // glides to <section id="enquire">
 */
export default function HashLinkScroll() {
  useEffect(() => installHashLinkScroll(), [])
  return null
}
