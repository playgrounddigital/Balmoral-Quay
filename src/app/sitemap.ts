import type { MetadataRoute } from 'next'
import { absUrl } from '@/lib/seo'

/**
 * /sitemap.xml: the routes, absolute URLs on the canonical origin. No lastModified: a
 * build-time stamp would change on every deploy whether or not the copy did.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absUrl('/'), changeFrequency: 'monthly', priority: 1 },
    { url: absUrl('/privacy'), changeFrequency: 'yearly', priority: 0.3 },
  ]
}
