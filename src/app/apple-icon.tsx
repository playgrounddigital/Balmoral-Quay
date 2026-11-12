import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** Home-screen icon: the BQ badge (white ring, B over the looped Q) on navy. */
const BADGE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="180" height="180"><rect width="64" height="64" fill="#022032"/><g fill="none" stroke="#fff" stroke-width="2.6"><ellipse cx="32" cy="32" rx="19" ry="23"/><path d="M27 14v16M30 15.3h3.6a3.5 3.5 0 0 1 0 7h-3.6M30 22.3h4.3a3.7 3.7 0 0 1 0 7.4h-4.3"/><path d="M26.6 46.6a7.6 7.6 0 1 1 10.3-1.6"/><path d="M29.5 46.4a3 3 0 1 1 4.6-1.4c-.4 1.8.8 3.3 3.8 3.4" stroke-width="2"/></g></svg>`

export default function AppleIcon() {
  const src = `data:image/svg+xml;base64,${Buffer.from(BADGE).toString('base64')}`
  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} width={180} height={180} alt="" />
    ),
    { ...size },
  )
}
