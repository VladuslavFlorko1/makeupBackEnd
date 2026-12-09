import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'
import { slugField } from '../fields/slugField'

const checkUniqueSkus: CollectionBeforeValidateHook = ({ data }) => {
  const skus = (data?.variants ?? []).map((v: { sku?: string }) => v.sku?.trim()).filter(Boolean)
  if (new Set(skus).size !== skus.length) {
    throw new Error('SKU варіантів у межах товару мають бути унікальними')
  }
  return data
}

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Товар', plural: 'Товари' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'brand', 'active'], group: 'Магазин' },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: { beforeValidate: [checkUniqueSkus] },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Назва' },
    slugField('title'),
    { name: 'brand', type: 'relationship', relationTo: 'brands', index: true, label: 'Бренд' },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      index: true,
      label: 'Категорії',
    },
    { name: 'ingredients', type: 'textarea', label: 'Опис' },
    {
      name: 'images',
      type: 'array',
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
      label: 'Зображення',
    },
    {
      name: 'badges',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Новинка', value: 'new' },
        { label: 'Хіт', value: 'hit' },
        { label: 'Акція', value: 'sale' },
      ],
      label: 'Бейджи',
    },
    { name: 'active', type: 'checkbox', defaultValue: true, index: true, label: 'В наявності' },
    {
      name: 'variants',
      label: 'Варіанти',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'sku', type: 'text', required: true, label: 'Артикул' },
        {
          name: 'label',
          type: 'text',
          admin: { description: 'Напр. "50 мл" або "відтінок 03"' },
          label: 'Назва варіанту',
        },
        {
          name: 'price',
          type: 'number',
          required: true,
          min: 0,
          admin: { description: 'У гривнях' },
          label: 'Ціна',
        },
        { name: 'oldPrice', type: 'number', min: 0, label: 'Стара ціна' },
        { name: 'stock', type: 'number', defaultValue: 0, min: 0, label: 'Кількість на складі' },
      ],
    },
    {
      name: 'ratingAvg',
      type: 'number',
      defaultValue: 0,
      admin: { readOnly: true, position: 'sidebar' },
      label: 'Середня оцінка',
    },
    {
      name: 'reviewsCount',
      type: 'number',
      defaultValue: 0,
      admin: { readOnly: true, position: 'sidebar' },
      label: 'Кількість відгуків',
    },
  ],
}
