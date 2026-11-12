import { createElement, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = HTMLAttributes<HTMLElement> & {
  as?: 'p' | 'h2' | 'h3' | 'span' | 'dt' | 'legend'
  /** 'navy' on cream / berth (default), 'white' on the navy footer */
  tone?: 'navy' | 'white'
  children: ReactNode
}

/**
 * Section label: Manrope Bold 14 (13 on phones), uppercase, tracked 0.08em, e.g. BALMORAL QUAY
 * MARINA, ADVANTAGE, SELECT YOUR BERTH, LOCATION, VISIT, HOURS, CONTACT, STAFF. Write the copy in
 * sentence case; CSS uppercases it. Server component. Add `data-reveal-item` to stagger it inside a
 * SectionReveal.
 *
 *   <Label as="h2" id="advantage-label">Advantage</Label>
 *   <Label as="h3" tone="white">Staff</Label>
 */
export default function Label({ as = 'p', tone = 'navy', className, children, ...rest }: Props) {
  return createElement(
    as,
    { className: cn('font-sans text-label font-bold uppercase', tone === 'white' ? 'text-white' : 'text-navy', className), ...rest },
    children,
  )
}
