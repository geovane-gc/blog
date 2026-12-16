import { site } from '@/lib/site'
import { FIELD_CELL, WORD_H, WORD_W } from '@/lib/wordmark'

export function Hero() {
  return (
    <section className="relative z-1 mx-auto flex max-w-[1320px] flex-col gap-5 px-6 pt-14 pb-6">
      <div
        data-wordmark=""
        aria-hidden="true"
        className="max-w-full"
        style={{ width: WORD_W * FIELD_CELL, aspectRatio: `${WORD_W} / ${WORD_H}` }}
      />
      <p
        data-mask=""
        className="max-w-[520px] bg-bg text-base leading-relaxed text-ink-2 shadow-[0_0_0_8px_var(--color-bg)]"
      >
        {site.tagline}
      </p>
    </section>
  )
}
