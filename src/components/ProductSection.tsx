import Link from 'next/link'
import type { Product } from '@/payload-types'
import { ProductCard } from './ProductCard'
import { Carousel } from './Carousel'

export function ProductSection({
  title,
  href,
  linkLabel,
  products,
}: {
  title: string
  href: string
  linkLabel: string
  products: Product[]
}) {
  if (products.length === 0) return null

  return (
    <section className="container section">
      <div className="section__head">
        <h2 className="section__title">{title}</h2>
        <Link href={href} className="section__more">
          {linkLabel}
        </Link>
      </div>

      <Carousel label={title}>
        {products.map((p) => (
          <li key={p.id} className="carousel__item">
            <ProductCard product={p} />
          </li>
        ))}
      </Carousel>
    </section>
  )
}
