import { createContext, NotionBlocks } from '@/components/notion-blocks'
import { getPostBlocks, getPosts, type Post } from '@/lib/notion'
import { formatDate } from '@/lib/site'

export async function PostView({ post }: { post: Post }) {
  const [blocks, posts] = await Promise.all([getPostBlocks(post.id), getPosts()])

  return (
    <article>
      <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{post.title}</h1>
      <time dateTime={post.date} className="mt-3 mb-10 block text-sm text-neutral-500">
        {formatDate(post.date)}
      </time>
      <div className="prose">
        <NotionBlocks blocks={blocks} context={createContext(posts)} />
      </div>
    </article>
  )
}
