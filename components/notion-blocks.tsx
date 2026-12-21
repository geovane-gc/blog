import { Fragment, type ReactNode } from 'react'
import katex from 'katex'
import { highlight } from 'sugar-high'
import type { RichTextItemResponse } from '@notionhq/client/build/src/api-endpoints'
import type { Block, Post } from '@/lib/notion'
import { headingId, plain } from '@/lib/reading'
import { Tweet } from '@/components/tweet'
import { ZoomableImage } from '@/components/zoomable-image'
import { embedFor } from '@/lib/embeds'
import { renderMermaid } from '@/lib/mermaid'

type Context = { postsById: Map<string, Post> }

function normalizeId(value: string) {
  return value.replaceAll('-', '').toLowerCase()
}

const NOTION_HOSTS = /(^|\.)(notion\.so|notion\.com|notion\.site)$/

function notionPageId(href: string) {
  if (href.startsWith('/')) return href.slice(1).split(/[?#]/)[0]
  const url = URL.parse(href)
  if (!url || !NOTION_HOSTS.test(url.hostname)) return null
  return url.pathname.replaceAll('-', '').match(/[0-9a-f]{32}$/i)?.[0] ?? null
}

function resolveHref(href: string, context: Context) {
  const id = notionPageId(href)
  if (id === null) return href
  const post = context.postsById.get(normalizeId(id))
  return post ? `/posts/${post.slug}` : null
}

function RichText({ text, context }: { text: RichTextItemResponse[]; context: Context }) {
  return text.map((part, index) => {
    const { bold, italic, strikethrough, underline, code } = part.annotations
    let node: ReactNode = part.plain_text
    if (part.type === 'equation') node = <MathFormula expression={part.equation.expression} display={false} />
    if (code) node = <code>{node}</code>
    if (bold) node = <strong>{node}</strong>
    if (italic) node = <em>{node}</em>
    if (strikethrough) node = <s>{node}</s>
    if (underline) node = <u>{node}</u>
    const href = part.href ? resolveHref(part.href, context) : null
    if (href) {
      const external = href.startsWith('http')
      node = (
        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {node}
        </a>
      )
    }
    return <Fragment key={index}>{node}</Fragment>
  })
}

function Heading({
  level,
  text,
  context,
}: {
  level: 2 | 3 | 4
  text: RichTextItemResponse[]
  context: Context
}) {
  const Tag = `h${level}` as const
  const id = headingId(text)
  return (
    <Tag id={id}>
      <a href={`#${id}`} className="anchor" aria-hidden="true" tabIndex={-1} />
      <RichText text={text} context={context} />
    </Tag>
  )
}

function Caption({ text, context }: { text: RichTextItemResponse[]; context: Context }) {
  if (text.length === 0) return null
  return (
    <figcaption>
      <RichText text={text} context={context} />
    </figcaption>
  )
}

function MathFormula({ expression, display }: { expression: string; display: boolean }) {
  const html = katex.renderToString(expression, { displayMode: display, throwOnError: false, output: 'htmlAndMathml' })
  const Tag = display ? 'div' : 'span'
  return <Tag className={display ? 'math-block' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
}

async function MermaidDiagram({
  id,
  source,
  caption,
  context,
}: {
  id: string
  source: string
  caption: RichTextItemResponse[]
  context: Context
}) {
  const svg = await renderMermaid(id, source)
  if (!svg) return <CodeBlock source={source} caption={caption} context={context} />
  const label = plain(caption)
  return (
    <figure>
      <div className="diagram" role="img" aria-label={label || 'Diagram'} dangerouslySetInnerHTML={{ __html: svg }} />
      <Caption text={caption} context={context} />
    </figure>
  )
}

function CodeBlock({ source, caption, context }: { source: string; caption: RichTextItemResponse[]; context: Context }) {
  return (
    <figure>
      <pre>
        <code dangerouslySetInnerHTML={{ __html: highlight(source) }} />
      </pre>
      <Caption text={caption} context={context} />
    </figure>
  )
}

function EmbedOrLink({ url, caption, context }: { url: string; caption: RichTextItemResponse[]; context: Context }) {
  const embed = embedFor(url)
  if (!embed) return <LinkCard url={url} caption={caption} context={context} />
  if (embed.kind === 'tweet') {
    return (
      <figure>
        <Tweet url={embed.url} />
        <Caption text={caption} context={context} />
      </figure>
    )
  }
  return (
    <figure>
      <iframe
        className={embed.height ? 'embed' : 'video'}
        style={embed.height ? { height: embed.height } : undefined}
        src={embed.src}
        title={plain(caption) || embed.title}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <Caption text={caption} context={context} />
    </figure>
  )
}

function Children({ block, context }: { block: Block; context: Context }) {
  return block.children ? <NotionBlocks blocks={block.children} context={context} /> : null
}

function LinkCard({ url, caption, context }: { url: string; caption: RichTextItemResponse[]; context: Context }) {
  return (
    <p>
      <a href={url} target="_blank" rel="noopener noreferrer">
        {caption.length > 0 ? <RichText text={caption} context={context} /> : url}
      </a>
    </p>
  )
}

function BlockView({ block, context }: { block: Block; context: Context }) {
  switch (block.type) {
    case 'paragraph':
      if (block.paragraph.rich_text.length === 0 && !block.children) return null
      return (
        <>
          <p>
            <RichText text={block.paragraph.rich_text} context={context} />
          </p>
          {block.children && (
            <div className="indent">
              <Children block={block} context={context} />
            </div>
          )}
        </>
      )
    case 'heading_1':
      return <Heading level={2} text={block.heading_1.rich_text} context={context} />
    case 'heading_2':
      return <Heading level={3} text={block.heading_2.rich_text} context={context} />
    case 'heading_3':
      return <Heading level={4} text={block.heading_3.rich_text} context={context} />
    case 'quote':
      return (
        <blockquote>
          <RichText text={block.quote.rich_text} context={context} />
          <Children block={block} context={context} />
        </blockquote>
      )
    case 'callout':
      return (
        <aside className="callout">
          {block.callout.icon?.type === 'emoji' && <span>{block.callout.icon.emoji}</span>}
          <div>
            <RichText text={block.callout.rich_text} context={context} />
            <Children block={block} context={context} />
          </div>
        </aside>
      )
    case 'code': {
      const source = plain(block.code.rich_text)
      if (block.code.language === 'mermaid') {
        return <MermaidDiagram id={block.id} source={source} caption={block.code.caption} context={context} />
      }
      return <CodeBlock source={source} caption={block.code.caption} context={context} />
    }
    case 'divider':
      return <hr />
    case 'image': {
      const src =
        block.image.type === 'file'
          ? `/api/notion-file/${block.id}`
          : block.image.external.url
      return (
        <figure>
          <ZoomableImage src={src} alt={plain(block.image.caption)} />
          <Caption text={block.image.caption} context={context} />
        </figure>
      )
    }
    case 'video': {
      if (block.video.type === 'file') {
        return (
          <figure>
            <video src={`/api/notion-file/${block.id}`} controls preload="metadata" className="w-full" />
            <Caption text={block.video.caption} context={context} />
          </figure>
        )
      }
      if (block.video.type !== 'external') return null
      return <EmbedOrLink url={block.video.external.url} caption={block.video.caption} context={context} />
    }
    case 'bookmark':
      return <LinkCard url={block.bookmark.url} caption={block.bookmark.caption} context={context} />
    case 'embed':
      return <EmbedOrLink url={block.embed.url} caption={block.embed.caption} context={context} />
    case 'link_preview':
      return <LinkCard url={block.link_preview.url} caption={[]} context={context} />
    case 'equation':
      return <MathFormula expression={block.equation.expression} display />
    case 'toggle':
      return (
        <details>
          <summary>
            <RichText text={block.toggle.rich_text} context={context} />
          </summary>
          <Children block={block} context={context} />
        </details>
      )
    case 'to_do':
      return (
        <div className="todo">
          <input type="checkbox" checked={block.to_do.checked} readOnly disabled />
          <div>
            <RichText text={block.to_do.rich_text} context={context} />
            <Children block={block} context={context} />
          </div>
        </div>
      )
    case 'table': {
      const rows = block.children ?? []
      const hasHeader = block.table.has_column_header
      return (
        <table>
          <tbody>
            {rows.map((row, rowIndex) =>
              row.type === 'table_row' ? (
                <tr key={row.id}>
                  {row.table_row.cells.map((cell, cellIndex) => {
                    const Cell =
                      (hasHeader && rowIndex === 0) ||
                      (block.table.has_row_header && cellIndex === 0)
                        ? 'th'
                        : 'td'
                    return (
                      <Cell key={cellIndex}>
                        <RichText text={cell} context={context} />
                      </Cell>
                    )
                  })}
                </tr>
              ) : null,
            )}
          </tbody>
        </table>
      )
    }
    case 'column_list':
      return (
        <div className="columns">
          <Children block={block} context={context} />
        </div>
      )
    case 'column':
      return (
        <div>
          <Children block={block} context={context} />
        </div>
      )
    case 'synced_block':
      return <Children block={block} context={context} />
    default:
      return null
  }
}

function ListItem({ block, context }: { block: Block; context: Context }) {
  const text =
    block.type === 'bulleted_list_item'
      ? block.bulleted_list_item.rich_text
      : block.type === 'numbered_list_item'
        ? block.numbered_list_item.rich_text
        : []
  return (
    <li>
      <RichText text={text} context={context} />
      <Children block={block} context={context} />
    </li>
  )
}

export function NotionBlocks({ blocks, context }: { blocks: Block[]; context: Context }) {
  const nodes: ReactNode[] = []
  let index = 0

  while (index < blocks.length) {
    const block = blocks[index]
    if (block.type === 'bulleted_list_item' || block.type === 'numbered_list_item') {
      const type = block.type
      const items: Block[] = []
      while (blocks[index]?.type === type) {
        items.push(blocks[index])
        index += 1
      }
      const List = type === 'bulleted_list_item' ? 'ul' : 'ol'
      nodes.push(
        <List key={block.id}>
          {items.map((item) => (
            <ListItem key={item.id} block={item} context={context} />
          ))}
        </List>,
      )
      continue
    }
    nodes.push(<BlockView key={block.id} block={block} context={context} />)
    index += 1
  }

  return nodes
}

export function createContext(posts: Post[]): Context {
  return { postsById: new Map(posts.map((post) => [normalizeId(post.id), post])) }
}
