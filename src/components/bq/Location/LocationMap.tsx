'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useShowOnce } from '@/components/motion/useInView'
import Wordmark from '@/components/bq/Wordmark'
import type { ImageAsset } from '@/content/images'
import { cn } from '@/lib/cn'

/* Minimal typings for the slice of the Maps JavaScript API used here (no @types/google.maps dep). */
type LatLng = { lat: number; lng: number }
type GMap = { getDiv(): HTMLElement }
type Projection = { fromLatLngToDivPixel(p: unknown): { x: number; y: number } | null }
type OverlayCtor = new () => {
  setMap(m: GMap | null): void
  getPanes(): { overlayMouseTarget: HTMLElement } | null
  getProjection(): Projection
  onAdd?(): void
  draw?(): void
  onRemove?(): void
}
type Maps = {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GMap
  LatLng: new (lat: number, lng: number) => unknown
  OverlayView: OverlayCtor
  ControlPosition: Record<string, number>
  event: { addListenerOnce(o: unknown, e: string, fn: () => void): void }
}
declare global {
  interface Window {
    google?: { maps: Maps }
    __bqMapsReady?: () => void
  }
}

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

/**
 * The design's warm, quiet street map: cream land, greige water, white roads, soft brown labels,
 * no POIs or transit (colours sampled from the Figma map export).
 */
const MAP_STYLES = [
  { elementType: 'geometry', stylers: [{ color: '#f7ede1' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7d7166' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f7ede1' }, { weight: 3 }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ visibility: 'on' }, { color: '#e2d8cc' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry', stylers: [{ color: '#f3e8da' }] },
  { featureType: 'road', elementType: 'geometry.fill', stylers: [{ color: '#fdfcf8' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#e9dccb' }] },
  { featureType: 'road.highway', elementType: 'geometry.fill', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#ddd0bf' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#dbd1c5' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#a59a8f' }] },
  { featureType: 'water', elementType: 'labels.text.stroke', stylers: [{ color: '#dbd1c5' }] },
]

let loader: Promise<Maps> | null = null
function loadMaps(key: string): Promise<Maps> {
  if (window.google?.maps?.Map) return Promise.resolve(window.google.maps)
  if (loader) return loader
  loader = new Promise<Maps>((resolve, reject) => {
    window.__bqMapsReady = () => (window.google ? resolve(window.google.maps) : reject(new Error('maps')))
    const s = document.createElement('script')
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=__bqMapsReady`
    s.async = true
    s.onerror = () => {
      loader = null
      reject(new Error('Google Maps failed to load'))
    }
    document.head.appendChild(s)
  })
  return loader
}

type Props = {
  /** the marina, where the badge points */
  position: LatLng
  /** Google Maps link for the badge (and the no-JS / no-key fallback) */
  href: string
  label: string
  /** shown until the live map has painted its tiles, and kept if it can't load */
  fallback: ImageAsset
  delay?: number
  className?: string
}

/**
 * Live Google map, styled to the design (Location section). Same reveal as ImageReveal: the frame
 * un-clips bottom → top once in view. The Maps script loads only when the frame nears the viewport;
 * until its tiles paint (or if there's no key / it fails) the static map image shows instead, so the
 * section never looks empty. The BALMORAL QUAY MARINA badge is an HTML overlay sitting just east of
 * the marina over the water, as in the design, and links out to Google Maps. Gestures are
 * 'cooperative' so the map never hijacks page scrolling.
 */
export default function LocationMap({ position, href, label, fallback, delay = 0, className }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLAnchorElement>(null)
  const [ready, setReady] = useState(false)
  useShowOnce(frameRef)

  useEffect(() => {
    const frame = frameRef.current
    const el = mapRef.current
    const badge = badgeRef.current
    if (!KEY || !frame || !el || !badge) return
    let cancelled = false
    let overlay: InstanceType<OverlayCtor> | null = null

    const init = (maps: Maps) => {
      if (cancelled) return
      const map = new maps.Map(el, {
        // centred a little east of the marina so the badge has water to sit on
        center: { lat: position.lat + 0.0003, lng: position.lng + 0.001 },
        zoom: 16,
        styles: MAP_STYLES,
        disableDefaultUI: true,
        zoomControl: true,
        zoomControlOptions: { position: maps.ControlPosition.RIGHT_BOTTOM },
        fullscreenControl: true,
        fullscreenControlOptions: { position: maps.ControlPosition.TOP_RIGHT },
        gestureHandling: 'cooperative',
        clickableIcons: false,
        keyboardShortcuts: true,
        backgroundColor: '#dbd1c5',
      })
      const at = new maps.LatLng(position.lat, position.lng)

      class Badge extends maps.OverlayView {
        onAdd() {
          badge!.hidden = false
          this.getPanes()?.overlayMouseTarget.appendChild(badge!)
        }
        draw() {
          const p = this.getProjection().fromLatLngToDivPixel(at)
          if (p) badge!.style.transform = `translate(${p.x}px, ${p.y}px)`
        }
        onRemove() {
          badge!.hidden = true
          frame?.appendChild(badge!)
        }
      }
      overlay = new Badge()
      overlay.setMap(map)
      maps.event.addListenerOnce(map, 'tilesloaded', () => !cancelled && setReady(true))
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        loadMaps(KEY)
          .then(init)
          .catch(() => {}) // keep the static map
      },
      { rootMargin: '400px 0px' },
    )
    io.observe(frame)
    return () => {
      cancelled = true
      io.disconnect()
      overlay?.setMap(null)
    }
  }, [position.lat, position.lng])

  return (
    <div ref={frameRef} className={cn('relative overflow-hidden', className)}>
      <div
        data-img-reveal
        className="absolute inset-0 overflow-hidden bg-[#dbd1c5]"
        style={{ '--rd': `${Math.round(delay * 1000)}ms` } as CSSProperties}
      >
        <div data-img-inner className="relative h-full w-full">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            tabIndex={ready ? -1 : 0}
            className={cn(
              'absolute inset-0 transition-opacity duration-reveal focus-visible:outline-offset-[-4px]',
              ready && 'pointer-events-none opacity-0',
            )}
          >
            <Image
              src={fallback.src}
              alt={fallback.alt}
              fill
              sizes="(min-width: 768px) 63vw, 90vw"
              className="object-cover max-md:![object-position:86%_50%]"
              style={{ objectPosition: fallback.position ?? '50% 50%' }}
            />
          </a>
          <div
            ref={mapRef}
            role="region"
            aria-label="Map of Balmoral Quay Marina, Rippleside"
            className={cn('absolute inset-0 transition-opacity duration-reveal', !ready && 'pointer-events-none opacity-0')}
          />
        </div>
      </div>

      {/* moved into the map's overlay pane once the map is up; its top-left corner is the marina */}
      <a
        ref={badgeRef}
        hidden
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${label} (opens in a new tab)`}
        className="absolute left-0 top-0 block cursor-pointer"
      >
        <span className="absolute left-[18px] top-[-30px] block whitespace-nowrap rounded-[3px] bg-navy px-[12px] py-[9px] text-white shadow-[0_2px_10px_rgba(2,32,50,0.25)] transition-transform duration-hover hover:scale-[1.04]">
          <Wordmark variant="lockup" decorative className="block w-[max(118px,calc(var(--u)*150))]" />
        </span>
        <span className="absolute left-[-5px] top-[-5px] block size-[10px] rounded-full border-2 border-white bg-navy" />
      </a>
    </div>
  )
}
