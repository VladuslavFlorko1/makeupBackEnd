import { cache } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '@/lib/payload'
import { ProductGallery } from '@/components/ProductGallery'
import { AddToCart } from '@/components/AddToCart'
import { ReviewForm } from '@/components/ReviewForm'

const BADGES: Record<string, string> = { new: 'Новинка', hit: 'Хіт', sale: 'Акція' }

const getProduct = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { and: [{ slug: { equals: slug } }, { active: { equals: true } }] },
    limit: 1,
    depth: 1,
  })
  return res.docs[0] ?? null
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) return { title: 'Товар не знайдено' }
  return {
    title: product.title,
    description: product.ingredients?.slice(0, 160) || undefined,
  }
}

const Stars = ({ value }: { value: number }) => (
  <span className="stars" role="img" aria-label={`Оцінка ${value} з 5`}>
    <span className="stars__base">★★★★★</span>
    <span className="stars__fill" style={{ width: `${(value / 5) * 100}%` }}>
      ★★★★★
    </span>
  </span>
)

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) notFound()

  const payload = await getPayloadClient()
  const reviews = await payload.find({
    collection: 'reviews',
    where: { product: { equals: product.id } },
    sort: '-createdAt',
    limit: 50,
    depth: 0,
  })

  const images = (product.images ?? []).flatMap((i) => {
    const m = i.image
    return m && typeof m === 'object' && m.url ? [{ url: m.url, alt: m.alt }] : []
  })

  const brand = product.brand && typeof product.brand === 'object' ? product.brand : null

  const variants = (product.variants ?? []).map((v) => ({
    sku: v.sku,
    label: v.label,
    price: v.price,
    oldPrice: v.oldPrice,
    stock: v.stock ?? 0,
  }))

  const rating = product.ratingAvg ?? 0
  const count = product.reviewsCount ?? 0

  return (
    <div className="container section">
      <Link href="/catalog" className="back-link">
        ← Каталог
      </Link>

      <div className="pdp">
        <ProductGallery images={images} title={product.title} />

        <div className="pdp__info">
          {!!product.badges?.length && (
            <div className="pdp__badges">
              {product.badges.map((b) => (
                <span key={b} className={`badge badge--${b}`}>
                  {BADGES[b]}
                </span>
              ))}
            </div>
          )}

          <h1 className="pdp__title">{product.title}</h1>

          {brand?.slug && (
            <Link href={`/catalog?brand=${brand.slug}`} className="pdp__brand">
              {brand.name}
            </Link>
          )}

          {count > 0 && (
            <a href="#reviews" className="pdp__rating">
              <Stars value={rating} />
              <span>
                {rating.toFixed(1)} · {count}
              </span>
            </a>
          )}

          <AddToCart
            product={{
              id: String(product.id),
              slug: product.slug ?? '',
              title: product.title,
              image: images[0]?.url,
            }}
            variants={variants}
          />

          {product.ingredients && (
            <div className="pdp__desc">
              <h2>Опис</h2>
              <p>{product.ingredients}</p>
            </div>
          )}
        </div>
      </div>

      <section className="reviews" id="reviews">
        <h2 className="reviews__title">Відгуки {count > 0 && `(${count})`}</h2>

        {reviews.docs.length === 0 ? (
          <p className="empty">Відгуків поки немає. Будьте першими!</p>
        ) : (
          <ul className="reviews__list">
            {reviews.docs.map((r) => (
              <li key={r.id} className="review">
                <div className="review__head">
                  <strong>{r.author}</strong>
                  <Stars value={r.rating} />
                  <time className="review__date" dateTime={r.createdAt}>
                    {new Date(r.createdAt).toLocaleDateString('uk-UA')}
                  </time>
                </div>
                <p className="review__text">{r.text}</p>
              </li>
            ))}
          </ul>
        )}

        <ReviewForm productId={String(product.id)} />
      </section>
    </div>
  )
}
