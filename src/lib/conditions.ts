import { createTidePredictor } from '@neaps/tide-predictor'
import geelongTides from '@/content/data/tide-geelong.json'

/**
 * Live Corio Bay conditions for the hero strip. Each item is fetched independently and resolves to
 * null on any failure, so one dead feed only drops that item (the strip never breaks the page).
 *
 * - Wind: measured, BOM Geelong Racecourse AWS (94857, ~5 km SSE of the marina), from the Victorian
 *   observations XML (IDV60920). www.bom.gov.au blocks server fetches; reg.bom.gov.au serves the
 *   same files. Fallback: Open-Meteo modelled wind at the marina.
 * - Seas: BOM Coastal Waters Forecast, Port Phillip zone (IDV10460, area VIC_MW005), current period.
 *   Fallback: Open-Meteo Marine at the nearest real in-bay wave cell (the marina point snaps to
 *   Bass Strait outside the Heads).
 * - Tide: harmonic prediction (@neaps/tide-predictor) from the TICON-4 constituents for the BOM
 *   Geelong gauge (CC BY 4.0), in the gauge datum (≈ BOM's published heights). No network.
 *
 * Network responses are cached by Next's data cache for REVALIDATE seconds; the page uses the same
 * interval so the date and next tide roll forward too.
 */

export const REVALIDATE = 900
const TZ = 'Australia/Melbourne'
const TIMEOUT = 8000
/** older observations than this are ignored (BOM issues every 10 min) */
const MAX_OBS_AGE_MS = 90 * 60 * 1000

const BOM_OBS_XML = 'https://reg.bom.gov.au/fwo/IDV60920.xml'
const BOM_COASTAL_XML = 'https://reg.bom.gov.au/fwo/IDV10460.xml'
const WIND_STATION = '94857' // GEELONG RACECOURSE
const SEAS_AREA = 'VIC_MW005' // Port Phillip
const MARINA = { lat: -38.1263, lon: 144.3536 }
/** western Port Phillip (off Portarlington): the closest Open-Meteo wave cell that is actually in the bay */
const WAVE_CELL = { lat: -38.125, lon: 144.708 }

/** one strip item: its text and a short source/attribution note (shown as the hover title) */
export type ConditionItem = { key: 'date' | 'wind' | 'seas' | 'tide'; text: string; source?: string }
type Reading = { text: string; source: string } | null

const BOM_WIND_SOURCE = 'Observed at Geelong Racecourse. Source: Bureau of Meteorology'
const OM_WIND_SOURCE = 'Modelled wind at the marina. Source: Open-Meteo (CC BY 4.0)'
const BOM_SEAS_SOURCE = 'Port Phillip coastal waters forecast. Source: Bureau of Meteorology'
const OM_SEAS_SOURCE = 'Modelled wave height, western Port Phillip. Source: Open-Meteo (CC BY 4.0)'
const TIDE_SOURCE = 'Predicted next tide at Geelong (TICON-4 harmonics, CC BY 4.0). Not for navigation'

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
const compass = (deg: number) => COMPASS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16]

async function getText(url: string): Promise<string> {
  const res = await fetch(url, { next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(TIMEOUT) })
  if (!res.ok) throw new Error(`${url} ${res.status}`)
  return res.text()
}
async function getJson<T>(url: string): Promise<T> {
  return JSON.parse(await getText(url)) as T
}

/** the text of the first <element type="…"> in an XML fragment */
const element = (xml: string, type: string) =>
  xml.match(new RegExp(`<element[^>]*type="${type}"[^>]*>([^<]*)</element>`))?.[1]?.trim()

/* ------------------------------------------------------------------------------------- date */

function ordinal(n: number) {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'
  return `${n}${s}`
}

/** "Thu, 12th Nov", in Melbourne time whatever the server's zone */
export function formatDate(now: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  return `${parts.weekday}, ${ordinal(Number(parts.day))} ${parts.month}`
}

/* ------------------------------------------------------------------------------------- wind */

function windText(knots: number, deg: number | null, dir?: string) {
  if (knots <= 0 || dir === 'CALM') return 'Wind · Calm'
  const d = deg == null ? (dir ?? '') : `${Math.round(deg)}° ${dir || compass(deg)}`
  return `Wind · ${Math.round(knots)} knots ${d}`.trim()
}

async function bomWind(now: Date): Promise<Reading> {
  const xml = await getText(BOM_OBS_XML)
  const station = xml.match(new RegExp(`<station[^>]*wmo-id="${WIND_STATION}"[\\s\\S]*?</station>`))?.[0]
  const period = station?.match(/<period[^>]*index="0"[\s\S]*?<\/period>/)?.[0]
  if (!period) return null
  const time = period.match(/time-utc="([^"]+)"/)?.[1]
  if (!time || now.getTime() - Date.parse(time) > MAX_OBS_AGE_MS) return null
  const spd = Number(element(period, 'wind_spd'))
  const dir = element(period, 'wind_dir')
  const degRaw = element(period, 'wind_dir_deg')
  if (!Number.isFinite(spd) || element(period, 'wind_spd') == null) return null
  return { text: windText(spd, degRaw ? Number(degRaw) : null, dir), source: BOM_WIND_SOURCE }
}

