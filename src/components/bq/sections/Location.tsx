import Label from '@/components/bq/Label'
import Rule from '@/components/bq/Rule'
import ImageReveal from '@/components/motion/ImageReveal'
import LineReveal from '@/components/motion/LineReveal'
import SectionReveal from '@/components/motion/SectionReveal'
import { images } from '@/content/images'
import { location } from '@/content/site'
import { cn } from '@/lib/cn'

/**
 * 7. LOCATION. Desktop (1440): label; a 440 | 900 grid (20 gap) of white rules above and below;
 * left, VISIT / HOURS / CONTACT stacked and centred against the 900 × 490 map on the right.
 * Phones (375): label, rule, label | value rows (values at x 108), rule, map.
 * Motion: rules draw L→R, labels ease in, values rise line by line, the map un-clips; hovering the
 * map zooms it gently. Server component.
 */

const link = 'link-draw rounded-[1px] focus-visible:outline-offset-[-2px]'
const dt = 'max-md:pt-[calc(var(--um)*2)] max-md:text-[max(9px,calc(var(--um)*9))]'
const dd = 'text-lead md:mt-[calc(var(--u)*17)]'
const row = 'max-md:grid max-md:grid-cols-[calc(var(--um)*88)_1fr]'

export default function Location() {
  const { visit, hours, contact, map } = location
  const v = 0.2 // where the values start (s)

  return (
    <SectionReveal
      id={location.id}
      aria-labelledby="location-title"
      className="bg-cream px-gutter pb-[calc(var(--u)*101)] pt-[calc(var(--u)*97)] text-navy max-md:pb-[calc(var(--um)*60)] max-md:pt-[calc(var(--um)*76)]"
    >
      <Label as="h2" id="location-title" data-reveal-item className="max-md:text-[calc(var(--um)*14)]">
        {location.label}
      </Label>

      <div className="mt-[calc(var(--u)*55)] grid grid-cols-[440fr_900fr] gap-x-[calc(var(--u)*20)] max-md:mt-[calc(var(--um)*40)] max-md:grid-cols-1">
        <Rule draw delay={0.1} />
        <Rule draw delay={0.18} className="max-md:hidden" />

        <dl className="self-center space-y-[calc(var(--u)*55)] max-md:mt-[calc(var(--um)*18)] max-md:space-y-[calc(var(--um)*32)]">
          <div className={row}>
            <Label as="dt" data-reveal-item className={dt}>
              {visit.label}
            </Label>
            <dd className={dd}>
              <LineReveal as="div" className="max-md:hidden" delay={v} lines={[visit.value]} />
              <LineReveal as="div" className="md:hidden" delay={v} lines={[...visit.mobileLines]} />
            </dd>
          </div>
          <div className={row}>
            <Label as="dt" data-reveal-item className={dt}>
              {hours.label}
            </Label>
            <dd className={dd}>
              <LineReveal as="div" delay={v + 0.15} lines={[...hours.lines]} />
            </dd>
          </div>
          <div className={row}>
            <Label as="dt" data-reveal-item className={dt}>
              {contact.label}
            </Label>
            <dd className={dd}>
              <LineReveal
                as="div"
                delay={v + 0.3}
                lines={[
                  contact.name,
                  <a key="tel" href={contact.phoneHref} className={link}>
                    {contact.phone}
                  </a>,
                  <a key="mail" href={contact.emailHref} className={link}>
                    {contact.email}
                  </a>,
                ]}
              />
            </dd>
          </div>
        </dl>

        <a
          href={map.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${map.label} (opens in a new tab)`}
          className="group relative block my-[calc(var(--u)*32)] focus-visible:outline-offset-4 max-md:order-last max-md:my-0 max-md:mt-[calc(var(--um)*29)]"
        >
          <ImageReveal
            image={images.map}
            sizes="(min-width: 768px) 63vw, 90vw"
            delay={0.2}
            className="aspect-[900/490] max-md:aspect-[335/297]"
            imgClassName={cn(
              'transition-transform duration-reveal ease-out motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-visible:scale-[1.04]',
              'max-md:![object-position:86%_50%]',
            )}
          />
          {/* the design's map-embed fullscreen control: a cue that the map opens Google Maps */}
          <span
            aria-hidden
            className="absolute right-[calc(var(--u)*8)] top-[calc(var(--u)*5)] flex size-[max(26px,calc(var(--u)*31))] items-center justify-center rounded-[2px] bg-white text-[#666] shadow-[0_1px_4px_rgba(0,0,0,0.25)] transition-colors duration-hover group-hover:text-navy max-md:hidden"
          >
            <svg viewBox="0 0 16 16" className="size-[45%]" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M1 5V1h4M11 1h4v4M15 11v4h-4M5 15H1v-4" />
            </svg>
          </span>
        </a>

        <Rule draw delay={0.3} className="max-md:mt-[calc(var(--um)*39)]" />
        <Rule draw delay={0.38} className="max-md:hidden" />
      </div>
    </SectionReveal>
  )
}
