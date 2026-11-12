import { Manrope } from 'next/font/google'

/**
 * Balmoral Quay Marina face, self-hosted at build time by next/font/google. The design's clean
 * geometric grotesk is matched with Manrope (variable, 200–800): 400 running text, 500 buttons,
 * 700 labels and card titles. The BALMORAL QUAY wordmark is not typeset: it is drawn as SVG
 * (src/components/bq/Wordmark.tsx).
 */
export const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
})

export const fontVars = manrope.variable
