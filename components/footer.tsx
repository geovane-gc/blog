import { site } from '@/lib/site'

export function Footer() {
  return (
    <footer data-mask="" className="relative z-1 border-t border-line-soft bg-bg">
      <p className="mx-auto max-w-[1320px] px-6 py-5 text-[13px] text-muted">
        © {new Date().getFullYear()} {site.name} · Written in Notion, served by Next.js ·{' '}
        <span className="text-accent">Move the mouse and click the background</span>
      </p>
    </footer>
  )
}
