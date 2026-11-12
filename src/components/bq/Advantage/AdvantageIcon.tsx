import type { CSSProperties } from 'react'
import type { AdvantageCard } from '@/content/site'
import { cn } from '@/lib/cn'
import styles from './advantage.module.css'

/**
 * The advantage cards' thin line-art icons, traced from Desktop.png (y 3045–3205) in a shared
 * 220 × 160 box, drawn 1:1 at 1440 (220px wide) and at 168px on phones. Every shape is a <path>
 * with pathLength=1 (circles and ellipses as two arcs: Safari ignores pathLength on <circle>), so
 * the strokes can draw in one after another once a reveal ancestor is shown (advantage.module.css).
 * Visible without JS, after the 3s failsafe, and under reduced motion. Decorative.
 */

/** an ellipse (or circle) as a closed two-arc path, starting at the top */
const ellipse = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${cx} ${cy - ry}a${rx} ${ry} 0 1 1 0 ${2 * ry}a${rx} ${ry} 0 1 1 0 ${-2 * ry}`

const r2 = (n: number) => Math.round(n * 100) / 100

const SHAPES: Record<AdvantageCard['icon'], string[]> = {
  /* 01 Geelong's first floating marina: two floats riding a swell, one below it */
  floating: [
    'M3 66.5C24 66.5 35.5 93.25 56.5 93.25S89 66.5 110 66.5S142.5 93.25 163.5 93.25S196 66.5 217 66.5',
    ellipse(56, 46.4, 27.75),
    ellipse(164, 46.4, 27.75),
    ellipse(110, 113.75, 27.75),
  ],
  /* 02 Deep water access: eight stacked rings narrowing into the depth */
  'deep-water': Array.from({ length: 8 }, (_, i) =>
    i === 7 ? ellipse(110, r2(33 + 15.1 * i), 20) : ellipse(110, r2(33 + 15.1 * i), r2(94.75 - 10.68 * i), r2(30.6 - 1.51 * i)),
  ),
  /* 03 Secure & private berthing: four berths held inside one ring */
  secure: [ellipse(110, 80, 78), ellipse(110, 35, 28), ellipse(155, 80, 28), ellipse(110, 125, 28), ellipse(65, 80, 28)],
}

type Props = {
  icon: AdvantageCard['icon']
  /** seconds before the first stroke draws */
  delay?: number
  className?: string
}

export default function AdvantageIcon({ icon, delay = 0, className }: Props) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 220 160"
      fill="none"
      stroke="currentColor"
      className={cn(styles.icon, className)}
      style={{ '--icon-d': `${Math.round(delay * 1000)}ms` } as CSSProperties}
    >
      {SHAPES[icon].map((d, i) => (
        <path key={i} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />
      ))}
    </svg>
  )
}
