import { cn } from '@/lib/cn'
import { social } from '@/content/site'

/**
 * The footer's Facebook mark: a 1px white ring (34px at 1440, 26px on phones) around a solid "f".
 * Hover fills the ring white and turns the f navy. Server component.
 */
export default function FacebookLink({ className }: { className?: string }) {
  return (
    <a
      href={social.facebook.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={social.facebook.label}
      className={cn(
        'group inline-grid h-[max(30px,calc(var(--u)*34))] w-[max(30px,calc(var(--u)*34))] shrink-0 place-items-center rounded-full border border-white text-white',
        'transition-colors duration-hover ease-out hover:bg-white hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
        'max-md:h-[calc(var(--um)*26)] max-md:min-h-[26px] max-md:w-[calc(var(--um)*26)] max-md:min-w-[26px]',
        className,
      )}
    >
      <svg aria-hidden focusable="false" viewBox="5 3 14 19" fill="currentColor" className="aspect-[14/19] h-[62%] w-auto">
        <path d="M13.4 21v-7.6h2.6l.4-3h-3V8.5c0-.9.25-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V10.4H7.7v3h2.6V21h3.1z" />
      </svg>
    </a>
  )
}
