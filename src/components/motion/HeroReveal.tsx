'use client'

import Image from 'next/image'
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import { isReducedMotion } from '@/lib/media'
import type { ImageAsset } from '@/content/images'

/**
 * Hero sequence ("Image loads first" → "Type second with smooth ease in loading"),
 * the house hero sequence.
 *
 * <HeroReveal> is the root: it sets `data-hero` and, once its <HeroVideo> (or <HeroImage>) can
 * paint (or after a 1.2s safety timeout, or at once under reduced motion), `data-shown`. CSS in
 * globals.css then:
 *  - fades the [data-hero-media] wrapper in from opacity 0 / scale 1.04 over 1.1s, and
 *  - fades + rises every `.rise` descendant (the type), each with its own delay (--rd), so type
 *    starts ~0.6s in, when the image is ~60% there (see HeroLines / heroDelay).
 * Without JS everything is visible. Use one HeroReveal per page, at the top.
 *
 *   <HeroReveal as="section" className="relative h-[100svh]">
 *     <HeroVideo src="/video/hero.mp4" poster={images.heroPoster} className="absolute inset-0" />
 *     <HeroLines title={['Geelong’s better boating experience']} />
 *   </HeroReveal>
 */

const Ctx = createContext<() => void>(() => {})

type RootProps = HTMLAttributes<HTMLElement> & { as?: 'section' | 'div' | 'header'; children?: ReactNode }

export function HeroReveal({ as = 'section', children, ...rest }: RootProps) {
  const ref = useRef<HTMLElement>(null)
  const show = useCallback(() => ref.current?.setAttribute('data-shown', ''), [])
  useEffect(() => {
    if (isReducedMotion()) {
      show()
      return
    }
    // safety net: a slow or failed image never holds the type back for long
    const t = window.setTimeout(show, 1200)
    return () => window.clearTimeout(t)
  }, [show])
  return createElement(as, { ref, 'data-hero': '', ...rest }, <Ctx.Provider value={show}>{children}</Ctx.Provider>)
}

type ImageProps = {
  image: ImageAsset
  /** next/image sizes, e.g. '100vw' (full bleed) or '(min-width: 768px) 50vw, 100vw' (split) */
  sizes: string
  /** wrapper classes: position/size the box (the image fills it, object-cover) */
  className?: string
  /** override the image's object-position (defaults to image.position; phones: image.mobilePosition) */
  position?: string
  /** a translucent overlay over the photo, e.g. 'bg-black/20' (home, phones) */
  overlayClassName?: string
  /** defaults to true: heroes are the LCP image */
  priority?: boolean
}

/** The hero photo: fills its wrapper (object-cover), fades/scales in when loaded, then cues the type. */
export function HeroImage({ image, sizes, className, position, overlayClassName, priority = true }: ImageProps) {
  const ready = useContext(Ctx)
  const desktop = position ?? image.position ?? '50% 50%'
  const vars = { '--op-d': desktop, '--op-m': image.mobilePosition ?? desktop } as CSSProperties
  return (
    <div className={cn('overflow-hidden [--op:var(--op-d)] max-md:[--op:var(--op-m)]', className)} style={vars}>
      <div data-hero-media className="relative h-full w-full">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          quality={82}
          onLoad={ready}
          onError={ready}
          className="object-cover"
          style={{ objectPosition: 'var(--op)' }}
        />
        {overlayClassName && <div aria-hidden className={cn('absolute inset-0', overlayClassName)} />}
      </div>
    </div>
  )
}

type VideoProps = {
  /** mp4 source, e.g. '/video/hero.mp4' */
  src: string
  /** first frame / fallback still (also what reduced-motion visitors see) */
  poster: ImageAsset
  /**
   * seconds into the film to open on, and to loop back to (the footage before it never plays).
   * The poster should be this same frame so nothing flashes before the video paints.
   */
  start?: number
  /** wrapper classes: position/size the box (the video fills it, object-cover) */
  className?: string
  /** a translucent overlay over the footage for legibility, e.g. 'bg-black/15' */
  overlayClassName?: string
}

/**
 * The hero film: muted, looping, inline autoplay over its poster, fades/scales in (data-hero-media)
 * as soon as it can paint, then cues the type. Under prefers-reduced-motion it stays paused on the
 * poster frame. Decorative (aria-hidden): the hero's text carries the meaning.
 */
export function HeroVideo({ src, poster, start = 0, className, overlayClassName }: VideoProps) {
  const ready = useContext(Ctx)
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    // with a start offset the native `loop` would rewind to 0, so loop by hand back to `start`;
    // the #t= media fragment on the src already opens there, this covers any browser that ignores it
    const toStart = () => {
      if (start > 0 && v.currentTime < start - 0.1) v.currentTime = start
    }
    const loopToStart = () => {
      v.currentTime = start
      v.play().catch(() => {})
    }
    if (start > 0) {
      if (v.readyState >= 1) toStart()
      v.addEventListener('loadedmetadata', toStart)
      v.addEventListener('ended', loopToStart)
    }
    const cleanup = () => {
      v.removeEventListener('loadedmetadata', toStart)
      v.removeEventListener('ended', loopToStart)
    }
    if (isReducedMotion()) {
      v.removeAttribute('autoplay')
      v.pause()
      ready()
      return cleanup
    }
    if (v.readyState >= 2) ready()
    // autoplay can be refused (low-power mode): try once more, the poster stays otherwise
    v.play().catch(() => {})
    return cleanup
  }, [ready, start])
  return (
    <div aria-hidden className={cn('overflow-hidden', className)}>
      <div data-hero-media className="relative h-full w-full">
        <Image src={poster.src} alt="" fill sizes="100vw" priority quality={80} onLoad={ready} className="object-cover" style={{ objectPosition: poster.position ?? '50% 50%' }} />
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: poster.position ?? '50% 50%' }}
          src={start > 0 ? `${src}#t=${start}` : src}
          poster={poster.src}
          autoPlay
          muted
          loop={start <= 0}
          playsInline
          preload="metadata"
          onLoadedData={ready}
          tabIndex={-1}
        />
        {overlayClassName && <div className={cn('absolute inset-0', overlayClassName)} />}
      </div>
    </div>
  )
}
