import type { MetadataRoute } from 'next'
import { brand, seo } from '@/content/site'

/** /manifest.webmanifest: cream ground and theme (seo.themeColor, as viewport.themeColor). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.short,
    description: seo.description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#EADFD4',
    theme_color: seo.themeColor,
    lang: 'en-AU',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any', purpose: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180', purpose: 'any' },
    ],
  }
}
