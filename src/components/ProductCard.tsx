import Link from 'next/link'
import type { Media, Product } from '@/payload-types'

const BADGES: Record<string, string> = { new: 'Новинка', hit: 'Хіт', sale: 'Акція' }
const fmt = (n: number) => `${n.toLocaleString('uk-UA')} грн`

export function ProductCard({ product }: { product: Product }) {
  const variants = product.variants ?? []
  const cheapest = variants.reduce<(typeof variants)[number] | null>(
    (min, v) => (!min || v.price < min.price ? v : min),
    null,
  )
  const hasRange = new Set(variants.map((v) => v.price)).size > 1
  const inStock = variants.some((v) => (v.stock ?? 0) > 0)

  const first = product.images?.[0]?.image
  const img = first && typeof first === 'object' ? (first as Media) : null

  const rating = product.ratingAvg ?? 0
  const count = product.reviewsCount ?? 0

  return (
    <Link href={`/products/${product.slug}`} className="p-card">
      <div className="p-card__media">
        {img?.url && <img src={img.url} alt={img.alt || product.title} loading="lazy" />}
        {!!product.badges?.length && (
          <div className="p-card__badges">
            {product.badges.map((b) => (
              <span key={b} className={`badge badge--${b}`}>
                {BADGES[b]}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="p-card__body">
        {cheapest && <div className="p-card__sku">Артикул: {cheapest.sku}</div>}
        <div className="p-card__title">{product.title}</div>

        {count > 0 && (
          <div className="p-card__rating">
            <span className="stars" role="img" aria-label={`Оцінка ${rating} з 5`}>
              <span className="stars__base">★★★★★</span>
              <span className="stars__fill" style={{ width: `${(rating / 5) * 100}%` }}>
                ★★★★★
              </span>
            </span>
            <span className="p-card__count">{count}</span>
          </div>
        )}

        {cheapest && (
          <div className="p-card__price">
            <span className="p-card__now">
              {hasRange ? 'від ' : ''}
              {fmt(cheapest.price)}
            </span>
            {cheapest.oldPrice && cheapest.oldPrice > cheapest.price && (
              <span className="p-card__old">{fmt(cheapest.oldPrice)}</span>
            )}
          </div>
        )}

        <div className={inStock ? 'p-card__stock' : 'p-card__stock p-card__stock--out'}>
          {inStock ? 'В наявності' : 'Немає в наявності'}
        </div>
      </div>
    </Link>
  )
}
