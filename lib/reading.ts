import type { RichTextItemResponse } from '@notionhq/client/build/src/api-endpoints'
import type { Block } from '@/lib/notion'
import { slugify } from '@/lib/notion'

export type TreeItem = { id: string; text: string; depth: 0 | 1 }

const WORDS_PER_MINUTE = 230

export function plain(text: RichTextItemResponse[]) {
  return text.map((part) => part.plain_text).join('')
}

export function headingId(text: RichTextItemResponse[]) {
  return slugify(plain(text))
}

function headingOf(block: Block) {
  switch (block.type) {
    case 'heading_1':
      return { level: 2, text: block.heading_1.rich_text }
    case 'heading_2':
      return { level: 3, text: block.heading_2.rich_text }
    case 'heading_3':
      return { level: 4, text: block.heading_3.rich_text }
    default:
      return null
  }
}

export function buildTree(blocks: Block[]): TreeItem[] {
  const headings = blocks.flatMap((block) => {
    const found = headingOf(block)
    if (!found) return []
    const id = headingId(found.text)
    return id ? [{ id, text: plain(found.text), level: found.level }] : []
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
