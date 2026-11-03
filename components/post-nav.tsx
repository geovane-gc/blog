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
    <div className="flex flex-col gap-7">
      {groups.map((group) => {
        const items = posts.filter((post) => post.type === group.type)
        if (items.length === 0) return null

        return (
          <section key={group.type}>
            <h2 className="mb-2.5 text-sm font-medium text-neutral-300">{group.label}</h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {items.map((post) => {
                const active = post.slug === activeSlug
                return (
                  <li key={post.id}>
                    <Link
                      href={`/posts/${post.slug}`}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-baseline justify-between gap-3 leading-snug transition-colors ${
                        active ? 'text-accent' : 'text-neutral-500 hover:text-neutral-100'
                      }`}
                    >
                      <span className="min-w-0">{post.title}</span>
                      {post.rating !== null && (
                        <span className="shrink-0 text-xs tabular-nums" aria-label={`${post.rating} out of 5 stars`}>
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
