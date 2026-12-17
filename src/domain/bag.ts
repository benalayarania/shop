/** Bag, wishlist and the checkout form. */

import { SIZES, productById, type Product, type Size } from './catalog'

export interface Line { id: number; size: Size; quantity: number }
export const MAX_QUANTITY = 10

const same = (a: Line, b: Pick<Line, 'id' | 'size'>) => a.id === b.id && a.size === b.size
const limit = (n: number) => Math.min(Math.max(Math.trunc(n), 1), MAX_QUANTITY)

export function addLine(bag: Line[], line: Line): Line[] {
  const found = bag.find((l) => same(l, line))
  return found ? bag.map((l) => (l === found ? { ...l, quantity: limit(l.quantity + line.quantity) } : l)) : [...bag, { ...line, quantity: limit(line.quantity) }]
}
export const setQuantity = (bag: Line[], line: Line, quantity: number) => bag.map((l) => (same(l, line) ? { ...l, quantity: limit(quantity) } : l))
export const removeLine = (bag: Line[], line: Line) => bag.filter((l) => !same(l, line))

export interface FullLine extends Line { product: Product; total: number }
export function fullLines(bag: Line[]): FullLine[] {
  return bag.flatMap((l) => {
    const product = productById(l.id)
    return product ? [{ ...l, product, total: product.price * l.quantity }] : []
  })
}
export const totals = (bag: Line[]) =>
  fullLines(bag).reduce((sum, l) => ({ items: sum.items + l.quantity, subtotal: sum.subtotal + l.total }), { items: 0, subtotal: 0 })

/* --------------------------------------------------------------- storage */
export const BAG_KEY = 'threadmark_bag_v3'
export const OLD_BAG_KEY = 'threadmark_bag_v2'
export const WISH_KEY = 'threadmark_wishlist_v1'

/** Version 2 had no sizes and called the quantity `qty`; those lines get a size the product has. */
export function parseBag(raw: unknown): Line[] {
  if (!Array.isArray(raw)) return []
  return raw.reduce<Line[]>((bag, entry) => {
    const { id, size, quantity, qty } = (entry ?? {}) as Record<string, unknown>
    const product = typeof id === 'number' ? productById(id) : undefined
    const count = quantity ?? qty
    if (!product || !Number.isInteger(count) || (count as number) < 1) return bag
    const known = SIZES.includes(size as Size) && product.sizes.includes(size as Size) ? (size as Size) : product.sizes.includes('M') ? 'M' : product.sizes[0]
    return addLine(bag, { id: product.id, size: known, quantity: count as number })
  }, [])
}
export const parseWishlist = (raw: unknown): number[] => (Array.isArray(raw) ? [...new Set(raw.filter((id) => typeof id === 'number' && productById(id)))] : [])

export function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null // damaged or blocked
  }
}
export const loadBag = () => parseBag(read(BAG_KEY) ?? read(OLD_BAG_KEY))
export function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* blocked or full: the page still works */ }
}

/* -------------------------------------------------------------- checkout */
export interface Delivery { name: string; email: string; address: string; city: string; postcode: string; country: string }
export const EMPTY_DELIVERY: Delivery = { name: '', email: '', address: '', city: '', postcode: '', country: '' }
export function validateDelivery(d: Delivery): Partial<Record<keyof Delivery, string>> {
  const e: Partial<Record<keyof Delivery, string>> = {}
  if (d.name.trim().length < 2) e.name = 'Enter a name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = 'Enter an email address like name@example.com.'
  if (d.address.trim().length < 4) e.address = 'Enter a street and number.'
  if (!d.city.trim()) e.city = 'Enter a city.'
  if (!/^[\p{L}\d][\p{L}\d -]{2,9}$/u.test(d.postcode.trim())) e.postcode = 'Enter a postcode of 3 to 10 letters or digits.'
  if (!d.country.trim()) e.country = 'Enter a country.'
  return e
}
