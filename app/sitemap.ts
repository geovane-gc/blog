import type { MetadataRoute } from 'next'
import { getPosts } from '@/lib/notion'
import { site } from '@/lib/site'

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts()
  return [
    { url: site.url },
    { url: `${site.url}/contact` },
    ...posts.map((post) => ({
      url: `${site.url}/posts/${post.slug}`,
      lastModified: post.date,
    })),
  ]
}
