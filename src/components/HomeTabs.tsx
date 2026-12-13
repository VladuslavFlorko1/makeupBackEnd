'use client'

import { useState } from 'react'
import type { Product } from '@/payload-types'
import { ProductCard } from './ProductCard'
import { Carousel } from './Carousel'

export type HomeTab = { key: string; label: string; products: Product[] }

export function HomeTabs({ tabs }: { tabs: HomeTab[] }) {
  const visible = tabs.filter((t) => t.products.length > 0)
  const [active, setActive] = useState(visible[0]?.key)

  if (visible.length === 0) return null
  const current = visible.find((t) => t.key === active) ?? visible[0]

  return (
    <section className="container section">
      <div className="chips" role="tablist">
        {visible.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === current.key}
            className={t.key === current.key ? 'chip chip--active' : 'chip'}
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Carousel key={current.key} label={current.label}>
        {current.products.map((p) => (
          <li key={p.id} className="carousel__item">
            <ProductCard product={p} />
          </li>
        ))}
      </Carousel>
    </section>
  )
}
