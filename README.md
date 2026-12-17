# THREADMARK — Considered Clothing

A front-end demo of a clothing store: browse a product catalog by category, add items to a shopping bag, change quantities and see the running total.

## Features

- Soft pastel storefront: hero, category chips with counts, product search, 9-item catalog
- Shopping bag drawer: add, remove, change quantity (max 20), subtotal; focus is kept inside the drawer and Esc closes it
- **The bag is remembered** in your browser (`localStorage`), corrupt stored data is ignored
- Smooth scrolling and gentle entrance animations; both switch off with `prefers-reduced-motion`
- Unit tests for the cart logic

The earlier version's Three.js hero was removed in this redesign; there are no third-party scripts now.

## Technologies

HTML5, CSS3, vanilla JavaScript (no build step), Google Fonts, product photos hosted on Unsplash. Tests use Node's built-in runner (`npm test`).

## Getting started

```bash
git clone https://github.com/benalayarania/shop.git
cd shop
npm test
```

Open `index.html`, or serve it with `python -m http.server 8080`. An internet connection is required for fonts and product images.

## Project structure

```
.
├── index.html
├── css/style.css
├── js/logic.js    # cart maths, filtering, stored-data validation
├── js/app.js      # catalog data and UI
└── tests/logic.test.js
```

## Scope and limitations

This is a **front-end demo**. There is no backend, checkout, payment or user account; the bag is stored only in your browser. Products are sample data defined in the page.

## Future improvements

- Persist the cart in `localStorage`
- Move product data to a JSON file or API
- Split the single file into HTML, CSS and JS modules
- Add automated tests

## Credits

Product images are loaded from [Unsplash](https://unsplash.com/); please review Unsplash's license terms and credit photographers before any commercial use.

## License

Released under the [MIT License](LICENSE). Product photos are hosted by Unsplash and remain under the Unsplash license; they are not covered by this license.

## Author

Rania Ben Alaya — [@benalayarania](https://github.com/benalayarania)
