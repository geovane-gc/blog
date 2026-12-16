'use client'

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import type { TreeItem } from '@/lib/reading'

const CELLS = 20
const ACTIVE_LINE = 0.4
const COMPLETE = 0.98

function Trophy() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="fill-bg">
      <path d="M2 0h10v2H2zM0 2h2v4H0zM12 2h2v4h-2zM2 2h10v4H2zM2 6h2v2H2zM10 6h2v2h-2zM4 6h6v4H4zM6 10h2v2H6zM3 12h8v2H3z" />
    </svg>
  )
}

export function ReadingRail({
  tree,
  readingTime,
  children,
}: {
  tree: TreeItem[]
  readingTime: string
  children: ReactNode
}) {
  const article = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    function update() {
      const bottom = (article.current?.getBoundingClientRect().bottom ?? 0) + window.scrollY
      const distance = bottom - window.innerHeight
      setProgress(distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0)

      const active = tree.findLast(({ id }) => {
        const heading = document.getElementById(id)
        return heading !== null && heading.getBoundingClientRect().top < window.innerHeight * ACTIVE_LINE
      })
      setActiveId(active?.id ?? null)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [tree])

  function go(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' })
    history.pushState(null, '', `#${id}`)
  }

  const filled = Math.round(progress * CELLS)

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 z-50 h-1 bg-[repeating-linear-gradient(90deg,var(--color-accent)_0_8px,transparent_8px_10px)]"
        style={{ width: `${progress * 100}%` }}
      />
      <div className="flex flex-wrap items-start gap-10">
        <article
          ref={article}
          data-mask=""
          className="min-w-0 max-w-[720px] flex-[999_1_520px] bg-bg shadow-[0_0_0_24px_var(--color-bg)]"
        >
          {children}
        </article>
        <aside
          data-mask=""
          aria-label="Reading progress"
          className="sticky top-6 w-60 flex-none max-[1180px]:hidden"
        >
          <div className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-[18px]">
            {tree.length > 0 && (
              <nav aria-label="Sections" className="flex flex-col gap-2.5 text-[13px]">
                <p className="font-mono text-[11px] tracking-[.08em] text-muted">ON THIS PAGE</p>
                <ul className="flex flex-col gap-2.5">
                  {tree.map((item) => {
                    const active = item.id === activeId
                    return (
                      <li key={item.id} className={item.depth === 1 ? 'pl-4' : undefined}>
                        <a
                          href={`#${item.id}`}
                          onClick={(event) => go(event, item.id)}
                          aria-current={active ? 'location' : undefined}
                          className={`flex items-center gap-2.5 transition-colors ${active ? 'text-ink' : 'text-muted hover:text-ink'}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`size-1.5 flex-none ${active ? 'bg-accent shadow-[inset_0_0_0_1px_var(--color-accent)]' : 'shadow-[inset_0_0_0_1px_var(--color-dim)]'}`}
                          />
                          <span className="min-w-0 truncate">{item.text}</span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            )}
            <div className="flex flex-col gap-2.5">
              <div aria-hidden="true" className="grid grid-cols-20 gap-0.5">
                {Array.from({ length: CELLS }, (_, index) => (
                  <span key={index} className={`aspect-square ${index < filled ? 'bg-accent' : 'bg-cell'}`} />
                ))}
              </div>
              <p className="flex justify-between font-mono text-[11px] tracking-[.06em] text-muted uppercase">
                <span>{readingTime} read</span>
                <span className="text-ink">{String(Math.round(progress * 100)).padStart(2, '0')}%</span>
              </p>
            </div>
            {progress > COMPLETE && (
              <p
                role="status"
                className="flex items-center gap-2.5 rounded-md bg-accent px-3 py-2.5 text-[13px] font-semibold text-bg"
              >
                <Trophy />
                Post complete
              </p>
            )}
          </div>
        </aside>
      </div>
    </>
  )
}
