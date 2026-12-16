import type { ReactNode } from 'react'

// Text never sits on the pixel field: the area gets a solid background and the field fades around it.
export function TextArea({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <section data-mask="" className={`max-w-[720px] bg-bg shadow-[0_0_0_24px_var(--color-bg)] ${className}`}>
      {children}
    </section>
  )
}
