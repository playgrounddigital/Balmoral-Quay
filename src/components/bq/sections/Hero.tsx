import type { CSSProperties } from 'react'
import { HeroReveal, HeroVideo } from '@/components/motion/HeroReveal'
import Wordmark, { MarinaMark } from '@/components/bq/Wordmark'
import ConditionsStrip from '@/components/bq/Hero/ConditionsStrip'
import styles from '@/components/bq/Hero/hero.module.css'
import Button from '@/components/ui/Button'
import { hero } from '@/content/site'
import { images } from '@/content/images'
import { cn } from '@/lib/cn'

/** `.rise` delay (ms). The wordmark letters run 0.4s → 0.84s (hero.module.css), then these follow. */
const rd = (ms: number) => ({ '--rd': `${ms}ms` }) as CSSProperties

/**
 * 1. Conditions strip + hero film (Desktop.png 0–1024, Mobile.png 0–812): one viewport tall.
 *
 * Sequence (the house HeroReveal): the film fades in from scale 1.04 (1.1s) as soon as
 * it can paint; the drawn BALMORAL QUAY letters rise in one by one from 0.4s (40ms apart), then
 * MARINA, the tagline line by line and the Enquire button. The visual wordmark is decorative; the
 * H1 is visually hidden text. Film: muted, looping, inline autoplay over its poster; under
 * reduced motion it stays on the poster and everything simply fades.
 */
export default function Hero() {
  return (
    <HeroReveal
      as="section"
      aria-labelledby="hero-title"
      className="on-photo relative flex h-[100svh] min-h-[560px] flex-col bg-navy max-md:min-h-[540px]"
    >
      <ConditionsStrip />

      <div className="relative flex flex-1 flex-col justify-between overflow-hidden text-white">
        <HeroVideo
          src={hero.video.src}
          start={hero.video.start}
          poster={images.heroPoster}
          className="absolute inset-0"
          overlayClassName="bg-gradient-to-b from-black/10 via-transparent via-45% to-black/30"
        />

        {/* wordmark + MARINA */}
        <div className="relative px-gutter pt-[calc(var(--u)*43)] max-md:pt-[calc(var(--um)*34)]">
          <h1 id="hero-title" className="sr-only">
            {hero.title}
          </h1>
          <Wordmark variant="line" decorative className={cn(styles.letters, 'w-full max-md:hidden')} />
          <Wordmark variant="stacked" decorative className={cn(styles.letters, 'mx-auto w-full max-w-[520px] md:hidden')} />
          <div className="rise" style={rd(900)}>
            <MarinaMark className="mx-auto mt-[calc(var(--u)*47)] w-[max(84px,calc(var(--u)*120))] max-md:mt-[calc(var(--um)*18)] max-md:w-[calc(var(--um)*92)]" />
          </div>
        </div>

        {/* tagline + CTA, bottom left */}
        <div className="relative px-gutter pb-[calc(var(--u)*40)] max-md:pb-[calc(var(--um)*40)]">
          <p className="text-display font-normal max-md:leading-[1.2] max-md:tracking-[-0.01em]">
            {hero.taglineLines.map((line, i) => (
              <span key={line}>
                {i > 0 && ' '}
                <span className="rise md:inline-block" style={rd(1000 + i * 100)}>
                  {line}
                </span>
              </span>
            ))}
          </p>
          <div className="rise mt-[calc(var(--u)*34)] max-md:mt-[calc(var(--um)*24)]" style={rd(1250)}>
            <Button href={hero.cta.href} variant="white" className="max-md:min-w-[calc(var(--um)*148)]">
              {hero.cta.label}
            </Button>
          </div>
        </div>
      </div>
    </HeroReveal>
  )
}
