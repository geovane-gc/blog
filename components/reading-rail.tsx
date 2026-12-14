'use client'

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import type { TreeItem } from '@/lib/reading'

const CELLS = 28
const ACTIVE_LINE = 0.4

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

      let active: string | null = null
      for (const { id } of tree) {
        const heading = document.getElementById(id)
        if (heading && heading.getBoundingClientRect().top < window.innerHeight * ACTIVE_LINE) active = id
      }
      setActiveId(active)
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
        className="fixed top-0 left-0 z-50 h-0.5 bg-accent"
        style={{ width: `${progress * 100}%` }}
      />
      <div className="xl:grid xl:grid-cols-[minmax(0,43rem)_15rem] xl:justify-between xl:gap-8">
        <article ref={article}>{children}</article>
        <aside aria-label="Reading progress" className="hidden xl:block">
          <div className="sticky top-8 font-mono text-xs">
            {tree.length > 0 && (
              <nav aria-label="Tree" className="mb-6">
                <p className="mb-2 tracking-[.02em] text-neutral-500">TREE</p>
                <ul className="flex flex-col gap-1.5">
                  {tree.map((item) => {
                    const active = item.id === activeId
                    return (
                      <li key={item.id} className={item.depth === 1 ? 'pl-4' : undefined}>
                        <a
                          href={`#${item.id}`}
                          onClick={(event) => go(event, item.id)}
                          aria-current={active ? 'location' : undefined}
                          className={`flex transition-colors ${active ? 'text-neutral-100' : 'text-neutral-500 hover:text-neutral-300'}`}
                        >
                          <span className={`mr-[10px] ${active ? 'text-neutral-300' : 'text-neutral-700'}`}>└</span>
                          <span className="min-w-0 truncate">{item.text}</span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            )}
            <p className="whitespace-nowrap text-neutral-700">
              <b className="font-normal text-neutral-300">{'▓'.repeat(filled)}</b>
              {'░'.repeat(CELLS - filled)}
              <span className="ml-2 text-neutral-500">{String(Math.round(progress * 100)).padStart(2, '0')}%</span>
            </p>
            <p className="mt-2 text-neutral-500">{readingTime} READ</p>
          </div>
        </aside>
      </div>
    </>
  )
}
