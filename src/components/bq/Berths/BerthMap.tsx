'use client'

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { berths } from '@/content/site'
import { cn } from '@/lib/cn'
import { requestEnquiry, useEnquiryRequest } from '@/lib/enquire'
import Arrow from '@/components/ui/Arrow'
import Button from '@/components/ui/Button'
import Compass from './Compass'
import {
  BERTHS,
  MAP_PIVOT,
  MAP_ROTATION,
  MAP_VIEWBOX,
  PILL_LENGTH,
  PILL_THICKNESS,
  PONTOON_POLYS,
  PONTOON_RECTS,
  SHORE_LABEL,
  type Berth,
} from './geometry'
import s from './berths.module.css'

const PAN_LABELS = { left: 'Scroll the map left', right: 'Scroll the map right' } as const

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * "Select your berth": the interactive marina plan (SVG, drawn from the design and rotated 8.2° as
 * in Desktop.png), the selected-berth read-out, and on phones the pan arrows + N compass.
 *
 * Each navy berth pill is a button (role=button, Enter / Space): hover / focus turns it white,
 * click selects it (aria-pressed), shows "Berth N" + "Enquire about berth N", and fires
 * `bq:enquire` (no scroll) so the footer form prefills. The map also listens to `bq:enquire`, so
 * clearing the berth in the form (or here) keeps both in step.
 * "Enquire about berth N" then glides to #enquire (requestEnquiry) with the berth message.
 *
 * Rendered inside the Berths section (flex column on phones, absolute layers on desktop); the
 * pieces carry their own `order-*` and `md:absolute` placement.
 */
export default function BerthMap() {
  const [selected, setSelected] = useState<string | null>(null)
  const [edges, setEdges] = useState({ start: true, end: false })
  const scroller = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descId = useId()

  /* phones: the plan is wider than the screen; open on the basins (scrolled to the end) */
  const syncEdges = useCallback(() => {
    const el = scroller.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 })
  }, [])
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    if (el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth - el.clientWidth
    syncEdges()
    window.addEventListener('resize', syncEdges)
    return () => window.removeEventListener('resize', syncEdges)
  }, [syncEdges])

  const pan = (dir: -1 | 1) => {
    const el = scroller.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  /* stay in step with the form (it can clear the berth) */
  useEnquiryRequest((r) => {
    if (r.berth !== undefined) setSelected(r.berth || null)
  })

  const select = (id: string) => {
    setSelected(id)
    requestEnquiry({ berth: id, message: berths.berthMessage(id) }, { scroll: false })
  }

  const enquire = () => {
    if (!selected) return
    requestEnquiry({ berth: selected, message: berths.berthMessage(selected) })
  }

  const clear = () => {
    setSelected(null)
    requestEnquiry({ berth: '' }, { scroll: false })
  }

  const onPillKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      select(id)
    }
  }

  const vb = MAP_VIEWBOX

  return (
    <>
      {/* the plan: scrolls sideways on phones, sits over the section on desktop */}
      <div
        ref={scroller}
        onScroll={syncEdges}
        data-reveal-item
        className={cn(
          'order-2 -mx-gutter mt-[calc(var(--um)*29)] overflow-x-auto overscroll-x-contain no-scrollbar',
          'md:absolute md:left-[calc(var(--u)*190)] md:top-[calc(var(--u)*80)] md:order-none md:mx-0 md:mt-0 md:w-[calc(var(--u)*850)] md:overflow-visible',
        )}
      >
        <div className="w-max pl-gutter pr-[calc(var(--um)*4)] md:w-auto md:p-0">
          <svg
            viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
            role="group"
            aria-labelledby={titleId}
            aria-describedby={descId}
            className={cn(s.plan, 'block h-auto w-[calc(var(--um)*527)] font-sans md:w-full')}
          >
            <title id={titleId}>{berths.map.title}</title>
            <desc id={descId}>
              {`${BERTHS.length} berths. ${berths.map.shore} to the west, ${berths.map.bay} to the east. Choose a berth to enquire about it.`}
            </desc>
            <g transform={`rotate(${MAP_ROTATION} ${MAP_PIVOT.x} ${MAP_PIVOT.y})`}>
              {/* pontoons: a white outline under a pontoon fill reads as one outlined union */}
              <g aria-hidden fill="#fff" stroke="#fff" strokeWidth={2.4} strokeLinejoin="miter">
                {PONTOON_RECTS.map(([x, y, w, h], i) => (
                  <rect key={`o${i}`} x={x} y={y} width={w} height={h} />
                ))}
                {PONTOON_POLYS.map((p, i) => (
                  <polygon key={`op${i}`} points={p} />
                ))}
              </g>
              <g aria-hidden className="fill-pontoon">
                {PONTOON_RECTS.map(([x, y, w, h], i) => (
                  <rect key={`f${i}`} x={x} y={y} width={w} height={h} />
                ))}
                {PONTOON_POLYS.map((p, i) => (
                  <polygon key={`fp${i}`} points={p} />
                ))}
              </g>

              <text
                aria-hidden
                x={SHORE_LABEL.x}
                y={SHORE_LABEL.y}
                fill="#fff"
                fontSize={14}
                letterSpacing="0.04em"
                className="uppercase"
              >
                {berths.map.shore}
              </text>

              {BERTHS.map((b, i) => (
                <Pill
                  key={b.id}
                  berth={b}
                  index={i}
                  pressed={selected === b.id}
                  onSelect={() => select(b.id)}
                  onKeyDown={(e) => onPillKey(e, b.id)}
                />
              ))}
            </g>
          </svg>
        </div>
      </div>

      {/* phones: pan arrows + N */}
      <div data-reveal-item className="order-3 mt-[calc(var(--um)*54)] flex items-center justify-between md:hidden">
        <div className="flex items-center gap-[calc(var(--um)*40)]">
          <button
            type="button"
            onClick={() => pan(-1)}
            disabled={edges.start}
            aria-label={PAN_LABELS.left}
            className="-m-2 p-2 text-navy transition-opacity duration-hover ease-out disabled:opacity-35"
          >
            <Arrow direction="left" className="h-[calc(var(--um)*19)] w-[calc(var(--um)*19)]" />
          </button>
          <button
            type="button"
            onClick={() => pan(1)}
            disabled={edges.end}
            aria-label={PAN_LABELS.right}
            className="-m-2 p-2 text-navy transition-opacity duration-hover ease-out disabled:opacity-35"
          >
            <Arrow className="h-[calc(var(--um)*19)] w-[calc(var(--um)*19)]" />
          </button>
        </div>
        <Compass className="h-[calc(var(--um)*34)] w-[calc(var(--um)*34)] text-[length:calc(var(--um)*13)]" />
      </div>

      {/* the selected berth (a live region, empty until a berth is chosen) */}
      <div
        aria-live="polite"
        className={cn(
          'order-4 max-md:[&:not(:empty)]:mt-[calc(var(--um)*24)]',
          'md:absolute md:right-gutter md:top-[calc(var(--u)*150)] md:text-right',
        )}
      >
        {selected && (
          <div key={selected} className={cn(s.panel, 'flex flex-wrap items-center gap-x-5 gap-y-3 md:flex-col md:items-end md:gap-y-[calc(var(--u)*12)]')}>
            <p className="font-sans text-label font-bold uppercase text-navy">{berths.selected(selected)}</p>
            <Button onClick={enquire}>{berths.enquireAbout(selected)}</Button>
            <button
              type="button"
              onClick={clear}
              className="u-link font-sans text-fine text-navy"
            >
              {berths.clear}
            </button>
          </div>
        )}
      </div>
    </>
  )
}

