/**
 * All site copy for Balmoral Quay Marina (one page: `/`), in design order, plus brand, contact
 * details, the enquiry form, 404 and SEO. Source: _design/Desktop.png + Mobile.png.
 * Rendered strings use typographic apostrophes (’) and dashes (– —).
 */

export type LinkItem = { label: string; href: string }

/* ------------------------------------------------------------------ Brand + contact */
export const brand = {
  name: 'Balmoral Quay Marina',
  short: 'Balmoral Quay',
  city: 'Geelong',
  /** accessible name of the wordmark */
  wordmarkAlt: 'Balmoral Quay Marina',
} as const

export const address = {
  street: '43 Liverpool St',
  locality: 'Rippleside',
  region: 'VIC',
  postcode: '3215',
  country: 'AU',
  /** "43 Liverpool St, Rippleside VIC 3215" */
  oneLine: '43 Liverpool St, Rippleside VIC 3215',
  /** footer: two lines */
  lines: ['43 Liverpool St,', 'Rippleside VIC 3215'],
  mapsHref: 'https://www.google.com/maps/search/?api=1&query=Balmoral+Quay+Marina%2C+43+Liverpool+St%2C+Rippleside+VIC+3215',
  /** marina position (Google geocode of the address; JSON-LD geo + Location map pin) */
  geo: { latitude: -38.1262, longitude: 144.358 },
} as const

export type Person = { name: string; role?: string; phone: string; phoneHref: string; phoneIntl: string }

export const people = {
  allan: { name: 'Allan Cayzer', role: 'Marina Manager', phone: '0412 841 985', phoneHref: 'tel:0412841985', phoneIntl: '+61412841985' },
  ronetta: { name: 'Ronetta Cayzer', phone: '0439 888 218', phoneHref: 'tel:0439888218', phoneIntl: '+61439888218' },
} satisfies Record<string, Person>

export const contactDetails = {
  email: 'allan@balmoralquay.com.au',
  emailHref: 'mailto:allan@balmoralquay.com.au',
  website: 'balmoralquaymarina.com.au',
  websiteHref: 'https://balmoralquaymarina.com.au',
} as const

export const social = {
  /** no Facebook page URL was supplied: this searches Facebook for the marina (replace when known) */
  facebook: { label: 'Balmoral Quay Marina on Facebook', href: 'https://www.facebook.com/search/top?q=Balmoral%20Quay%20Marina' },
} as const

/* ------------------------------------------------------------------ 1. Strip + hero */
/** the thin conditions strip above the hero; the values are live (src/lib/conditions.ts) */
export const conditions = {
  label: 'Conditions on Corio Bay',
} as const

export const hero = {
  /** the H1 (visually the wordmark; this is its accessible text) */
  title: 'Balmoral Quay Marina',
  tagline: 'Geelong’s better boating experience',
  /** phones break the tagline over two lines */
  taglineLines: ['Geelong’s better', 'boating experience'],
  cta: { label: 'Enquire now', href: '#enquire' },
  /**
   * `start`: the film opens (and loops back to) the aerial two-boat shot at 11.1s, per client
   * feedback; the shot runs 11.067s to the 17.067s cut. The poster is this same frame.
   */
  video: { src: '/video/hero.mp4', type: 'video/mp4', start: 11.1 },
} as const

/* ------------------------------------------------------------------ 2. Intro */
export const intro = {
  label: 'Balmoral Quay Marina',
  body: 'Balmoral Quay Marina is a boutique floating marina on Corio Bay, for those who’d rather be on the water than ashore. Modern pontoons, metered power and water, and secure gated access, with no membership fee. This is where the purists dock.',
  /** desktop line breaks, as designed (LineReveal) */
  lines: [
    'Balmoral Quay Marina is a boutique floating marina on Corio Bay,',
    'for those who’d rather be on the water than ashore. Modern',
    'pontoons, metered power and water, and secure gated access,',
    'with no membership fee. This is where the purists dock.',
  ],
  /** phone line breaks, as Mobile.png (LineReveal) */
  mobileLines: [
    'Balmoral Quay Marina is a',
    'boutique floating marina on Corio',
    'Bay, for those who’d rather be on',
    'the water than ashore. Modern',
    'pontoons, metered power and',
    'water, and secure gated access,',
    'with no membership fee. This is',
    'where the purists dock.',
  ],
} as const

/* ------------------------------------------------------------------ 3. Get on the water */
export const getOnTheWater = {
  title: 'Get on the water',
} as const

/* ------------------------------------------------------------------ 4. Advantage */
export type AdvantageCard = {
  number: string
  /** title lines as designed (uppercase in CSS) */
  title: string[]
  body: string
  icon: 'floating' | 'deep-water' | 'secure'
}

