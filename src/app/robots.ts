import type { MetadataRoute } from 'next'
import { seo } from '@/content/site'

/**
 * /robots.txt: everything crawlable except the API routes; points at the sitemap. On a staging
 * origin (NEXT_PUBLIC_SITE_URL other than production) nothing is crawlable.
 */
export default function robots(): MetadataRoute.Robots {
  if (!seo.indexable) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    sitemap: `${seo.url}/sitemap.xml`,
  }
}
