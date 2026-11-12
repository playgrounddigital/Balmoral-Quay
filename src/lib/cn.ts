import { extendTailwindMerge } from 'tailwind-merge'

/**
 * Class merge that knows the Balmoral Quay tokens: `text-h2`, `text-label` etc. are font sizes,
 * not colours, so `cn('text-navy text-h2', 'text-white')` keeps the size and swaps the colour.
 * Keep this list in sync with `theme.extend.fontSize` in tailwind.config.ts.
 */
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: ['display', 'h2', 'statement', 'card-title', 'form-title', 'lead', 'body', 'button', 'label', 'field', 'meta', 'strip', 'fine'],
        },
      ],
    },
  },
})

type ClassValue = string | false | null | undefined | 0
export const cn = (...classes: ClassValue[]): string => merge(...classes.filter(Boolean).map(String))
