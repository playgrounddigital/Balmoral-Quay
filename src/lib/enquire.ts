'use client'

import { useEffect, useRef } from 'react'
import { enquiry } from '@/content/site'
import { smoothScrollTo } from '@/lib/smoothScroll'

/**
 * Cross-section hand-off to the footer enquiry form: any component (berth map, "Price list")
 * calls `requestEnquiry({ berth, message })`; the form (useEnquiryRequest) prefills itself, and the
 * page glides down to #enquire. A window CustomEvent, so sections need no shared React state.
 *
 *   // sender (Berths)
 *   requestEnquiry({ berth: '12', message: berths.berthMessage('12') })
 *   // receiver (FooterEnquiry form)
 *   useEnquiryRequest(({ berth, message, vesselLength }) => { …setState… })
 */
export type EnquiryRequest = {
  /** the selected berth number, sent with the enquiry as `berth` */
  berth?: string
  /** prefilled message text */
  message?: string
  /** one of content/site vesselLengths */
  vesselLength?: string
}

export const ENQUIRE_EVENT = 'bq:enquire'

export function requestEnquiry(detail: EnquiryRequest, opts: { scroll?: boolean } = {}) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<EnquiryRequest>(ENQUIRE_EVENT, { detail }))
  if (opts.scroll !== false) {
    // focus lands on the form section after the glide (keyboard users continue in the form)
    void smoothScrollTo(`#${enquiry.id}`, { focus: true })
  }
}

export function useEnquiryRequest(onRequest: (r: EnquiryRequest) => void) {
  const cb = useRef(onRequest)
  useEffect(() => {
    cb.current = onRequest
  })
  useEffect(() => {
    const on = (e: Event) => cb.current((e as CustomEvent<EnquiryRequest>).detail ?? {})
    window.addEventListener(ENQUIRE_EVENT, on)
    return () => window.removeEventListener(ENQUIRE_EVENT, on)
  }, [])
}
