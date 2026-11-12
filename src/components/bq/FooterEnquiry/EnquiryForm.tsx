'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { cn } from '@/lib/cn'
import { berths, enquiry, vesselLengths } from '@/content/site'
import { requestEnquiry, useEnquiryRequest } from '@/lib/enquire'
import Button from '@/components/ui/Button'
import UnderlineField from '@/components/ui/UnderlineField'
import { EMAIL_RE, useFormPost } from '@/components/ui/useFormPost'

type Key = 'firstName' | 'lastName' | 'phone' | 'email' | 'vesselLength' | 'message'
type Errors = Partial<Record<Key, string | null>>
const REQUIRED: Key[] = ['firstName', 'lastName', 'phone', 'email']

/** same rule as /api/contact: digits, spaces, + ( ) - . only, 6–20 digits */
const isPhone = (s: string) => {
  const digits = s.match(/\d/g)?.length ?? 0
  return /^[+()\d\s.-]+$/.test(s) && digits >= 6 && digits <= 20
}

/**
 * Footer enquiry form → POST /api/contact
 *   { firstName, lastName, phone, email, vesselLength, berth, message, subscribe, website (honeypot) }
 * Underline fields as designed (FIRST NAME, LAST NAME, PHONE, EMAIL, VESSEL LENGTH ↓), the
 * mailing-list checkbox (sent as subscribe=yes in the same request; the API notes it in the email),
 * white "Submit →". On submit the first invalid field gets focus and an inline message.
 * The berth map hands over a berth (and a prefilled message) via requestEnquiry / bq:enquire: the
 * berth is noted above the fields (with "Clear selection", which tells the map too), and a
 * prefilled message reveals an editable Message line. A new berth only replaces the message while
 * it is empty or still the previous berth's prefilled line, so the visitor's own text survives. Success replaces the fields with a
 * focused status note. Without JS the form posts natively (method/action) and the API answers with
 * a small page.
 *
 * Every visible block carries data-reveal-item, so the footer's SectionReveal staggers it in.
 */
