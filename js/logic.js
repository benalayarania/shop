(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CartLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  function add(cart, id) {
    var found = cart.filter(function (l) { return l.id === id; })[0];
    if (found) return cart.map(function (l) { return l.id === id ? { id: id, qty: Math.min(l.qty + 1, 20) } : l; });
    return cart.concat([{ id: id, qty: 1 }]);
  }
  function setQty(cart, id, qty) {
    if (qty <= 0) return cart.filter(function (l) { return l.id !== id; });
    return cart.map(function (l) { return l.id === id ? { id: id, qty: Math.min(qty, 20) } : l; });
  }
  function totals(cart, products) {
    var items = 0, subtotal = 0;
    cart.forEach(function (l) {
      var p = products.filter(function (x) { return x.id === l.id; })[0];
      if (!p) return;
      items += l.qty; subtotal += l.qty * p.price;
    });
    return { items: items, subtotal: subtotal };
  }
  function filterProducts(products, cat, query) {
    var q = (query || "").trim().toLowerCase();
    return products.filter(function (p) {
      return (!cat || cat === "All" || p.cat === cat) && (!q || (p.name + " " + p.desc).toLowerCase().indexOf(q) !== -1);
    });
  }
  function sanitize(cart, products) {
    if (!Array.isArray(cart)) return [];
    return cart.filter(function (l) {
      return l && Number.isInteger(l.qty) && l.qty > 0 && products.some(function (p) { return p.id === l.id; });
    }).map(function (l) { return { id: l.id, qty: Math.min(l.qty, 20) }; });
  }
  function escapeHtml(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  return { add: add, setQty: setQty, totals: totals, filterProducts: filterProducts, sanitize: sanitize, escapeHtml: escapeHtml };
});
