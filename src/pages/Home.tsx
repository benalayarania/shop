import { CATEGORIES, PRODUCTS, productById } from '../domain/catalog'
import { ProductCard } from '../ui/kit'

const COVER = { Outerwear: '1-3', Tops: '5-3', Bottoms: '8-2' }

export function Home() {
  const story = productById(3)!
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>One good jacket changes everything.</h1>
          <p>Nine pieces in strong colors and simple cuts, made to be worn together.</p>
          <div className="actions"><a className="btn solid" href="#/product/7">See the rust bomber</a><a className="btn" href="#/shop">Shop everything</a></div>
        </div>
        <img src="./img/hero.webp" alt="A rust-orange bomber jacket held up on a hanger" width={1200} height={1500} fetchPriority="high" />
      </section>
      <section className="section">
        <div className="section-head"><h2>New this season</h2><a href="#/shop">See all {PRODUCTS.length} pieces</a></div>
        <div className="products four">{PRODUCTS.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} heading="h3" />)}</div>
      </section>
      <nav className="covers" aria-label="Categories">
        {CATEGORIES.map((c) => (
          <a key={c} href={`#/shop?category=${c}`}><img src={`./img/${COVER[c]}.webp`} alt="" width={800} height={1000} loading="lazy" /><span>{c}</span></a>
        ))}
      </nav>
      <section className="story">
        <img src="./img/story.webp" alt={story.views[0]} width={1300} height={1300} loading="lazy" />
        <div>
          <h2>Four pockets, no bag</h2>
          <p>Phone, keys, a paperback, gloves. The field jacket carries a whole day, and washed cotton only gets softer.</p>
          <a className="btn" href={`#/product/${story.id}`}>See the field jacket</a>
        </div>
      </section>
    </>
  )
}
