import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import { Stars } from '@/components/Stars'

export const metadata: Metadata = { title: 'Відгуки клієнтів' }

const PAGE_SIZE = 20

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page } = await searchParams
  const pageNum = Math.max(1, Number(page) || 1)

  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'reviews',
    sort: '-createdAt',
    limit: PAGE_SIZE,
    page: pageNum,
    depth: 1,
  })

  return (
    <div className="container section about">
      <h1 className="page-title">Відгуки клієнтів</h1>

      {result.docs.length === 0 ? (
        <p className="empty">Відгуків поки немає.</p>
      ) : (
        <ul className="rev-list">
          {result.docs.map((r) => {
            const product = r.product && typeof r.product === 'object' ? r.product : null
            return (
              <li key={r.id} className="rev-card">
                <div className="rev-card__head">
                  <strong>{r.author}</strong>
                  <Stars value={r.rating} />
                  <time className="review__date" dateTime={r.createdAt}>
                    {new Date(r.createdAt).toLocaleDateString('uk-UA')}
                  </time>
                </div>
                <p className="rev-card__text rev-card__text--full">{r.text}</p>
                {product?.slug && (
                  <Link href={`/products/${product.slug}`} className="rev-card__product">
                    {product.title}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {result.totalPages > 1 && (
        <nav className="pager" aria-label="Сторінки">
          {result.hasPrevPage ? (
            <Link href={`/reviews?page=${pageNum - 1}`} className="btn btn--outline">
              Назад
            </Link>
          ) : (
            <span />
          )}
          <span className="pager__info">
            {result.page} / {result.totalPages}
          </span>
          {result.hasNextPage ? (
            <Link href={`/reviews?page=${pageNum + 1}`} className="btn btn--outline">
              Далі
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  )
}
