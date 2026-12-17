(function () {
  "use strict";
  var C = window.CartLogic, e = C.escapeHtml;
  var $ = function (id) { return document.getElementById(id); };
  var U = function (id) { return "https://images.unsplash.com/photo-" + id + "?w=500&q=80"; };
  var PRODUCTS = [
    { id: 1, sku: "TM-001", name: "Selvedge Denim Jacket", desc: "Raw indigo denim, brass hardware, chain-stitched hem.", price: 128, cat: "Outerwear", img: U("1551028719-00167b16eac5") },
    { id: 2, sku: "TM-002", name: "Heavyweight Rib Tee", desc: "240gsm combed cotton, boxy fit, garment dyed.", price: 38, cat: "Tops", img: U("1521572163474-6864f9cf17ab") },
    { id: 3, sku: "TM-003", name: "Wool Overshirt", desc: "Brushed wool blend, corozo buttons, dropped shoulder.", price: 96, cat: "Outerwear", img: U("1544022613-e87ca75a784a") },
    { id: 4, sku: "TM-004", name: "Straight Leg Trouser", desc: "Mid-weight twill, pressed crease, side-tab waist.", price: 74, cat: "Bottoms", img: U("1473966968600-fa801b869a1a") },
    { id: 5, sku: "TM-005", name: "Cotton Poplin Shirt", desc: "Crisp poplin, mother-of-pearl buttons, relaxed collar.", price: 58, cat: "Tops", img: U("1596755094514-f87e34085b2c") },
    { id: 6, sku: "TM-006", name: "Fleece Crewneck", desc: "Loopback fleece, ribbed cuffs, chest embroidery.", price: 64, cat: "Tops", img: U("1556821840-3a63f95609a7") },
    { id: 7, sku: "TM-007", name: "Canvas Chore Coat", desc: "12oz waxed canvas, corozo buttons, triple stitched.", price: 112, cat: "Outerwear", img: U("1591047139829-d91aecb6caea") },
    { id: 8, sku: "TM-008", name: "Pleated Wide Trouser", desc: "Drapey wool blend, double pleat, cuffed hem.", price: 82, cat: "Bottoms", img: U("1594633312681-425c7b97ccd1") },
    { id: 9, sku: "TM-009", name: "Merino Crew Sweater", desc: "Fine gauge merino, ribbed trims, classic fit.", price: 88, cat: "Tops", img: U("1576871337622-98d48d1cf531") }
  ];
  var KEY = "threadmark_bag_v2", cat = "All", query = "", cart = [], lastFocus = null;
  var money = function (n) { return "$" + n.toFixed(2); };
  var byId = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  try { cart = C.sanitize(JSON.parse(localStorage.getItem(KEY) || "[]"), PRODUCTS); } catch (err) { cart = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (err) { /* ignore */ } }

  function renderChips() {
    var cats = ["All"].concat(PRODUCTS.map(function (p) { return p.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    $("chips").innerHTML = cats.map(function (c) {
      var n = C.filterProducts(PRODUCTS, c, "").length;
      return '<button type="button" class="chip" data-cat="' + c + '" aria-pressed="' + (c === cat) + '">' + c + " (" + n + ")</button>";
    }).join("");
  }
  function renderGrid() {
    var list = C.filterProducts(PRODUCTS, cat, query);
    $("grid").innerHTML = list.map(function (p, i) {
      return '<article class="prod" style="animation-delay:' + i * 40 + 'ms"><div class="ph"><img src="' + p.img + '" alt="' + e(p.name) + '" loading="lazy" width="500" height="625"></div>' +
        "<h3>" + e(p.name) + "</h3><p>" + e(p.desc) + '</p><div class="buy"><span class="price">' + money(p.price) + '</span><button class="add" type="button" data-id="' + p.id + '" aria-label="Add ' + e(p.name) + ' to bag">Add</button></div></article>';
    }).join("");
    $("empty").hidden = list.length > 0;
  }
  function renderBag() {
    var t = C.totals(cart, PRODUCTS);
    $("bagCount").textContent = t.items; $("subtotal").textContent = money(t.subtotal);
    $("bagEmpty").hidden = cart.length > 0; $("checkout").disabled = cart.length === 0;
    $("lines").innerHTML = cart.map(function (l) {
      var p = byId(l.id);
      return '<li class="line"><img src="' + p.img + '" alt=""><div><strong>' + e(p.name) + "</strong><span>" + money(p.price) + '</span><div class="qty"><button type="button" data-act="dec" data-id="' + p.id + '" aria-label="Decrease quantity of ' + e(p.name) + '">−</button><span aria-live="polite">' + l.qty + '</span><button type="button" data-act="inc" data-id="' + p.id + '" aria-label="Increase quantity of ' + e(p.name) + '">+</button></div></div><button class="rm" type="button" data-act="rm" data-id="' + p.id + '" aria-label="Remove ' + e(p.name) + '">×</button></li>';
    }).join("");
  }
  function update() { save(); renderBag(); }

  $("chips").addEventListener("click", function (ev) { var b = ev.target.closest(".chip"); if (!b) return; cat = b.dataset.cat; renderChips(); renderGrid(); });
  $("q").addEventListener("input", function () { query = this.value; renderGrid(); });
  $("grid").addEventListener("click", function (ev) {
    var b = ev.target.closest(".add"); if (!b) return;
    cart = C.add(cart, Number(b.dataset.id)); update();
    var btn = $("bagBtn"); btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
  });
  $("lines").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-act]"); if (!b) return;
    var id = Number(b.dataset.id), l = cart.filter(function (x) { return x.id === id; })[0]; if (!l) return;
    cart = C.setQty(cart, id, b.dataset.act === "inc" ? l.qty + 1 : b.dataset.act === "dec" ? l.qty - 1 : 0); update();
  });

  var drawer = $("drawer");
  function open() { lastFocus = document.activeElement; $("scrim").hidden = false; drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); $("closeBag").focus(); }
  function close() { $("scrim").hidden = true; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); $("note").textContent = ""; if (lastFocus) lastFocus.focus(); }
  $("bagBtn").addEventListener("click", open); $("closeBag").addEventListener("click", close); $("scrim").addEventListener("click", close);
  document.addEventListener("keydown", function (ev) {
    if (!drawer.classList.contains("open")) return;
    if (ev.key === "Escape") close();
    if (ev.key === "Tab") { // keep focus inside the drawer
      var f = drawer.querySelectorAll("button:not([disabled])"); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  });
  $("checkout").addEventListener("click", function () { $("note").textContent = "This is a demo store: there is no checkout or payment."; });

  renderChips(); renderGrid(); renderBag();
})();
