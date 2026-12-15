import Link from 'next/link'
import type { Where } from 'payload'
import { getPayloadClient } from '@/lib/payload'
import { getMenu, type MenuCategory } from '@/lib/menu'
import { ProductCard } from '@/components/ProductCard'
import { CategoryPicker } from '@/components/CategoryPicker'
import { BrandPicker } from '@/components/BrandPicker'

const PAGE_SIZE = 24

const BADGE_TITLES = { hit: 'Хіти', new: 'Новинки', sale: 'Найкраща ціна' } as const
type BadgeKey = keyof typeof BADGE_TITLES

type SP = { category?: string; brand?: string; badge?: string; search?: string; page?: string }
const flatten = (nodes: MenuCategory[]): MenuCategory[] =>
  nodes.flatMap((n) => [n, ...flatten(n.children)])
const idsOf = (n: MenuCategory): string[] => [n.id, ...n.children.flatMap(idsOf)]

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams
  const payload = await getPayloadClient()
  const tree = await getMenu()

  const category = sp.category ? flatten(tree).find((c) => c.slug === sp.category) : undefined
  const badge = (Object.keys(BADGE_TITLES) as BadgeKey[]).find((b) => b === sp.badge)
  const search = sp.search?.trim().slice(0, 100) || undefined

  const brandPool = category
    ? category.brands
    : [...new Map(tree.flatMap((c) => c.brands).map((b) => [b.id, b])).values()].sort((a, b) =>
        a.name.localeCompare(b.name, 'uk'),
      )
  const brand = sp.brand ? brandPool.find((b) => b.slug === sp.brand) : undefined

  const pageNum = Math.max(1, Number(sp.page) || 1)

  const and: Where[] = [{ active: { equals: true } }]
  if (category) and.push({ categories: { in: idsOf(category) } })
  if (brand) and.push({ brand: { equals: brand.id } })
  if (badge) and.push({ badges: { equals: badge } })
  if (search) {
    const s = search.toLocaleLowerCase('uk')
    const catIds = [
      ...new Set(
        flatten(tree)
          .filter((c) => c.name.toLocaleLowerCase('uk').includes(s))
          .flatMap(idsOf), 
      ),
    ]
    const brandIds = [
      ...new Set(
        tree
          .flatMap((c) => c.brands)
          .filter((b) => b.name.toLocaleLowerCase('uk').includes(s))
          .map((b) => b.id),
      ),
    ]
    const or: Where[] = [{ title: { like: search } }, { 'variants.sku': { like: search } }]
    if (catIds.length) or.push({ categories: { in: catIds } })
    if (brandIds.length) or.push({ brand: { in: brandIds } })
    and.push({ or })
  }  
  const result = await payload.find({
    collection: 'products',
    where: { and },
    sort: '-createdAt',
    limit: PAGE_SIZE,
    page: pageNum,
    depth: 1,
  })

  const href = (p: Partial<SP>) => {
    const q = new URLSearchParams()
    const next = { category: sp.category, brand: sp.brand, badge: badge, search, ...p }
    Object.entries(next).forEach(([k, v]) => v && q.set(k, String(v)))
    const s = q.toString()
    return s ? `/catalog?${s}` : '/catalog'
  }

  const title = search
    ? `Результати пошуку: «${search}»`
    : badge
      ? BADGE_TITLES[badge]
      : (category?.name ?? 'Каталог')

  return (
    <div className="container section">
      <h1 className="page-title">{title}</h1>

      <div className="filters">
        <CategoryPicker tree={tree} activeSlug={category?.slug} activeName={category?.name} />
        {brandPool.length > 0 && (
          <BrandPicker
            allHref={href({ brand: undefined, page: undefined })}
            items={brandPool.map((b) => ({
              id: b.id,
              name: b.name,
              href: href({ brand: b.slug, page: undefined }),
            }))}
            activeId={brand?.id}
            activeName={brand?.name}
          />
        )}
      </div>

      {result.docs.length === 0 ? (
        <p className="empty">
          {search
            ? `За запитом «${search}» нічого не знайдено.`
            : 'У цій добірці поки немає товарів.'}
        </p>
      ) : (
        <ul className="p-grid">
          {result.docs.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}

      {result.totalPages > 1 && (
        <nav className="pager" aria-label="Сторінки">
          {result.hasPrevPage ? (
            <Link href={href({ page: String(pageNum - 1) })} className="btn btn--outline">
              Назад
            </Link>
          ) : (
            <span />
          )}
          <span className="pager__info">
            {result.page} / {result.totalPages}
          </span>
          {result.hasNextPage ? (
            <Link href={href({ page: String(pageNum + 1) })} className="btn btn--outline">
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
