import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import type { MongooseAdapter } from '@payloadcms/db-mongodb'
import config from '@payload-config'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const categoryId = new URL(req.url).searchParams.get('category')
  if (!categoryId) {
    return NextResponse.json({ ok: false, message: 'Потрібен параметр category' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  const Products = (payload.db as unknown as MongooseAdapter).collections['products']

  // унікальні бренди серед активних товарів цієї категорії
  const brandIds = await Products.distinct('brand', {
    categories: categoryId,
    active: true,
  })

  const brands = await payload.find({
    collection: 'brands',
    where: { id: { in: brandIds.filter(Boolean).map(String) } },
    limit: 100,
    sort: 'name',
    depth: 1,
    pagination: false,
  })

  return NextResponse.json({ ok: true, brands: brands.docs })
}
