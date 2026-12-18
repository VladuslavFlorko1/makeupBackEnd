import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access/isAdmin'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'Сторінка «Про нас»',
  admin: { group: 'Магазин' },
  access: { read: () => true, update: isAdmin },
  fields: [
    { name: 'title', type: 'text', defaultValue: 'Про нас', label: 'Заголовок' },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Картинка' },
    { name: 'content', type: 'richText', label: 'Текст' },
  ],
}
