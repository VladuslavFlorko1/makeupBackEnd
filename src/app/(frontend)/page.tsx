import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'
import { BannerSlider, type BannerItem } from '@/components/BannerSlider'
import { Carousel } from '@/components/Carousel'
import { ProductSection } from '@/components/ProductSection'
import { ReviewForm } from '@/components/ReviewForm'
import { Stars } from '@/components/Stars'

const asMedia = (m: unknown): Media | null => (m && typeof m === 'object' ? (m as Media) : null)

export default async function HomePage() {
  const payload = await getPayloadClient()

  const byBadge = (badge: 'hit' | 'new' | 'sale') =>
    payload.find({
      collection: 'products',
      where: { and: [{ active: { equals: true } }, { badges: { equals: badge } }] },
      sort: '-createdAt',
      limit: 10,
      depth: 1,
    })

  // запити йдуть по черзі, щоб не ловити помилку «session has ended»
  const banners = await payload.find({
    collection: 'banners',
    where: { active: { equals: true } },
    sort: 'order',
    pagination: false,
    depth: 1,
  })
  const categories = await payload.find({
    collection: 'categories',
    where: { parent: { exists: false } },
    sort: 'order',
    pagination: false,
    depth: 1,
  })
  const hits = await byBadge('hit')
  const news = await byBadge('new')
  const sales = await byBadge('sale')
  const reviews = await payload.find({
    collection: 'reviews',
    sort: '-createdAt',
    limit: 4,
    depth: 1,
  })

  const bannerItems: BannerItem[] = banners.docs.flatMap((b) => {
    const desktop = asMedia(b.imageDesktop)
    const mobile = asMedia(b.imageMobile)
    if (!desktop?.url) return []
    return [
      {
        id: String(b.id),
        title: b.title,
        link: b.link,
        desktop: desktop.url,
        mobile: mobile?.url ?? null,
        alt: desktop.alt || b.title,
      },
    ]
  })

  return (
    <>
      {bannerItems.length > 0 && <BannerSlider items={bannerItems} />}

      <div className="container section">
        <Link href="/catalog" className="catalog-btn">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
            <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
            <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
            <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
          </svg>
          Каталог товарів
        </Link>
      </div>

      {categories.docs.length > 0 && (
        <section className="container section">
          <h2 className="section__title">Категорії</h2>
          <Carousel label="Категорії" compact>
            {categories.docs.map((c) => {
              const img = asMedia(c.image)
              return (
                <li key={c.id} className="carousel__item carousel__item--cat">
                  <Link href={`/catalog?category=${c.slug}`} className="cat-card">
                    <span className="cat-card__img">
                      {img?.url && <img src={img.url} alt={c.name} loading="lazy" />}
                    </span>
                    <span className="cat-card__name">{c.name}</span>
                  </Link>
                </li>
              )
            })}
          </Carousel>
        </section>
      )}

      <ProductSection
        title="Хіти"
        href="/catalog?badge=hit"
        linkLabel="Всі хіти"
        products={hits.docs}
      />
      <ProductSection
        title="Новинки"
        href="/catalog?badge=new"
        linkLabel="Всі новинки"
        products={news.docs}
      />
      <ProductSection
        title="Найкраща ціна"
        href="/catalog?badge=sale"
        linkLabel="Всі акції"
        products={sales.docs}
      />

      <section className="container section">
        <h2 className="section__title">Відгуки клієнтів</h2>
        <div className="rev-layout">
          <div className="rev-layout__form">
            <ReviewForm title="Залишити відгук про магазин" />
          </div>

          <div className="rev-layout__list">
            {reviews.docs.length === 0 ? (
              <p className="empty">Відгуків поки немає. Будьте першими!</p>
            ) : (
              <>
                <ul className="rev-list">
                  {reviews.docs.map((r) => {
                    const product = r.product && typeof r.product === 'object' ? r.product : null
                    return (
                      <li key={r.id} className="rev-card">
                        <div className="rev-card__head">
                          <strong>{r.author}</strong>
                          <Stars value={r.rating} />
                        </div>
                        <p className="rev-card__text">{r.text}</p>
                        {product?.slug && (
                          <Link href={`/products/${product.slug}`} className="rev-card__product">
                            {product.title}
                          </Link>
                        )}
                      </li>
                    )
                  })}
                </ul>
                <div className="center">
                  <Link href="/reviews" className="btn btn--outline">
                    Всі відгуки
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
