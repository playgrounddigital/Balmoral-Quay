import { advantage } from '@/content/site'
import Label from '@/components/bq/Label'
import LineReveal from '@/components/motion/LineReveal'
import Reveal from '@/components/motion/Reveal'
import AdvantageCards from '@/components/bq/Advantage/AdvantageCards'

/**
 * 4. Advantage (Desktop.png y 2583–3581, Mobile.png y 1852–2664): cream. The ADVANTAGE label at the
 * gutter and the statement paragraph from x 385 (cap tops shared, 99 below the Get on the water
 * photo), as Intro; phones stack them (label cap 80 below the photo, paragraph 42 below, tighter
 * 26px leading as designed). Then the three cards between white rules and the navy "Find out
 * more" button to #berths (AdvantageCards: a swipe / scroll-snap carousel on phones).
 *
 * Motion, as the house system: the label fades up, the paragraph rises line by line from its masks, the rules
 * draw L→R, card type fades up in order and the line icons draw in stroke by stroke.
 * Server component.
 */
export default function Advantage() {
  return (
    <section
      aria-labelledby="advantage-label"
      className="bg-cream px-gutter pb-[calc(var(--u)*111)] pt-[calc(var(--u)*89)] text-navy max-md:pb-[calc(var(--um)*68)] max-md:pt-[calc(var(--um)*77)]"
    >
      <div className="md:grid md:grid-cols-[calc(var(--u)*345)_minmax(0,1fr)]">
        <Reveal className="md:mt-[calc(var(--u)*6)]">
          <Label as="h2" id="advantage-label">
            {advantage.label}
          </Label>
        </Reveal>
        <LineReveal
          as="p"
          lines={[...advantage.lines]}
          delay={0.12}
          className="text-statement max-lg:hidden lg:max-w-[calc(var(--u)*1015)]"
        />
        <LineReveal
          as="p"
          lines={[...advantage.mobileLines]}
          delay={0.12}
          className="mt-[calc(var(--um)*42)] text-statement max-md:text-[length:clamp(16px,calc(var(--um)*20),24px)] max-md:leading-[1.3] max-md:tracking-[-0.02em] md:mt-0 lg:hidden"
        />
      </div>
      <AdvantageCards cards={advantage.cards} cta={advantage.cta} label="Advantages" prev={advantage.prev} next={advantage.next} />
    </section>
  )
}
