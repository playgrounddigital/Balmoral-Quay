import { berths, contactDetails } from '@/content/site'
import SectionReveal from '@/components/motion/SectionReveal'
import Label from '@/components/bq/Label'
import Button from '@/components/ui/Button'
import Accordion from '@/components/ui/Accordion'
import BerthMap from '@/components/bq/Berths/BerthMap'
import Compass from '@/components/bq/Berths/Compass'

/** "Price list": there is no price-list file, so it opens an email asking Allan for it */
const priceListHref = `mailto:${contactDetails.email}?subject=${encodeURIComponent('Berth price list request')}&body=${encodeURIComponent(
  `Hi Allan,\n\n${berths.priceListMessage}\n\nThanks,\n`,
)}`

function Actions({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Button href={berths.enquire.href} className="max-md:min-w-[calc(var(--um)*148)] md:w-[max(126px,calc(var(--u)*148))] md:px-0">
        {berths.enquire.label}
      </Button>
      <Button href={priceListHref} className="max-md:min-w-[calc(var(--um)*148)] md:w-[max(126px,calc(var(--u)*148))] md:px-0">
        {berths.priceList.label}
      </Button>
    </div>
  )
}

function FeatureList({ className, itemClassName }: { className?: string; itemClassName?: string }) {
  return (
    <ul className={className}>
      {berths.features.map((f) => (
        <li key={f} className={itemClassName}>
          {f}
        </li>
      ))}
    </ul>
  )
}

/**
 * 5. Select your berth (#berths), blue-grey ground (_design Desktop.png y 3582–4381, Mobile.png
 * y 2664–3476). Desktop (1440 frame, 800 tall): label + Enquire now / Price list along the top,
 * the rotated marina plan in the middle, CORIO BAY to its east, the feature list with navy rules
 * bottom-left, the N compass bottom-right. Phones: label, the plan (scrolls sideways, pan
 * arrows + N), a "Features" accordion, then the two buttons.
 *
 * Motion: SectionReveal staggers the pieces in; the plan wipes in from the shore and the berth
 * pills pop in one by one (Berths/berths.module.css). Picking a berth prefills the footer form
 * (bq:enquire) and offers "Enquire about berth N" (glides to #enquire).
 */
export default function Berths() {
  return (
    <SectionReveal
      id={berths.id}
      aria-labelledby="berths-title"
      className="relative flex flex-col overflow-hidden bg-berth px-gutter pb-[calc(var(--um)*61)] pt-[calc(var(--um)*77)] text-navy md:block md:h-[calc(var(--u)*800)] md:min-h-[480px] md:p-0"
    >
      <Label
        as="h2"
        id="berths-title"
        data-reveal-item
        className="order-1 md:absolute md:left-gutter md:top-[calc(var(--u)*88)] md:flex md:h-[max(34px,calc(var(--u)*34))] md:items-center"
      >
        {berths.label}
      </Label>

      {/* desktop: the two buttons top right */}
      <div data-reveal-item className="hidden md:absolute md:right-gutter md:top-[calc(var(--u)*88)] md:block">
        <Actions className="flex gap-[calc(var(--u)*29)]" />
      </div>

      <BerthMap />

      {/* desktop: the bay label east of the plan, and the compass */}
      <p
        aria-hidden
        data-reveal-item
        className="hidden font-sans text-[length:max(12px,calc(var(--u)*14))] uppercase leading-none tracking-[0.02em] text-white md:absolute md:left-[calc(var(--u)*1180)] md:top-[calc(var(--u)*402)] md:block"
      >
        {berths.map.bay}
      </p>
      <div data-reveal-item className="hidden md:absolute md:left-[calc(var(--u)*1343)] md:top-[calc(var(--u)*688)] md:block">
        <Compass className="h-[max(36px,calc(var(--u)*48))] w-[max(36px,calc(var(--u)*48))] text-[length:max(12px,calc(var(--u)*14))]" />
      </div>

      {/* desktop: the feature list with navy rules, bottom left */}
      <div data-reveal-item className="hidden md:absolute md:left-gutter md:top-[calc(var(--u)*563)] md:block md:w-[max(280px,calc(var(--u)*325))]">
        <h3 className="sr-only">{berths.featuresTitle}</h3>
        <FeatureList
          className="border-t border-navy font-sans text-body"
          itemClassName="flex h-[max(30px,calc(var(--u)*36))] items-center border-b border-navy tracking-[0.05em]"
        />
      </div>

      {/* phones: Features accordion, then the buttons */}
      <div data-reveal-item className="order-5 mt-[calc(var(--um)*19)] md:hidden">
        <Accordion
          rowClassName="border-y border-navy"
          headerClassName="h-[calc(var(--um)*48)] font-sans text-[length:clamp(14px,calc(var(--um)*15),17px)] font-semibold tracking-[0.03em]"
          panelClassName="pb-3"
          items={[
            {
              id: 'features',
              title: berths.featuresTitle,
              content: (
                <FeatureList
                  className="font-sans text-body"
                  itemClassName="border-t border-[rgba(2,32,50,0.35)] py-[calc(var(--um)*9)] first:border-t-0"
                />
              ),
            },
          ]}
        />
      </div>
      <div data-reveal-item className="order-6 mt-[calc(var(--um)*38)] md:hidden">
        <Actions className="flex gap-[calc(var(--um)*16)]" />
      </div>
    </SectionReveal>
  )
}
