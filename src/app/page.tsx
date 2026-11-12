import { pageMetadata } from '@/lib/seo'
import { seo } from '@/content/site'
import Hero from '@/components/bq/sections/Hero'
import Intro from '@/components/bq/sections/Intro'
import GetOnTheWater from '@/components/bq/sections/GetOnTheWater'
import Advantage from '@/components/bq/sections/Advantage'
import Berths from '@/components/bq/sections/Berths'
import WakeImage from '@/components/bq/sections/WakeImage'
import Location from '@/components/bq/sections/Location'
import FooterEnquiry from '@/components/bq/sections/FooterEnquiry'

/** ISR: the hero conditions strip (src/lib/conditions.ts) refreshes every 15 min (keep in step with REVALIDATE there) */
export const revalidate = 900

export const metadata = pageMetadata({ title: seo.defaultTitle, description: seo.description, path: '/', absolute: true })

/**
 * Home, the whole site (_design/Desktop.png, Mobile.png), top to bottom: conditions strip + hero
 * film · intro · get on the water · advantage · select your berth · wake image · location · navy
 * footer with the enquiry form (#enquire). Each section owns its own spacing.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Intro />
      <GetOnTheWater />
      <Advantage />
      <Berths />
      <WakeImage />
      <Location />
      <FooterEnquiry />
    </>
  )
}
