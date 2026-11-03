import { getFile } from '@/lib/notion'

const BLOCK_ID = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ blockId: string }> },
) {
  const { blockId } = await params
  if (!BLOCK_ID.test(blockId)) return new Response(null, { status: 404 })

  const file = await getFile(blockId)
  if (!file) return new Response(null, { status: 404 })

  if (file.type === 'video') {
    return new Response(null, {
      status: 307,
      headers: { Location: file.url, 'Cache-Control': 'no-store' },
    })
  }

  const image = await fetch(file.url, { cache: 'no-store' })
  if (!image.ok) return new Response(null, { status: 502 })

  return new Response(image.body, {
    headers: {
      'Content-Type': image.headers.get('content-type') ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  })
}
