import { NextRequest, NextResponse } from 'next/server'
import { clean, clientIp, createRateLimiter, crossOrigin, escapeHtml, isEmail, mailFrom, mailTo, formReply, isFormPost, readBody, refuse, REFUSAL_TEXT, transport } from '@/lib/mail'
import { footer } from '@/content/site'

/**
 * POST /api/subscribe  { email, website(honeypot) }  (mailing-list sign-up on its own; the enquiry
 * form's checkbox is sent with /api/contact instead)
 * There is no mailing-list provider yet: each sign-up emails the marina ("New mailing list subscriber") over
 * the same transport and with the same guards as /api/contact (src/lib/mail.ts).
 * 200 { success: true } | 400 { error: 'Invalid email' } | 403 | 413 / 415 | 429 (5 / 10 min per IP) | 500
 * A native form post (no JS: application/x-www-form-urlencoded) gets a small HTML page instead.
 */
export const runtime = 'nodejs'

const limiter = createRateLimiter(5)

export async function POST(request: NextRequest) {
  try {
    if (crossOrigin(request)) return refuse(request, 403, 'Forbidden', REFUSAL_TEXT[403])
    if (limiter.check(clientIp(request))) return refuse(request, 429, 'Too many requests', REFUSAL_TEXT[429])
    const read = await readBody(request)
    if (!read.ok) return read.res
    const { body, form } = read
    const c = { success: footer.subscribeSuccess, errors: footer.subscribeErrors }
    const reply = (status: number, json: Record<string, unknown>, text: string) =>
      form ? formReply(request, status, text) : NextResponse.json(json, { status })

    if (clean(body?.website, 200)) return reply(200, { success: true }, c.success)
    const email = clean(body?.email, 320)
    if (!email || !isEmail(email)) return reply(400, { error: 'Invalid email' }, c.errors.email)

    limiter.charge()
    await transport().sendMail({
      from: mailFrom(),
      to: mailTo(),
      replyTo: { name: '', address: email },
      subject: 'New mailing list subscriber',
      text: `New mailing list subscriber: ${email}\n\nSigned up via the website.`,
      html: `
        <h2>New mailing list subscriber</h2>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p>Signed up via the website.</p>
      `,
    })

    return reply(200, { success: true }, c.success)
  } catch (error) {
    console.error('Error sending subscribe email:', error)
    if (isFormPost(request)) return formReply(request, 500, footer.subscribeErrors.failed)
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 })
  }
}
