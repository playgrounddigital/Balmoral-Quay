/**
 * Every photo the site uses, with intrinsic size and alt text. Files are optimised JPGs in
 * public/images; next/image serves AVIF/WebP at the right width. `position` is the design's
 * object-position crop.
 */

export type ImageAsset = {
  src: string
  width: number
  height: number
  alt: string
  /** CSS object-position matching the design crop */
  position?: string
  /** a different object-position on phones (< 768px), where the box has another aspect ratio */
  mobilePosition?: string
}

export const images = {
  /** Hero film poster: the frame the film opens on (hero.video.start, 11.1s), two boats heading out across dark blue water */
  heroPoster: {
    src: '/images/home/hero-poster.jpg',
    width: 1906,
    height: 1072,
    alt: 'Aerial view of two boats carving white wakes across deep blue water',
    position: '50% 50%',
  },
  /** "Get on the water": aerial of the marina, Rippleside and Corio Bay toward Geelong */
  getOnTheWater: {
    src: '/images/home/get-on-the-water.jpg',
    width: 1360,
    height: 837,
    alt: 'Aerial view of Balmoral Quay Marina’s pontoons on Corio Bay, with Geelong on the horizon',
    position: '50% 50%',
    mobilePosition: '55% 50%',
  },
  /** Full-bleed boat wake (the BQ MARINA badge is baked into the photo) */
  boatWake: {
    src: '/images/home/boat-wake.jpg',
    width: 1440,
    height: 788,
    alt: 'The wake behind an outboard motor boat, with the Balmoral Quay Marina badge',
    position: '50% 50%',
  },
  /** Static street map with the Balmoral Quay marker (links to Google Maps) */
  map: {
    src: '/images/home/map.jpg',
    width: 850,
    height: 484,
    alt: 'Map of Rippleside, Geelong, showing Balmoral Quay Marina at the end of Liverpool Street',
    position: '50% 50%',
  },
} satisfies Record<string, ImageAsset>
