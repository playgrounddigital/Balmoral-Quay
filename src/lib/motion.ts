/**
 * Motion tokens used from JS (the house motion vocabulary). The eases and durations live as
 * CSS vars in globals.css (--e-out = [0.22, 1, 0.36, 1], --d-acc 700ms, --d-reveal 900ms, --d-hero
 * 1100ms, --d-image 1400ms…): things settle, nothing snaps.
 * Reduced motion: no transforms, opacity only, <= 200ms (globals.css + isReducedMotion in lib/media).
 */

/**
 * Stagger / sequencing in seconds.
 * - heroType: when the hero type starts (video is ~60% in), heroLine: per line after that
 * - group: "Type & Image – ease in loading" (image, then type)
 * - line: "Type ease-in line by line" (statements, card titles)
 * - post: "ease-in horizontally, post by post" (cards)
 */
export const stagger = { heroType: 0.6, heroLine: 0.1, group: 0.12, line: 0.1, post: 0.12 } as const
