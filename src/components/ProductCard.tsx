'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Media, Product } from '@/payload-types'
import { addToCart } from '@/lib/cart'

const BADGES: Record<string, string> = { new: 'Новинка', hit: 'Хіт', sale: 'Акція' }
const fmt = (n: number) => `${n.toLocaleString('uk-UA')} грн`
const mediaOf = (x: unknown): Media | null => (x && typeof x === 'object' ? (x as Media) : null)

export function ProductCard({ product }: { product: Product }) {
  const variants = product.variants ?? []
  const [idx, setIdx] = useState<number | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const firstAvail = Math.max(
    0,
    variants.findIndex((v) => (v.stock ?? 0) > 0),
  )
  const cur = idx ?? firstAvail
  const v = variants[cur]
  const vStock = v?.stock ?? 0
  const maxQty = Math.max(1, Math.min(vStock, 99))
  const inStock = variants.some((x) => (x.stock ?? 0) > 0)

  const cheapest = variants.reduce<(typeof variants)[number] | null>(
    (min, x) => (!min || x.price < min.price ? x : min),
    null,
  )
  const hasRange = new Set(variants.map((x) => x.price)).size > 1
  // поки покупець не обрав варіант, показуємо «від»; після вибору точну ціну
  const shown = idx !== null && v ? v : cheapest
  const showFrom = idx === null && hasRange

  const main = (product.images ?? [])
    .map((i) => mediaOf(i.image))
    .find((m): m is Media => Boolean(m?.url))

  const rating = product.ratingAvg ?? 0
  const count = product.reviewsCount ?? 0
  const href = `/products/${product.slug}`

  const onAdd = () => {
    if (!v || vStock <= 0) return
    addToCart(
      {
        sku: v.sku,
        productId: String(product.id),
        slug: product.slug ?? '',
        title: product.title,
        variantLabel: v.label ?? undefined,
        price: v.price,
        image: main?.url ?? undefined,
      },
      qty,
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div className="p-card">
      <Link href={href} className="p-card__media" tabIndex={-1} aria-hidden="true">
        {main ? (
          <img src={main.url!} alt={main.alt || product.title} loading="lazy" />
        ) : (
          <div className="p-card__noimg">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <circle cx="9" cy="10" r="1.8" />
              <path d="M21 16l-5-5-8 8" />
            </svg>
          </div>
        )}

        {!!product.badges?.length && (
          <div className="p-card__badges">
            {product.badges.map((b) => (
              <span key={b} className={`badge badge--${b}`}>
                {BADGES[b]}
              </span>
            ))}
          </div>
        )}
      </Link>

      <div className="p-card__body">
        {cheapest && <div className="p-card__sku">Артикул: {v?.sku ?? cheapest.sku}</div>}
        <Link href={href} className="p-card__title">
          {product.title}
        </Link>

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

        {shown && (
          <div className="p-card__price">
            <span className="p-card__now">
              {showFrom ? 'від ' : ''}
              {fmt(shown.price)}
            </span>
            {shown.oldPrice && shown.oldPrice > shown.price && (
              <span className="p-card__old">{fmt(shown.oldPrice)}</span>
            )}
          </div>
        )}

        <div className={inStock ? 'p-card__stock' : 'p-card__stock p-card__stock--out'}>
          {inStock ? 'В наявності' : 'Немає в наявності'}
        </div>
      </div>

      {inStock && (
        <div className="p-card__extra">
          {variants.length > 1 && (
            <div className="var-list" role="group" aria-label="Варіант">
              {variants.map((x, i) => (
                <button
                  key={x.sku}
                  type="button"
                  disabled={(x.stock ?? 0) <= 0}
                  className={`var-chip${i === cur ? ' var-chip--active' : ''}`}
                  onClick={() => {
                    setIdx(i)
                    setQty(1)
                  }}
                >
                  {x.label || x.sku}
                </button>
              ))}
            </div>
          )}

          <div className="buy__row">
            <div className="qty qty--sm">
              <button
                type="button"
                aria-label="Менше"
                disabled={qty <= 1}
                onClick={() => setQty((q) => q - 1)}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                aria-label="Більше"
                disabled={qty >= maxQty}
                onClick={() => setQty((q) => q + 1)}
              >
                +
              </button>
            </div>
            <button
              type="button"
              className="btn btn--primary buy__btn"
              disabled={vStock <= 0}
              onClick={onAdd}
            >
              {added ? 'Додано ✓' : 'У кошик'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
