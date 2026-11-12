'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'
import Arrow from './Arrow'

type Props = {
  id: string
  name: string
  /** the visible placeholder doubles as the accessible label (rendered visually hidden); CSS uppercases it */
  label: string
  value: string
  onChange: (v: string) => void
  type?: 'text' | 'email' | 'tel'
  autoComplete?: string
  /** default true */
  required?: boolean
  /**
   * a <select> with these options (the "Vessel length" field): the label shows as the empty
   * first option, a thin ↓ sits at the right end of the rule
   */
  options?: readonly string[]
  /** a <textarea> of one ruled line that grows with its content */
  multiline?: boolean
  /** 'navy' = white type + white 75% rule on the navy footer (default); 'cream' = navy on cream */
  tone?: 'navy' | 'cream'
  error?: string | null
  /** while the form is sending: read-only (not disabled, so focus is never dropped to <body>) */
  readOnly?: boolean
  className?: string
}

/**
 * Underline field (footer enquiry form): transparent, no box, a 1px rule (white 75% on navy),
 * Manrope 14 uppercase label-as-placeholder; 16px input text on phones so iOS never zooms. Focus:
 * the rule turns solid and 2px (box-shadow), 350ms. Errors: rule + message in the error colour,
 * wired with aria-invalid / aria-describedby (role=alert). The <label> is visually hidden.
 *
 *   <UnderlineField id="fn" name="firstName" label="First name" value={v} onChange={setV} autoComplete="given-name" />
 *   <UnderlineField id="vl" name="vesselLength" label="Vessel length" options={vesselLengths} required={false} … />
 */
export default function UnderlineField({
  id,
  name,
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  required = true,
  options,
  multiline,
  tone = 'navy',
  error,
  readOnly,
  className,
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const errorId = `${id}-error`
  const dark = tone === 'navy'

  useEffect(() => {
    const el = ref.current
    if (!el || !multiline) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value, multiline])

  const base = cn(
    'block w-full rounded-none border-0 border-b bg-transparent px-0 pb-[max(10px,calc(var(--u)*12))] pt-0 font-sans text-field uppercase outline-none',
    'leading-[1.2] max-md:pb-[7px] max-md:text-[16px] max-md:leading-none max-md:normal-case placeholder:uppercase focus-visible:outline-none',
    'transition-[border-color,box-shadow] duration-hover ease-out',
    dark ? 'text-white placeholder:text-white' : 'text-navy placeholder:text-navy',
    error
      ? cn(dark ? 'border-error-on-navy focus:shadow-[0_1px_0_0_var(--error-on-navy)]' : 'border-error focus:shadow-[0_1px_0_0_var(--error)]')
      : dark
        ? 'border-field-line focus:border-white focus:shadow-[0_1px_0_0_#fff]'
        : 'border-navy/60 focus:border-navy focus:shadow-[0_1px_0_0_var(--navy)]',
    readOnly && 'opacity-60',
  )
  const common = {
    id,
    name,
    autoComplete,
    required,
    'aria-required': required || undefined,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  } as const

  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      {options ? (
        <>
          <select
            {...common}
            value={value}
            // a read-only select still opens: ignore changes while sending
            onChange={(e) => !readOnly && onChange(e.target.value)}
            aria-readonly={readOnly || undefined}
            className={cn(base, 'cursor-pointer appearance-none pr-8 max-md:uppercase', dark && '[&>option]:text-navy')}
          >
            <option value="">{label}</option>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <Arrow direction="down" className={cn('pointer-events-none absolute right-[calc(var(--u)*4)] top-0 h-[max(14px,calc(var(--u)*16))] w-[max(14px,calc(var(--u)*16))] max-md:-top-[3px] max-md:right-0 max-md:h-[calc(var(--um)*17)] max-md:w-[calc(var(--um)*17)]', dark ? 'text-white' : 'text-navy')} />
        </>
      ) : multiline ? (
        <textarea ref={ref} rows={1} {...common} value={value} readOnly={readOnly} placeholder={label} onChange={(e) => onChange(e.target.value)} className={cn(base, 'resize-none overflow-hidden normal-case')} />
      ) : (
        <input
          type={type}
          inputMode={type === 'email' ? 'email' : type === 'tel' ? 'tel' : undefined}
          {...common}
          value={value}
          readOnly={readOnly}
          placeholder={label}
          onChange={(e) => onChange(e.target.value)}
          className={cn(base, 'normal-case placeholder:uppercase')}
        />
      )}
      {error && (
        <p id={errorId} role="alert" className={cn('mt-2 text-fine', dark ? 'text-error-on-navy' : 'text-error')}>
          {error}
        </p>
      )}
    </div>
  )
}
