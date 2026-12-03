import type { CollectionConfig } from 'payload'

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
