'use client'

import { useCallback, useState } from 'react'

export type FormStatus = 'idle' | 'sending' | 'sent' | 'error'

/**
 * POST JSON to one of our API routes (/api/contact, /api/subscribe) and track the state.
 * `send(payload, messages)` resolves true on success; on failure `error` holds the message to show
 * (network, rate limit, invalid input, or other server failure). Used by the footer enquiry form.
 */
export function useFormPost(endpoint: string) {
  const [status, setStatus] = useState<FormStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  const send = useCallback(
    async (payload: Record<string, string>, messages: { failed: string; network: string; rateLimited?: string; invalid?: string }) => {
      setStatus('sending')
      setError(null)
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (res.ok) {
          setStatus('sent')
          return true
        }
        setError(
          res.status === 429 && messages.rateLimited
            ? messages.rateLimited
            : res.status === 400 && messages.invalid
              ? messages.invalid
              : messages.failed,
        )
      } catch {
        setError(messages.network)
      }
      setStatus('error')
      return false
    },
    [endpoint],
  )

  return { status, error, send, sending: status === 'sending', sent: status === 'sent' }
}

export { EMAIL_RE } from '@/lib/email'
