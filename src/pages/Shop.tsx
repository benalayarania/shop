import { Check, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { CATEGORIES, COLORS, NO_FILTER, PRODUCTS, SIZES, SORTS, findProducts, formatPrice, readFilter, writeFilter, type Color, type Filter, type Sort } from '../domain/catalog'
import { Empty, ProductCard } from '../ui/kit'

const PRICES = PRODUCTS.map((p) => p.price)
const LOW = Math.min(...PRICES), HIGH = Math.max(...PRICES)
const COLORS_IN_USE = (Object.keys(COLORS) as Color[]).filter((c) => PRODUCTS.some((p) => p.color === c))

const toggle = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

export function Shop({ search }: { search: string }) {
  const filter = readFilter(search)
  const [query, setQuery] = useState(filter.query)
  const [open, setOpen] = useState(false)
  const ids = { search: useId(), price: useId(), sort: useId(), filters: useId() }
  const found = findProducts({ ...filter, query })
  const active = filter.colors.length + filter.sizes.length + (filter.max !== null ? 1 : 0)

  // The back button can change the address from outside.
  useEffect(() => setQuery(readFilter(search).query), [search])

  /** Replaces the address, so each click on a filter does not add a step to the history. */
  const update = (patch: Partial<Filter>) => {
    window.history.replaceState(null, '', `#/shop${writeFilter({ ...filter, query, ...patch })}`)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }
  return (
    <div className="section shop">
      <header className="shop-head">
        <h1>{filter.category || 'All pieces'}</h1>
        <nav aria-label="Category">
          {(['', ...CATEGORIES] as const).map((c) => <a key={c} href={`#/shop${writeFilter({ ...filter, query, category: c })}`} aria-current={c === filter.category ? 'true' : undefined}>{c || 'All'}</a>)}
        </nav>
      </header>
      <div className="shop-tools">
        <div className="search"><label htmlFor={ids.search} className="sr-only">Search the shop</label><Search aria-hidden /><input id={ids.search} type="search" placeholder="Search the shop" value={query} onChange={(e) => setQuery(e.target.value)} onBlur={() => query !== filter.query && update({})} /></div>
        <button type="button" className="btn filter-toggle" aria-expanded={open} aria-controls={ids.filters} onClick={() => setOpen(!open)}><SlidersHorizontal aria-hidden />Filters{active > 0 && ` (${active})`}</button>
        <div className="sort"><label htmlFor={ids.sort}>Sort</label><select id={ids.sort} value={filter.sort} onChange={(e) => update({ sort: e.target.value as Sort })}>{Object.entries(SORTS).map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></div>
      </div>
      <div className="shop-body">
        <aside id={ids.filters} className="filters" data-open={open || undefined} aria-label="Filters">
          <fieldset><legend>Color</legend>
            {COLORS_IN_USE.map((c) => <label key={c} className="color"><input type="checkbox" checked={filter.colors.includes(c)} onChange={() => update({ colors: toggle(filter.colors, c) })} /><span className="swatch" style={{ background: COLORS[c][1] }}><Check aria-hidden style={{ color: ['white', 'grey', 'pink', 'beige'].includes(c) ? '#000' : '#fff' }} /></span>{COLORS[c][0]}</label>)}
          </fieldset>
          <fieldset><legend>Size</legend>
            <div className="sizes">{SIZES.map((s) => <label key={s}><input type="checkbox" checked={filter.sizes.includes(s)} onChange={() => update({ sizes: toggle(filter.sizes, s) })} /><span>{s}</span></label>)}</div>
          </fieldset>
          <div className="price"><label htmlFor={ids.price}>Up to <output>{formatPrice(filter.max ?? HIGH)}</output></label>
            <input id={ids.price} type="range" min={LOW} max={HIGH} step={1} value={Math.min(Math.max(filter.max ?? HIGH, LOW), HIGH)} onChange={(e) => update({ max: Number(e.target.value) >= HIGH ? null : Number(e.target.value) })} aria-valuetext={formatPrice(filter.max ?? HIGH)} />
          </div>
          {active > 0 && <button type="button" className="link" onClick={() => update({ colors: [], sizes: [], max: null })}>Clear filters</button>}
        </aside>
        <div>
          <p className="count" aria-live="polite">{found.length} {found.length === 1 ? 'piece' : 'pieces'}</p>
          {found.length ? <div className="products">{found.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 3} />)}</div> : (
            <Empty title="Nothing matches" text="Try fewer filters or another word."><button type="button" className="btn" onClick={() => { setQuery(''); update(NO_FILTER) }}>Show everything</button></Empty>
          )}
        </div>
      </div>
    </div>
  )
}
