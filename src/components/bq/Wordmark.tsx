import type { SVGAttributes } from 'react'
import { brand } from '@/content/site'
import { cn } from '@/lib/cn'

/**
 * BALMORAL QUAY wordmark, drawn (not typeset): monoline geometric capitals with the design's stencil
 * breaks (B and R stems stand apart from their bowls, the O is cut top-right / bottom-left) and the
 * looped Q. Glyphs are stroked centre-lines in a 100-unit cap height, 13 units thick (the hero's
 * ~13px stroke on ~98px caps at 1440). Colour is currentColor. Server component.
 *
 * Variants
 *  - 'line'     one line, BALMORAL QUAY (hero, desktop: fills the width between the gutters)
 *  - 'stacked'  BALMORAL over a centred QUAY (hero, phones)
 *  - 'lockup'   BALMORAL over QUAY + small wave-underlined MARINA (footer, map badge)
 * <MarinaMark/> is the standalone wave-underlined MARINA the hero centres under the wordmark.
 *
 *   <Wordmark variant="line" className="w-full text-white" />
 *   <Wordmark variant="stacked" className="w-full text-white md:hidden" />
 *   <Wordmark variant="lockup" className="w-[max(160px,calc(var(--u)*210))] text-white" />
 *   <MarinaMark className="w-[calc(var(--u)*120)] text-white" />
 *
 * Accessible name: `title` (default "Balmoral Quay Marina"); pass `decorative` to hide it (e.g.
 * when an adjacent H1 already says it).
 */

const S = 13 // stroke
const CAP = 100
const TRACK = 26 // space between glyphs (stacked / lockup)
/** the one-line hero spaces BALMORAL wider and QUAY tighter, as in Desktop.png */
const LINE_TRACK = { balmoral: 30, quay: 17 } as const
const WORD = 62 // space between BALMORAL and QUAY

/** `d2` is drawn with the finer stroke `sw2` (the Q's inner loop and tail) */
type Glyph = { w: number; d: string; clip?: boolean; d2?: string; sw2?: number }

const G: Record<string, Glyph> = {
  B: { w: 84, d: 'M6.5 0V100M17 6.5H50A21 21 0 0 1 50 48.5H17M17 48.5H55A22.5 22.5 0 0 1 55 93.5H17' },
  A: { w: 90, d: 'M2 100L45 0L88 100M15 66H57', clip: true },
  L: { w: 70, d: 'M6.5 0V93.5H70' },
  M: { w: 116, d: 'M6.5 100V4L58 96L109.5 4V100', clip: true },
  // a circle cut at 135° (bottom-left) and 315° (top-right), 8° gaps
  O: { w: 100, d: 'M17.17 78.54A43.5 43.5 0 0 1 78.54 17.17M82.83 21.46A43.5 43.5 0 0 1 21.46 82.83' },
  R: { w: 84, d: 'M6.5 0V100M17 6.5H52A21.5 21.5 0 0 1 52 49.5H17M48 49.5L82 100', clip: true },
  Q: { w: 100, d: 'M16.68 77.96A43.5 43.5 0 1 1 77.96 83.32', d2: 'M32.39 80.61A15 15 0 1 1 57.1 75.13C53.7 84.5 70 101 101 102', sw2: 10 },
  U: { w: 86, d: 'M6.5 0V57A36.5 36.5 0 0 0 79.5 57V0' },
  Y: { w: 100, d: 'M3 0L50 52L97 0M50 52V100', clip: true },
}

/** lays out one word; returns its glyphs with x offsets, and its width */
function word(text: string, track = TRACK) {
  let x = 0
  const out: { ch: string; x: number }[] = []
  for (const ch of text) {
    out.push({ ch, x })
    x += G[ch].w + track
  }
  return { glyphs: out, width: x - track }
}

const BALMORAL = word('BALMORAL')
const QUAY = word('QUAY')
const BALMORAL_LINE = word('BALMORAL', LINE_TRACK.balmoral)
const QUAY_LINE = word('QUAY', LINE_TRACK.quay)

function Glyphs({ glyphs, x = 0, y = 0, clipId }: { glyphs: { ch: string; x: number }[]; x?: number; y?: number; clipId: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {glyphs.map(({ ch, x: gx }, i) => {
        const g = G[ch]
        return (
          <g key={i} transform={`translate(${gx} 0)`} clipPath={g.clip ? `url(#${clipId})` : undefined}>
            <path d={g.d} />
            {g.d2 && <path d={g.d2} strokeWidth={g.sw2} />}
          </g>
        )
      })}
    </g>
  )
}

/**
 * The one-line BALMORAL QUAY as a standalone SVG string (for next/og images, which can't render
 * React SVG components with clip paths reliably). `color` is any CSS colour.
 */
