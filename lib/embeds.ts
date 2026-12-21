export type Embed =
  | { kind: 'frame'; src: string; title: string; height?: number }
  | { kind: 'tweet'; url: string }

const SPOTIFY_TYPES = new Set(['track', 'album', 'playlist', 'episode', 'show', 'artist'])

export function youtubeId(url: string) {
  const match = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
  return match?.[1]
}

export function embedFor(href: string): Embed | null {
  const url = URL.parse(href)
  if (!url || url.protocol !== 'https:') return null
  const host = url.hostname.replace(/^www\./, '')
  const parts = url.pathname.split('/').filter(Boolean)

  const youtube = youtubeId(href)
  if (youtube) return { kind: 'frame', src: `https://www.youtube-nocookie.com/embed/${youtube}`, title: 'YouTube video' }

  if ((host === 'x.com' || host === 'twitter.com') && parts[1] === 'status' && /^\d+$/.test(parts[2] ?? '')) {
    return { kind: 'tweet', url: `https://twitter.com/${parts[0]}/status/${parts[2]}` }
  }

  if (host === 'vimeo.com' && /^\d+$/.test(parts[0] ?? '')) {
    return { kind: 'frame', src: `https://player.vimeo.com/video/${parts[0]}`, title: 'Vimeo video' }
  }

  if (host === 'loom.com' && parts[0] === 'share' && parts[1]) {
    return { kind: 'frame', src: `https://www.loom.com/embed/${parts[1]}`, title: 'Loom video' }
  }

  if (host === 'open.spotify.com' && SPOTIFY_TYPES.has(parts[0] ?? '') && parts[1]) {
    return {
      kind: 'frame',
      src: `https://open.spotify.com/embed/${parts[0]}/${parts[1]}`,
      title: 'Spotify player',
      height: parts[0] === 'track' || parts[0] === 'episode' ? 152 : 352,
    }
  }

  if (host === 'codepen.io' && (parts[1] === 'pen' || parts[1] === 'embed') && parts[2]) {
    return {
      kind: 'frame',
      src: `https://codepen.io/${parts[0]}/embed/${parts[2]}?default-tab=result&theme-id=dark`,
      title: 'CodePen',
      height: 420,
    }
  }

  if (host === 'figma.com' && ['file', 'design', 'proto', 'board'].includes(parts[0] ?? '')) {
    return {
      kind: 'frame',
      src: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(href)}`,
      title: 'Figma file',
    }
  }

  if (host === 'public.flourish.studio' && parts[0] === 'visualisation' && /^\d+$/.test(parts[1] ?? '')) {
    return { kind: 'frame', src: `https://flo.uri.sh/visualisation/${parts[1]}/embed`, title: 'Flourish chart', height: 480 }
  }

  if (host === 'datawrapper.dwcdn.net' && parts[0]) {
    return { kind: 'frame', src: href, title: 'Datawrapper chart', height: 480 }
  }

  if (host === 'google.com' && url.pathname.startsWith('/maps/embed')) {
    return { kind: 'frame', src: href, title: 'Google Maps', height: 400 }
  }

  return null
}
