import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

const calcTotal: CollectionBeforeChangeHook = ({ data, operation }) => {
  const items: { price?: number; quantity?: number }[] = data.items ?? []
  data.total = items.reduce((sum, i) => sum + (i.price ?? 0) * (i.quantity ?? 0), 0)

  if (operation === 'create' && !data.orderNumber) {
    data.orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`
  }
  return data
}

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Замовлення', plural: 'Замовлення' },
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'status', 'total', 'createdAt'],
    group: 'Магазин',
  },
  access: {
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: { beforeChange: [calcTotal] },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      label: 'Номер',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      label: 'Статус',
      defaultValue: 'new',
      required: true,
      index: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'Нове', value: 'new' },
        { label: 'Підтверджене', value: 'confirmed' },
        { label: 'Відправлене', value: 'shipped' },
        { label: 'Виконане', value: 'completed' },
        { label: 'Скасоване', value: 'cancelled' },
      ],
    },
    {
      name: 'customer',
      type: 'group',
      label: 'Покупець',
      fields: [
        { name: 'name', type: 'text', required: true, label: "Ім'я" },
        { name: 'phone', type: 'text', required: true, label: 'Телефон' },
        { name: 'email', type: 'email', label: 'Email' },
      ],
    },
    {
      name: 'delivery',
      type: 'group',
      label: 'Доставка',
      fields: [
        {
          name: 'method',
          type: 'select',
          label: 'Спосіб',
          defaultValue: 'manager',
          options: [
            { label: 'Узгодимо з менеджером', value: 'manager' },
            { label: 'Самовивіз', value: 'pickup' },
            { label: 'Нова Пошта', value: 'nova-poshta' },
            { label: 'Доставка додому', value: 'courier' },
          ],
        },
        { name: 'city', type: 'text', label: 'Місто' },
        { name: 'address', type: 'text', label: 'Адреса / відділення' },
        { name: 'comment', type: 'textarea', label: 'Коментар покупця' },
      ],
    },
    {
      name: 'payment',
      type: 'group',
      label: 'Оплата',
      fields: [
        {
          name: 'method',
          type: 'select',
          label: 'Спосіб',
          defaultValue: 'cod',
          options: [
            { label: 'При отриманні', value: 'cod' },
            { label: 'Переказ на карту', value: 'card' },
          ],
        },
        { name: 'paid', type: 'checkbox', label: 'Оплачено', defaultValue: false },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Товари',
      required: true,
      minRows: 1,
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', label: 'Товар' },
        { name: 'title', type: 'text', required: true, label: 'Назва' },
        { name: 'sku', type: 'text', required: true, label: 'SKU' },
        { name: 'variantLabel', type: 'text', label: 'Варіант' },
        { name: 'price', type: 'number', required: true, min: 0, label: 'Ціна, грн' },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
          defaultValue: 1,
          label: 'Кількість',
        },
      ],
    },
    {
      name: 'total',
      type: 'number',
      label: 'Сума, грн',
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
}
