import type { Config } from 'tailwindcss'

/**
 * Balmoral Quay Marina tokens (design: _design/Desktop.png 1440 wide, _design/Mobile.png 375 wide).
 * Colours were sampled from the PNGs. Colours and type sizes resolve to CSS variables in
 * src/app/globals.css: every size is fluid, scaled from the 1440 desktop frame (--u), with a phone
 * override (< 768px) scaled from the 375 mobile frame (--um) and floored for legibility.
 *
 * Phone = below `md` (768px). Use `max-md:` for phone-only rules, `md:` for tablet/desktop.
 * Design units: `--u` = 1 desktop design px (min(100vw, 1920px) / 1440), `--um` = 1 mobile design px
 * (100vw / 375). E.g. `mt-[calc(var(--u)*120)]` reproduces a 120px gap from the 1440 frame.
 */
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    screens: { sm: '480px', md: '768px', lg: '1024px', xl: '1440px', '2xl': '1920px' },
    extend: {
      colors: {
        /** page ground, the strip, intro / advantage / location sections (#EADFD4) */
        cream: 'var(--cream)',
        /** all type on cream, buttons, berth pills, footer ground (#022032) */
        navy: 'var(--navy)',
        /** "Select your berth" section ground (#97A3AD) */
        berth: 'var(--berth)',
        /** pontoons on the berth map (#B8BFC1) */
        pontoon: 'var(--pontoon)',
        /** form rules on navy (white 75%) */
        'field-line': 'var(--field-line)',
        error: 'var(--error)',
        'error-on-navy': 'var(--error-on-navy)',
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        /** 42 / 1.15: hero "Geelong's better boating experience" */
        display: ['var(--fs-display)', { lineHeight: '1.15', letterSpacing: '0' }],
        /** 40 / 1.2: "Get on the water" */
        h2: ['var(--fs-h2)', { lineHeight: '1.2', letterSpacing: '0.03em' }],
        /** 32 / 1.3: intro + advantage paragraphs */
        statement: ['var(--fs-statement)', { lineHeight: '1.3', letterSpacing: '0' }],
        /** 30 / 1.0 bold uppercase tracked: advantage card titles */
        'card-title': ['var(--fs-card-title)', { lineHeight: '1', letterSpacing: '0.06em' }],
        /** 24 / 1.25: footer "Enquire about berths or facilities." */
        'form-title': ['var(--fs-form-title)', { lineHeight: '1.25', letterSpacing: '0' }],
        /** 22 / 1.32: location values (address, hours, contact) */
        lead: ['var(--fs-lead)', { lineHeight: '1.32', letterSpacing: '0' }],
        /** 16 / 1.32: card body, berth features, footer running text */
        body: ['var(--fs-body)', { lineHeight: '1.32', letterSpacing: '0' }],
        /** 15 / 1: button text */
        button: ['var(--fs-button)', { lineHeight: '1', letterSpacing: '0' }],
        /** 14 bold uppercase, tracked: section labels (BALMORAL QUAY MARINA, ADVANTAGE, VISIT…) */
        label: ['var(--fs-label)', { lineHeight: '1.2', letterSpacing: '0.08em' }],
        /** 14 uppercase: form field labels / placeholders */
        field: ['var(--fs-field)', { lineHeight: '1.2', letterSpacing: '0.06em' }],
        /** 13: card numbers "01" */
        meta: ['var(--fs-meta)', { lineHeight: '1.2', letterSpacing: '0.04em' }],
        /** 12 uppercase: the weather strip */
        strip: ['var(--fs-strip)', { lineHeight: '1', letterSpacing: '0.045em' }],
        /** 12: legal, checkbox copy, copyright */
        fine: ['var(--fs-fine)', { lineHeight: '1.35', letterSpacing: '0' }],
      },
      spacing: {
        gutter: 'var(--gutter)',
        /** the thick white rule (20px at 1440) */
        rule: 'var(--rule)',
      },
      transitionDuration: {
        hover: '350ms',
        step: '600ms',
        acc: '700ms',
        reveal: '900ms',
        hero: '1100ms',
        image: '1400ms',
      },
      transitionTimingFunction: {
        /** ease [0.22, 1, 0.36, 1]: everything settles with it */
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      zIndex: { header: '40', menu: '50', skip: '80' },
    },
  },
  plugins: [],
}

export default config
