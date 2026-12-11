'use client'

import { useState } from 'react'
import { addToCart} from '@/lib/cart'

type Variant = {
  sku: string
  label?: string | null
  price: number
  oldPrice?: number | null
  stock: number
}

const fmt = (n: number) => `${n.toLocaleString('uk-UA')} грн`

export function AddToCart({
  product,
  variants,
}: {
  product: { id: string; slug: string; title: string; image?: string }
  variants: Variant[]
}) {
  const firstAvailable = Math.max(
    0,
    variants.findIndex((v) => v.stock > 0),
  )
  const [idx, setIdx] = useState(firstAvailable)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const v = variants[idx]
  if (!v) return null

  const inStock = v.stock > 0
  const max = Math.max(1, Math.min(v.stock, 99))

  
  const onAdd = () => {
    addToCart(
      {
        sku: v.sku,
        productId: product.id,
        slug: product.slug,
        title: product.title,
        variantLabel: v.label ?? undefined,
        price: v.price,
        image: product.image,
      },
      qty,
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div className="buy">
      <div className="buy__price">
        <span className="buy__now">{fmt(v.price)}</span>
        {v.oldPrice && v.oldPrice > v.price && <span className="buy__old">{fmt(v.oldPrice)}</span>}
      </div>

      <div className="buy__sku">Артикул: {v.sku}</div>

      {variants.length > 1 && (
        <div className="var-list" role="group" aria-label="Варіант">
          {variants.map((x, i) => (
            <button
              key={x.sku}
              type="button"
              disabled={x.stock <= 0}
              className={`var-chip${i === idx ? ' var-chip--active' : ''}`}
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

      <div className={inStock ? 'buy__stock' : 'buy__stock buy__stock--out'}>
        {inStock ? 'В наявності' : 'Немає в наявності'}
      </div>

      <div className="buy__row">
        <div className="qty">
          <button
            type="button"
            aria-label="Менше"
            disabled={qty <= 1 || !inStock}
            onClick={() => setQty((q) => q - 1)}
          >
            −
          </button>
          <span>{inStock ? qty : 0}</span>
          <button
            type="button"
            aria-label="Більше"
            disabled={qty >= max || !inStock}
            onClick={() => setQty((q) => q + 1)}
          >
            +
          </button>
        </div>
        <button
          type="button"
          className="btn btn--primary buy__btn"
          disabled={!inStock}
          onClick={onAdd}
        >
          {added ? 'Додано ✓' : 'У кошик'}
        </button>
      </div>
    </div>
  )
}
