import type { RichTextItemResponse } from '@notionhq/client/build/src/api-endpoints'
import type { Block } from '@/lib/notion'
import { slugify } from '@/lib/notion'

export type TreeItem = { id: string; text: string; depth: 0 | 1 }

const WORDS_PER_MINUTE = 230

const headingLevels = { heading_1: 2, heading_2: 3, heading_3: 4 } as const

export function plain(text: RichTextItemResponse[]) {
  return text.map((part) => part.plain_text).join('')
}

export function headingId(text: RichTextItemResponse[]) {
  return slugify(plain(text))
}

export function buildTree(blocks: Block[]): TreeItem[] {
  const headings = blocks.flatMap((block) => {
    if (!(block.type in headingLevels)) return []
    const level = headingLevels[block.type as keyof typeof headingLevels]
    const { rich_text } = (block as unknown as Record<string, { rich_text: RichTextItemResponse[] }>)[block.type]
    const id = headingId(rich_text)
    return id ? [{ id, text: plain(rich_text), level }] : []
  })
  const [top, next] = [...new Set(headings.map((heading) => heading.level))].sort()
  return headings
    .filter((heading) => heading.level === top || heading.level === next)
    .map(({ id, text, level }) => ({ id, text, depth: level === top ? 0 : 1 }))
}

function countWords(blocks: Block[]): number {
  return blocks.reduce((total, block) => {
    const content = (block as unknown as Record<string, { rich_text?: RichTextItemResponse[] } | undefined>)[
      block.type
    ]
    const words = plain(content?.rich_text ?? []).split(/\s+/).filter(Boolean).length
    return total + words + countWords(block.children ?? [])
  }, 0)
}

export function readingMinutes(blocks: Block[]) {
  return Math.max(1, Math.ceil(countWords(blocks) / WORDS_PER_MINUTE))
}
