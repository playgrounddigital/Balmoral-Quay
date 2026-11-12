import { conditions } from '@/content/site'
import { getConditions } from '@/lib/conditions'
import { cn } from '@/lib/cn'
import styles from './hero.module.css'

/**
 * The thin cream conditions strip above the hero film: today's date (Melbourne), wind observed at
 * Geelong Racecourse, Port Phillip seas forecast and the next predicted Geelong tide; live via
 * src/lib/conditions.ts (refreshed with the page, see `revalidate` in app/page.tsx). Each item's
 * source is its hover title. From md up the four items sit centred, 95px apart at 1440. On phones they run as a slow
 * ticker (a second, aria-hidden copy makes the loop seamless); reduced motion makes it a plain
 * swipeable row. Hover, focus or press and hold pauses it. Server component.
 */
export default async function ConditionsStrip({ className }: { className?: string }) {
  const item = 'shrink-0 whitespace-nowrap px-[13.5px] md:px-0'
  const items = await getConditions()
  return (
    <aside
      aria-label={conditions.label}
      // focus (or a press and hold) pauses the phone ticker (WCAG 2.2.2)
      tabIndex={0}
      className={cn(
        'relative z-10 flex h-[max(32px,calc(var(--u)*40))] items-center bg-cream text-navy max-md:h-10',
        'no-scrollbar',
        styles.strip, styles.viewport,
        className,
      )}
    >
      <div className={cn(styles.track, 'md:mx-auto')}>
        <ul className="flex pt-px text-strip font-normal uppercase md:gap-[calc(var(--u)*95)]">
          {items.map((c) => (
            <li key={c.key} className={item} title={c.source}>
              {c.text}
            </li>
          ))}
        </ul>
        <ul aria-hidden className={cn(styles.dup, 'flex pt-px text-strip font-normal uppercase md:hidden')}>
          {items.map((c) => (
            <li key={c.key} className={item}>
              {c.text}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
