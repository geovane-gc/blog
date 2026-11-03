import { getImageUrl } from '@/lib/notion'

const BLOCK_ID = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ blockId: string }> },
) {
  const { blockId } = await params
  if (!BLOCK_ID.test(blockId)) return new Response(null, { status: 404 })

  const url = await getImageUrl(blockId)
  if (!url) return new Response(null, { status: 404 })

  const image = await fetch(url, { cache: 'no-store' })
  if (!image.ok) return new Response(null, { status: 502 })

  return new Response(image.body, {
    headers: {
      'Content-Type': image.headers.get('content-type') ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  })
}
