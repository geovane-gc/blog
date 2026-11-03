import { PostView } from '@/components/post-view'
import { getPosts } from '@/lib/notion'

export const revalidate = 60

export default async function Home() {
  const [latest] = await getPosts()

  if (!latest) return <p className="text-neutral-500">Nothing published yet.</p>

  return <PostView post={latest} />
}
