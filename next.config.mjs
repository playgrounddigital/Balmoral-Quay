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
 * inline and there are no nonces. Everything is same-origin except the Google Maps JavaScript API
 * (Location section), whose script, tiles, fonts and workers are allowed per Google's CSP guide.
 */
const productionHeaders = [
  // one year, this host only: includeSubDomains / preload only once every subdomain is confirmed on HTTPS
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "img-src 'self' data: blob: https://*.googleapis.com https://*.gstatic.com https://*.google.com https://*.googleusercontent.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "script-src 'self' 'unsafe-inline' https://*.googleapis.com https://*.gstatic.com https://*.google.com https://*.ggpht.com https://*.googleusercontent.com blob:",
      "connect-src 'self' https://*.googleapis.com https://*.google.com https://*.gstatic.com data: blob:",
      "frame-src https://*.google.com",
      "worker-src blob:",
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
