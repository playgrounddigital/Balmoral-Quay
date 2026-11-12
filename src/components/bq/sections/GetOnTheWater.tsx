import { getOnTheWater } from '@/content/site'
import { images } from '@/content/images'
import ImageReveal from '@/components/motion/ImageReveal'
import LineReveal from '@/components/motion/LineReveal'

/**
 * 3. Get on the water (Desktop.png y 1634–2582, Mobile.png y 1343–1851): the "Get on the water"
 * heading (rises from its mask, as the house headings do), then the aerial of the marina inset by the
 * gutter (1360 × 837 at 1440; 335 × 420 on phones). The photo un-clips bottom → top while it
 * settles from scale 1.12, with a gentle scroll parallax inside the frame on desktop (ImageReveal;
 * off on phones and under reduced motion). Server component.
 *
 * Spacing: heading cap top 355 below the intro paragraph (split with Intro's bottom padding),
 * 60 from the heading box to the photo (phones 53). No bottom padding: Advantage owns the gap
 * below the photo (105 to its label cap top on desktop, 81 on phones).
 */
export default function GetOnTheWater() {
  return (
    <section aria-labelledby="get-on-the-water" className="bg-cream px-gutter pt-[calc(var(--u)*177)] text-navy max-md:pt-[calc(var(--um)*84)]">
      <LineReveal as="h2" id="get-on-the-water" lines={[getOnTheWater.title]} className="text-h2 max-md:tracking-[-0.01em]" />
      <ImageReveal
        image={images.getOnTheWater}
        sizes="(min-width: 768px) 95vw, 90vw"
        parallax={40}
        delay={0.1}
        className="mt-[calc(var(--u)*60)] aspect-[1360/837] max-md:mt-[calc(var(--um)*53)] max-md:aspect-[335/420]"
        imgClassName="max-md:![object-position:55%_50%]"
      />
    </section>
  )
}
