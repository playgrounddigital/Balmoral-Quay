import type { Metadata } from 'next'
import { contactDetails, privacyPage } from '@/content/site'
import Button from '@/components/ui/Button'
import Label from '@/components/bq/Label'
import Wordmark from '@/components/bq/Wordmark'

export const metadata: Metadata = {
  title: privacyPage.title,
  description: privacyPage.description,
  alternates: { canonical: '/privacy' },
}

/**
 * /privacy: a plain cream page describing what the enquiry form collects and how it is used.
 * The copy lives in content/site.ts (privacyPage) so the client can replace it with their own policy.
 */
export default function PrivacyPage() {
  return (
    <section className="px-gutter pb-24 pt-10 text-navy">
      <Wordmark variant="line" className="w-full text-navy max-md:hidden" />
      <Wordmark variant="stacked" className="w-full text-navy md:hidden" />
      <div className="mt-16 max-w-[68ch]">
        <Label>{privacyPage.label}</Label>
        <h1 className="mt-6 text-h2">{privacyPage.title}</h1>
        {privacyPage.sections.map((s) => (
          <div key={s.heading} className="mt-10">
            <h2 className="text-lead font-semibold">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="mt-3 text-body">
                {p}
              </p>
            ))}
          </div>
        ))}
        <p className="mt-10 text-body">
          {privacyPage.contactLead}{' '}
          <a href={`mailto:${contactDetails.email}`} className="u-link">
            {contactDetails.email}
          </a>
          .
        </p>
        <div className="mt-10">
          <Button href="/">{privacyPage.back}</Button>
        </div>
      </div>
    </section>
  )
}
