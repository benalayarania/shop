import { Heart, Minus, Plus, X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { MAX_QUANTITY } from '../domain/bag'
import { formatPrice, image, type Product } from '../domain/catalog'
import { useStore } from '../store/store'

interface ControlProps { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }
export function Field({ label, error, wide, children }: { label: string; error?: string; wide?: boolean; children: (props: ControlProps) => ReactNode }) {
  const id = useId()
  return (
    <div className={`field${wide ? ' wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined })}
      {error && <p id={`${id}-error`} className="error">{error}</p>}
    </div>
  )
}

/** A dialog, from the side ("drawer") or filling the screen ("viewer"). Escape and a click outside close it. */
export function Dialog({ title, kind, onClose, children }: { title: string; kind: 'drawer' | 'viewer'; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  // Layout effect: the dialog closes before it leaves the page, so the browser gives focus back.
  useLayoutEffect(() => {
    const d = dialog.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog ref={dialog} className={kind} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog-body">
        <header><h2 id={id}>{title}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X aria-hidden /></button></header>
        {children}
      </div>
    </dialog>
  )
}

export function WishButton({ product, label }: { product: Product; label?: boolean }) {
  const { wishlist, toggleWish } = useStore()
  const on = wishlist.includes(product.id)
  return (
    <button type="button" className={label ? 'btn wish' : 'icon-btn wish'} aria-pressed={on} onClick={() => toggleWish(product.id)} aria-label={`Save ${product.name}`}>
      <Heart aria-hidden />{label && <span aria-hidden="true">{on ? 'Saved' : 'Save'}</span>}
    </button>
  )
}

export function Quantity({ value, onChange, name }: { value: number; onChange: (n: number) => void; name: string }) {
  return (
    <div className="quantity" role="group" aria-label={`Quantity of ${name}`}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="One less"><Minus aria-hidden /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QUANTITY} aria-label="One more"><Plus aria-hidden /></button>
    </div>
  )
}

export function ProductCard({ product, eager, heading: Heading = 'h2' }: { product: Product; eager?: boolean; heading?: 'h2' | 'h3' }) {
  return (
    <article className="card">
      <a href={`#/product/${product.id}`}>
        <span className="pic">
          <img src={image(product.id, 'card')} alt="" width={560} height={700} loading={eager ? 'eager' : 'lazy'} />
          <img className="second" src={image(product.id, 2)} alt="" width={560} height={700} loading="lazy" />
        </span>
        <Heading>{product.name}</Heading>
        <p>{formatPrice(product.price)}</p>
      </a>
      <WishButton product={product} />
    </article>
  )
}

export const Empty = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => (
  <div className="empty"><h2>{title}</h2>{text && <p>{text}</p>}{children}</div>
)
