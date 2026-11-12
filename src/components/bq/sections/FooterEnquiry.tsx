import { cn } from '@/lib/cn'
import { enquiry, footer } from '@/content/site'
import SectionReveal from '@/components/motion/SectionReveal'
import Wordmark from '@/components/bq/Wordmark'
import Label from '@/components/bq/Label'
import Copyright from '@/components/bq/Copyright'
import SmartLink from '@/components/ui/SmartLink'
import EnquiryForm from '@/components/bq/FooterEnquiry/EnquiryForm'
import FacebookLink from '@/components/bq/FooterEnquiry/FacebookLink'

/**
 * 8. Navy footer + enquiry form (#enquire), Desktop.png y 6045–6625 / Mobile.png y 4848–5808.
 *
 * Desktop (1440): three columns from the 40px gutter: the BALMORAL / QUAY MARINA lockup (210 wide)
 * with the Facebook ring at the bottom | the form (x 385, 440 wide) ending on "Submit →" | from
 * x 960: STAFF blurb, CONTACT + VISIT (VISIT at x 1224), and the ©/rights/privacy bar at the bottom.
 * The columns stretch to one height, so the ring, Submit and the bar share one row.
 * Phones (375): stacked: lockup, form, STAFF, CONTACT | VISIT side by side, then one bar with the
 * ring and the fine print.
 *
 * Motion: one SectionReveal: each block (lockup, title, every field, checkbox, Submit, labels,
 * blurb, columns, bar) rises in 80ms apart, as in the house footer motion.
 */
export default function FooterEnquiry() {
  const buildYear = new Date().getFullYear()
  const { staff, contact, visit } = footer
  const valueTop =
    'mt-[max(12px,calc(var(--u)*18))] text-body max-md:mt-[calc(var(--um)*15)] max-md:text-[length:calc(var(--um)*12)] max-md:leading-[1.33]'
  const labelCls = 'max-md:text-[length:calc(var(--um)*9)] max-md:tracking-[0.08em]'
  const tapCls = 'max-md:inline-block max-md:py-1'

  return (
    <SectionReveal
      id={enquiry.id}
      aria-label="Enquiries and contact"
      stagger={0.08}
      className={cn(
        'on-navy bg-navy px-gutter text-white focus:outline-none',
        'pb-[max(48px,calc(var(--u)*80))] pt-[max(56px,calc(var(--u)*95))]',
        'max-md:pb-[calc(var(--um)*50)] max-md:pt-[calc(var(--um)*78)]',
      )}
    >
      <div className="grid md:grid-cols-[calc(var(--u)*345)_1fr] lg:grid-cols-[calc(var(--u)*345)_calc(var(--u)*440)_1fr]">
        {/* lockup + (desktop) Facebook ring at the bottom */}
        <div className="flex flex-col items-start md:pt-[calc(var(--u)*5)]">
          <div data-reveal-item>
            <Wordmark variant="lockup" className="w-[max(160px,calc(var(--u)*210))] text-white max-md:w-[calc(var(--um)*160)]" />
          </div>
          <div className="mt-auto pt-10 max-md:hidden">
            <FacebookLink />
          </div>
        </div>

        <EnquiryForm className="min-w-0 max-md:mt-[calc(var(--um)*66)]" />

        {/* STAFF · CONTACT | VISIT · fine print */}
        <div className="flex min-w-0 flex-col max-md:mt-[calc(var(--um)*40)] md:max-lg:col-span-2 md:max-lg:mt-12 lg:pl-[calc(var(--u)*135)]">
          <Label as="h2" tone="white" data-reveal-item className={labelCls}>
            {staff.label}
          </Label>
          <p data-reveal-item className={cn(valueTop, 'max-w-[max(340px,calc(var(--u)*410))] max-md:max-w-none')}>
            {staff.body}
          </p>

          <div className="mt-[max(36px,calc(var(--u)*54))] grid grid-cols-[calc(var(--u)*264)_1fr] gap-x-6 max-md:mt-[calc(var(--um)*43)] max-md:grid-cols-[calc(var(--um)*187)_1fr] max-md:gap-x-0 md:max-lg:grid-cols-[1fr_1fr] lg:gap-x-0">
            <div data-reveal-item className="min-w-0">
              <Label as="h3" tone="white" className={labelCls}>
                {contact.label}
              </Label>
              <ul className={valueTop}>
                {contact.people.map((p) => (
                  <li key={p.name}>
                    {p.name}{' '}
                    <a href={p.phoneHref} className={cn('link-draw whitespace-nowrap', tapCls)}>
                      {p.phone}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={contact.emailHref} className={cn('link-draw break-words', tapCls)}>
                    {contact.email}
                  </a>
                </li>
                <li>
                  <SmartLink href={contact.websiteHref} className="u-link break-words">
                    {contact.website}
                  </SmartLink>
                </li>
              </ul>
            </div>
            <div data-reveal-item className="min-w-0">
              <Label as="h3" tone="white" className={labelCls}>
                {visit.label}
              </Label>
              <address className={cn(valueTop, 'not-italic')}>
                {visit.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
                <SmartLink href={visit.maps.href} className={cn('u-link', tapCls)}>
                  {visit.maps.label}
                </SmartLink>
              </address>
            </div>
          </div>

          {/* fine print: desktop on Submit's row (the columns stretch to one height); phones with the ring */}
          <div className="mt-auto pt-10 max-md:pt-[calc(var(--um)*54)]">
            <div
              data-reveal-item
              className={cn(
                'flex items-center text-fine text-white md:h-[max(34px,calc(var(--u)*34))]',
                'max-md:grid max-md:grid-cols-[calc(var(--um)*72)_calc(var(--um)*88)_calc(var(--um)*88)_auto] max-md:whitespace-nowrap max-md:text-[clamp(9px,calc(var(--um)*9),11px)]',
              )}
            >
              <FacebookLink className="md:hidden" />
              <p className="md:w-[calc(var(--u)*134)]">
                <Copyright buildYear={buildYear} />
              </p>
              <p className="md:w-[calc(var(--u)*136)]">{footer.rights}</p>
              <SmartLink href={footer.privacy.href} className={cn('justify-self-start md:u-link max-md:py-1 max-md:hover:underline')}>
                {footer.privacy.label}
              </SmartLink>
            </div>
          </div>
        </div>
      </div>
    </SectionReveal>
  )
}
