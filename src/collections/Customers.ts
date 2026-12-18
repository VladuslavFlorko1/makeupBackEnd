import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access/isAdmin'

export const Customers: CollectionConfig = {
  slug: 'customers',
  labels: { singular: 'Покупець', plural: 'Покупці' },
  admin: { useAsTitle: 'email', group: 'Магазин' },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 30, 
  },
  access: {
    admin: () => false, 
    create: () => true, 
    read: ({ req }) => {
      if (req.user?.collection === 'users') return true
      if (req.user?.collection === 'customers') return { id: { equals: req.user.id } }
      return false
    },
    update: ({ req }) => {
      if (req.user?.collection === 'users') return true
      if (req.user?.collection === 'customers') return { id: { equals: req.user.id } }
      return false
    },
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: "Ім'я" },
    { name: 'phone', type: 'text', required: true, label: 'Телефон' },
  ],
}
