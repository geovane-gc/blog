import './global.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'
import { Sidebar } from '@/components/sidebar'
import { site } from '@/lib/site'

const inter = Inter({ subsets: ['latin'], variable: '--font-body' })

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
    <html lang="en" className={`bg-black text-neutral-100 ${inter.variable}`}>
      <body className="mx-auto grid max-w-5xl gap-10 xl:max-w-[82rem] px-6 font-sans antialiased md:grid-cols-[14rem_minmax(0,1fr)] md:gap-16">
        <Sidebar />
        <main className="min-w-0 pb-20 md:py-14">{children}</main>
      </body>
    </html>
  )
}
