import Link from 'next/link'
import type { AnchorHTMLAttributes, ReactNode } from 'react'

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string; children?: ReactNode }

/** next/link for internal routes; a plain <a> for tel:, mailto:, http(s): and #hash links (http opens in a new tab). */
export default function SmartLink({ href, children, ...rest }: Props) {
  if (/^(https?:|mailto:|tel:|#)/.test(href)) {
    const external = /^https?:/.test(href)
    return (
      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} {...rest}>
      {children}
    </Link>
  )
}
