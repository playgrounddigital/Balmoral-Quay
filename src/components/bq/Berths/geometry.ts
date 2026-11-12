/**
 * Berth map geometry, measured from _design/Desktop.png ("Select your berth", 1440 x 800 section).
 *
 * The whole plan in the design is one drawing rotated 8.2° clockwise about (720, 400) of the
 * section. Everything below is in that drawing's own, un-rotated frame (axis-aligned rectangles),
 * in 1440-frame px; BerthMap applies `rotate(8.2 720 400)`. The SVG viewBox is cropped to the
 * rotated plan (MAP_VIEWBOX), and is placed at MAP_BOX in the desktop section.
 */

export const MAP_ROTATION = 8.2
export const MAP_PIVOT = { x: 720, y: 400 } as const

/** viewBox in section px (x, y, w, h): the rotated plan plus the SHORE label */
export const MAP_VIEWBOX = { x: 190, y: 80, w: 850, h: 650 } as const

export type Rect = readonly [x: number, y: number, w: number, h: number]

/** walkway, spine and the pontoons + fingers (drawn as one outlined union) */
export const PONTOON_RECTS: readonly Rect[] = [
  // main walkway from the shore to the hub, and on to the outer breakwater pontoon
  [256, 270, 501, 22],
  [785, 270, 214, 22],
  // central spine (gangway at the top, out to the end)
  [758, 83, 27, 594],
  // outer (east) pontoon
  [971, 221, 28, 456],

  // west basin: top, west side and its fingers
  [469, 299, 262, 11],
  [469, 299, 11, 166],
  [469, 348, 60, 10],
  [469, 401, 60, 10],
  [469, 454, 68, 11],
  // west basin: east side, its fingers, the link to the spine and the end finger
  [720, 299, 11, 279],
  [653, 334, 78, 10],
  [653, 370, 78, 10],
  [655, 427, 76, 10],
  [653, 485, 78, 10],
  [610, 567, 121, 11],
  [731, 545, 27, 11],

  // east basin: east side and its fingers
  [953, 299, 11, 378],
  [903, 356, 61, 10],
  [903, 409, 61, 10],
  [903, 462, 61, 10],
  [886, 515, 78, 10],
  [886, 568, 78, 10],
  [852, 666, 112, 11],
]

/** polygons: the octagonal hub where the walkway crosses the spine, and the east basin's angled ends */
export const PONTOON_POLYS: readonly string[] = [
  '757,244 785,244 806,265 806,297 785,318 757,318 736,297 736,265',
  // east basin top pontoon (angled where it meets the hub)
  '813,299 964,299 964,310 802,310',
  // the short pontoon beside the spine (angled top)
  '792,327 803,316 803,433 792,433',
]

/** SHORE label, in the plan's frame (rotates with it) */
export const SHORE_LABEL = { x: 192, y: 286 } as const

export type BerthSize = 's' | 'm' | 'l'
export type Berth = {
  /** berth number shown in the pill */
  id: string
  /** pill centre, plan frame */
  cx: number
  cy: number
  size: BerthSize
  /** pill runs along the spine instead of across */
  vertical?: boolean
}

/** pill length by size (the boats: up to ~12m, ~15–20m, 25m) */
export const PILL_LENGTH: Record<BerthSize, number> = { s: 40, m: 53, l: 88 }
export const PILL_THICKNESS = 15

const raw: Array<[number, number, BerthSize, boolean?]> = [
  // west basin, west side (top → bottom)
  [503, 318, 's'],
  [503, 335, 's'],
  [503, 366.5, 's'],
  [502.5, 387.5, 's'],
  [502.5, 420, 's'],
  [510, 439, 'm'],
  // west basin, east side
  [698.5, 320, 's'],
  [696.5, 355, 's'],
  [692, 389.5, 'm'],
  [691.5, 412, 'm'],
  [691, 447, 'm'],
  [691, 469.5, 'm'],
  [690, 504.5, 'm'],
  [670, 550, 'l'],
  // along the spine
  [815.5, 343.5, 'm', true],
  [816.5, 404, 'm', true],
  // east basin
  [931, 321, 's'],
  [930.5, 342, 's'],
  [931, 375, 's'],
  [930.5, 395.5, 's'],
  [930.5, 428, 's'],
  [930, 448.5, 's'],
  [929.5, 481.5, 's'],
  [923.5, 499.5, 'm'],
  [925, 534.5, 'm'],
  [925, 554.5, 'm'],
  [923.5, 587.5, 'm'],
  [905, 651.5, 'l'],
]

export const BERTHS: readonly Berth[] = raw.map(([cx, cy, size, vertical], i) => ({
  id: String(i + 1),
  cx,
  cy,
  size,
  vertical,
}))
