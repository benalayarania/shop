import { existsSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { BAG_KEY, EMPTY_DELIVERY, MAX_QUANTITY, OLD_BAG_KEY, addLine, fullLines, loadBag, parseBag, parseWishlist, removeLine, setQuantity, totals, validateDelivery, type Line } from '../src/domain/bag'
import { CATEGORIES, COLORS, NO_FILTER, PRODUCTS, findProducts, productById, readFilter, related, writeFilter } from '../src/domain/catalog'

const line = (patch: Partial<Line> = {}): Line => ({ id: 2, size: 'M', quantity: 1, ...patch })
const names = (f: object) => findProducts({ ...NO_FILTER, ...f }).map((p) => p.name)

describe('catalogue', () => {
  it('is complete: unique ids, valid data and every picture on disk', () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length)
    for (const p of PRODUCTS) {
      expect(p.price).toBeGreaterThan(0)
      expect(p.sizes.length).toBeGreaterThan(0)
      for (const v of ['card', 1, 2, 3]) expect(existsSync(`public/img/${p.id}-${v}.webp`), `${p.name} ${v}`).toBe(true)
    }
    for (const c of CATEGORIES) expect(PRODUCTS.some((p) => p.category === c)).toBe(true)
  })
  it('suggests other pieces, same category first', () => {
    const list = related(productById(1)!)
    expect(list).toHaveLength(4)
    expect(list.slice(0, 2).every((p) => p.category === 'Outerwear')).toBe(true)
    expect(list.some((p) => p.id === 1)).toBe(false)
  })
})

describe('filters', () => {
  it('searches names, colors and details', () => {
    expect(names({ query: 'BOMBER' })).toEqual(['Rust Bomber Jacket'])
    expect(names({ query: 'rose trouser' })).toEqual(['Rose Cuffed Trouser'])
    expect(names({ query: 'lapels' })).toEqual(['Leather Biker Jacket'])
    expect(names({ query: 'xyz' })).toEqual([])
  })
  it('combines category, color, size and price', () => {
    expect(names({ colors: ['black'] })).toEqual(['Leather Biker Jacket', 'Black Graphic Tee'])
    expect(names({ colors: ['black'], category: 'Tops' })).toEqual(['Black Graphic Tee'])
    expect(names({ sizes: ['XL'], category: 'Outerwear' })).toEqual(['Rust Bomber Jacket', 'Olive Field Jacket'])
    expect(names({ max: 42 })).toEqual(['Heavyweight White Tee', 'Black Graphic Tee'])
  })
  it('sorts without changing the catalogue', () => {
    const before = PRODUCTS.map((p) => p.id)
    expect(findProducts({ ...NO_FILTER, sort: 'price-asc' })[0].price).toBe(38)
    expect(findProducts({ ...NO_FILTER, sort: 'price-desc' })[0].price).toBe(168)
    expect(names({ sort: 'name' })[0]).toBe('Black Graphic Tee')
    expect(PRODUCTS.map((p) => p.id)).toEqual(before)
  })
  it('survives the trip through the address', () => {
    const f = { query: 'tee & co', category: 'Tops', colors: ['white', 'black'], sizes: ['S'], max: 60, sort: 'name' } as const
    expect(readFilter(writeFilter(f as never))).toEqual(f)
    expect(writeFilter(NO_FILTER)).toBe('')
  })
  it('ignores nonsense in the address', () => {
    expect(readFilter('?category=Hats&color=neon,blue&size=XXL&max=-3&sort=random')).toEqual({ ...NO_FILTER, colors: ['blue'] })
  })
})

describe('bag', () => {
  it('joins the same piece and size, and keeps sizes apart', () => {
    const bag = [line(), line({ size: 'L' }), line({ quantity: 2 })].reduce(addLine, [] as Line[])
    expect(bag).toEqual([line({ quantity: 3 }), line({ size: 'L' })])
    expect(totals(bag)).toEqual({ items: 4, subtotal: 152 })
  })
  it('keeps quantities between one and the limit', () => {
    expect(addLine([line({ quantity: 9 })], line({ quantity: 5 }))[0].quantity).toBe(MAX_QUANTITY)
    expect(setQuantity([line()], line(), 0)[0].quantity).toBe(1)
    expect(setQuantity([line()], line(), 99)[0].quantity).toBe(MAX_QUANTITY)
  })
  it('removes one size only', () => expect(removeLine([line(), line({ size: 'L' })], line())).toEqual([line({ size: 'L' })]))
  it('computes line totals from the catalogue, never from stored prices', () => {
    expect(fullLines([{ ...line({ quantity: 2 }), price: 1 } as Line])[0].total).toBe(76)
  })
})

describe('stored data', () => {
  beforeEach(() => localStorage.clear())
  it('drops unusable lines and repairs sizes', () => {
    expect(parseBag([null, { id: 999, quantity: 1 }, { id: 2, quantity: 1.5 }, { id: 2, quantity: -1 }, { id: 2, size: 'XXL', quantity: 2 }, { id: 2, size: 'S', quantity: 50 }]))
      .toEqual([line({ quantity: 2 }), line({ size: 'S', quantity: MAX_QUANTITY })])
    for (const bad of [null, {}, 'x', 3]) expect(parseBag(bad)).toEqual([])
  })
  it('takes over the bag of version 2', () => {
    localStorage.setItem(OLD_BAG_KEY, JSON.stringify([{ id: 7, qty: 2 }]))
    expect(loadBag()).toEqual([{ id: 7, size: 'M', quantity: 2 }])
  })
  it('survives broken storage', () => {
    localStorage.setItem(BAG_KEY, '{oops')
    expect(loadBag()).toEqual([])
    expect(parseWishlist([7, 7, 999, 'x'])).toEqual([7])
  })
})

it('checks every delivery field', () => {
  expect(Object.keys(validateDelivery(EMPTY_DELIVERY))).toHaveLength(6)
  const ok = { name: 'Test Person', email: 'a@b.co', address: '1 Main St', city: 'Tunis', postcode: '1000', country: 'Tunisia' }
  expect(validateDelivery(ok)).toEqual({})
  expect(validateDelivery({ ...ok, postcode: 'SW1A 1AA' })).toEqual({})
  expect(Object.keys(validateDelivery({ ...ok, email: 'a@b', postcode: '!' }))).toEqual(['email', 'postcode'])
})

it('gives every color a name', () => expect(Object.values(COLORS).every(([name, hex]) => name && /^#[\da-f]{6}$/.test(hex))).toBe(true))
