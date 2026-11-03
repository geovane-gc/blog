'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Item = { id: string; slug: string; title: string }

export function PostNav({ posts }: { posts: Item[] }) {
  const pathname = usePathname()
  const activeSlug = pathname === '/' ? posts[0]?.slug : pathname.replace('/posts/', '')

  return (
    <ul className="flex flex-col gap-2.5 text-sm">
      {posts.map((post) => {
        const active = post.slug === activeSlug
        return (
          <li key={post.id}>
            <Link
              href={`/posts/${post.slug}`}
              aria-current={active ? 'page' : undefined}
              className={`block leading-snug transition-colors ${
                active ? 'text-accent' : 'text-neutral-500 hover:text-neutral-100'
              }`}
            >
              {post.title}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
