import type { ReactNode } from 'react'
import { createContext, NotionBlocks } from '@/components/notion-blocks'
import { ReadingRail } from '@/components/reading-rail'
import { Stars } from '@/components/stars'
import { getPostBlocks, getPosts, type Post } from '@/lib/notion'
import { buildTree, readingMinutes } from '@/lib/reading'
import { formatDate } from '@/lib/site'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-xs tracking-[.02em] text-neutral-500 uppercase">{label}</dt>
      <dd className="text-sm">
        <span className="font-mono text-neutral-600">└ </span>
        {children}
      </dd>
    </div>
  )
}

export async function PostView({ post }: { post: Post }) {
  const [blocks, posts] = await Promise.all([getPostBlocks(post.id), getPosts()])
  const minutes = readingMinutes(blocks)
  const readingTime = minutes === 1 ? '1 minute' : `${minutes} minutes`

  return (
    <ReadingRail tree={buildTree(blocks)} readingTime={readingTime}>
      <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{post.title}</h1>
      <dl className="mt-4 mb-10 grid grid-cols-[repeat(auto-fill,minmax(9rem,max-content))] gap-x-10 gap-y-4 text-neutral-300">
        <Field label="Published">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </Field>
        {post.category && <Field label="Category">{post.category}</Field>}
        {post.rating !== null && (
          <Field label="Rating">
            <Stars rating={post.rating} />
          </Field>
        )}
        <Field label="Reading time">{readingTime}</Field>
      </dl>
      <div className="prose">
        <NotionBlocks blocks={blocks} context={createContext(posts)} />
      </div>
    </ReadingRail>
  )
}
