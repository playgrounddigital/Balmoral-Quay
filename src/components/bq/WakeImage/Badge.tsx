import { cn } from '@/lib/cn'

/**
 * The BQ MARINA badge (stencil-cut oval around a stacked B and looped Q, wave-underlined MARINA).
 * The desktop wake photo has it baked in; on phones the photo is cropped to the motor, so the
 * design lays this badge over the centre instead. Glyph paths match Wordmark's B and Q (100-unit
 * cap, 13-unit stroke), scaled to a 32-unit cap. Decorative; colour is currentColor. Server component.
 */

// Wordmark B and Q centre-lines (100-unit cap)
const B = 'M6.5 0V100M17 6.5H50A21 21 0 0 1 50 48.5H17M17 48.5H55A22.5 22.5 0 0 1 55 93.5H17'
const Q = 'M16.68 77.96A43.5 43.5 0 1 1 77.96 83.32'
const Q2 = 'M32.39 80.61A15 15 0 1 1 57.1 75.13C53.7 84.5 70 101 101 102'

/** a gentle sine wave from x0 to x1 at baseline y: n periods, amplitude a */
function wave(x0: number, x1: number, y: number, n: number, a: number) {
  const p = (x1 - x0) / n
  let d = `M${x0} ${y}`
  for (let i = 0; i < n; i++) {
    const s = x0 + i * p
    d += `C${(s + p * 0.25).toFixed(2)} ${y - a} ${(s + p * 0.25).toFixed(2)} ${y - a} ${(s + p * 0.5).toFixed(2)} ${y}`
    d += `C${(s + p * 0.75).toFixed(2)} ${y + a} ${(s + p * 0.75).toFixed(2)} ${y + a} ${(s + p).toFixed(2)} ${y}`
  }
  return d
}

export default function Badge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-11 -2 122 184"
      fill="none"
      stroke="currentColor"
      aria-hidden
      focusable="false"
      className={cn('block h-auto overflow-visible', className)}
    >
      {/* oval (cx 50, cy 60, rx 48.5, ry 58.5) cut at ~37° and ~219° */}
      <path d="M86.6 98.38A48.5 58.5 0 0 1 10.27 26.45M14.53 20.1A48.5 58.5 0 0 1 90.68 91.86" strokeWidth={3} />
      <g transform="translate(36.6 22.5) scale(0.32)" strokeWidth={13}>
        <path d={B} />
      </g>
      <g transform="translate(33.5 65) scale(0.32)" strokeWidth={13}>
        <path d={Q} />
        <path d={Q2} strokeWidth={10} />
      </g>
      <text
        x={-10}
        y={170}
        textLength={120}
        lengthAdjust="spacing"
        fill="currentColor"
        stroke="none"
        style={{ fontFamily: 'var(--font-manrope), system-ui, sans-serif', fontSize: 19, fontWeight: 400 }}
      >
        MARINA
      </text>
      <path d={wave(-9.5, 109.5, 178, 12, 1.6)} strokeWidth={1.4} strokeLinecap="round" />
    </svg>
  )
}
