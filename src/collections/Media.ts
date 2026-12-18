import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access/isAdmin'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Медіа', plural: 'Медіа' },
  admin: { group: 'Адміністрування' },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Опис фото (alt)',
    },
  ],
  upload: true,
}
