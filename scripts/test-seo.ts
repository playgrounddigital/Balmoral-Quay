/**
 * SEO test (`npm run test:seo`): title / description limits, the page-metadata helper, the sitemap
 * (the one route, absolute URL), robots.txt, the manifest, and the JSON-LD graph (valid JSON, '<'
 * escaped, a LocalBusiness + Marina in Rippleside with opening hours, no invented sameAs).
 */
import { seo } from '../src/content/site'
import { absUrl, jsonLdString, pageMetadata, siteJsonLd } from '../src/lib/seo'
import sitemap from '../src/app/sitemap'
import robots from '../src/app/robots'
import manifest from '../src/app/manifest'

let failed = 0
let passed = 0
function ok(cond: unknown, msg: string) {
  if (cond) passed++
  else {
    failed++
    console.error(`  FAIL ${msg}`)
  }
}

// ---------- titles and descriptions ----------
ok(seo.description.length <= 160 && seo.description.length >= 70, `home description 70-160 chars (${seo.description.length})`)
ok(seo.defaultTitle.length <= 65, `home title <= 65 chars (${seo.defaultTitle.length})`)

// ---------- page metadata helper ----------
const home = pageMetadata({ title: seo.defaultTitle, description: seo.description, path: '/', absolute: true })
ok(JSON.stringify(home.title) === JSON.stringify({ absolute: seo.defaultTitle }), 'home title is absolute')
ok(home.alternates?.canonical === '/', 'pageMetadata sets the canonical')
const og = home.openGraph as Record<string, unknown> | undefined
ok(og?.url === '/' && og?.siteName && og?.type === 'website', 'pageMetadata sets og:url, og:site_name and og:type')
ok(Array.isArray(og?.images) && (og?.images as unknown[]).length > 0, 'pageMetadata falls back to the root OG image')

// ---------- sitemap / robots / manifest ----------
const urls = sitemap().map((e) => e.url)
ok(urls.length === 1 && urls[0] === absUrl('/'), 'sitemap lists exactly the home page')
ok(urls.every((u) => u.startsWith(`${seo.url}/`)), 'sitemap URLs are absolute on the canonical origin')
const rb = robots()
if (seo.indexable) {
  ok(rb.sitemap === `${seo.url}/sitemap.xml`, 'robots points at the sitemap')
  const rules = Array.isArray(rb.rules) ? rb.rules : [rb.rules]
  ok(rules.some((r) => r.allow === '/' && ([] as string[]).concat(r.disallow ?? []).includes('/api/')), 'robots allows / and disallows /api/')
}
const mf = manifest()
ok(mf.name && mf.short_name && mf.background_color === '#EADFD4', 'manifest has names and the cream ground')

// ---------- JSON-LD ----------
const ld = siteJsonLd()
const str = jsonLdString(ld)
ok(!str.includes('<'), "JSON-LD escapes '<'")
ok(JSON.parse(str.replace(/\\u003c/g, '<')), 'JSON-LD is valid JSON')
const biz = ld['@graph'].find((n) => Array.isArray(n['@type']) && (n['@type'] as string[]).includes('Marina')) as Record<string, unknown> | undefined
ok(biz, 'graph has a Marina')
ok((biz?.address as { addressLocality?: string } | undefined)?.addressLocality === 'Rippleside', 'Marina is in Rippleside')
ok(Array.isArray(biz?.openingHoursSpecification) && (biz?.openingHoursSpecification as unknown[]).length === 2, 'Marina has opening hours')
ok(!('sameAs' in (biz ?? {})) || seo.sameAs.length > 0, 'no invented sameAs')

console.log(`${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
