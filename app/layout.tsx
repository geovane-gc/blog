import './global.css'
import type { Metadata } from 'next'
import { Geist, JetBrains_Mono } from 'next/font/google'
import type { ReactNode } from 'react'
import { Field } from '@/components/field'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { Hero } from '@/components/hero'
import { Sidebar } from '@/components/sidebar'
import { site } from '@/lib/site'

const geist = Geist({ subsets: ['latin'], variable: '--font-body' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-label' })

export const revalidate = 60

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url,
    siteName: site.name,
    locale: 'en_US',
    type: 'website',
  },
  alternates: { types: { 'application/rss+xml': '/rss' } },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`bg-bg text-ink ${geist.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased">
        <div className="relative min-h-screen overflow-x-clip">
          <Field />
          <Header />
          <Hero />
          <div className="relative z-1 mx-auto flex max-w-[1320px] flex-wrap items-start gap-12 px-6 pt-8 pb-20">
            <Sidebar />
            <main className="min-w-0 flex-[999_1_560px]">{children}</main>
          </div>
          <Footer />
        </div>
      </body>
    </html>
  )
}
