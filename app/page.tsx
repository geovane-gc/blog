import { PostView } from '@/components/post-view'
import { TextArea } from '@/components/text-area'
import { getPosts } from '@/lib/notion'

export const revalidate = 60

export default async function Home() {
  const [latest] = await getPosts()

  if (!latest) return (
      <TextArea>
        <p className="text-muted">Nothing published yet.</p>
      </TextArea>
    )

  return <PostView post={latest} />
}
