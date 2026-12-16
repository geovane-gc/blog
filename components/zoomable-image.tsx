'use client'

import { useRef } from 'react'

export function ZoomableImage({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={alt ? `Expand image: ${alt}` : 'Expand image'}
        className="block w-full cursor-zoom-in"
      >
        <img src={src} alt={alt} loading="lazy" />
      </button>
      <dialog
        ref={dialog}
        onClick={() => dialog.current?.close()}
        aria-label={alt || 'Expanded image'}
        className="zoom m-0 h-dvh max-h-none w-screen max-w-none cursor-zoom-out bg-bg/95 p-4 backdrop:bg-bg md:p-8"
      >
        <img src={src} alt={alt} loading="lazy" />
        <button
          type="button"
          aria-label="Close image"
          className="fixed top-3 right-4 text-2xl leading-none text-ink-2 transition-colors hover:text-accent"
        >
          ×
        </button>
      </dialog>
    </>
  )
}
