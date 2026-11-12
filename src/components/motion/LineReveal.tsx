'use client'

import { createElement, Fragment, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { stagger as tokens } from '@/lib/motion'
import { useShowOnce } from './useInView'

type Props = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'blockquote'
  /** the lines, split by hand as designed (a line may still wrap on narrow screens) */
  lines: ReactNode[]
  /** seconds */
  delay?: number
  /** seconds between lines (brief: 0.08–0.1) */
  stagger?: number
  /** class on each line's inner span */
  lineClassName?: string
}

/**
 * "Type ease-in line by line": each line is clipped and rises 105% → 0 (900ms, ease
 * [0.22, 1, 0.36, 1], 100ms apart), once, when the element scrolls into view. Extra props (id,
 * aria-*) go to the root element. Visible without JS; no transform under reduced motion.
 *
 *   <LineReveal as="h2" className="font-display text-h3" lines={['Learn what we', 'can help with:']} />
 */
export default function LineReveal({ as = 'h2', lines, delay = 0, stagger = tokens.line, lineClassName, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null)
  useShowOnce(ref)
  return createElement(
    as,
    { ref, ...rest },
    // a text space between the block lines keeps textContent / accessible names readable
    lines.map((line, i) => (
      <Fragment key={i}>
        {i > 0 && ' '}
        <span className="line-mask">
          <span className={lineClassName ? `line-inner ${lineClassName}` : 'line-inner'} style={{ '--rd': `${Math.round((delay + i * stagger) * 1000)}ms` } as CSSProperties}>
            {line}
          </span>
        </span>
      </Fragment>
    )),
  )
}
