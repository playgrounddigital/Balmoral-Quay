/** Basic hardening on every response (the site has forms and a mail API). */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

/**
 * Production only (`next dev` needs eval and a websocket for HMR; HSTS means nothing on localhost).
 * The CSP allows inline scripts/styles: Next 14's runtime and the JS-flag script in layout.tsx are
 * inline and there are no nonces. Everything (fonts, images, API) is same-origin.
 */
const productionHeaders = [
  // one year, this host only: includeSubDomains / preload only once every subdomain is confirmed on HTTPS
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline'",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join('; '),
  },
]
const isProd = process.env.NODE_ENV === 'production'

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Separate build output per process (e.g. NEXT_DIST_DIR=.next-shots) so parallel dev servers don't share .next
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: { formats: ['image/avif', 'image/webp'] },
  async headers() {
    return [{ source: '/:path*', headers: isProd ? [...securityHeaders, ...productionHeaders] : securityHeaders }]
  },
}

export default nextConfig
