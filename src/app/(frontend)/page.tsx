import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'

const asMedia = (m: unknown): Media | null => (m && typeof m === 'object' ? (m as Media) : null)

export default async function HomePage() {
  const payload = await getPayloadClient()

  const [banners, categories] = await Promise.all([
    payload.find({
      collection: 'banners',
      where: { active: { equals: true } },
      sort: 'order',
      pagination: false,
      depth: 1,
    }),
    payload.find({
      collection: 'categories',
      where: { showOnHome: { equals: true } },
      sort: 'order',
      pagination: false,
      depth: 1,
    }),
  ])

  return (
    <>
      {banners.docs.length > 0 && (
        <section className="banners" aria-label="Акції">
          <div className="banners__track">
            {banners.docs.map((b) => {
              const desktop = asMedia(b.imageDesktop)
              const mobile = asMedia(b.imageMobile)
              if (!desktop?.url) return null

              const picture = (
                <picture>
                  {mobile?.url && <source media="(max-width: 767px)" srcSet={mobile.url} />}
                  <img src={desktop.url} alt={desktop.alt || b.title} />
                </picture>
              )

              return b.link ? (
                <Link key={b.id} href={b.link} className="banner">
                  {picture}
                </Link>
              ) : (
                <div key={b.id} className="banner">
                  {picture}
                </div>
              )
            })}
          </div>
        </section>
      )}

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
          <h2 className="section__title">Популярні категорії</h2>
          <ul className="cat-grid">
            {categories.docs.map((c) => {
              const img = asMedia(c.image)
              return (
                <li key={c.id}>
                  <Link href={`/catalog?category=${c.slug}`} className="cat-card">
                    <span className="cat-card__img">
                      {img?.url && <img src={img.url} alt={c.name} loading="lazy" />}
                    </span>
                    <span className="cat-card__name">{c.name}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <div className="center">
            <Link href="/catalog" className="btn btn--outline">
              Всі категорії
            </Link>
          </div>
        </section>
      )}
    </>
  )
}
