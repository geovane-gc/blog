'use client'

import { useEffect, useRef } from 'react'

type Twttr = { widgets?: { load: (element?: HTMLElement) => void } }

const SCRIPT_SRC = 'https://platform.twitter.com/widgets.js'

function loadWidgets(element: HTMLElement) {
  const twttr = (window as unknown as { twttr?: Twttr }).twttr
  if (twttr?.widgets) {
    twttr.widgets.load(element)
    return
  }
  if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return
  const script = document.createElement('script')
  script.src = SCRIPT_SRC
  script.async = true
  document.body.appendChild(script)
}

export function Tweet({ url }: { url: string }) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (container.current) loadWidgets(container.current)
  }, [url])

  return (
    <div ref={container} className="tweet">
      <blockquote className="twitter-tweet" data-theme="dark" data-dnt="true">
        <a href={url}>{url}</a>
      </blockquote>
    </div>
  )
}
