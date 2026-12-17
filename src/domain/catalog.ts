/** Sample products. Names, prices and descriptions are invented; photos come from Unsplash. */

export const CATEGORIES = ['Outerwear', 'Tops', 'Bottoms'] as const
export type Category = (typeof CATEGORIES)[number]
export const SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const
export type Size = (typeof SIZES)[number]
/** Simple color families, used by the filter. */
export const COLORS = { black: ['Black', '#1c1c1e'], white: ['White', '#ffffff'], grey: ['Grey', '#9aa4ad'], green: ['Olive', '#6b5f3a'], beige: ['Khaki', '#a08a64'], blue: ['Blue', '#3f5d7d'], orange: ['Rust', '#b4613f'], pink: ['Rose', '#cf9d93'] } as const
export type Color = keyof typeof COLORS

export interface Product {
  id: number
  name: string
  category: Category
  /** Whole dollars. */
  price: number
  color: Color
  sizes: Size[]
  summary: string
  details: string[]
  /** What each of the three pictures shows. */
  views: [string, string, string]
}

export const PRODUCTS: Product[] = [
  {
    id: 7, name: 'Rust Bomber Jacket', category: 'Outerwear', price: 112, color: 'orange', sizes: ['S', 'M', 'L', 'XL'],
    summary: 'A light satin-finish bomber in burnt orange, with a ribbed collar, cuffs and hem.',
    details: ['Full front zip', 'Two slanted pockets and a zipped sleeve pocket', 'Regular fit, gathered at the waist'],
    views: ['Rust bomber jacket on a hanger', 'Ribbed collar and front zip', 'Slanted pocket and ribbed hem'],
  },
  {
    id: 1, name: 'Leather Biker Jacket', category: 'Outerwear', price: 168, color: 'black', sizes: ['S', 'M', 'L'],
    summary: 'The classic asymmetric biker in smooth black, cut close to the body.',
    details: ['Off-centre zip with wide lapels', 'Three zipped pockets', 'Slim fit: take a size up to layer'],
    views: ['Black biker jacket laid flat', 'Smooth sleeve', 'Lapel, stud and front zip'],
  },
  {
    id: 3, name: 'Olive Field Jacket', category: 'Outerwear', price: 128, color: 'green', sizes: ['XS', 'S', 'M', 'L', 'XL'],
    summary: 'A washed cotton field jacket with four roomy pockets. It looks better every year.',
    details: ['Button front with a high collar', 'Four flap pockets', 'Relaxed fit, made for layers'],
    views: ['Olive field jacket, worn open over a white tee', 'Collar and chest pocket', 'Large lower pockets'],
  },
  {
    id: 5, name: 'Dotted Chambray Shirt', category: 'Tops', price: 58, color: 'blue', sizes: ['XS', 'S', 'M', 'L'],
    summary: 'Soft blue chambray scattered with small white marks, with three-quarter sleeves.',
    details: ['Pointed collar and button front', 'Chest pocket', 'Curved hem, to wear in or out'],
    views: ['Dotted chambray shirt on a hanger', 'Collar, buttons and chest pocket', 'Curved hem'],
  },
  {
    id: 2, name: 'Heavyweight White Tee', category: 'Tops', price: 38, color: 'white', sizes: ['XS', 'S', 'M', 'L', 'XL'],
    summary: 'A thick cotton tee that keeps its shape, with a close crew neck.',
    details: ['Ribbed crew neck', 'Double-stitched hem and sleeves', 'Regular fit'],
    views: ['White tee, worn', 'Crew neck', 'Double-stitched hem'],
  },
  {
    id: 6, name: 'Grey Marl Hoodie', category: 'Tops', price: 64, color: 'grey', sizes: ['S', 'M', 'L', 'XL'],
    summary: 'Brushed fleece in soft grey marl, with a deep hood.',
    details: ['Two-panel hood', 'Ribbed cuffs and hem', 'Relaxed fit'],
    views: ['Grey marl hoodie seen from behind', 'Two-panel hood', 'Grey marl fleece'],
  },
  {
    id: 9, name: 'Black Graphic Tee', category: 'Tops', price: 42, color: 'black', sizes: ['S', 'M', 'L', 'XL'],
    summary: 'A black cotton tee with a small line drawing on the chest.',
    details: ['Printed chest graphic', 'Crew neck', 'Boxy fit'],
    views: ['Black graphic tees on a rail', 'Line drawing on the chest', 'Sleeves and black cotton'],
  },
  {
    id: 4, name: 'Tapered Khaki Chino', category: 'Bottoms', price: 74, color: 'beige', sizes: ['S', 'M', 'L', 'XL'],
    summary: 'Cotton twill chinos that narrow to the ankle. Roll the hem or leave it long.',
    details: ['Slanted front pockets', 'A little stretch for comfort', 'Slim, tapered leg'],
    views: ['Khaki chinos, worn with a denim jacket', 'Front pockets', 'Rolled hem'],
  },
  {
    id: 8, name: 'Rose Cuffed Trouser', category: 'Bottoms', price: 82, color: 'pink', sizes: ['XS', 'S', 'M', 'L'],
    summary: 'High-waisted and fluid, with flap pockets and gathered ankles.',
    details: ['Elastic waist', 'Two flap pockets', 'Loose leg, gathered at the ankle'],
    views: ['Rose trousers, worn with heels', 'Elastic waist and flap pockets', 'Gathered ankle'],
  },
]

