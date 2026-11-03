export function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="tracking-widest">
      <span className="text-accent">{'★'.repeat(rating)}</span>
      <span className="text-neutral-700">{'★'.repeat(5 - rating)}</span>
    </span>
  )
}
