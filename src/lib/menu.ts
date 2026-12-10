import type { MongooseAdapter } from '@payloadcms/db-mongodb'
import { getPayloadClient } from '@/lib/payload'

export type MenuBrand = { id: string; name: string; slug: string }
export type MenuCategory = {
  id: string
  name: string
  slug: string
  children: MenuCategory[]
  brands: MenuBrand[]
}

export async function getMenu(): Promise<MenuCategory[]> {
  const payload = await getPayloadClient()

  const [cats, brands] = await Promise.all([
    payload.find({ collection: 'categories', sort: 'order', pagination: false, depth: 0 }),
    payload.find({ collection: 'brands', sort: 'name', pagination: false, depth: 0 }),
  ])

  const Products = (payload.db as unknown as MongooseAdapter).collections['products']
  const rows: { _id: unknown; brands: unknown[] }[] = await Products.aggregate([
    { $match: { active: true } },
    { $unwind: '$categories' },
    { $group: { _id: '$categories', brands: { $addToSet: '$brand' } } },
  ])

  const brandById = new Map<string, MenuBrand>()
  for (const b of brands.docs) {
    if (b.slug) brandById.set(String(b.id), { id: String(b.id), name: b.name, slug: b.slug })
  }
  const brandIdsByCat = new Map<string, Set<string>>()
  for (const r of rows) {
    brandIdsByCat.set(String(r._id), new Set(r.brands.filter(Boolean).map(String)))
  }

  // будуємо дерево категорій
  // будуємо дерево категорій
  const nodes = new Map<string, MenuCategory>()
  for (const c of cats.docs) {
    if (!c.slug) continue
    nodes.set(String(c.id), {
      id: String(c.id),
      name: c.name,
      slug: c.slug,
      children: [],
      brands: [],
    })
  }
  const roots: MenuCategory[] = []
  for (const c of cats.docs) {
    const node = nodes.get(String(c.id))
    if (!node) continue
    const parentId = c.parent ? String(typeof c.parent === 'object' ? c.parent.id : c.parent) : null
    const parent = parentId ? nodes.get(parentId) : undefined
    if (parent) parent.children.push(node)
    else roots.push(node)
  }

  const collect = (node: MenuCategory): Set<string> => {
    const ids = new Set(brandIdsByCat.get(node.id) ?? [])
    for (const child of node.children) collect(child).forEach((id) => ids.add(id))
    node.brands = [...ids]
      .map((id) => brandById.get(id))
      .filter((b): b is MenuBrand => Boolean(b))
      .sort((a, b) => a.name.localeCompare(b.name, 'uk'))
    return ids
  }
  roots.forEach(collect)

  return roots
}
