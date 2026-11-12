'use client'

import { useEffect } from 'react'

/**
 * Marks html[data-motion] once the client bundles have mounted, which disarms the 3s reveal
 * failsafe set up by the inline script in layout.tsx. Renders nothing.
 */
export default function MotionReady() {
  useEffect(() => {
    document.documentElement.setAttribute('data-motion', '')
  }, [])
  return null
}
