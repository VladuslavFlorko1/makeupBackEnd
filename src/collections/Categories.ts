import type { CollectionConfig } from 'payload'
import { slugField } from '../fields/slugField'

export const Categories: CollectionConfig = {
  labels: { singular: 'Категорія', plural: 'Категорії' },
  slug: 'categories',
  admin: { useAsTitle: 'name', group: 'Магазин' },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Назва' },
    slugField('name'),
    {
      name: 'parent',
      label: `Пов'язана категорія`,
      type: 'relationship',
      relationTo: 'categories',
      admin: { description: 'Лишіть порожнім для категорії верхнього рівня' },
    },
  ],
}
