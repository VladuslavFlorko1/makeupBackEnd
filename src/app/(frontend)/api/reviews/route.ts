import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { esc, sendTelegram } from '../../../../lib/telegram'

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const fail = (message: string, status = 400) =>
  NextResponse.json({ ok: false, message }, { status })

const lastByIp = new Map<string, number>()
const COOLDOWN_MS = 60_000

export async function POST(req: Request) {
  let body: any
  try {
    body = await req.json()
  } catch {
    return fail('Некоректний запит')
  }

  if (str(body?.website)) return NextResponse.json({ ok: true })

  const author = str(body?.author)
  const text = str(body?.text)
  const rating = Number(body?.rating)
  const productId = str(body?.productId)

  if (author.length < 2 || author.length > 60) return fail("Вкажіть ім'я (2-60 символів)")
  if (text.length < 5 || text.length > 2000) return fail('Текст відгуку: від 5 до 2000 символів')
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail('Оцінка від 1 до 5')

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const now = Date.now()
  if (now - (lastByIp.get(ip) ?? 0) < COOLDOWN_MS) {
    return fail('Зачекайте хвилину перед наступним відгуком', 429)
  }

  const payload = await getPayload({ config })

  let productTitle = ''
  if (productId) {
    try {
      const product = await payload.findByID({ collection: 'products', id: productId, depth: 0 })
      productTitle = product.title
    } catch {
      return fail('Товар не знайдено', 404)
    }
  }

  try {
    await payload.create({
      collection: 'reviews',
      data: { author, text, rating, product: productId || undefined },
    })
    lastByIp.set(ip, now)
  } catch (e) {
    console.error('Review error:', e)
    return fail('Не вдалося зберегти відгук', 500)
  }

  await sendTelegram(
    [
      `⭐ <b>Новий відгук</b> (${rating}/5)`,
      productTitle ? `Товар: ${esc(productTitle)}` : 'Про магазин',
      `👤 ${esc(author)}`,
      `💬 ${esc(text.slice(0, 300))}`,
    ].join('\n'),
  )

  return NextResponse.json({ ok: true })
}
