import { site } from '@/lib/site'

const MIN_FILL_MS = 3000
const RATE_LIMIT = 3
const RATE_WINDOW_MS = 60 * 60 * 1000
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const attempts = new Map<string, number[]>()

function isRateLimited(ip: string) {
  const now = Date.now()
  for (const [key, times] of attempts) {
    const recent = times.filter((time) => now - time < RATE_WINDOW_MS)
    if (recent.length > 0) attempts.set(key, recent)
    else attempts.delete(key)
  }
  const recent = attempts.get(ip) ?? []
  if (recent.length >= RATE_LIMIT) return true
  attempts.set(ip, [...recent, now])
  return false
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status })
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') return fail('Invalid request.', 400)

  if (text(body.company)) return Response.json({ ok: true })

  const elapsed = Date.now() - Number(body.startedAt)
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) {
    return fail('That was quick! Please wait a moment and try again.', 400)
  }

  const name = text(body.name).replace(/\s+/g, ' ')
  const email = text(body.email)
  const message = text(body.message)

  if (!name || name.length > 100) return fail('Please enter your name.', 400)
  if (email.length > 200 || !EMAIL.test(email)) return fail('Please enter a valid email.', 400)
  if (message.length < 10 || message.length > 5000) {
    return fail('Your message should be between 10 and 5000 characters.', 400)
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  if (isRateLimited(ip)) return fail('Too many messages. Please try again later.', 429)

  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  if (!apiKey || !to) {
    console.error('Contact form is not configured: RESEND_API_KEY or CONTACT_TO_EMAIL is missing.')
    return fail("Your message couldn't be sent. Please try again later.", 503)
  }

  const response = await fetch(process.env.RESEND_API_URL ?? 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL ?? `${site.name} <onboarding@resend.dev>`,
      to: [to],
      reply_to: email,
      subject: `New message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    }),
  })

  if (!response.ok) {
    console.error('Contact email failed:', response.status, await response.text())
    return fail("Your message couldn't be sent. Please try again later.", 502)
  }

  return Response.json({ ok: true })
}
