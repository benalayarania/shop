import { useEffect, useRef, useState } from 'react'
import { EMPTY_DELIVERY, fullLines, totals, validateDelivery, type FullLine } from '../domain/bag'
import { formatPrice, image, productById } from '../domain/catalog'
import { useForm } from '../lib/useForm'
import { useStore } from '../store/store'
import { Dialog, Empty, Field, ProductCard, Quantity } from '../ui/kit'

function BagLine({ line }: { line: FullLine }) {
  const { quantity, remove, setBagOpen } = useStore()
  return (
    <li className="line">
      <img src={image(line.id, 'card')} alt="" width={96} height={120} />
      <div>
        <a href={`#/product/${line.id}`} onClick={() => setBagOpen(false)}>{line.product.name}</a>
        <p>Size {line.size}</p>
        <Quantity value={line.quantity} onChange={(n) => quantity(line, n)} name={`${line.product.name}, size ${line.size}`} />
      </div>
      <div className="line-end"><b>{formatPrice(line.total)}</b><button type="button" className="link" onClick={() => remove(line)} aria-label={`Remove ${line.product.name}, size ${line.size}`}>Remove</button></div>
    </li>
  )
}

export function BagDrawer() {
  const { bag, setBagOpen } = useStore()
  const lines = fullLines(bag)
  const { items, subtotal } = totals(bag)
  return (
    <Dialog kind="drawer" title={items ? `Your bag (${items})` : 'Your bag'} onClose={() => setBagOpen(false)}>
      {lines.length ? (
        <>
          <ul className="lines">{lines.map((l) => <BagLine key={`${l.id}-${l.size}`} line={l} />)}</ul>
          <footer className="bag-foot">
            <p><span>Subtotal</span><b>{formatPrice(subtotal)}</b></p>
            <a className="btn solid" href="#/checkout" onClick={() => setBagOpen(false)}>Go to demo checkout</a>
            <p className="fine">This is a demonstration. Nothing can be bought here.</p>
          </footer>
        </>
      ) : <Empty title="Nothing here yet" text="Your bag is remembered on this device."><a className="btn solid" href="#/shop" onClick={() => setBagOpen(false)}>Start looking</a></Empty>}
    </Dialog>
  )
}

export function Wishlist() {
  const { wishlist } = useStore()
  const saved = wishlist.flatMap((id) => productById(id) ?? [])
  return (
    <div className="section">
      <h1>Saved pieces</h1>
      {saved.length ? <div className="products four">{saved.map((p) => <ProductCard key={p.id} product={p} />)}</div> : <Empty title="Nothing saved yet" text="Use the heart on any piece to keep it here."><a className="btn solid" href="#/shop">Look around</a></Empty>}
    </div>
  )
}

export function Checkout() {
  const { bag, clear } = useStore()
  const [done, setDone] = useState(false)
  const result = useRef<HTMLHeadingElement>(null)
  const lines = fullLines(bag)
  const { bind, errors, formProps } = useForm(EMPTY_DELIVERY, validateDelivery, () => { clear(); setDone(true) })
  useEffect(() => { if (done) result.current?.focus() }, [done])

  if (done) {
    return (
      <div className="section finished">
        <h1 ref={result} tabIndex={-1}>The demo ends here</h1>
        <p>No order was placed and nothing was charged. What you typed was not saved or sent. In a real shop, payment and confirmation would follow.</p>
        <a className="btn solid" href="#/shop">Back to the shop</a>
      </div>
    )
  }
  return (
    <div className="section">
      <h1>Demo checkout</h1>
      <p className="notice"><b>Nothing is sold here.</b> This form shows how a checkout behaves. Use made-up details: they are not saved or sent, and no payment is asked.</p>
      {lines.length === 0 ? <Empty title="Your bag is empty"><a className="btn solid" href="#/shop">See all pieces</a></Empty> : (
        <div className="checkout">
          <form {...formProps} className="form" autoComplete="off">
            <h2 className="wide">Delivery</h2>
            <Field label="Full name" error={errors.name} wide>{(p) => <input {...p} {...bind('name')} maxLength={80} />}</Field>
            <Field label="Email" error={errors.email} wide>{(p) => <input {...p} {...bind('email')} type="email" maxLength={120} />}</Field>
            <Field label="Address" error={errors.address} wide>{(p) => <input {...p} {...bind('address')} maxLength={120} />}</Field>
            <Field label="Postcode" error={errors.postcode}>{(p) => <input {...p} {...bind('postcode')} maxLength={10} />}</Field>
            <Field label="City" error={errors.city}>{(p) => <input {...p} {...bind('city')} maxLength={60} />}</Field>
            <Field label="Country" error={errors.country} wide>{(p) => <input {...p} {...bind('country')} maxLength={60} />}</Field>
            <button type="submit" className="btn solid wide">Finish the demo</button>
          </form>
          <aside className="summary-box" aria-label="Your bag">
            <h2>Your bag</h2>
            <ul className="lines">{lines.map((l) => <BagLine key={`${l.id}-${l.size}`} line={l} />)}</ul>
            <p className="total"><span>Subtotal</span><b>{formatPrice(totals(bag).subtotal)}</b></p>
            <p className="fine">Delivery and tax are not part of this demo.</p>
          </aside>
        </div>
      )}
    </div>
  )
}
