import { Heart, Menu, ShoppingBag, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { totals } from './domain/bag'
import { CATEGORIES, productById } from './domain/catalog'
import { usePath } from './lib/router'
import { BagDrawer, Checkout, Wishlist } from './pages/Bag'
import { Home } from './pages/Home'
import { ProductPage } from './pages/ProductPage'
import { Shop } from './pages/Shop'
import { StoreProvider, useStore } from './store/store'
import { Empty } from './ui/kit'

function Shell() {
  const full = usePath()
  const [path, search = ''] = full.split('?')
  const { bag, wishlist, bagOpen, setBagOpen } = useStore()
  const [menu, setMenu] = useState(false)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const { items } = totals(bag)
  const product = path.startsWith('/product/') ? Number(path.slice(9)) : null
  const title = path === '/' ? 'Threadmark, a demonstration clothing shop' : `${product !== null ? (productById(product)?.name ?? 'Not found') : ({ '/shop': 'Shop', '/saved': 'Saved pieces', '/checkout': 'Demo checkout' }[path] ?? 'Not found')} | Threadmark`

  useEffect(() => { document.title = title }, [title])
  useEffect(() => {
    setMenu(false)
    if (first.current) { first.current = false; return }
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [path])

  const links = [['#/shop', 'All'], ...CATEGORIES.map((c) => [`#/shop?category=${c}`, c])]
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
      <p className="demo-bar">Demonstration shop. Nothing is for sale.</p>
      <header className="top">
        <button type="button" className="icon-btn burger" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)} aria-label={menu ? 'Close menu' : 'Open menu'}>{menu ? <X aria-hidden /> : <Menu aria-hidden />}</button>
        <nav id="menu" aria-label="Shop" data-open={menu || undefined}>{links.map(([href, text]) => <a key={href} href={href} onClick={() => setMenu(false)} aria-current={`#${full}` === href ? 'page' : undefined}>{text}</a>)}</nav>
        <a className="logo" href="#/">Threadmark</a>
        <div className="top-end">
          <a className="icon-btn" href="#/saved" aria-label={`Saved pieces, ${wishlist.length}`}><Heart aria-hidden />{wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}</a>
          <button type="button" className="icon-btn" onClick={() => setBagOpen(true)} aria-label={`Open bag, ${items} ${items === 1 ? 'item' : 'items'}`}><ShoppingBag aria-hidden />{items > 0 && <span className="badge">{items}</span>}</button>
        </div>
      </header>
      <main ref={main} id="main" tabIndex={-1}>
        {path === '/' ? <Home /> : path === '/shop' ? <Shop search={search} /> : product !== null ? <ProductPage id={product} /> : path === '/saved' ? <Wishlist /> : path === '/checkout' ? <Checkout />
          : <div className="section"><h1 className="sr-only">Page not found</h1><Empty title="This page does not exist"><a className="btn solid" href="#/">Go to the home page</a></Empty></div>}
      </main>
      <footer className="foot">
        <p className="foot-logo">Threadmark</p>
        <p>A frontend demonstration by Rania Ben Alaya. Products, prices and descriptions are invented. Photos from <a href="https://unsplash.com">Unsplash</a>. Your bag and saved pieces stay on this device.</p>
      </footer>
      {bagOpen && <BagDrawer />}
    </>
  )
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