export const productById = (id: number) => PRODUCTS.find((p) => p.id === id)
export const image = (id: number, view: 1 | 2 | 3 | 'card') => `./img/${id}-${view}.webp`
export const formatPrice = (dollars: number) => `$${dollars.toLocaleString('en-US')}`

/* --------------------------------------------------------------- filters */
export const SORTS = { featured: 'Featured', 'price-asc': 'Price, low to high', 'price-desc': 'Price, high to low', name: 'Name' } as const
export type Sort = keyof typeof SORTS
export interface Filter { query: string; category: Category | ''; colors: Color[]; sizes: Size[]; max: number | null; sort: Sort }
export const NO_FILTER: Filter = { query: '', category: '', colors: [], sizes: [], max: null, sort: 'featured' }

const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function findProducts(f: Filter, products = PRODUCTS): Product[] {
  const words = normalize(f.query).split(/\s+/).filter(Boolean)
  const found = products.filter((p) => {
    if (f.category && p.category !== f.category) return false
    if (f.colors.length && !f.colors.includes(p.color)) return false
    if (f.sizes.length && !p.sizes.some((s) => f.sizes.includes(s))) return false
    if (f.max !== null && p.price > f.max) return false
    const text = normalize(`${p.name} ${p.category} ${COLORS[p.color][0]} ${p.summary} ${p.details.join(' ')}`)
    return words.every((w) => text.includes(w))
  })
  if (f.sort === 'price-asc') found.sort((a, b) => a.price - b.price)
  if (f.sort === 'price-desc') found.sort((a, b) => b.price - a.price)
  if (f.sort === 'name') found.sort((a, b) => a.name.localeCompare(b.name))
  return found
}

/** Filters live in the address, so the back button and shared links work. Unknown values are ignored. */
export function readFilter(search: string): Filter {
  const p = new URLSearchParams(search)
  const pick = <T extends string>(key: string, allowed: readonly T[]) => (p.get(key)?.split(',') ?? []).filter((v): v is T => allowed.includes(v as T))
  const max = Number(p.get('max'))
  return {
    query: (p.get('q') ?? '').slice(0, 80),
    category: pick('category', CATEGORIES)[0] ?? '',
    colors: pick('color', Object.keys(COLORS) as Color[]),
    sizes: pick('size', SIZES),
    max: Number.isFinite(max) && max > 0 ? max : null,
    sort: pick('sort', Object.keys(SORTS) as Sort[])[0] ?? 'featured',
  }
}
export function writeFilter(f: Filter): string {
  const p = new URLSearchParams()
  if (f.query.trim()) p.set('q', f.query.trim())
  if (f.category) p.set('category', f.category)
  if (f.colors.length) p.set('color', f.colors.join(','))
  if (f.sizes.length) p.set('size', f.sizes.join(','))
  if (f.max !== null) p.set('max', String(f.max))
  if (f.sort !== 'featured') p.set('sort', f.sort)
  const text = p.toString()
  return text && `?${text}`
}

/** Same category first, then the closest price. */
export const related = (product: Product, count = 4) =>
  PRODUCTS.filter((p) => p.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category) || Math.abs(a.price - product.price) - Math.abs(b.price - product.price))
    .slice(0, count)
