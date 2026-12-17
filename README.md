# Threadmark: fashion shop frontend

A complete shopping experience for an invented clothing label: catalogue, filters, product pages, saved pieces, bag and a demo checkout.

**Live demo: https://benalayarania.github.io/shop/**

![Home page](docs/home.png)

> **Demonstration only.** There is no server, no payment and no order. Products, prices and descriptions are invented. The checkout says so, and does not save or send what you type.

## Features

- **Catalogue** with search, category, color, size and price filters, and sorting
- **Filters live in the address**, so the back button and shared links work
- **Product pages** with three pictures, an enlarged view, sizes, quantity and matching pieces
- **Bag** as a side panel: one line per size, quantities, subtotal, remembered on the device
- **Saved pieces**
- **Demo checkout** with validation and an honest ending
- **Responsive and accessible**: phone menu, keyboard use, focus handling, reduced motion

| Catalogue | Product | Phone |
|---|---|---|
| ![Catalogue with filters](docs/shop.png) | ![Product page](docs/product.png) | ![Phone layout](docs/phone.png) |

## Technologies

React 19, TypeScript, Vite, plain CSS, Vitest and Testing Library. Fonts (Bodoni Moda, Instrument Sans) and pictures are part of the project, so no page content comes from other sites.

## Getting started

Node.js 20.19 or newer.

```bash
git clone https://github.com/benalayarania/shop.git
cd shop
npm install
npm run dev      # development server
npm test         # tests
npm run build    # production files in dist/
```

## Project structure

```
public/img/       optimised product pictures (WebP)
src/
├── domain/
│   ├── catalog.ts   products, search, filters, sorting, address format
│   └── bag.ts       bag, saved pieces, storage, checkout validation
├── store/        application state
├── pages/        Home, Shop, ProductPage, Bag (panel, saved pieces, checkout)
├── ui/kit.tsx    product card, dialog, fields, quantity
└── lib/          address handling and forms
tests/            rules and user journeys
```

To add a product, add an entry to `catalog.ts` and four pictures to `public/img` (`<id>-card`, `-1`, `-2`, `-3`). A test fails if a picture is missing.

## Tests

`npm test` runs 24 tests: filters, the address format, bag rules, damaged or older stored data, and journeys from choosing a size to the end of the demo checkout. GitHub runs them on every push.

## Limitations

- Nine sample products, defined in code. No stock, accounts, delivery or tax.
- Each product has one photo; the second and third pictures are close-ups of it.

## Future improvements

- Products from an API or a content system
- Pages rendered on a server, for search engines

The original version is kept in the [`original-version`](https://github.com/benalayarania/shop/tree/original-version) branch. Its saved bag is converted automatically.

## Credits, license and author

Photos from [Unsplash](https://unsplash.com), under the [Unsplash License](https://unsplash.com/license). They are not covered by this project's [MIT License](LICENSE).

Rania Ben Alaya, [@benalayarania](https://github.com/benalayarania)
