import type { Metadata } from 'next'
import { notFound } from '@/content/site'
import Button from '@/components/ui/Button'
import Label from '@/components/bq/Label'
import Wordmark from '@/components/bq/Wordmark'

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'This page does not exist. Head back to Balmoral Quay Marina or enquire about a berth.',
  robots: { index: false },
}

/** 404: cream page, the wordmark, a short line and two buttons. */
export default function NotFound() {
  return (
    <section className="flex min-h-[90svh] flex-col justify-between gap-16 px-gutter pb-24 pt-10">
      <Wordmark variant="line" className="w-full text-navy max-md:hidden" />
      <Wordmark variant="stacked" className="w-full text-navy md:hidden" />
      <div>
        <Label>{notFound.label}</Label>
        <h1 className="mt-6 max-w-[22ch] text-h2">{notFound.title}</h1>
        <p className="mt-6 max-w-[48ch] text-lead">{notFound.body}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          {notFound.links.map((l) => (
            <Button key={l.href} href={l.href}>
              {l.label}
            </Button>
          ))}
        </div>
      </div>
    </section>
  )
}
