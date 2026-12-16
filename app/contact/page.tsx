import type { Metadata } from 'next'
import { ContactForm } from '@/components/contact-form'
import { TextArea } from '@/components/text-area'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send me a message.',
}

export default function Contact() {
  return (
    <TextArea>
      <h1 className="text-[2rem] leading-[1.1] font-semibold tracking-[-.03em] md:text-[2.75rem]">Get in touch</h1>
      <p className="mt-3 mb-10 text-ink-2">Send me a message and I'll reply by email.</p>
      <ContactForm />
    </TextArea>
  )
}
