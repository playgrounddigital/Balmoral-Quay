import { berths } from '@/content/site'
import { cn } from '@/lib/cn'

/** The berth map's N in a thin navy circle (decorative orientation mark). Server component. */
export default function Compass({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('grid shrink-0 place-items-center rounded-full border border-navy font-sans leading-none text-navy', className)}
    >
      {berths.map.north}
    </span>
  )
}
