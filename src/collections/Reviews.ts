import type { CollectionConfig, Payload } from 'payload'
import type { MongooseAdapter } from '@payloadcms/db-mongodb'

async function recalc(payload: Payload, product: unknown) {
  const productId =
    typeof product === 'object' && product
      ? (product as { id: string }).id
      : (product as string | undefined)
  if (!productId) return

  const all = await payload.find({
    collection: 'reviews',
    where: { product: { equals: productId } },
    pagination: false,
    depth: 0,
  })
  const count = all.docs.length
  const avg = count ? all.docs.reduce((s, r) => s + r.rating, 0) / count : 0

  const Products = (payload.db as unknown as MongooseAdapter).collections['products']
  await Products.updateOne(
    { _id: productId },
    { $set: { ratingAvg: Math.round(avg * 10) / 10, reviewsCount: count } },
  )
}

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: { singular: 'Відгук', plural: 'Відгуки' },
  admin: {
    useAsTitle: 'author',
    defaultColumns: ['author', 'product', 'rating', 'createdAt'],
    group: 'Магазин',
  },
  access: {
    read: () => true,
    create: () => false, 
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await recalc(req.payload, doc.product)
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await recalc(req.payload, doc.product)
      },
    ],
  },
  fields: [
    { name: 'author', type: 'text', required: true, maxLength: 60, label: "Ім'я" },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      index: true,
      label: 'Товар',
      admin: { description: 'Порожньо означає відгук про магазин' },
    },
    { name: 'rating', type: 'number', required: true, min: 1, max: 5, label: 'Оцінка (1-5)' },
    { name: 'text', type: 'textarea', required: true, maxLength: 2000, label: 'Текст' },
  ],
}
