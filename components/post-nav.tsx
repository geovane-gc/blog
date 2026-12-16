'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Post, PostType } from '@/lib/notion'

type Item = Pick<Post, 'id' | 'slug' | 'title' | 'type' | 'rating'>

const groups: { type: PostType; label: string }[] = [
  { type: 'post', label: 'Posts' },
  { type: 'note', label: 'Notes' },
  { type: 'recommendation', label: 'Recommendations' },
]

export function PostNav({ posts }: { posts: Item[] }) {
  const pathname = usePathname()
  const activeSlug = pathname === '/' ? posts[0]?.slug : pathname.replace('/posts/', '')

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const items = posts.filter((post) => post.type === group.type)
        if (items.length === 0) return null

        return (
          <section key={group.type} className="flex flex-col gap-2.5">
            <h2 className="flex justify-between font-mono text-[11px] font-medium tracking-[.08em] text-muted uppercase">
              {group.label}
              <span className="text-faint">{String(items.length).padStart(2, '0')}</span>
            </h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {items.map((post) => {
                const active = post.slug === activeSlug
                return (
                  <li key={post.id}>
                    <Link
                      href={`/posts/${post.slug}`}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-baseline justify-between gap-2 leading-snug transition-colors ${
                        active ? 'text-accent' : 'pl-4 text-muted hover:text-ink'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {active && <span aria-hidden="true" className="size-1.5 flex-none bg-accent" />}
                        {post.title}
                      </span>
                      {post.rating !== null && (
                        <span
                          className="shrink-0 font-mono text-xs text-accent tabular-nums"
                          aria-label={`${post.rating} out of 5 stars`}
                        >
                          ★ {post.rating}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
