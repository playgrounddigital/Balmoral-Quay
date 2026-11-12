import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  /** draw L→R (scaleX 0 → 1, 1400ms) when a Reveal / SectionReveal ancestor is shown */
  draw?: boolean
  /** seconds before it draws */
  delay?: number
  className?: string
}

/**
 * The design's thick white rule (20px at 1440, 14px on phones) above and below the advantage cards
 * and the location block. Decorative. Server component.
 *
 *   <SectionReveal>…<Rule draw />…</SectionReveal>
 */
export default function Rule({ draw = false, delay = 0, className }: Props) {
  return (
    <span
      aria-hidden
      data-draw={draw ? '' : undefined}
      className={cn('bq-rule', className)}
      style={delay ? ({ '--rd': `${Math.round(delay * 1000)}ms` } as CSSProperties) : undefined}
    />
  )
}
