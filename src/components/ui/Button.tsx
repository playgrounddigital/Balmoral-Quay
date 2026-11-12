import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import Arrow from './Arrow'
import SmartLink from './SmartLink'

type Common = {
  children: ReactNode
  /** 'navy' = navy box, white text (on cream / berth); 'white' = white box, navy text (hero, footer) */
  variant?: 'navy' | 'white'
  /** the trailing → (default true); nudges right on hover */
  arrow?: boolean
  className?: string
}

type AsLink = Common & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children' | 'className'> & { href: string }
type AsButton = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> & { href?: undefined }

export type ButtonProps = AsLink | AsButton

/**
 * The design's one button: a small square-cornered box (34px tall, 20px side padding at 1440),
 * Manrope Medium 15 + a thin →. Navy or white. Hover: the arrow nudges right and the box lifts
 * slightly in tone. With `href` it renders a link (next/link for routes, <a> for #hash / tel: /
 * mailto: / http; #hash links glide via HashLinkScroll), else a <button> (type="button" default).
 * Server component (no hooks), usable from client components too.
 *
 *   <Button href="#enquire" variant="white">Enquire now</Button>
 *   <Button href="#berths">Find out more</Button>
 *   <Button type="submit" variant="white" aria-disabled={sending}>Submit</Button>
 */
export default function Button(props: ButtonProps) {
  const { children, variant = 'navy', arrow = true, className, ...rest } = props
  const cls = cn(
    'group inline-flex h-[max(34px,calc(var(--u)*34))] items-center justify-center gap-[0.6em] whitespace-nowrap px-[max(18px,calc(var(--u)*20))]',
    'font-sans text-button font-medium',
    'transition-[background-color,color,box-shadow] duration-hover ease-out',
    variant === 'navy'
      ? 'bg-navy text-white hover:bg-[#0b3046] focus-visible:outline-navy'
      : 'bg-white text-navy hover:bg-[#f4efe9] focus-visible:outline-white',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-default aria-disabled:opacity-60',
    className,
  )
  const inner = (
    <>
      <span>{children}</span>
      {arrow && (
        <span aria-hidden className="arrow-nudge leading-none">
          <Arrow />
        </span>
      )}
    </>
  )
  if (typeof rest.href === 'string') {
    const { href, ...a } = rest as AsLink
    return (
      <SmartLink href={href} className={cls} {...a}>
        {inner}
      </SmartLink>
    )
  }
  const { type = 'button', ...b } = rest as AsButton
  return (
    <button type={type} className={cls} {...b}>
      {inner}
    </button>
  )
}