function Pill({
  berth,
  index,
  pressed,
  onSelect,
  onKeyDown,
}: {
  berth: Berth
  index: number
  pressed: boolean
  onSelect: () => void
  onKeyDown: (e: KeyboardEvent<SVGGElement>) => void
}) {
  const len = PILL_LENGTH[berth.size]
  const t = PILL_THICKNESS
  const w = berth.vertical ? t : len
  const h = berth.vertical ? len : t
  // the hit area: a little larger than the pill (pills in a pair sit 1px apart, so stop short of the neighbour)
  const hw = w + (berth.vertical ? 6 : 8)
  const hh = h + (berth.vertical ? 8 : 2)
  return (
    <g
      transform={`translate(${berth.cx} ${berth.cy})`}
      role="button"
      tabIndex={0}
      aria-pressed={pressed}
      aria-label={berths.selected(berth.id)}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={s.hit}
    >
      <g className={s.pop} style={{ '--pi': index } as CSSProperties}>
        <rect className={s.hitArea} x={-hw / 2} y={-hh / 2} width={hw} height={hh} />
        <rect className={s.ring} x={-w / 2 - 2.5} y={-h / 2 - 2.5} width={w + 5} height={h + 5} rx={t / 2 + 2.5} />
        <rect className={s.body} x={-w / 2} y={-h / 2} width={w} height={h} rx={t / 2} />
        <text
          className={s.num}
          x={0}
          y={0}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={8.5}
          fontWeight={500}
          transform={berth.vertical ? 'rotate(90)' : undefined}
        >
          {berth.id}
        </text>
      </g>
    </g>
  )
}