export function wordmarkSvgString(color = '#fff') {
  const width = BALMORAL_LINE.width + WORD + QUAY_LINE.width
  const glyphs = [...BALMORAL_LINE.glyphs, ...QUAY_LINE.glyphs.map((g) => ({ ...g, x: g.x + BALMORAL_LINE.width + WORD }))]
  const paths = glyphs
    .map(({ ch, x }) => {
      const g = G[ch]
      const extra = g.d2 ? `<path d="${g.d2}" stroke-width="${g.sw2}"/>` : ''
      return `<g transform="translate(${x} 0)"${g.clip ? ' clip-path="url(#c)"' : ''}><path d="${g.d}"/>${extra}</g>`
    })
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 110" width="${width}" height="110"><defs><clipPath id="c" clipPathUnits="userSpaceOnUse"><rect x="-40" y="0" width="240" height="${CAP}"/></clipPath></defs><g fill="none" stroke="${color}" stroke-width="${S}" stroke-miterlimit="10">${paths}</g></svg>`
}

/** the aspect ratio (width / height) of wordmarkSvgString() */
export const WORDMARK_LINE_RATIO = (BALMORAL_LINE.width + WORD + QUAY_LINE.width) / 110

/** a gentle sine wave from x0 to x1 at baseline y: `n` periods, amplitude `a` */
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

type Props = Omit<SVGAttributes<SVGSVGElement>, 'children'> & {
  variant?: 'line' | 'stacked' | 'lockup'
  /** accessible name (default "Balmoral Quay Marina") */
  title?: string
  /** aria-hidden, no name */
  decorative?: boolean
  className?: string
}

export default function Wordmark({ variant = 'line', title = brand.wordmarkAlt, decorative = false, className, ...rest }: Props) {
  const clipId = `bq-cap-clip-${variant}`
  const lineGap = variant === 'lockup' ? 36 : 30
  const qTail = 10 // the Q's tail drops below the baseline

  let width: number
  let height: number
  let body: JSX.Element
  if (variant === 'line') {
    width = BALMORAL_LINE.width + WORD + QUAY_LINE.width
    height = CAP + qTail
    body = (
      <>
        <Glyphs glyphs={BALMORAL_LINE.glyphs} clipId={clipId} />
        <Glyphs glyphs={QUAY_LINE.glyphs} x={BALMORAL_LINE.width + WORD} clipId={clipId} />
      </>
    )
  } else if (variant === 'stacked') {
    width = BALMORAL.width
    height = CAP * 2 + lineGap + qTail
    body = (
      <>
        <Glyphs glyphs={BALMORAL.glyphs} clipId={clipId} />
        <Glyphs glyphs={QUAY.glyphs} x={(BALMORAL.width - QUAY.width) / 2} y={CAP + lineGap} clipId={clipId} />
      </>
    )
  } else {
    width = BALMORAL.width
    height = CAP * 2 + lineGap + qTail
    const mx = QUAY.width + 47 // MARINA starts here
    const mw = width - mx
    const base = CAP + lineGap + CAP // QUAY baseline
    body = (
      <>
        <Glyphs glyphs={BALMORAL.glyphs} clipId={clipId} />
        <Glyphs glyphs={QUAY.glyphs} y={CAP + lineGap} clipId={clipId} />
        <text
          x={mx}
          y={base - 20}
          textLength={mw}
          lengthAdjust="spacing"
          fill="currentColor"
          stroke="none"
          style={{ fontFamily: 'var(--font-manrope), system-ui, sans-serif', fontSize: 72, fontWeight: 500 }}
        >
          MARINA
        </text>
        <path d={wave(mx, mx + mw, base - 4, 12, 3.2)} strokeWidth={4} strokeLinecap="round" />
      </>
    )
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={S}
      strokeLinecap="butt"
      strokeLinejoin="miter"
      strokeMiterlimit={10}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : title}
      focusable="false"
      className={cn('block h-auto overflow-visible', className)}
      {...rest}
    >
      <defs>
        <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
          <rect x={-40} y={0} width={240} height={CAP} />
        </clipPath>
      </defs>
      {body}
    </svg>
  )
}

/**
 * The wave-underlined MARINA (hero, under the wordmark): Manrope caps spaced to the width, a fine
 * sine wave beneath. Sized by width; colour is currentColor. Decorative by default (the wordmark /
 * H1 carry the name).
 */
export function MarinaMark({ className, decorative = true }: { className?: string; decorative?: boolean }) {
  const w = 194
  return (
    <svg
      viewBox={`0 0 ${w} 46`}
      fill="none"
      stroke="currentColor"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : 'Marina'}
      focusable="false"
      className={cn('block h-auto overflow-visible', className)}
    >
      <text
        x={0}
        y={30}
        textLength={w}
        lengthAdjust="spacing"
        fill="currentColor"
        stroke="none"
        style={{ fontFamily: 'var(--font-manrope), system-ui, sans-serif', fontSize: 40, fontWeight: 400 }}
      >
        MARINA
      </text>
      <path d={wave(1, w - 1, 41, 12, 2.2)} strokeWidth={2.4} strokeLinecap="round" />
    </svg>
  )
}
