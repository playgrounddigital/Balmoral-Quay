import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { stagger } from '@/lib/motion'

/** delay (ms) of hero type item `i`: starts at 0.6s, 0.1s apart */
export const heroDelay = (i: number) => Math.round((stagger.heroType + i * stagger.heroLine) * 1000)

/** inline style for a `.rise` element that is item `i` of the hero sequence */
export const riseStyle = (i: number) => ({ '--rd': `${heroDelay(i)}ms` }) as CSSProperties

type Props = {
  /** small line above the title (optional) */
  eyebrow?: ReactNode
  /** the H1, one entry per designed line */
  title: ReactNode[]
  /** id on the title element (for the section's aria-labelledby) */
  titleId?: string
  className?: string
  eyebrowClassName?: string
  titleClassName?: string
  /** extra items after the title (sub-line, links), revealed in sequence */
  children?: ReactNode
}

/**
 * Hero type for use inside <HeroReveal>: eyebrow, then each title line, then children, each fading
 * and rising (24px) in turn from 0.6s, 0.1s apart (.rise + --rd). Server component.
 * Each title line is a block, so the designed breaks hold; a line may still wrap on phones.
 */
export default function HeroLines({ eyebrow, title, titleId, className, eyebrowClassName, titleClassName, children }: Props) {
  let i = 0
  return (
    <div className={className}>
      {eyebrow && (
        <p className={cn('rise', eyebrowClassName)} style={riseStyle(i++)}>
          {eyebrow}
        </p>
      )}
      <h1 id={titleId} className={titleClassName}>
        {/* a text space between the block lines keeps textContent / accessible names readable */}
        {title.map((line, k) => (
          <Fragment key={k}>
            {k > 0 && ' '}
            <span className="rise" style={riseStyle(i++)}>
              {line}
            </span>
          </Fragment>
        ))}
      </h1>
      {children && (
        <div className="rise" style={riseStyle(i++)}>
          {children}
        </div>
      )}
    </div>
  )
}
