const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../js/logic.js");
const P = [
  { id: 1, name: "Denim Jacket", desc: "Raw indigo", price: 128, cat: "Outerwear" },
  { id: 2, name: "Rib Tee", desc: "Cotton", price: 38, cat: "Tops" },
];
test("add creates then increments, without mutating", () => {
  const a = C.add([], 1), b = C.add(a, 1);
  assert.deepEqual(a, [{ id: 1, qty: 1 }]);
  assert.deepEqual(b, [{ id: 1, qty: 2 }]);
});
test("quantity is capped at 20", () => assert.equal(C.setQty([{ id: 1, qty: 19 }], 1, 99)[0].qty, 20));
test("setQty to 0 removes the line", () => assert.deepEqual(C.setQty([{ id: 1, qty: 2 }], 1, 0), []));
test("totals", () => assert.deepEqual(C.totals([{ id: 1, qty: 2 }, { id: 2, qty: 1 }], P), { items: 3, subtotal: 294 }));
test("totals ignore unknown products", () => assert.deepEqual(C.totals([{ id: 9, qty: 2 }], P), { items: 0, subtotal: 0 }));
test("filterProducts by category and query", () => {
  assert.equal(C.filterProducts(P, "Tops", "").length, 1);
  assert.equal(C.filterProducts(P, "All", "indigo")[0].id, 1);
  assert.equal(C.filterProducts(P, "All", "zzz").length, 0);
});
test("sanitize drops corrupt stored data", () => {
  assert.deepEqual(C.sanitize([{ id: 1, qty: 2 }, { id: 9, qty: 1 }, { id: 2, qty: -1 }, null, { id: 2, qty: "x" }], P), [{ id: 1, qty: 2 }]);
  assert.deepEqual(C.sanitize("nope", P), []);
});
