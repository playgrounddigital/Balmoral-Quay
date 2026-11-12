import type { Metadata } from 'next'
import { address, berths, brand, contactDetails, people, seo } from '@/content/site'

/** absolute URL on the canonical origin */
export const absUrl = (path = '/') => (path === '/' ? `${seo.url}/` : `${seo.url}${path.startsWith('/') ? path : `/${path}`}`)

/**
 * the root OG card (src/app/opengraph-image.tsx), reused wherever a page has no image of its own.
 * A fixed URL loses the content hash Next gives file-convention images, so social caches would keep
 * an old card: bump OG_VERSION whenever the card changes.
 */
const OG_VERSION = '1'
export const DEFAULT_OG_IMAGE = { url: `/opengraph-image?v=${OG_VERSION}`, width: 1200, height: 630, alt: seo.ogImageAlt, type: 'image/png' }

type PageMeta = {
  /** <title> segment (the layout template adds " · Balmoral Quay Marina") */
  title: string
  description: string
  /** canonical path, e.g. '/' */
  path: string
  /** true: `title` is used as is, without the template (home) */
  absolute?: boolean
  images?: { url: string; width?: number; height?: number; alt: string; type?: string }[]
  type?: 'website' | 'article'
}

/**
 * One page's metadata: <title>, description, canonical, and complete Open Graph / Twitter objects.
 * Next merges metadata shallowly, so every page sets the whole openGraph and twitter objects here
 * (otherwise they inherit the home text, or lose og:site_name / og:type / the image).
 */
export function pageMetadata({ title, description, path, absolute, images, type = 'website' }: PageMeta): Metadata {
  const fullTitle = absolute ? title : seo.titleTemplate.replace('%s', title)
  const imgs = images && images.length ? images : [DEFAULT_OG_IMAGE]
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: brand.name,
      locale: seo.locale,
      title: fullTitle,
      description,
      url: path,
      images: imgs,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: imgs.map((i) => ({ url: i.url, alt: i.alt })),
    },
  }
}

/** JSON for a <script type="application/ld+json">, with '<' escaped so it can't close the tag */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

const ORG_ID = `${seo.url}/#marina`
const SITE_ID = `${seo.url}/#website`

/**
 * Site-wide graph, in the root layout: the business as LocalBusiness + Marina (schema.org Marina is
 * a CivicStructure; LocalBusiness carries the opening hours and contact), and the WebSite. Only facts
 * from the design: address, hours, phone, email, managers.
 */
export function siteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['LocalBusiness', 'Marina'],
        '@id': ORG_ID,
        name: brand.name,
        alternateName: seo.alternateNames,
        url: absUrl('/'),
        logo: absUrl('/icon.svg'),
        image: absUrl(DEFAULT_OG_IMAGE.url),
        description: seo.description,
        telephone: people.allan.phoneIntl,
        email: contactDetails.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: address.street,
          addressLocality: address.locality,
          addressRegion: address.region,
          postalCode: address.postcode,
          addressCountry: address.country,
        },
        geo: { '@type': 'GeoCoordinates', latitude: address.geo.latitude, longitude: address.geo.longitude },
        hasMap: address.mapsHref,
        areaServed: [
          { '@type': 'City', name: 'Geelong' },
          { '@type': 'Place', name: 'Corio Bay' },
        ],
        openingHoursSpecification: [
          { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '13:00' },
          { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday'], opens: '10:00', closes: '12:00' },
        ],
        amenityFeature: berths.features.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
        employee: [
          { '@type': 'Person', name: people.allan.name, jobTitle: 'Certified Marina Manager', telephone: people.allan.phoneIntl },
          { '@type': 'Person', name: people.ronetta.name, telephone: people.ronetta.phoneIntl },
        ],
        ...(seo.sameAs.length ? { sameAs: seo.sameAs } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': SITE_ID,
        name: brand.name,
        alternateName: seo.alternateNames,
        url: absUrl('/'),
        description: seo.description,
        inLanguage: 'en-AU',
        publisher: { '@id': ORG_ID },
      },
    ],
  }
}
