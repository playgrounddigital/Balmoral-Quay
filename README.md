# Balmoral Quay Marina

Website for Balmoral Quay Marina, a boutique floating marina on Corio Bay (43 Liverpool St,
Rippleside, Geelong VIC). Next.js 14 (app router), React 18, Tailwind 3, TypeScript. One route: `/`.

```bash
npm install
cp .env.example .env.local   # SMTP settings for the enquiry form
npm run dev
npm run typecheck && npm run lint && npm run build
npm run test:seo
```

- Copy lives in `src/content/site.ts` (photos in `src/content/images.ts`); page sections in
  `src/components/bq/sections/`; shared UI in `src/components/ui/` and `src/components/bq/`.
- Motion (`src/components/motion/`, `src/lib/motion.ts`, `src/lib/smoothScroll.ts`, keyframes in
  `src/app/globals.css`): staggered hero lines over the hero film, line-by-line text reveals,
  clip/scale image reveals with parallax, drawn rules, smooth in-page scrolling. Everything is
  visible without JS and reduced to opacity fades under `prefers-reduced-motion`.
- Font: Manrope via `next/font/google`. The BALMORAL QUAY wordmark is drawn as SVG
  (`src/components/bq/Wordmark.tsx`).
- The hero film is `public/video/hero.mp4` (poster `public/images/home/hero-poster.jpg`).
- The enquiry form posts to `/api/contact` (nodemailer; honeypot, origin check, rate limit);
  `/api/subscribe` handles a stand-alone mailing-list sign-up.
- Deploy target: Vercel. The per-IP rate limit needs the platform's client IP (`req.ip`); on another
  host, set `TRUST_PROXY=1` behind a proxy that overwrites `x-real-ip` / `X-Forwarded-For`, or only
  the global hourly cap applies (see `.env.example`, `src/lib/mail.ts`).
