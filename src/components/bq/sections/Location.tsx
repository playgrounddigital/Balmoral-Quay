import Label from '@/components/bq/Label'
import Rule from '@/components/bq/Rule'
import LocationMap from '@/components/bq/Location/LocationMap'
import LineReveal from '@/components/motion/LineReveal'
import SectionReveal from '@/components/motion/SectionReveal'
import { images } from '@/content/images'
import { address, location } from '@/content/site'

/**
 * 7. LOCATION. Desktop (1440): label; a 440 | 900 grid (20 gap) of white rules above and below;
 * left, VISIT / HOURS / CONTACT stacked and centred against the 900 × 490 live Google map on the right
 * (styled to match the design's map; the static map image stands in until it loads).
 * Phones (375): label, rule, label | value rows (values at x 108), rule, map.
 * Motion: rules draw L→R, labels ease in, values rise line by line, the map un-clips. Server component.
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

        <LocationMap
          position={{ lat: address.geo.latitude, lng: address.geo.longitude }}
          href={map.href}
          label={map.label}
          fallback={images.map}
          delay={0.2}
          className="my-[calc(var(--u)*32)] aspect-[900/490] max-md:order-last max-md:my-0 max-md:mt-[calc(var(--um)*29)] max-md:aspect-[335/297]"
        />

        <Rule draw delay={0.3} className="max-md:mt-[calc(var(--um)*39)]" />
        <Rule draw delay={0.38} className="max-md:hidden" />
      </div>
    </SectionReveal>
  )
}
