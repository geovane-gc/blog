import Link from 'next/link'
import { site } from '@/lib/site'

const links = [
  { href: '/', label: 'Posts' },
  { href: '/contact', label: 'Contact' },
  { href: '/rss', label: 'RSS' },
]

function Logo() {
  return (
    <svg width="33" height="21" viewBox="0 0 33 21" aria-hidden="true" className="fill-accent">
      <path d="M3 0h3v3h-3zM6 0h3v3h-3zM9 0h3v3h-3zM0 3h3v3h-3zM12 3h3v3h-3zM0 6h3v3h-3zM0 9h3v3h-3zM6 9h3v3h-3zM9 9h3v3h-3zM12 9h3v3h-3zM0 12h3v3h-3zM12 12h3v3h-3zM0 15h3v3h-3zM12 15h3v3h-3zM3 18h3v3h-3zM6 18h3v3h-3zM9 18h3v3h-3zM21 0h3v3h-3zM24 0h3v3h-3zM27 0h3v3h-3zM18 3h3v3h-3zM30 3h3v3h-3zM18 6h3v3h-3zM18 9h3v3h-3zM18 12h3v3h-3zM18 15h3v3h-3zM30 15h3v3h-3zM21 18h3v3h-3zM24 18h3v3h-3zM27 18h3v3h-3z" />
    </svg>
  )
}

export function Header() {
  return (
    <header data-mask="" className="relative z-2 border-b border-line-soft bg-bg">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-6 py-3.5">
        <Link href="/" className="flex items-center gap-3 text-[15px] font-semibold transition-colors hover:text-accent">
          <Logo />
          {site.name}
        </Link>
        <nav aria-label="Site" className="flex gap-6 text-sm font-medium text-muted">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
