import { cn } from '@/lib/cn'

type Props = {
  /** 'right' (→, buttons) or 'down' (↓, the vessel-length select, the Features accordion) */
  direction?: 'right' | 'down' | 'left'
  className?: string
}

/**
 * The design's thin arrow (a 1.5px stroke "→" with an open head), sized in em of the surrounding
 * text: 0.95em long. Decorative (aria-hidden). Put it inside `.arrow-nudge` to nudge on hover.
 * Server component.
 *
 *   <span className="arrow-nudge"><Arrow /></span>
 *   <Arrow direction="down" />
 */
export default function Arrow({ direction = 'right', className }: Props) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        'inline-block h-[0.95em] w-[0.95em] shrink-0',
        direction === 'down' && 'rotate-90',
        direction === 'left' && 'rotate-180',
        className,
      )}
    >
      <path d="M2 8h12" />
      <path d="M9 3l5 5-5 5" />
    </svg>
  )
}
