import type { ReactNode } from 'react'
import { createContext, NotionBlocks } from '@/components/notion-blocks'
import { ReadingRail } from '@/components/reading-rail'
import { Stars } from '@/components/stars'
import { getPostBlocks, getPosts, type Post, type PostType } from '@/lib/notion'
import { buildTree, readingMinutes } from '@/lib/reading'
import { formatDate } from '@/lib/site'

const typeLabels: Record<PostType, string> = { post: 'Post', note: 'Note', recommendation: 'Recommendation' }

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-2.5 rounded-lg border border-line bg-surface px-3 py-2">
      <dt className="font-mono text-[11px] tracking-[.06em] text-muted uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  )
}

export async function PostView({ post }: { post: Post }) {
  const [blocks, posts] = await Promise.all([getPostBlocks(post.id), getPosts()])
  const minutes = readingMinutes(blocks)
  const readingTime = minutes === 1 ? '1 minute' : `${minutes} minutes`

  return (
    <ReadingRail tree={buildTree(blocks)} readingTime={readingTime}>
      <p className="mb-3.5 flex items-center gap-2 font-mono text-[11px] tracking-[.08em] text-muted uppercase">
        <span aria-hidden="true" className="size-1.5 bg-accent" />
        {typeLabels[post.type]}
      </p>
      <h1 className="text-[2rem] leading-[1.1] font-semibold tracking-[-.03em] text-balance md:text-[2.75rem]">
        {post.title}
      </h1>
      <dl className="mt-7 mb-10 flex flex-wrap gap-2">
        <Field label="Published">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </Field>
        <Field label="Type">{typeLabels[post.type]}</Field>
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
