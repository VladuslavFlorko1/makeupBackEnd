import fs from 'node:fs'
import path from 'node:path'
import Papa from 'papaparse'
import { getPayload } from 'payload'
import config from '../payload.config'
import { slugify } from '../lib/slugify'
import type { Product } from '../payload-types'

const DRY_RUN = false 
const CSV_PATH = path.resolve(process.cwd(), 'import/products.csv')
const PHOTOS_DIR = path.resolve(process.cwd(), 'import/photos')

type Row = Record<string, string>
type Group = {
  title: string
  brand: string
  categories: Set<string>
  description: string
  ingredients: string
  badges: Set<string>
  active: boolean
  variants: { sku: string; label?: string; price: number; oldPrice?: number; stock: number }[]
}

const BADGES = ['new', 'hit', 'sale']
const num = (v?: string) =>
  Number(
    String(v ?? '')
      .replace(/\s/g, '')
      .replace(',', '.'),
  )
const list = (v?: string) =>
  (v ?? '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)

const toLexical = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: text
      .split(/\n+/)
      .filter(Boolean)
      .map((p) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          { type: 'text', text: p, format: 0, detail: 0, mode: 'normal', style: '', version: 1 },
        ],
      })),
  },
})

async function main() {
  console.log('Старт імпорту...')
  console.log(`Файл: ${CSV_PATH}`)

    let payload: Awaited<ReturnType<typeof getPayload>>
    try {
      payload = await getPayload({ config })
    } catch (e) {
      console.error('Не вдалося підключити Payload:', e)
      process.exit(1)
    }
    console.log('Payload підключено')

  const errors: string[] = []

  const raw = fs.readFileSync(CSV_PATH, 'utf8').replace(/^\uFEFF/, '')
  const { data: rows } = Papa.parse<Row>(raw, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  })
  console.log(`Рядків у таблиці: ${rows.length}`)


  const groups = new Map<string, Group>()
  const seenSkus = new Set<string>()

  rows.forEach((r, i) => {
    const line = i + 2
    const title = (r.title ?? '').trim()
    const brand = (r.brand ?? '').trim()
    const sku = (r.sku ?? '').trim()
    const price = num(r.price)

    if (!title || !sku || !Number.isFinite(price) || price < 0) {
      errors.push(`Рядок ${line}: потрібні title, sku і коректна price`)
      return
    }
    if (seenSkus.has(sku.toLowerCase())) {
      errors.push(`Рядок ${line}: SKU "${sku}" повторюється в таблиці`)
      return
    }
    seenSkus.add(sku.toLowerCase())

    const key = slugify(`${brand} ${title}`)
    let g = groups.get(key)
    if (!g) {
      g = {
        title,
        brand,
        categories: new Set(),
        description: '',
        ingredients: '',
        badges: new Set(),
        active: true,
        variants: [],
      }
      groups.set(key, g)
    }
    list(r.category).forEach((c) => g!.categories.add(c))
    list(r.badges)
      .filter((b) => BADGES.includes(b))
      .forEach((b) => g!.badges.add(b))
    if (!g.description && r.description?.trim()) g.description = r.description.trim()
    if (!g.ingredients && r.ingredients?.trim()) g.ingredients = r.ingredients.trim()
    if (['ні', 'no', 'false', '0'].includes((r.active ?? '').trim().toLowerCase())) g.active = false

    const oldPrice = num(r.old_price)
    const stock = num(r.stock)
    g.variants.push({
      sku,
      label: r.variant?.trim() || undefined,
      price,
      oldPrice: r.old_price?.trim() && Number.isFinite(oldPrice) ? oldPrice : undefined,
      stock: Number.isFinite(stock) && stock >= 0 ? stock : 0,
    })
  })

  const photoFiles = fs.existsSync(PHOTOS_DIR) ? fs.readdirSync(PHOTOS_DIR) : []
  const photosForSku = (sku: string) => {
    const escaped = sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`^${escaped}(-\\d+)?\\.(jpe?g|png|webp)$`, 'i')
    return photoFiles.filter((f) => re.test(f)).sort()
  }

  const cache = new Map<string, string>()
  const ensure = async (collection: 'brands' | 'categories', name: string) => {
    const cacheKey = `${collection}:${name.toLowerCase()}`
    if (cache.has(cacheKey)) return cache.get(cacheKey)!
    if (DRY_RUN) return 'dry-run'
    const hit = await payload.find({
      collection,
      where: { slug: { equals: slugify(name) } },
      limit: 1,
      depth: 0,
    })
    const id = hit.docs[0]
      ? hit.docs[0].id
      : (await payload.create({ collection, data: { name } as never })).id
    cache.set(cacheKey, id)
    return id
  }

  const uploadPhoto = async (file: string, alt: string) => {
    if (cache.has(`media:${file}`)) return cache.get(`media:${file}`)!
    if (DRY_RUN) return 'dry-run'
    const hit = await payload.find({
      collection: 'media',
      where: { filename: { equals: file } },
      limit: 1,
      depth: 0,
    })
    const id = hit.docs[0]
      ? hit.docs[0].id
      : (
          await payload.create({
            collection: 'media',
            data: { alt },
            filePath: path.join(PHOTOS_DIR, file),
          })
        ).id
    cache.set(`media:${file}`, id)
    return id
  }

  let created = 0,
    updated = 0,
    withoutPhotos = 0

  for (const g of groups.values()) {
    try {
      const slug = slugify(g.brand ? `${g.brand} ${g.title}` : g.title)

      const files = [...new Set(g.variants.flatMap((v) => photosForSku(v.sku)))]
      if (!files.length) withoutPhotos++
      const imageIds: string[] = []
      for (const f of files) imageIds.push(await uploadPhoto(f, g.title))

      const data = {
        title: g.title,
        slug,
        brand: g.brand ? await ensure('brands', g.brand) : undefined,
        categories: await Promise.all([...g.categories].map((c) => ensure('categories', c))),
        description: g.description
          ? (toLexical(g.description) as unknown as Product['description'])
          : undefined,
        ingredients: g.ingredients || undefined,
        images: imageIds.map((image) => ({ image })),
        badges: [...g.badges],
        active: g.active,
        variants: g.variants,
      }

      if (DRY_RUN) {
        created++
        continue
      }

      const existing = await payload.find({
        collection: 'products',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
      })
      if (existing.docs[0]) {
        await payload.update({
          collection: 'products',
          id: existing.docs[0].id,
          data: data as never,
        })
        updated++
      } else {
        await payload.create({ collection: 'products', data: data as never })
        created++
      }
    } catch (e) {
      errors.push(`Товар "${g.title}": ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  console.log(`\n${DRY_RUN ? '[ПЕРЕВІРКА, нічого не записано] ' : ''}Готово`)
  console.log(`Товарів у таблиці: ${groups.size}, створено: ${created}, оновлено: ${updated}`)
  console.log(`Товарів без фото: ${withoutPhotos}`)
  if (errors.length) {
    console.log(`\nПомилки (${errors.length}):`)
    errors.forEach((e) => console.log(' - ' + e))
  }
  process.exit(0)
}

await main().catch((e) => {
  console.error('ПОМИЛКА ІМПОРТУ:', e)
  process.exit(1)
})