export const advantage = {
  label: 'Advantage',
  body: 'Floating pontoons, individually metered power and water, deep water access and 24/7 camera monitoring behind a gated swipe-key entrance. Peace of mind, and pride of place.',
  lines: [
    'Floating pontoons, individually metered power and water, deep',
    'water access and 24/7 camera monitoring behind a gated swipe-key',
    'entrance. Peace of mind, and pride of place.',
  ],
  /** phone line breaks, as Mobile.png (LineReveal) */
  mobileLines: [
    'Floating pontoons, individually',
    'metered power and water, deep water',
    'access and 24/7 camera monitoring',
    'behind a gated swipe-key entrance.',
    'Peace of mind, and pride of place.',
  ],
  cards: [
    {
      number: '01',
      title: ['Geelong’s first', 'floating marina'],
      body: 'Step on or off your vessel, tie up lines, and connect power or water with ease using floating pontoon technology.',
      icon: 'floating',
    },
    {
      number: '02',
      title: ['Deep water access'],
      body: 'Greater access for larger or laden vessels on all tides.',
      icon: 'deep-water',
    },
    {
      number: '03',
      title: ['Secure & private', 'berthing'],
      body: 'Fully gated with secure swipe-key access and 24/7 camera monitoring, providing peace of mind for owners.',
      icon: 'secure',
    },
  ] as AdvantageCard[],
  cta: { label: 'Find out more', href: '#berths' },
  /** carousel controls (phones) */
  prev: 'Previous advantage',
  next: 'Next advantage',
} as const

/* ------------------------------------------------------------------ 5. Select your berth */
export const berths = {
  id: 'berths',
  label: 'Select your berth',
  enquire: { label: 'Enquire now', href: '#enquire' },
  /** the client's rates sheet (PDF in public/docs), opened in a new tab */
  priceList: { label: 'Price list', href: '/docs/balmoral-quay-marina-rates.pdf' },
  featuresTitle: 'Features',
  features: [
    'Berth sizes — 12m to 25m',
    'Short & long-term leases available',
    'Individually metered power and water',
    'Easily accessible sewer pump',
    'Private and secure access',
  ],
  map: {
    title: 'Marina berth map',
    shore: 'Shore',
    bay: 'Corio Bay',
    north: 'N',
    prev: 'Previous berth',
    next: 'Next berth',
  },
  /** shown when a berth is selected */
  selected: (n: string) => `Berth ${n}`,
  enquireAbout: (n: string) => `Enquire about berth ${n}`,
  /** message prefilled into the enquiry form */
  berthMessage: (n: string) => `I’m interested in berth ${n}.`,
  clear: 'Clear selection',
} as const

/* ------------------------------------------------------------------ 6. Wake image (no copy) */

/* ------------------------------------------------------------------ 7. Location */
export const location = {
  id: 'location',
  label: 'Location',
  visit: { label: 'Visit', value: address.oneLine, mobileLines: address.lines },
  hours: {
    label: 'Hours',
    lines: ['Monday to Friday between 9am-1pm', 'Saturdays between 10am-12pm', 'Other Times by Appointment'],
  },
  contact: {
    label: 'Contact',
    name: `${people.allan.name} – ${people.allan.role}`,
    phone: people.allan.phone,
    phoneHref: people.allan.phoneHref,
    email: contactDetails.email,
    emailHref: contactDetails.emailHref,
  },
  map: { href: address.mapsHref, label: 'Open Balmoral Quay Marina in Google Maps' },
} as const

/* ------------------------------------------------------------------ 8. Footer + enquiry form */
export const vesselLengths = ['Under 12m', '12–15m', '15–20m', '20–25m', 'Over 25m'] as const

export const enquiry = {
  id: 'enquire',
  title: 'Enquire about berths or facilities.',
  /** Mobile.png heading */
  titleMobile: 'Enquire about berthing facilities',
  fields: {
    firstName: 'First name',
    lastName: 'Last name',
    phone: 'Phone',
    email: 'Email',
    vesselLength: 'Vessel length',
    message: 'Message',
  },
  vesselLengths,
  subscribe: 'Join our mailing list to keep up to date with news and releases.',
  consent: 'By submitting, you agree to our Privacy Policy.',
  submit: 'Submit',
  sending: 'Sending…',
  success: 'Thanks. Your enquiry is with Allan and he’ll be in touch shortly.',
  errors: {
    required: 'Please fill this in.',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid phone number.',
    failed: 'Sorry, that didn’t send. Please try again, or call Allan on 0412 841 985.',
    network: 'Network error. Please check your connection and try again.',
    rateLimited: 'Too many attempts in a short time. Please wait a few minutes and try again.',
    invalid: 'Please check your details and try again.',
  },
  endpoint: '/api/contact',
} as const

