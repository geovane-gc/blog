import { createContext, NotionBlocks } from '@/components/notion-blocks'
import { Stars } from '@/components/stars'
import { getPostBlocks, getPosts, type Post } from '@/lib/notion'
import { formatDate } from '@/lib/site'

export async function PostView({ post }: { post: Post }) {
  const [blocks, posts] = await Promise.all([getPostBlocks(post.id), getPosts()])

  return (
    <article>
      <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{post.title}</h1>
      <p className="mt-3 mb-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-500">
        {post.rating !== null && <Stars rating={post.rating} />}
        {post.category && <span>{post.category}</span>}
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </p>
      <div className="prose">
        <NotionBlocks blocks={blocks} context={createContext(posts)} />
      </div>
    </article>
  )
}
