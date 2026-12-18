import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access/isAdmin'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Налаштування сайту',
  admin: { group: 'Магазин' },
  access: { read: () => true, update: isAdmin },
  fields: [
    { name: 'siteName', type: 'text', label: 'Назва магазину' },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Логотип' },
    { name: 'phone', type: 'text', label: 'Телефон' },
    { name: 'email', type: 'email', label: 'Email' },
    {
      name: 'socials',
      type: 'array',
      label: 'Соцмережі',
      fields: [
        {
          name: 'network',
          type: 'select',
          required: true,
          label: 'Мережа',
          options: ['instagram', 'tiktok', 'telegram', 'facebook', 'youtube'],
        },
        { name: 'url', type: 'text', required: true, label: 'Посилання' },
      ],
    },
  ],
}
