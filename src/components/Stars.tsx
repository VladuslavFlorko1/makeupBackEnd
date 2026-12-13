export function Stars({ value }: { value: number }) {
  return (
    <span className="stars" role="img" aria-label={`Оцінка ${value} з 5`}>
      <span className="stars__base">★★★★★</span>
      <span className="stars__fill" style={{ width: `${(value / 5) * 100}%` }}>
        ★★★★★
      </span>
    </span>
  )
}
