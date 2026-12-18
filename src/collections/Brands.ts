import type { CollectionConfig } from 'payload'
import { slugField } from '../fields/slugField'
import { isAdmin } from '../access/isAdmin'

export const Brands: CollectionConfig = {
  labels: { singular: 'Бренд', plural: 'Бренди' },
  slug: 'brands',
  admin: { useAsTitle: 'name', group: 'Магазин' },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Назва' },
    slugField('name'),
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Логотип' },
  ],
}
