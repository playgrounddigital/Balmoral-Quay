import ImageReveal from '@/components/motion/ImageReveal'
import Reveal from '@/components/motion/Reveal'
import Badge from '@/components/bq/WakeImage/Badge'
import { images } from '@/content/images'

/**
 * 6. Full-bleed boat wake. Desktop: the whole photo (1440 × 800 at 1440; the BQ MARINA badge is
 * baked in), un-clipping bottom → top with a scroll parallax drift. Phones (Mobile.png): a 375 × 560
 * crop on the outboard motor, which leaves the baked badge out of frame, so the badge is drawn over
 * the centre and fades in after the photo. Two frames rather than one so the phone crop is not
 * thrown off by the parallax overscan (the hidden one's lazy image never loads).
 */
export default function WakeImage() {
  const img = images.boatWake
  return (
    <div data-section="WakeImage" className="relative bg-berth">
      <ImageReveal
        image={img}
        sizes="100vw"
        parallax={16}
        className="aspect-[1440/800] w-full max-md:hidden"
      />
      <div className="relative md:hidden">
        <ImageReveal image={img} sizes="(max-width: 767px) 280vw, 1px" position="93% 50%" className="h-[calc(var(--um)*560)] w-full" />
        <Reveal delay={0.6} className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Badge className="w-[calc(var(--um)*122)] text-white" />
        </Reveal>
      </div>
    </div>
  )
}
