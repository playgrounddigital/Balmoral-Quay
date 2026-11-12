import type { HTMLAttributes, ReactNode } from 'react'
import Reveal from '@/components/motion/Reveal'

type Props = HTMLAttributes<HTMLElement> & {
  /** seconds before the first item */
  delay?: number
  /** seconds between items (default 0.12) */
  stagger?: number
  /** items slide in from the right instead of rising ("ease-in horizontally, post by post") */
  horizontal?: boolean
  as?: 'section' | 'div' | 'article' | 'ul' | 'ol'
  children?: ReactNode
}

/**
 * A <section> whose `data-reveal-item` descendants ease in one after another (in DOM order) the
 * first time it scrolls into view: opacity 0 → 1, y 24 → 0 (or x 60 → 0 with `horizontal`),
 * 900ms, ease [0.22, 1, 0.36, 1], 120ms apart. Mark the pieces, not wrappers; don't nest reveal
 * roots. Server component wrapping the client Reveal.
 *
 *   <SectionReveal aria-labelledby="advantage" className="grid md:grid-cols-2">
 *     <Label as="h2" id="advantage" data-reveal-item>Advantage</Label>
 *     <p data-reveal-item>Floating pontoons…</p>
 *     <ArtImage data-reveal-item … />   // (wrap in a div with data-reveal-item)
 *   </SectionReveal>
 */
export default function SectionReveal({ as = 'section', delay, stagger, horizontal, children, ...rest }: Props) {
  return (
    <Reveal as={as} items delay={delay} stagger={stagger} horizontal={horizontal} {...rest}>
      {children}
    </Reveal>
  )
}