export const footer = {
  staff: {
    label: 'Staff',
    body: 'Managed by Allan and Ronetta Cayzer with Allan being Australia’s most experienced Certified Marina Manager and Ronetta’s twenty five years in the Industry they bring a wealth of experience to Balmoral Quay Marina.',
  },
  contact: {
    label: 'Contact',
    people: [people.allan, people.ronetta],
    email: contactDetails.email,
    emailHref: contactDetails.emailHref,
    website: contactDetails.website,
    websiteHref: contactDetails.websiteHref,
  },
  visit: { label: 'Visit', lines: address.lines, maps: { label: 'View in maps', href: address.mapsHref } },
  /** "©Copyright {year}" (build year in the HTML, updated on the client) */
  copyright: (year: number) => `©Copyright ${year}`,
  rights: 'All rights reserved',
  /** the site's own privacy page (src/app/privacy); swap for the client's policy URL if they have one */
  privacy: { label: 'Privacy policy', href: '/privacy' },
  /** the mailing-list endpoint, if the checkbox is ever posted on its own */
  subscribeEndpoint: '/api/subscribe',
  subscribeSuccess: 'Thanks, you’re on the list.',
  subscribeErrors: {
    email: 'Please enter a valid email address.',
    failed: 'Sorry, that didn’t work. Please try again.',
  },
} as const

/* ------------------------------------------------------------------ Privacy */
/** /privacy copy: describes what this site actually does. Have the client review it. */
export const privacyPage = {
  label: 'Balmoral Quay Marina',
  title: 'Privacy policy',
  description: 'How Balmoral Quay Marina handles the details you send through this website.',
  sections: [
    {
      heading: 'What we collect',
      body: [
        'When you send an enquiry we receive the details you enter: your name, phone number, email address, vessel length, any berth you selected and your message. If you tick the mailing list box we also note that you would like to hear from us.',
      ],
    },
    {
      heading: 'How we use it',
      body: [
        'Your enquiry is emailed to the marina team so we can reply to you about berths and facilities. If you joined the mailing list we may occasionally email you marina news and releases; you can ask to be removed at any time.',
        'We do not sell or rent your details, and we only share them where needed to answer your enquiry or where the law requires it.',
      ],
    },
    {
      heading: 'Website data',
      body: [
        'To protect the form from abuse, the server briefly keeps a count of recent submissions per network address in memory. It is not stored long term. The site does not use advertising or tracking cookies.',
      ],
    },
  ],
  contactLead: 'To access, correct or delete your details, or to ask a question about privacy, email',
  back: 'Back to home',
} as const

/* ------------------------------------------------------------------ 404 */
export const notFound = {
  label: 'Page not found',
  title: 'This page has drifted off.',
  body: 'The page you’re after doesn’t exist. Head back to the marina, or get in touch with Allan.',
  links: [
    { label: 'Back to home', href: '/' },
    { label: 'Enquire now', href: '/#enquire' },
  ] as LinkItem[],
} as const

/* ------------------------------------------------------------------ SEO */
/**
 * Canonical origin, no trailing slash. NEXT_PUBLIC_SITE_URL overrides it (see .env.example), e.g.
 * for a staging domain; production falls back to balmoralquaymarina.com.au. Any other origin is not
 * indexable: robots.txt disallows everything and every page carries noindex (seo.indexable).
 */
const PRODUCTION_URL = 'https://balmoralquaymarina.com.au'
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || PRODUCTION_URL).replace(/\/+$/, '')

export const seo = {
  url: SITE_URL,
  /** false on staging / preview origins (see SITE_URL) */
  indexable: SITE_URL === PRODUCTION_URL,
  alternateNames: ['Balmoral Quay', 'Balmoral Quay Marina Geelong', 'balmoralquaymarina.com.au'],
  /** home <title> (absolute, no template), <= 65 chars */
  defaultTitle: 'Balmoral Quay Marina · Floating marina berths in Geelong',
  titleTemplate: '%s · Balmoral Quay Marina',
  /** <= 160 chars (scripts/test-seo.ts) */
  description:
    'Boutique floating marina on Corio Bay, Geelong. Berths 12m to 25m, deep water access, metered power and water, and secure gated access. No membership fee.',
  locale: 'en_AU',
  keywords: [
    'Balmoral Quay Marina',
    'Geelong marina',
    'Corio Bay marina',
    'boat berths Geelong',
    'floating marina',
    'marina berth lease',
    'Rippleside',
    'deep water berths',
  ],
  ogImageAlt: 'Balmoral Quay Marina: a boutique floating marina on Corio Bay, Geelong',
  /** public profiles (JSON-LD sameAs). Empty until real accounts are confirmed; never invent one. */
  sameAs: [] as string[],
  themeColor: '#EADFD4',
}
