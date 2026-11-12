import { jsonLdString } from '@/lib/seo'

/** Structured data (schema.org JSON-LD), server-rendered into the HTML. */
export default function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />
}
