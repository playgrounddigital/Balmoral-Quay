'use client'

import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import Arrow from './Arrow'
import s from './accordion.module.css'

export type AccordionItem = {
  id: string
  title: ReactNode
  content: ReactNode
}

type Props = {
  items: AccordionItem[]
  /** ids open on first render */
  defaultOpen?: string[]
  /** allow several rows open at once (default: one at a time) */
  multiple?: boolean
  className?: string
  /** classes for each row (<li>): rules, e.g. 'border-t border-navy last:border-b' */
  rowClassName?: string
  /** classes for each header button (type, padding) */
  headerClassName?: string
  /** classes for each panel's inner wrapper (padding) */
  panelClassName?: string
}

/**
 * Disclosure accordion (accordion.module.css): panel height
 * animates 0 → auto via grid rows (700ms open / 450ms close, ease [0.22, 1, 0.36, 1]), content
 * slides down from under the header, the ↓ turns to ↑. Header = <button aria-expanded
 * aria-controls>; panel = role=region. Panels are always in the HTML (no JS: all open).
 * Used for the berth "Features" list on phones.
 *
 *   <Accordion
 *     rowClassName="border-y border-navy"
 *     headerClassName="py-3 text-label font-bold"
 *     items={[{ id: 'features', title: 'Features', content: <ul>…</ul> }]}
 *   />
 */
export default function Accordion({ items, defaultOpen = [], multiple = false, className, rowClassName, headerClassName, panelClassName }: Props) {
  const [open, setOpen] = useState<string[]>(defaultOpen)
  const uid = useId()
  const toggle = (id: string) =>
    setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : multiple ? [...cur, id] : [id]))

  return (
    <ul className={className}>
      {items.map((it) => {
        const isOpen = open.includes(it.id)
        const hId = `${uid}-${it.id}-h`
        const pId = `${uid}-${it.id}-p`
        return (
          <li key={it.id} data-open={isOpen || undefined} className={cn(s.row, rowClassName)}>
            <h3>
              <button
                id={hId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={pId}
                onClick={() => toggle(it.id)}
                className={cn('flex w-full items-center justify-between gap-4 text-left', headerClassName)}
              >
                <span>{it.title}</span>
                <Arrow className={cn(s.arrow, 'h-[1.2em] w-[1.2em]')} />
              </button>
            </h3>
            <div id={pId} role="region" aria-labelledby={hId} className={s.panel}>
              <div className={s.clip}>
                <div className={cn(s.inner, panelClassName)}>{it.content}</div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
