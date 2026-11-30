import type { Field } from 'payload'
import { slugify } from '../lib/slugify'

export const slugField = (sourceField: string = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Створюється автоматично з назви. Можна змінити вручну (латиниця, цифри, дефіси).',
  },
  hooks: {
    beforeValidate: [
      ({ value, data, originalDoc }) => {
        const manual = typeof value === 'string' ? value.trim() : ''
        if (manual) return slugify(manual)
        const source = data?.[sourceField] ?? originalDoc?.[sourceField]
        return slugify(typeof source === 'string' ? source : '')
      },
    ],
  },
})
