import type { Metadata, Viewport } from 'next'
import JsonLd from '@/components/seo/JsonLd'
import MotionReady from '@/components/motion/MotionReady'
import HashLinkScroll from '@/components/motion/HashLinkScroll'
import { seo, brand } from '@/content/site'
import { DEFAULT_OG_IMAGE, siteJsonLd } from '@/lib/seo'
import { fontVars } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(seo.url),
  title: { default: seo.defaultTitle, template: seo.titleTemplate },
  description: seo.description,
  applicationName: brand.name,
  keywords: seo.keywords,
  creator: brand.name,
  publisher: brand.name,
  category: 'travel',
  // staging / preview origins stay out of search results (seo.indexable)
  ...(seo.indexable ? {} : { robots: { index: false, follow: false } }),
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    type: 'website',
    siteName: brand.name,
    locale: seo.locale,
    title: seo.defaultTitle,
    description: seo.description,
    // no url here: pageMetadata sets og:url per page, so the 404 never claims to be the home page
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: { card: 'summary_large_image', title: seo.defaultTitle, description: seo.description, images: [{ url: DEFAULT_OG_IMAGE.url, alt: DEFAULT_OG_IMAGE.alt }] },
}

export const viewport: Viewport = {
  themeColor: seo.themeColor,
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

/**
 * Flags html[data-js] before first paint: every no-JS fallback in globals.css keys off its absence.
 * Failsafe: if the client bundles have not mounted <MotionReady/> (html[data-motion]) within 3s
 * (blocked or failed chunk, crash, very slow network), html[data-failsafe] un-hides every reveal.
 */
const JS_FLAG_SCRIPT =
  "(function(d){d.setAttribute('data-js','1');setTimeout(function(){if(!d.hasAttribute('data-motion'))d.setAttribute('data-failsafe','')},3000)})(document.documentElement)"

/**
 * Shell: a skip link · <main id="main"> (the one-page site: hero → … → footer enquiry, all in
 * src/app/page.tsx). No header bar: the hero carries the wordmark. Light theme only.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG_SCRIPT }} />
        <JsonLd data={siteJsonLd()} />
      </head>
      <body className="relative flex min-h-screen flex-col bg-cream font-sans text-body text-navy antialiased">
        <MotionReady />
        <HashLinkScroll />
        <a
          href="#main"
          className="fixed left-gutter top-3 z-skip -translate-y-[200%] bg-navy px-4 py-3 text-body text-white focus:translate-y-0"
        >
          Skip to content
        </a>
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
      </body>
    </html>
  )
}
