import type { Metadata } from 'next'
import { ContactForm } from '@/components/contact-form'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send me a message.',
}

export default function Contact() {
  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Get in touch</h1>
      <p className="mt-3 mb-10 text-neutral-400">Send me a message and I'll reply by email.</p>
      <ContactForm />
    </section>
  )
}
