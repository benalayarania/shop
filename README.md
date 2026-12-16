# THREADMARK — Considered Clothing

A front-end demo of a clothing store: browse a product catalog by category, add items to a shopping bag, change quantities and see the running total.

## Features

- Product catalog with category filters and item counts
- Shopping bag drawer: add, remove and change quantity, with subtotal and total
- Interactive 3D hero scene (Three.js)
- Responsive layout

## Technologies

- HTML5, CSS3, vanilla JavaScript
- [Three.js](https://threejs.org/) r128 (loaded from cdnjs)
- Google Fonts
- Product photos hosted on Unsplash

## Getting started

```bash
git clone https://github.com/benalayarania/shop.git
cd shop
```

Open `index.html` in a browser, or serve it with `python -m http.server 8080`. An internet connection is required for the CDN libraries, fonts and product images.

## Project structure

```
.
├── index.html   # Markup, styles, product data and cart logic
└── README.md
```

## Scope and limitations

This is a **front-end demo**. There is no backend, checkout, payment or user account; the cart lives in memory and resets on reload. Products are sample data defined in the page.

## Future improvements

- Persist the cart in `localStorage`
- Move product data to a JSON file or API
- Split the single file into HTML, CSS and JS modules
- Add automated tests

## Credits

Product images are loaded from [Unsplash](https://unsplash.com/); please review Unsplash's license terms and credit photographers before any commercial use.

## Author

Rania Ben Alaya — [@benalayarania](https://github.com/benalayarania)
