import { intro } from '@/content/site'
import Label from '@/components/bq/Label'
import LineReveal from '@/components/motion/LineReveal'
import Reveal from '@/components/motion/Reveal'

/**
 * 2. Intro (Desktop.png y 1024–1290, Mobile.png y 812–1175): cream, small tracked label
 * "BALMORAL QUAY MARINA" at the gutter, the statement paragraph from x 385 (desktop) / stacked
 * below the label (phones). Motion as the house IntroStatement: the label fades up, then the paragraph
 * rises line by line from its masks (900ms, 100ms apart). Desktop (lg+) keeps the designed line breaks;
 * phones and tablets use the Mobile.png breaks (the desktop breaks don't fit narrower columns). Server component.
 *
 * Spacing (design px, Manrope metrics): label + first line cap tops share y 1123 (99 below the
 * hero); phones: label cap 79 below the hero, paragraph 42 below the label.
 */
export default function Intro() {
  return (
    <section
      aria-labelledby="intro-label"
      className="bg-cream px-gutter pb-[calc(var(--u)*178)] pt-[calc(var(--u)*89)] text-navy max-md:pb-[calc(var(--um)*84)] max-md:pt-[calc(var(--um)*76)] md:grid md:grid-cols-[calc(var(--u)*345)_minmax(0,1fr)]"
    >
      <Reveal className="md:mt-[calc(var(--u)*6)]">
        <Label as="h2" id="intro-label">
          {intro.label}
        </Label>
      </Reveal>
      <LineReveal
        as="p"
        lines={[...intro.lines]}
        delay={0.12}
        className="text-statement max-lg:hidden lg:max-w-[calc(var(--u)*990)]"
      />
      <LineReveal as="p" lines={[...intro.mobileLines]} delay={0.12} className="mt-[calc(var(--um)*42)] text-statement max-md:tracking-[-0.01em] md:mt-0 lg:hidden" />
    </section>
  )
}
