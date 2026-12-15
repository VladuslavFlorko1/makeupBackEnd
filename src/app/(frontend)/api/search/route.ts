import { NextResponse } from 'next/server'
import type { Where } from 'payload'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'

const asMedia = (m: unknown): Media | null => (m && typeof m === 'object' ? (m as Media) : null)

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q')?.trim() ?? ''
  if (q.length < 2) return NextResponse.json({ products: [], categories: [], brands: [] })

  const payload = await getPayloadClient()

  const [cats, brands] = await Promise.all([
    payload.find({ collection: 'categories', where: { name: { like: q } }, limit: 5, depth: 0 }),
    payload.find({ collection: 'brands', where: { name: { like: q } }, limit: 5, depth: 0 }),
  ])

  const catIds = cats.docs.map((c) => c.id)
  const subs = catIds.length
    ? await payload.find({
        collection: 'categories',
        where: { parent: { in: catIds } },
        limit: 100,
        depth: 0,
        pagination: false,
      })
    : { docs: [] }
  const allCatIds = [...catIds, ...subs.docs.map((c) => c.id)]
  const brandIds = brands.docs.map((b) => b.id)

  const or: Where[] = [{ title: { like: q } }, { 'variants.sku': { like: q } }]
  if (allCatIds.length) or.push({ categories: { in: allCatIds } })
  if (brandIds.length) or.push({ brand: { in: brandIds } })

  const products = await payload.find({
    collection: 'products',
    where: { and: [{ active: { equals: true } }, { or }] },
    sort: 'title',
    limit: 6,
    depth: 1,
  })

  return NextResponse.json({
    products: products.docs.map((p) => {
      const prices = (p.variants ?? []).map((v) => v.price)
      return {
        id: String(p.id),
        title: p.title,
        slug: p.slug,
        price: prices.length ? Math.min(...prices) : null,
        image: asMedia(p.images?.[0]?.image)?.url ?? null,
      }
    }),
    categories: cats.docs.map((c) => ({ id: String(c.id), name: c.name, slug: c.slug })),
    brands: brands.docs.map((b) => ({ id: String(b.id), name: b.name, slug: b.slug })),
  })
}
