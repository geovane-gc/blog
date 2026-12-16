import { TextArea } from '@/components/text-area'

export default function NotFound() {
  return (
    <TextArea>
      <h1 className="text-[2rem] leading-[1.1] font-semibold tracking-[-.03em] md:text-[2.75rem]">Nothing here</h1>
      <p className="mt-3 text-muted">This post doesn't exist, or it isn't published anymore.</p>
    </TextArea>
  )
}
