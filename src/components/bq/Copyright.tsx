'use client'

import { useEffect, useState } from 'react'
import { footer } from '@/content/site'

/**
 * "©Copyright {year}". The page is prerendered, so the server HTML carries the build year; the
 * client swaps in the visitor's current year after hydration.
 *
 *   <Copyright buildYear={new Date().getFullYear()} />
 */
export default function Copyright({ buildYear }: { buildYear: number }) {
  const [year, setYear] = useState(buildYear)
  useEffect(() => setYear(new Date().getFullYear()), [])
  return <>{footer.copyright(year)}</>
}
