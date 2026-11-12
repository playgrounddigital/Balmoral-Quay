import { ImageResponse } from 'next/og'
import { brand, hero, seo } from '@/content/site'
import { WORDMARK_LINE_RATIO, wordmarkSvgString } from '@/components/bq/Wordmark'

export const alt = seo.ogImageAlt
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/**
 * OG card: navy ground (the footer), the BALMORAL QUAY wordmark (drawn SVG, white), MARINA, and
 * the hero line. Text uses next/og's bundled sans (no font fetch at build time).
 */
export default async function OpengraphImage() {
  const w = 1056
  const wordmark = `data:image/svg+xml;base64,${Buffer.from(wordmarkSvgString('#ffffff')).toString('base64')}`
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#022032',
          color: '#FFFFFF',
          padding: '72px 72px 64px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={wordmark} width={w} height={Math.round(w / WORDMARK_LINE_RATIO)} alt={brand.name} />
          <div style={{ display: 'flex', marginTop: 28, fontSize: 30, letterSpacing: '0.35em' }}>MARINA</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 52, lineHeight: 1.15, letterSpacing: '-0.01em' }}>{hero.tagline}</div>
          <div style={{ display: 'flex', width: 120, height: 2, background: '#EADFD4', marginTop: 32, marginBottom: 20 }} />
          <div style={{ display: 'flex', fontSize: 26, color: '#EADFD4' }}>Floating marina berths · Corio Bay, Geelong</div>
        </div>
      </div>
    ),
    { ...size },
  )
}