export default function EnquiryForm({ className }: { className?: string }) {
  const uid = useId()
  const fid = (k: string) => `${uid}-${k}`
  const [data, setData] = useState<Record<Key, string>>({ firstName: '', lastName: '', phone: '', email: '', vesselLength: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [berth, setBerth] = useState<string | null>(null)
  const [subscribe, setSubscribe] = useState(false)
  const [website, setWebsite] = useState('')
  const { send, sending, sent, error } = useFormPost(enquiry.endpoint)
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (sent) doneRef.current?.focus()
  }, [sent])

  useEnquiryRequest((r) => {
    const prev = berth
    if (r.berth !== undefined) setBerth(r.berth || null)
    setData((d) => {
      // the message is still ours to replace while it is empty or the previous berth's prefill
      const untouched = !d.message.trim() || (prev !== null && d.message === berths.berthMessage(prev))
      let message = d.message
      if (r.message !== undefined && untouched) message = r.message
      else if (r.berth === '' && untouched) message = ''
      return {
        ...d,
        message,
        ...(r.vesselLength && (vesselLengths as readonly string[]).includes(r.vesselLength) ? { vesselLength: r.vesselLength } : {}),
      }
    })
  })

  const update = (k: Key) => (v: string) => {
    setData((d) => ({ ...d, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: null }))
  }

  /** clears here and on the map (both listen to bq:enquire); drops the prefilled line unless rewritten */
  const clearBerth = () => requestEnquiry({ berth: '' }, { scroll: false })

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    const v = (k: Key) => data[k].trim()
    const next: Errors = {}
    for (const k of REQUIRED) next[k] = v(k) ? null : enquiry.errors.required
    if (!next.email && !EMAIL_RE.test(v('email'))) next.email = enquiry.errors.email
    if (!next.phone && !isPhone(v('phone'))) next.phone = enquiry.errors.phone
    setErrors(next)
    const firstBad = REQUIRED.find((k) => next[k])
    if (firstBad) {
      document.getElementById(fid(firstBad))?.focus()
      return
    }
    await send(
      {
        firstName: v('firstName'),
        lastName: v('lastName'),
        phone: v('phone'),
        email: v('email'),
        vesselLength: data.vesselLength,
        berth: berth ?? '',
        message: v('message'),
        subscribe: subscribe ? 'yes' : '',
        website,
      },
      enquiry.errors,
    )
  }

  const titleId = fid('title')
  const title = (
    <h2 id={titleId} data-reveal-item className="text-form-title text-white">
      <span className="max-md:hidden">{enquiry.title}</span>
      <span className="md:hidden">{enquiry.titleMobile}</span>
    </h2>
  )

  if (sent) {
    return (
      <div className={className}>
        {title}
        <div ref={doneRef} tabIndex={-1} role="status" className="mt-[max(20px,calc(var(--u)*32))] max-w-[calc(var(--u)*440)] text-body text-white outline-none max-md:mt-[calc(var(--um)*30)] max-md:max-w-none">
          {enquiry.success}
        </div>
      </div>
    )
  }

  const field = (k: Exclude<Key, 'message' | 'vesselLength'>, extra: Partial<Parameters<typeof UnderlineField>[0]> = {}) => (
    <UnderlineField
      id={fid(k)}
      name={k}
      label={enquiry.fields[k]}
      value={data[k]}
      onChange={update(k)}
      error={errors[k]}
      readOnly={sending}
      // design: 11px placeholders on phones (typed text stays 16px so iOS doesn't zoom)
      className="max-md:[&_input::placeholder]:text-field"
      {...extra}
    />
  )

  return (
    <div className={className}>
      {title}
      {/* method + action: without JS (or before hydration) the browser posts natively, never a GET */}
      <form
        method="post"
        action={enquiry.endpoint}
        noValidate
        onSubmit={onSubmit}
        aria-labelledby={titleId}
        aria-busy={sending || undefined}
        className="mt-[max(20px,calc(var(--u)*32))] max-md:mt-[calc(var(--um)*37)]"
      >
        {/* honeypot: hidden from people, bots fill it; the API drops the enquiry */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={fid('website')}>Website</label>
          <input id={fid('website')} name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
        <input type="hidden" name="berth" value={berth ?? ''} />

        {berth && (
          <p className="mb-[max(14px,calc(var(--u)*18))] flex flex-wrap items-baseline gap-x-4 gap-y-1 text-field font-bold uppercase text-white max-md:mb-4">
            <span aria-live="polite">{berths.selected(berth)}</span>
            <button type="button" onClick={clearBerth} className="u-link text-fine font-normal normal-case text-white/80 hover:text-white">
              {berths.clear}
            </button>
          </p>
        )}

        <div className="grid gap-y-[max(16px,calc(var(--u)*20))] max-md:gap-y-[calc(var(--um)*24)]">
          <div data-reveal-item>{field('firstName', { autoComplete: 'given-name' })}</div>
          <div data-reveal-item>{field('lastName', { autoComplete: 'family-name' })}</div>
          <div data-reveal-item>{field('phone', { type: 'tel', autoComplete: 'tel' })}</div>
          <div data-reveal-item>{field('email', { type: 'email', autoComplete: 'email' })}</div>
          <div data-reveal-item>
            <UnderlineField
              id={fid('vesselLength')}
              name="vesselLength"
              label={enquiry.fields.vesselLength}
              value={data.vesselLength}
              onChange={update('vesselLength')}
              options={vesselLengths}
              required={false}
              readOnly={sending}
              className={cn(!data.vesselLength && 'max-md:[&_select]:text-field')}
            />
          </div>
          {(data.message || berth) && (
            <UnderlineField
              id={fid('message')}
              name="message"
              label={enquiry.fields.message}
              value={data.message}
              onChange={update('message')}
              multiline
              required={false}
              readOnly={sending}
              className="max-md:[&_textarea::placeholder]:text-field"
            />
          )}
        </div>

        <label data-reveal-item className="mt-[max(16px,calc(var(--u)*21))] flex cursor-pointer items-start gap-[max(14px,calc(var(--u)*17))] text-fine text-white max-md:mt-[calc(var(--um)*36)] max-md:gap-4">
          <span className="relative mt-[0.05em] grid shrink-0 place-items-center">
            <input
              type="checkbox"
              name="subscribe"
              value="yes"
              checked={subscribe}
              onChange={(e) => !sending && setSubscribe(e.target.checked)}
              className="peer h-[max(16px,calc(var(--u)*16))] w-[max(16px,calc(var(--u)*16))] cursor-pointer appearance-none rounded-[2px] border-[1.5px] border-white bg-transparent transition-colors duration-hover ease-out checked:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            />
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute h-[70%] w-[70%] text-navy opacity-0 transition-opacity duration-hover ease-out peer-checked:opacity-100"
            >
              <path d="M3 8.5l3.2 3L13 4.5" />
            </svg>
          </span>
          <span className="leading-[1.35]">
            {enquiry.subscribe}
            <br />
            {enquiry.consent}
          </span>
        </label>

        <div data-reveal-item className="mt-[max(24px,calc(var(--u)*34))] flex flex-wrap items-center gap-x-6 gap-y-3 max-md:mt-[calc(var(--um)*39)]">
          {/* aria-disabled, not disabled: a disabled button drops keyboard focus to <body> (onSubmit guards re-sends) */}
          <Button type="submit" variant="white" aria-disabled={sending || undefined} className="max-md:h-[34px] max-md:px-5 max-md:text-[15px]">
            {sending ? enquiry.sending : enquiry.submit}
          </Button>
          <p role="alert" className="text-fine text-error-on-navy empty:hidden">
            {error}
          </p>
        </div>
      </form>
    </div>
  )
}
