import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import type { MongooseAdapter } from '@payloadcms/db-mongodb'
import config from '@payload-config'
import { esc, sendTelegram } from '../../../../lib/telegram'

const DELIVERY = ['manager', 'pickup', 'nova-poshta', 'courier']
const PAYMENT = ['cod', 'card']

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const fail = (message: string, status = 400) =>
  NextResponse.json({ ok: false, message }, { status })

type Line = {
  productId: string
  sku: string
  title: string
  variantLabel?: string
  price: number
  quantity: number
}

export async function POST(req: Request) {
  let body: any
  try {
    body = await req.json()
  } catch {
    return fail('Некоректний запит')
  }

  const name = str(body?.customer?.name)
  const phone = str(body?.customer?.phone)
  const email = str(body?.customer?.email)
  if (name.length < 2) return fail("Вкажіть ім'я")
  if (phone.replace(/\D/g, '').length < 10) return fail('Вкажіть коректний телефон')
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return fail('Некоректний email')

  const deliveryMethod = str(body?.delivery?.method) || 'manager'
  const paymentMethod = str(body?.payment?.method) || 'cod'
  if (!DELIVERY.includes(deliveryMethod)) return fail('Невідомий спосіб доставки')
  if (!PAYMENT.includes(paymentMethod)) return fail('Цей спосіб оплати поки недоступний')
  const dCity = str(body?.delivery?.city)
  const dAddress = str(body?.delivery?.address)
  if (deliveryMethod === 'nova-poshta' && (!dCity || !dAddress)) {
    return fail('Оберіть місто та відділення Нової Пошти')
  }
  if (deliveryMethod === 'courier' && dAddress.length < 5) {
    return fail('Вкажіть адресу доставки')
  }

  const rawItems: unknown[] = Array.isArray(body?.items) ? body.items : []
  if (!rawItems.length || rawItems.length > 100) return fail('Кошик порожній')

  const qtyBySku = new Map<string, number>()
  for (const it of rawItems as any[]) {
    const sku = str(it?.sku)
    const q = Number(it?.quantity)
    if (!sku || !Number.isInteger(q) || q < 1 || q > 99) return fail('Некоректна позиція в кошику')
    qtyBySku.set(sku, (qtyBySku.get(sku) ?? 0) + q)
  }

  const payload = await getPayload({ config })

  const found = await payload.find({
    collection: 'products',
    where: {
      'variants.sku': { in: [...qtyBySku.keys()] },
      active: { equals: true },
    },
    limit: 200,
    depth: 0,
    pagination: false,
  })

  const lines: Line[] = []
  for (const [sku, quantity] of qtyBySku) {
    let line: Line | undefined
    for (const product of found.docs) {
      const variant = product.variants?.find((v) => v.sku === sku)
      if (variant) {
        if ((variant.stock ?? 0) < quantity) {
          return fail(`Товару «${product.title}» (${sku}) недостатньо на складі`, 409)
        }
        line = {
          productId: String(product.id),
          sku,
          title: product.title,
          variantLabel: variant.label ?? undefined,
          price: variant.price,
          quantity,
        }
        break
      }
    }
    if (!line) return fail(`Товар ${sku} недоступний`, 404)
    lines.push(line)
  }

  const Products = (payload.db as unknown as MongooseAdapter).collections['products']
  const reserved: Line[] = []

  const release = async () => {
    for (const l of reserved) {
      await Products.updateOne(
        { _id: l.productId, 'variants.sku': l.sku },
        { $inc: { 'variants.$.stock': l.quantity } },
      )
    }
  }

  for (const l of lines) {
    const r = await Products.updateOne(
      { _id: l.productId, variants: { $elemMatch: { sku: l.sku, stock: { $gte: l.quantity } } } },
      { $inc: { 'variants.$.stock': -l.quantity } },
    )
    if (r.modifiedCount !== 1) {
      await release()
      return fail(`Товару ${l.sku} щойно розібрали, оновіть кошик`, 409)
    }
    reserved.push(l)
  }

  try {
    const order = await payload.create({
      collection: 'orders',
      data: {
        status: 'new',
        customer: { name, phone, email: email || undefined },
        delivery: {
          method: deliveryMethod as 'manager' | 'pickup' | 'nova-poshta' | 'courier',
          city: str(body?.delivery?.city) || undefined,
          address: str(body?.delivery?.address) || undefined,
          comment: str(body?.delivery?.comment).slice(0, 1000) || undefined,
        },
        payment: { method: paymentMethod as 'cod' | 'card', paid: false },
        items: lines.map((l) => ({
          product: l.productId,
          title: l.title,
          sku: l.sku,
          variantLabel: l.variantLabel,
          price: l.price,
          quantity: l.quantity,
        })),
      },
    })

    const deliveryLabels: Record<string, string> = {
      manager: 'Узгодимо з менеджером',
      pickup: 'Самовивіз',
      'nova-poshta': 'Нова Пошта',
      courier: 'Доставка додому',
    }
    const paymentLabels: Record<string, string> = {
      cod: 'Оплата при отриманні',
      card: 'Переказ на карту (надішліть реквізити)',
    }
    const city = str(body?.delivery?.city)
    const address = str(body?.delivery?.address)
    const comment = str(body?.delivery?.comment).slice(0, 300)

    await sendTelegram(
      [
        `🛒 <b>Нове замовлення ${esc(String(order.orderNumber))}</b>`,
        '',
        `👤 ${esc(name)}`,
        `📞 ${esc(phone)}`,
        email ? `✉️ ${esc(email)}` : '',
        '',
        ...lines.map(
          (l) =>
            `• ${esc(l.title)}${l.variantLabel ? ` (${esc(l.variantLabel)})` : ''}: ${l.quantity} × ${l.price} грн`,
        ),
        '',
        `💰 Разом: <b>${order.total} грн</b>`,
        `🚚 ${deliveryLabels[deliveryMethod]}${city ? `, ${esc(city)}` : ''}${address ? `, ${esc(address)}` : ''}`,
        `💳 ${paymentLabels[paymentMethod]}`,
        comment ? `💬 ${esc(comment)}` : '',
      ]
        .filter((line, i, arr) => line !== '' || (arr[i - 1] !== '' && i !== 0))
        .join('\n'),
    )

    return NextResponse.json({ ok: true, orderNumber: order.orderNumber, total: order.total })
  } catch (e) {
    console.error('Checkout error:', e)
    await release()
    return fail('Не вдалося оформити замовлення, спробуйте ще раз', 500)
  }
}
