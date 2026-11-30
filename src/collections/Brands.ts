import type { CollectionConfig } from 'payload'
import { slugField } from '../fields/slugField'

export const Brands: CollectionConfig = {
  labels: { singular: 'Бренд', plural: 'Бренди' },
  slug: 'brands',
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
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Логотип' },
  ],
}