async function openMeteoWind(): Promise<Reading> {
  const j = await getJson<{ current?: { wind_speed_10m?: number; wind_direction_10m?: number } }>(
    `https://api.open-meteo.com/v1/forecast?latitude=${MARINA.lat}&longitude=${MARINA.lon}` +
      `&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=kn&timezone=${encodeURIComponent(TZ)}`,
  )
  const spd = j.current?.wind_speed_10m
  const deg = j.current?.wind_direction_10m
  if (spd == null || deg == null) return null
  return { text: windText(spd, deg), source: OM_WIND_SOURCE }
}

/* ------------------------------------------------------------------------------------- seas */

/**
 * BOM phrasing → strip text. Keeps only the leading height ("Below 1 metre", "1 to 1.5 metres",
 * "Around 1 metre") and drops trends/qualifiers ("…, increasing to … in the north").
 */
export function shortenSeas(text: string): string | null {
  const m = text.match(/^\s*((?:below|around|up to|less than|about)\s+)?\d+(?:\.\d+)?(?:\s+to\s+\d+(?:\.\d+)?)?\s+metres?/i)
  return m ? m[0].trim().replace(/^./, (c) => c.toUpperCase()) : null
}

async function bomSeas(now: Date): Promise<Reading> {
  const xml = await getText(BOM_COASTAL_XML)
  const expiry = xml.match(/<expiry-time>([^<]+)<\/expiry-time>/)?.[1]
  if (expiry && Date.parse(expiry) < now.getTime()) return null
  const area = xml.match(new RegExp(`<area[^>]*aac="${SEAS_AREA}"[\\s\\S]*?</area>`))?.[0]
  if (!area) return null
  for (const p of area.match(/<forecast-period[\s\S]*?<\/forecast-period>/g) ?? []) {
    const start = Date.parse(p.match(/start-time-utc="([^"]+)"/)?.[1] ?? '')
    const end = Date.parse(p.match(/end-time-utc="([^"]+)"/)?.[1] ?? '')
    if (!(start <= now.getTime() && now.getTime() < end)) continue
    const seas = p.match(/<text type="forecast_seas">([^<]*)<\/text>/)?.[1]
    const short = seas && shortenSeas(seas)
    return short ? { text: `Seas · ${short}`, source: BOM_SEAS_SOURCE } : null
  }
  return null
}

async function openMeteoSeas(): Promise<Reading> {
  const j = await getJson<{ current?: { wave_height?: number } }>(
    `https://marine-api.open-meteo.com/v1/marine?latitude=${WAVE_CELL.lat}&longitude=${WAVE_CELL.lon}` +
      `&current=wave_height&cell_selection=sea&timezone=${encodeURIComponent(TZ)}`,
  )
  const h = j.current?.wave_height
  if (h == null) return null
  const m = Math.max(0.1, Math.round(h * 10) / 10)
  return { text: `Seas · ${m} ${m === 1 ? 'metre' : 'metres'}`, source: OM_SEAS_SOURCE }
}

/* ------------------------------------------------------------------------------------- tide */

const tidePredictor = createTidePredictor(geelongTides.harmonic_constituents, {
  // gauge datum: MSL above gauge zero, which tracks BOM's published Geelong heights
  offset: geelongTides.datums.MSL,
})

/** "Tide · H 6:20 AM · 1.09 M": the next high or low (predicted; times rounded to 5 min) */
export function nextTide(now: Date): string | null {
  const extremes = tidePredictor.getExtremesPrediction({ start: now, end: new Date(now.getTime() + 36 * 3600 * 1000) })
  const next = extremes.find((e) => e.time.getTime() > now.getTime())
  if (!next) return null
  const t = new Date(Math.round(next.time.getTime() / 300_000) * 300_000)
  const time = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true })
    .format(t)
    .toUpperCase()
  return `Tide · ${next.high ? 'H' : 'L'} ${time} · ${next.level.toFixed(2)} M`
}

/* -------------------------------------------------------------------------------------- all */

async function first(...sources: Array<() => Promise<Reading>>): Promise<Reading> {
  for (const s of sources) {
    try {
      const v = await s()
      if (v) return v
    } catch (err) {
      console.warn('[conditions]', err instanceof Error ? err.message : err)
    }
  }
  return null
}

/** the strip, in order; a feed that fails (and its fallback) just drops out */
export async function getConditions(now = new Date()): Promise<ConditionItem[]> {
  const [wind, seas] = await Promise.all([
    first(() => bomWind(now), openMeteoWind),
    first(() => bomSeas(now), openMeteoSeas),
  ])
  let tide: Reading = null
  try {
    const text = nextTide(now)
    if (text) tide = { text, source: TIDE_SOURCE }
  } catch (err) {
    console.warn('[conditions] tide', err)
  }
  const items: ConditionItem[] = [{ key: 'date', text: formatDate(now) }]
  if (wind) items.push({ key: 'wind', ...wind })
  if (seas) items.push({ key: 'seas', ...seas })
  if (tide) items.push({ key: 'tide', ...tide })
  return items
}
