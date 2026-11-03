import { cache } from 'react'
import {
  APIResponseError,
  Client,
  collectPaginatedAPI,
  extractDatabaseId,
  isFullBlock,
  isFullPage,
} from '@notionhq/client'
import type {
  BlockObjectResponse,
  PageObjectResponse,
} from '@notionhq/client/build/src/api-endpoints'

export type PostType = 'post' | 'note' | 'recommendation'

export type Post = {
  id: string
  slug: string
  title: string
  date: string
  summary: string
  type: PostType
  category: string
  rating: number | null
}

export type Block = BlockObjectResponse & { children?: Block[] }

type Property = PageObjectResponse['properties'][string]

function requireEnv(name: string) {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} is not set. See README.md for the Notion setup.`)
  }
  return value
}

const getClient = cache(
  () =>
    new Client({
      auth: requireEnv('NOTION_TOKEN'),
      baseUrl: process.env.NOTION_BASE_URL,
    }),
)

const getDataSourceId = cache(async () => {
  const raw = requireEnv('NOTION_DATABASE_ID')
  const databaseId = extractDatabaseId(raw)
  if (!databaseId) {
    throw new Error('NOTION_DATABASE_ID is not a valid Notion database ID or URL.')
  }
  const database = await getClient().databases.retrieve({ database_id: databaseId })
  const dataSource = 'data_sources' in database ? database.data_sources[0] : undefined
  if (!dataSource) {
    throw new Error('The Notion database has no data source.')
  }
  return dataSource.id
})

function plainText(property: Property | undefined) {
  if (property?.type === 'title') {
    return property.title.map((part) => part.plain_text).join('').trim()
  }
  if (property?.type === 'rich_text') {
    return property.rich_text.map((part) => part.plain_text).join('').trim()
  }
  return ''
}

function selectName(property: Property | undefined) {
  return property?.type === 'select' ? (property.select?.name ?? '') : ''
}

function postType(property: Property | undefined): PostType {
  const name = selectName(property).toLowerCase()
  return name === 'note' || name === 'recommendation' ? name : 'post'
}

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toPost(page: PageObjectResponse): Omit<Post, 'slug'> & { baseSlug: string } {
  const titleProperty = Object.values(page.properties).find(
    (property) => property.type === 'title',
  )
  const title = plainText(titleProperty) || 'Untitled'
  const dateProperty = page.properties.Date
  const date =
    (dateProperty?.type === 'date' && dateProperty.date?.start) || page.created_time
  const type = postType(page.properties.Type)
  const ratingProperty = page.properties.Rating
  const rawRating = ratingProperty?.type === 'number' ? ratingProperty.number : null
  const rating = rawRating === null ? null : Math.min(5, Math.max(0, Math.round(rawRating)))

  return {
    id: page.id,
    title,
    date,
    summary: plainText(page.properties.Summary),
    type,
    category: type === 'recommendation' ? selectName(page.properties.Category) : '',
    rating: type === 'recommendation' ? rating : null,
    baseSlug: slugify(plainText(page.properties.Slug) || title) || page.id.replaceAll('-', ''),
  }
}

export const getPosts = cache(async (): Promise<Post[]> => {
  const notion = getClient()
  const dataSourceId = await getDataSourceId()
  const results = await collectPaginatedAPI(notion.dataSources.query, {
    data_source_id: dataSourceId,
    filter: { property: 'Published', checkbox: { equals: true } },
  })

  const oldestFirst = results
    .filter((result): result is PageObjectResponse => result.object === 'page' && isFullPage(result))
    .map(toPost)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))

  const taken = new Set<string>()
  const posts = oldestFirst.map(({ baseSlug, ...post }) => {
    const slug = taken.has(baseSlug) ? `${baseSlug}-${post.id.slice(0, 8)}` : baseSlug
    taken.add(slug)
    return { ...post, slug }
  })

  return posts.reverse()
})

export const getPost = cache(async (slug: string) => {
  const posts = await getPosts()
  return posts.find((post) => post.slug === slug)
})

async function fetchChildren(blockId: string): Promise<Block[]> {
  const results = await collectPaginatedAPI(getClient().blocks.children.list, {
    block_id: blockId,
    page_size: 100,
  })

  const blocks: Block[] = []
  for (const result of results) {
    if (!isFullBlock(result)) continue
    const children =
      result.has_children && result.type !== 'child_page' && result.type !== 'child_database'
        ? await fetchChildren(result.id)
        : undefined
    blocks.push({ ...result, children })
  }
  return blocks
}

export const getPostBlocks = cache((pageId: string) => fetchChildren(pageId))

export async function getFile(blockId: string) {
  try {
    const block = await getClient().blocks.retrieve({ block_id: blockId })
    if (!isFullBlock(block)) return null
    if (block.type === 'image' && block.image.type === 'file') {
      return { type: 'image' as const, url: block.image.file.url }
    }
    if (block.type === 'video' && block.video.type === 'file') {
      return { type: 'video' as const, url: block.video.file.url }
    }
    return null
  } catch (error) {
    if (APIResponseError.isAPIResponseError(error) && error.status < 500) return null
    throw error
  }
}
