import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { useRef, useState } from 'react'
import { COLORS, SIZES, formatPrice, image, productById, related, type Product, type Size } from '../domain/catalog'
import { useStore } from '../store/store'
import { Dialog, Empty, ProductCard, Quantity, WishButton } from '../ui/kit'

type View = 1 | 2 | 3

export function ProductPage({ id }: { id: number }) {
  const product = productById(id)
  if (!product) return <div className="section"><Empty title="This piece is not in the shop" text="The address may be wrong."><a className="btn" href="#/shop">See all pieces</a></Empty></div>
  return <Details key={id} product={product} />
}

function Details({ product }: { product: Product }) {
  const { add } = useStore()
  const [view, setView] = useState<View>(1)
  const [zoom, setZoom] = useState(false)
  const [size, setSize] = useState<Size | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [missing, setMissing] = useState(false)
  const sizes = useRef<HTMLDivElement>(null)

  const submit = () => {
    if (!size) {
      setMissing(true)
      sizes.current?.querySelector('input')?.focus()
      return
    }
    add({ id: product.id, size, quantity })
  }
  const step = (by: number) => setView(((view - 1 + by + 3) % 3 + 1) as View)
  return (
    <>
      <div className="section">
        <nav className="crumbs" aria-label="Breadcrumb"><a href="#/shop">Shop</a><span aria-hidden="true">/</span><a href={`#/shop?category=${product.category}`}>{product.category}</a></nav>
        <div className="product">
          <div className="gallery">
            <div className="thumbs" role="group" aria-label="Pictures">
              {([1, 2, 3] as const).map((v) => <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)} aria-label={product.views[v - 1]}><img src={image(product.id, v === 1 ? 'card' : v)} alt="" width={160} height={200} /></button>)}
            </div>
            <button type="button" className="main-pic" onClick={() => setZoom(true)} aria-label={`Enlarge: ${product.views[view - 1]}`}>
              <img key={view} src={image(product.id, view)} alt={product.views[view - 1]} width={1100} height={1375} /><span><Expand aria-hidden /></span>
            </button>
          </div>
          <div className="info">
            <h1>{product.name}</h1>
            <p className="price-tag">{formatPrice(product.price)}</p>
            <p className="summary">{product.summary}</p>
            <p className="color-name"><span className="swatch" style={{ background: COLORS[product.color][1] }} />{COLORS[product.color][0]}</p>
            <fieldset aria-describedby={missing && !size ? 'size-error' : undefined}><legend>Size</legend>
              <div className="sizes big" ref={sizes}>
                {SIZES.map((s) => <label key={s}><input type="radio" name="size" checked={size === s} disabled={!product.sizes.includes(s)} onChange={() => setSize(s)} /><span>{s}</span></label>)}
              </div>
              {missing && !size && <p id="size-error" className="error" role="alert">Choose a size first.</p>}
            </fieldset>
            <div className="buy"><Quantity value={quantity} onChange={setQuantity} name={product.name} /><button type="button" className="btn solid" onClick={submit}>Add to bag</button><WishButton product={product} label /></div>
            <h2>Details</h2>
            <ul className="details">{product.details.map((d) => <li key={d}>{d}</li>)}</ul>
            <p className="fine">Demonstration shop: this piece is an example and cannot be bought.</p>
          </div>
        </div>
      </div>
      <section className="section">
        <div className="section-head"><h2>Goes well with</h2></div>
        <div className="products four">{related(product).map((p) => <ProductCard key={p.id} product={p} heading="h3" />)}</div>
      </section>
      {zoom && (
        <Dialog kind="viewer" title={product.views[view - 1]} onClose={() => setZoom(false)}>
          <div className="viewer-pic" onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}>
            <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous picture"><ChevronLeft aria-hidden /></button>
            <img src={image(product.id, view)} alt={product.views[view - 1]} width={1100} height={1375} />
            <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next picture"><ChevronRight aria-hidden /></button>
          </div>
        </Dialog>
      )}
    </>
  )
}
