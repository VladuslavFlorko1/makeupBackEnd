import type { CollectionConfig } from 'payload'

export const Banners: CollectionConfig = {
  slug: 'banners',
  labels: { singular: 'Банер', plural: 'Банери' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'order', 'active'], group: 'Магазин' },
  defaultSort: 'order',
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Назва (для адмінки)' },
    {
      name: 'imageDesktop',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Картинка для комп’ютера',
    },
    { name: 'imageMobile', type: 'upload', relationTo: 'media', label: 'Картинка для телефону' },
    { name: 'link', type: 'text', label: 'Посилання' },
    { name: 'order', type: 'number', defaultValue: 0, label: 'Порядок' },
    { name: 'active', type: 'checkbox', defaultValue: true, index: true, label: 'Показувати' },
  ],
}
