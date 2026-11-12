'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { AdvantageCard } from '@/content/site'
import Reveal from '@/components/motion/Reveal'
import Rule from '@/components/bq/Rule'
import Arrow from '@/components/ui/Arrow'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import AdvantageIcon from './AdvantageIcon'

type Props = {
  cards: readonly AdvantageCard[]
  cta: { label: string; href: string }
  /** accessible name of the card list */
  label: string
  prev: string
  next: string
}

const PHONE = '(max-width: 767px)'

/**
 * The three advantage cards and the "Find out more" button.
 *
 * Desktop (Desktop.png y 2884–3470): three 440px columns, 20 apart, each between two white rules;
 * "01" at the column edge, the bold tracked title from x +43, the line icon centred 60 below the
 * title, the body bottom-aligned 24 above the lower rule; the navy button centred 85 below.
 * Phones (Mobile.png y 2158–2596): one card at a time in a native scroll-snap rail (touch swipe,
 * trackpad, keyboard once focused) with ← → buttons beside the left-aligned button (the design
 * shows no controls; they make the hidden cards discoverable and keyboard reachable).
 *
 * Motion, as the house post rails: each card slides in from the right (x 60 → 0), card by card
 * (120ms apart), the rules draw L→R, and each icon draws stroke by stroke.
 */
export default function AdvantageCards({ cards, cta, label, prev, next }: Props) {
  const rail = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)
  const [phone, setPhone] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const sync = () => setPhone(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  /** the distance between two cards (card width + gap), 0 when the rail is not scrolling */
  const step = useCallback(() => {
    const items = rail.current?.children
    if (!items || items.length < 2) return 0
    return (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft
  }, [])

  const frame = useRef(0)
  const onScroll = () => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const el = rail.current
      const s = step()
      if (!el || !s) return
      setIndex(Math.max(0, Math.min(cards.length - 1, Math.round(el.scrollLeft / s))))
    })
  }
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const go = (i: number) => {
    const el = rail.current
    const s = step()
    if (!el || !s) return
    const target = Math.max(0, Math.min(cards.length - 1, i))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: target * s, behavior: reduce ? 'auto' : 'smooth' })
    setIndex(target)
  }

  const arrowCls =
    'grid h-[44px] w-[44px] place-items-center text-[18px] text-navy transition-opacity duration-hover ease-out aria-disabled:cursor-default aria-disabled:opacity-30'

  return (
    <>
      <Reveal items horizontal stagger={0.12} className="mt-[calc(var(--u)*87)] max-md:mt-[calc(var(--um)*44)]">
        <ul
          ref={rail}
          id="advantage-cards"
          aria-label={label}
          // phones: a scrollable region with no focusable content must itself take focus
          tabIndex={phone ? 0 : undefined}
          onScroll={onScroll}
          className={cn(
            'md:grid md:grid-cols-3 md:gap-x-[calc(var(--u)*20)]',
            // phones: a full-width snap rail; the trailing gap is a zero-width spacer (inline-end
            // padding of a scroll container is not honoured everywhere)
            'max-md:no-scrollbar max-md:-mx-gutter max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-x-gutter max-md:overflow-x-auto max-md:overscroll-x-contain max-md:scroll-pl-gutter max-md:pl-gutter',
            "max-md:after:block max-md:after:w-0 max-md:after:flex-none max-md:after:content-['']",
            'focus-visible:outline-offset-[-2px]',
          )}
        >
          {cards.map((card, i) => {
            return (
              <li key={card.number} data-reveal-item className="flex flex-col max-md:w-[calc(100%-var(--gutter))] max-md:flex-none max-md:snap-start">
                <Rule draw delay={0.1 + i * 0.12} />
                <div className="mt-[calc(var(--u)*19)] grid grid-cols-[calc(var(--u)*43)_minmax(0,1fr)] items-start max-md:mt-[calc(var(--um)*15)] max-md:grid-cols-[calc(var(--um)*32)_minmax(0,1fr)]">
                  <span aria-hidden className="mt-[calc(var(--u)*4.3)] text-meta leading-none max-md:mt-[calc(var(--um)*3.4)]">
                    {card.number}
                  </span>
                  <h3 className="text-card-title font-extrabold uppercase leading-[1] max-md:leading-[1.045] md:min-h-[2em]">
                    {card.title.map((line, j) => (
                      <span key={j} className="block">
                        {j > 0 && ' '}
                        {line}
                      </span>
                    ))}
                  </h3>
                </div>
                <AdvantageIcon
                  icon={card.icon}
                  delay={0.2 + i * 0.15}
                  className={cn(
                    'mx-auto mt-[calc(var(--u)*60)] w-[max(150px,calc(var(--u)*220))] max-md:mt-[calc(var(--um)*48)] max-md:w-[calc(var(--um)*168)]',
                    card.icon === 'floating' && 'md:-translate-x-[calc(var(--u)*10)]',
                  )}
                />
                <div className="flex flex-1 items-end pb-[calc(var(--u)*24)] pt-[calc(var(--u)*60)] max-md:pb-[calc(var(--um)*18)] max-md:pt-[calc(var(--um)*45)]">
                  <p className="text-body leading-[1.3] max-md:text-[length:clamp(11px,calc(var(--um)*11.6),14px)] max-md:leading-[1.31] md:pr-[calc(var(--u)*18)]"
                  >
                    {card.body}
                  </p>
                </div>
                <Rule draw delay={0.25 + i * 0.12} />
              </li>
            )
          })}
        </ul>
      </Reveal>

      <Reveal className="mt-[calc(var(--u)*85)] flex items-center justify-center max-md:mt-[calc(var(--um)*50)] max-md:justify-between">
        <Button href={cta.href} className="max-md:min-w-[calc(var(--um)*158)]">
          {cta.label}
        </Button>
        <div className="-mr-[12px] flex md:hidden">
          <button
            type="button"
            aria-controls="advantage-cards"
            aria-label={prev}
            aria-disabled={index === 0 || undefined}
            onClick={() => index > 0 && go(index - 1)}
            className={arrowCls}
          >
            <Arrow direction="left" />
          </button>
          <button
            type="button"
            aria-controls="advantage-cards"
            aria-label={next}
            aria-disabled={index === cards.length - 1 || undefined}
            onClick={() => index < cards.length - 1 && go(index + 1)}
            className={arrowCls}
          >
            <Arrow />
          </button>
        </div>
      </Reveal>
    </>
  )
}
