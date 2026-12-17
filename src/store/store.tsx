import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { BAG_KEY, WISH_KEY, addLine, loadBag, parseWishlist, read, removeLine, setQuantity, write, type Line } from '../domain/bag'

interface Store {
  bag: Line[]
  wishlist: number[]
  add: (line: Line) => void
  quantity: (line: Line, quantity: number) => void
  remove: (line: Line) => void
  clear: () => void
  toggleWish: (id: number) => void
  bagOpen: boolean
  setBagOpen: (open: boolean) => void
}
const Context = createContext<Store | null>(null)
export function useStore(): Store {
  const store = useContext(Context)
  if (!store) throw new Error('useStore must be used inside StoreProvider')
  return store
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [bag, setBag] = useState(loadBag)
  const [wishlist, setWishlist] = useState(() => parseWishlist(read(WISH_KEY)))
  const [bagOpen, setBagOpen] = useState(false)

  useEffect(() => write(BAG_KEY, bag), [bag])
  useEffect(() => write(WISH_KEY, wishlist), [wishlist])
  // Keeps two open tabs in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === BAG_KEY) setBag(loadBag())
      if (e.key === WISH_KEY) setWishlist(parseWishlist(read(WISH_KEY)))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const store = useMemo<Store>(() => ({
    bag, wishlist, bagOpen, setBagOpen,
    add: (line) => { setBag((b) => addLine(b, line)); setBagOpen(true) },
    quantity: (line, n) => setBag((b) => setQuantity(b, line, n)),
    remove: (line) => setBag((b) => removeLine(b, line)),
    clear: () => setBag([]),
    toggleWish: (id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
  }), [bag, wishlist, bagOpen])
  return <Context.Provider value={store}>{children}</Context.Provider>
}
