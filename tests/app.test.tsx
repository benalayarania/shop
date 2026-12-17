import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it } from 'vitest'
import App from '../src/App'
import { BAG_KEY, WISH_KEY } from '../src/domain/bag'

beforeEach(() => localStorage.clear())
afterEach(cleanup)
const start = (path = '/', bag?: unknown) => {
  if (bag) localStorage.setItem(BAG_KEY, JSON.stringify(bag))
  window.history.replaceState(null, '', `#${path}`)
  render(<App />)
  return userEvent.setup()
}
const stored = (key: string) => JSON.parse(localStorage.getItem(key)!)
const cards = () => screen.getAllByRole('article')

it('asks for a size, then adds the chosen quantity to the bag', async () => {
  const user = start('/product/7')
  await user.click(screen.getByRole('button', { name: 'Add to bag' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Choose a size first.')
  expect(screen.getByRole('radio', { name: 'XS' })).toBeDisabled()
  await user.click(screen.getByRole('radio', { name: 'L' }))
  await user.click(screen.getByRole('button', { name: 'One more' }))
  await user.click(screen.getByRole('button', { name: 'Add to bag' }))
  const bag = within(screen.getByRole('dialog', { name: 'Your bag (2)' }))
  expect(bag.getByText('Size L')).toBeInTheDocument()
  expect(bag.getAllByText('$224')).toHaveLength(2) // line and subtotal
  expect(stored(BAG_KEY)).toEqual([{ id: 7, size: 'L', quantity: 2 }])
})

it('changes and removes lines in the bag', async () => {
  const user = start('/', [{ id: 2, size: 'M', quantity: 1 }, { id: 2, size: 'S', quantity: 1 }])
  await user.click(screen.getByRole('button', { name: 'Open bag, 2 items' }))
  const medium = within(screen.getByRole('group', { name: 'Quantity of Heavyweight White Tee, size M' }))
  await user.click(medium.getByRole('button', { name: 'One more' }))
  await user.click(screen.getByRole('button', { name: 'Remove Heavyweight White Tee, size S' }))
  expect(stored(BAG_KEY)).toEqual([{ id: 2, size: 'M', quantity: 2 }])
  await user.click(screen.getByRole('button', { name: 'Remove Heavyweight White Tee, size M' }))
  expect(screen.getByText('Nothing here yet')).toBeInTheDocument()
})

it('filters, keeps the choice in the address, and clears it', async () => {
  const user = start('/shop')
  expect(cards()).toHaveLength(9)
  await user.click(screen.getByRole('checkbox', { name: 'Black' }))
  expect(cards()).toHaveLength(2)
  expect(window.location.hash).toBe('#/shop?color=black')
  await user.type(screen.getByRole('searchbox'), 'tee')
  expect(cards()).toHaveLength(1)
  await user.clear(screen.getByRole('searchbox'))
  await user.type(screen.getByRole('searchbox'), 'nothing like this')
  await user.click(screen.getByRole('button', { name: 'Show everything' }))
  expect(cards()).toHaveLength(9)
})

it('opens a shared filter address', () => {
  start('/shop?category=Bottoms&sort=price-desc')
  expect(screen.getByRole('heading', { level: 1, name: 'Bottoms' })).toBeInTheDocument()
  expect(cards().map((c) => within(c).getByRole('heading').textContent)).toEqual(['Rose Cuffed Trouser', 'Tapered Khaki Chino'])
})

it('saves pieces to the wishlist', async () => {
  const user = start('/shop')
  await user.click(screen.getByRole('button', { name: 'Save Grey Marl Hoodie' }))
  expect(screen.getByRole('button', { name: 'Save Grey Marl Hoodie' })).toHaveAttribute('aria-pressed', 'true')
  expect(stored(WISH_KEY)).toEqual([6])
  await user.click(screen.getByRole('link', { name: 'Saved pieces, 1' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Saved pieces' })).toBeInTheDocument()
  expect(cards()).toHaveLength(1)
})

it('runs the demo checkout honestly and stores nothing personal', async () => {
  const user = start('/checkout', [{ id: 4, size: 'M', quantity: 1 }])
  expect(screen.getByText(/Nothing is sold here/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Finish the demo' }))
  expect(screen.getByLabelText('Full name')).toHaveFocus()
  for (const [label, text] of [['Full name', 'Test Person'], ['Email', 'test@example.com'], ['Address', '1 Main Street'], ['Postcode', '1000'], ['City', 'Tunis'], ['Country', 'Tunisia']]) await user.type(screen.getByLabelText(label), text)
  await user.click(screen.getByRole('button', { name: 'Finish the demo' }))
  expect(screen.getByRole('heading', { name: 'The demo ends here' })).toHaveFocus()
  expect(screen.getByText(/No order was placed/)).toBeInTheDocument()
  expect(stored(BAG_KEY)).toEqual([])
  expect(JSON.stringify({ ...localStorage })).not.toContain('Test Person')
})

it('switches pictures and steps through them enlarged', async () => {
  const user = start('/product/3')
  await user.click(screen.getByRole('button', { name: 'Large lower pockets' }))
  await user.click(screen.getByRole('button', { name: 'Enlarge: Large lower pockets' }))
  const viewer = within(screen.getByRole('dialog', { name: 'Large lower pockets' }))
  await user.click(viewer.getByRole('button', { name: 'Next picture' }))
  expect(screen.getByRole('dialog', { name: 'Olive field jacket, worn open over a white tee' })).toBeInTheDocument()
})

it('explains unknown pieces and pages', () => {
  start('/product/99')
  expect(screen.getByText('This piece is not in the shop')).toBeInTheDocument()
  act(() => { window.location.hash = '/nowhere'; window.dispatchEvent(new HashChangeEvent('hashchange')) })
  expect(screen.getByText('This page does not exist')).toBeInTheDocument()
})
