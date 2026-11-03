'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'

type Status = 'idle' | 'sending' | 'sent'

const field =
  'w-full rounded-none border border-neutral-800 bg-transparent px-3 py-2 text-neutral-100 outline-none transition-colors focus:border-accent'

export function ContactForm() {
  const startedAt = useRef(0)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setError('')

    const values = Object.fromEntries(new FormData(event.currentTarget))
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, startedAt: startedAt.current }),
      })
      if (response.ok) {
        setStatus('sent')
        return
      }
      const body = await response.json().catch(() => null)
      setError(body?.error ?? 'Something went wrong. Please try again.')
    } catch {
      setError('Something went wrong. Please try again.')
    }
    setStatus('idle')
  }

  if (status === 'sent') {
    return <p role="status">Thanks! Your message is on its way, and I'll reply by email.</p>
  }

  return (
    <form onSubmit={submit} className="flex max-w-lg flex-col gap-5">
      <label className="flex flex-col gap-1.5 text-sm text-neutral-400">
        Name
        <input name="name" required maxLength={100} autoComplete="name" className={field} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm text-neutral-400">
        Email
        <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm text-neutral-400">
        Message
        <textarea name="message" required minLength={10} maxLength={5000} rows={6} className={field} />
      </label>
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="self-start bg-accent px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}
