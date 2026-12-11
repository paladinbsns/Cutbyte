/* Halden Coffee - concept demo behaviour */
(function () {
  'use strict';

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var FREE_SHIP = 30;
  var SHIP_FEE = 4.9;
  var KEY = 'halden.cart';

  /* ---------- Catalogue ---------- */
  var PRODUCTS = [
    { id: 'fjord-morning', name: 'Fjord Morning', roast: 'Light', level: 1, filter: 'light', price: 16.5, color: '#2e5d4b',
      origin: 'Yirgacheffe, Ethiopia · Washed · 1,950 m',
      desc: 'Bergamot and peach up front, jasmine on the finish. Roasted to 198 °C so the acidity stays bright and the cup stays clean.',
      notes: ['Bergamot', 'Peach', 'Jasmine', 'Clementine'], taste: [8, 6, 3, 8, 8, 2] },
    { id: 'low-sun', name: 'Low Sun', roast: 'Medium light', level: 2, filter: 'medium', price: 18.5, color: '#c8553d',
      origin: 'Nyeri, Kenya · Washed · 1,800 m',
      desc: 'Blackcurrant and grapefruit up front, then brown sugar. Roasted to 205 °C and rested two days before it ships.',
      notes: ['Blackcurrant', 'Grapefruit', 'Brown sugar'], taste: [7, 6, 5, 4, 9, 2] },
    { id: 'kiln-night', name: 'Kiln Night', roast: 'Dark', level: 5, filter: 'dark', price: 14, color: '#324a7a',
      origin: 'Huila, Colombia + Minas, Brazil · Blend',
      desc: 'Our darkest roast, built for milk and for slow mornings. Dark chocolate and toasted hazelnut, with a bitter orange peel finish.',
      notes: ['Dark chocolate', 'Hazelnut', 'Orange peel'], taste: [2, 6, 9, 1, 3, 9] },
    { id: 'tern-house', name: 'Tern House', roast: 'Medium dark', level: 4, filter: 'dark', price: 16, color: '#6b3a22',
      origin: 'House espresso · Brazil, Colombia, Rwanda',
      desc: 'The house espresso. Sweet and dense, with cherry cola and caramel. It pulls a thick crema at 25 to 30 seconds.',
      notes: ['Cherry cola', 'Caramel', 'Cocoa nib'], taste: [4, 7, 8, 2, 5, 7] },
    { id: 'saltmarsh-decaf', name: 'Saltmarsh Decaf', roast: 'Medium', level: 3, filter: 'decaf', price: 15, color: '#4a6b5c',
      origin: 'Huehuetenango, Guatemala · Swiss Water decaf',
      desc: 'Decaffeinated with water only, so the sugars survive. Milk chocolate and red apple, finished with almond.',
      notes: ['Milk chocolate', 'Red apple', 'Almond'], taste: [5, 6, 5, 3, 4, 6] },
    { id: 'juniper-cold', name: 'Juniper Cold', roast: 'Medium', level: 3, filter: 'medium', price: 13.5, color: '#5e6b3a',
      origin: 'Cold brew blend · Sidamo + Honduras',
      desc: 'Built for 16 hours in the fridge. Lime and peach stay sharp when cold, and brown sugar keeps the body round.',
      notes: ['Lime', 'Peach', 'Brown sugar'], taste: [6, 7, 5, 5, 8, 3] }
  ];
  var BY = {};
  PRODUCTS.forEach(function (p) { BY[p.id] = p; });

  var SIZES = { '250': { label: '250 g', m: 1, weight: '250 g' }, '500': { label: '500 g', m: 1.9, weight: '500 g' }, '1000': { label: '1 kg', m: 3.6, weight: '1 kg' } };
  var GRINDS = { whole: { label: 'Whole bean', add: 0 }, filter: { label: 'Filter', add: 0 }, espresso: { label: 'Espresso', add: 0.8 }, press: { label: 'French press', add: 0.4 } };
  /* How each grind changes the tasting radar: acidity, sweetness, body, florals, fruit, cocoa */
  var GRIND_TASTE = { whole: [0, 0, 0, 0, 0, 0], filter: [1, 0, 0, 1, 0, 0], espresso: [-2, 0, 2, 0, 0, 0], press: [0, 1, 1, 0, 0, 0] };
  var AXES = ['Acidity', 'Sweetness', 'Body', 'Florals', 'Fruit', 'Cocoa'];

  /* ---------- Helpers ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function round2(n) { return Math.round(n * 100) / 100; }
  function money(n) { return '€' + n.toFixed(2); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function param(name) { try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; } }
  function unitPrice(id, g, s) { var p = BY[id]; return round2(p.price * SIZES[s].m + GRINDS[g].add); }
  function roastDots(level) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i class="' + (i <= level ? 'on' : '') + '"></i>';
    return '<span class="roast" role="img" aria-label="Roast ' + level + ' of 5">' + out + '</span>';
  }
  function bagHTML(p, extra) {
    return '<div class="bag" style="--bag:' + p.color + '"><span class="valve"></span><div class="label">' +
      '<span class="kicker">' + esc(p.roast) + '</span>' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<p class="origin">' + esc(p.origin.split(' · ')[0]) + '</p>' +
      '<div class="meta"><svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="20" r="6" fill="currentColor"/></svg><span class="wt">' + (extra || '250 g') + '</span></div>' +
      '</div></div>';
  }
  function nextTuesday() {
    var d = new Date(); var add = (2 - d.getDay() + 7) % 7 || 7; d.setDate(d.getDate() + add);
    try { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return 'Tuesday'; }
  }

  /* ---------- Live region for announcements ---------- */
  var live = document.createElement('p');
  live.setAttribute('role', 'status');
  live.className = 'visually-hidden';
  document.body.appendChild(live);
  function announce(msg) { live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30); }

  /* ---------- Cart state (sessionStorage, shared across pages) ---------- */
  function validItem(i) { return i && BY[i.id] && GRINDS[i.g] && SIZES[i.s] && i.q > 0; }
  function readCart() {
    try {
      var v = JSON.parse(window.sessionStorage.getItem(KEY));
      return Array.isArray(v) ? v.filter(validItem).slice(0, 40) : [];
    } catch (e) { return []; }
  }
  function writeCart() {
    try { window.sessionStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* storage blocked: cart still works in-page */ }
  }
  var cart = readCart();
  function itemCount() { return cart.reduce(function (n, i) { return n + i.q; }, 0); }
  function subtotal() { return round2(cart.reduce(function (n, i) { return n + unitPrice(i.id, i.g, i.s) * i.q; }, 0)); }

  function addToCart(id, g, s, q) {
    q = q || 1;
    var hit = null;
    cart.forEach(function (i) { if (i.id === id && i.g === g && i.s === s) hit = i; });
    if (hit) hit.q = Math.min(99, hit.q + q); else cart.push({ id: id, g: g, s: s, q: q });
    writeCart();
    renderCart();
    bumpCount();
    announce(BY[id].name + ' added. Bag total ' + money(subtotal()) + '.');
  }

  function bumpCount() {
    $$('.cart-btn').forEach(function (b) {
      b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    });
  }

  /* ---------- Cart drawer ---------- */
  var drawer = $('#cart');
  var scrim = $('[data-scrim]');
  var lines = $('[data-cart-lines]');
  var emptyBox = $('[data-cart-empty]');
  var checkout = $('[data-checkout]');
  var shipMsg = $('[data-ship-msg]');
  var shipBar = $('[data-ship-bar]');
  var lastTrigger = null;

  function lineHTML(it, i) {
    var p = BY[it.id];
    var label = esc(GRINDS[it.g].label) + ' · ' + esc(SIZES[it.s].label);
    return '<li class="line-item" data-line="' + i + '" style="--bag:' + p.color + '">' +
      '<div class="mini-bag" aria-hidden="true"></div>' +
      '<div><h3>' + esc(p.name) + '</h3><p class="opts">' + label + '</p>' +
      '<div class="row"><div class="qty" role="group" aria-label="Quantity for ' + esc(p.name) + '">' +
      '<button type="button" data-qty="-1" data-i="' + i + '" aria-label="Remove one ' + esc(p.name) + '">−</button>' +
      '<output aria-live="polite">' + it.q + '</output>' +
      '<button type="button" data-qty="1" data-i="' + i + '" aria-label="Add one ' + esc(p.name) + '">+</button></div>' +
      '<button class="link-btn" type="button" data-remove data-i="' + i + '">Remove</button></div></div>' +
      '<span class="line-price">' + money(unitPrice(it.id, it.g, it.s) * it.q) + '</span></li>';
  }

  function renderCart(refocus) {
    var n = itemCount();
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; });
    var sub = subtotal();
    $$('[data-cart-sub]').forEach(function (el) { el.textContent = money(sub); });
    var pct = Math.min(sub / FREE_SHIP, 1);
    if (shipBar) shipBar.style.transform = 'scaleX(' + pct + ')';
    if (shipMsg) {
      shipMsg.textContent = sub >= FREE_SHIP
        ? 'You have free shipping. Nice work.'
        : 'Add ' + money(round2(FREE_SHIP - sub)) + ' for free shipping. Otherwise shipping is ' + money(SHIP_FEE) + '.';
    }
    if (lines) lines.innerHTML = cart.map(lineHTML).join('');
    if (emptyBox) emptyBox.hidden = cart.length > 0;
    if (checkout) checkout.disabled = cart.length === 0;
    if (refocus && lines) {
      var el = lines.querySelector(refocus);
      if (el) el.focus();
    }
  }

  function changeQty(i, delta) {
    var it = cart[i]; if (!it) return;
    var sel;
    if (delta > 0) { it.q = Math.min(99, it.q + 1); sel = '[data-i="' + i + '"][data-qty="1"]'; }
    else {
      it.q -= 1;
      if (it.q <= 0) { removeLine(i); return; }
      sel = '[data-i="' + i + '"][data-qty="-1"]';
    }
    writeCart(); renderCart(sel);
  }

  function removeLine(i) {
    var it = cart[i]; if (!it) return;
    var li = lines && lines.querySelector('[data-line="' + i + '"]');
    var name = BY[it.id].name;
    var done = function () {
      cart.splice(i, 1); writeCart(); renderCart(); bumpCount();
      announce(name + ' removed from your bag.');
      var next = lines && lines.querySelector('[data-remove]');
      if (!next && checkout && !checkout.disabled) checkout.focus();
    };
    if (li && !reduce) { li.classList.add('removing'); setTimeout(done, 340); } else done();
  }

  if (lines) {
    lines.addEventListener('click', function (e) {
      var q = e.target.closest('[data-qty]');
      if (q) { changeQty(parseInt(q.getAttribute('data-i'), 10), parseInt(q.getAttribute('data-qty'), 10)); return; }
      var r = e.target.closest('[data-remove]');
      if (r) removeLine(parseInt(r.getAttribute('data-i'), 10));
    });
  }

  function openCart(trigger) {
    if (!drawer) return;
    lastTrigger = trigger || document.activeElement;
    drawer.classList.add('open'); drawer.inert = false;
    if (scrim) scrim.classList.add('open');
    $$('[data-open-cart]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    setTimeout(function () { var c = $('[data-close-cart]', drawer); if (c) c.focus(); }, 80);
  }
  function closeCart() {
    if (!drawer || !drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); drawer.inert = true;
    if (scrim) scrim.classList.remove('open');
    $$('[data-open-cart]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
  }
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', function () { openCart(b); }); });
  $$('[data-close-cart]').forEach(function (b) { b.addEventListener('click', closeCart); });
  if (scrim) scrim.addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeCart();
      var nav = $('#nav'); if (nav && nav.classList.contains('open')) toggleNav(false);
    }
  });
  document.addEventListener('focusin', function (e) {
    if (drawer && drawer.classList.contains('open') && !drawer.contains(e.target)) {
      var c = $('[data-close-cart]', drawer); if (c) c.focus();
    }
  });

  /* ---------- Mobile navigation ---------- */
  var burger = $('[data-burger]');
  var nav = $('#nav');
  function toggleNav(force) {
    if (!nav || !burger) return;
    var open = typeof force === 'boolean' ? force : !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger) burger.addEventListener('click', function () { toggleNav(); });
  if (nav) nav.addEventListener('click', function (e) { if (e.target.closest('a')) toggleNav(false); });

  /* ---------- Bag tilt on pointer (desktop only, decorative) ---------- */
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var wrap = e.target.closest && e.target.closest('[data-tilt], .card .bag-wrap');
    if (!wrap) return;
    var bag = wrap.querySelector('.bag'); if (!bag) return;
    var r = wrap.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - 0.5;
    var y = (e.clientY - r.top) / r.height - 0.5;
    bag.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
    bag.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
  });
  document.addEventListener('pointerout', function (e) {
    var wrap = e.target.closest && e.target.closest('[data-tilt], .card .bag-wrap');
    if (!wrap || wrap.contains(e.relatedTarget)) return;
    var bag = wrap.querySelector('.bag');
    if (bag) { bag.style.setProperty('--rx', '0deg'); bag.style.setProperty('--ry', '0deg'); }
  });

  /* ---------- Shop ---------- */
  function cardHTML(p, i) {
    return '<article class="card" style="--d:' + (i * 90) + 'ms">' +
      '<div class="bag-wrap card-bag" aria-hidden="true">' + bagHTML(p) + '</div>' +
      '<div class="card-meta"><span>' + roastDots(p.level) + ' <span class="sr-only-gap">' + esc(p.roast) + '</span></span><b>' + money(p.price) + '</b></div>' +
      '<h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
      '<p class="origin">' + esc(p.origin) + '</p>' +
      '<button class="btn btn-ghost" type="button" data-add-id="' + p.id + '">Add to bag</button>' +
      '</article>';
  }

  function initShop() {
    var grid = $('[data-grid]'); if (!grid) return;
    var count = $('[data-shop-count]');
    var empty = $('[data-empty]');
    function show(filter) {
      var list = PRODUCTS.filter(function (p) { return filter === 'all' || p.filter === filter; });
      grid.innerHTML = list.map(cardHTML).join('');
      if (count) count.textContent = list.length + (list.length === 1 ? ' coffee' : ' coffees') + ' roasted this week';
      if (empty) empty.classList.toggle('show', list.length === 0);
    }
    var filters = $$('[data-filter]');
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        filters.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        show(b.getAttribute('data-filter'));
      });
    });
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-add-id]'); if (!b) return;
      var id = b.getAttribute('data-add-id');
      addToCart(id, 'whole', '250', 1);
      b.classList.add('is-done'); b.textContent = 'Added to bag';
      setTimeout(function () { b.classList.remove('is-done'); b.textContent = 'Add to bag'; }, 1400);
    });
    show('all');
  }

  /* ---------- Index ---------- */
  var LOTS = [
    { lot: 'Lot 14', farm: 'Hana Dibaba', place: 'Gedeb, Ethiopia', process: 'Washed, 48 h ferment', alt: '2,050 m', score: '89.00', color: '#2e5d4b' },
    { lot: 'Lot 07', farm: 'Wanjiru Co-op', place: 'Nyeri, Kenya', process: 'Washed, double ferment', alt: '1,800 m', score: '87.25', color: '#c8553d' },
    { lot: 'Lot 18', farm: 'Mario Vidal', place: 'Antigua, Guatemala', process: 'Washed, 36 h', alt: '1,600 m', score: '88.00', color: '#a8432d' },
    { lot: 'Lot 03', farm: 'Ruta 9 Co-op', place: 'Huila, Colombia', process: 'Honey', alt: '1,850 m', score: '85.75', color: '#324a7a' },
    { lot: 'Lot 22', farm: 'Ernesto Quispe', place: 'Cajamarca, Peru', process: 'Natural, 96 h', alt: '1,700 m', score: '86.50', color: '#6b3a22' },
    { lot: 'Lot 31', farm: 'Bukit Kerinci', place: 'Sumatra, Indonesia', process: 'Wet-hulled', alt: '1,400 m', score: '84.50', color: '#4a6b5c' }
  ];
  function beanSVG(c) {
    return '<svg viewBox="0 0 120 170" aria-hidden="true"><g class="bean">' +
      '<path d="M60 6C98 6 114 46 114 86S98 166 60 166 6 126 6 86 22 6 60 6z" fill="' + c + '"/>' +
      '<path d="M60 12C44 56 76 112 60 160" fill="none" stroke="rgba(242,232,213,.8)" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="42" cy="48" rx="9" ry="17" fill="rgba(255,255,255,.22)" transform="rotate(-18 42 48)"/></g></svg>';
  }
  function initRail() {
    var track = $('[data-rail-track]'); if (!track) return;
    track.innerHTML = LOTS.map(function (l, i) {
      return '<article class="bean-card rv in" style="transition-delay:' + (i * 60) + 'ms">' + beanSVG(l.color) +
        '<p class="eyebrow">' + l.lot + ' · ' + esc(l.place) + '</p>' +
        '<h3>' + esc(l.farm) + '</h3>' +
        '<dl><dt>Process</dt><dd>' + esc(l.process) + '</dd><dt>Altitude</dt><dd>' + esc(l.alt) + '</dd></dl>' +
        '<div class="bean-foot"><span class="score" aria-label="Cupping score ' + l.score + '">' + l.score + '</span><a class="btn btn-ghost" href="shop.html">Shop lots</a></div>' +
        '</article>';
    }).join('');
    $$('[data-rail]').forEach(function (b) {
      b.addEventListener('click', function () {
        var first = track.firstElementChild; if (!first) return;
        var step = first.getBoundingClientRect().width + 16;
        track.scrollBy({ left: parseInt(b.getAttribute('data-rail'), 10) * step, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  function initPlans() {
    var form = $('[data-plans]'); if (!form) return;
    var out = $('[data-plan-out]'); var note = $('[data-plan-note]');
    function update() {
      var sel = $('input[name="plan"]:checked', form); if (!sel) return;
      var price = parseFloat(sel.getAttribute('data-price'));
      if (out) { out.textContent = money(price); out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); }
      if (note) {
        var when = nextTuesday();
        note.textContent = sel.value === 'once' ? 'One bag, ships ' + when + '.' : 'Every ' + sel.value + ' weeks, next bag ships ' + when + '.';
      }
    }
    form.addEventListener('change', update);
    update();
  }

  function initFaq() {
    $$('[data-faq] .faq-q').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', open ? 'false' : 'true');
        var panel = document.getElementById(b.getAttribute('aria-controls'));
        if (panel) panel.hidden = open;
      });
    });
  }

  /* ---------- Product ---------- */
  var RADAR = { cx: 240, cy: 210, R: 140 };
  var radarCur = [0, 0, 0, 0, 0, 0];
  var radarTarget = [0, 0, 0, 0, 0, 0];
  var radarRaf = 0;

  function axisPoint(i, v) {
    var a = -Math.PI / 2 + i * Math.PI / 3;
    var r = RADAR.R * v / 10;
    return [RADAR.cx + Math.cos(a) * r, RADAR.cy + Math.sin(a) * r];
  }
  function buildRadarStatic() {
    var grid = $('[data-radar-grid]'); if (!grid) return;
    var s = '';
    [2, 4, 6, 8, 10].forEach(function (k) {
      var pts = []; for (var i = 0; i < 6; i++) pts.push(axisPoint(i, k).join(','));
      s += '<polygon class="grid-ring" points="' + pts.join(' ') + '"/>';
    });
    for (var j = 0; j < 6; j++) {
      var o = axisPoint(j, 10);
      s += '<line class="axis" x1="' + RADAR.cx + '" y1="' + RADAR.cy + '" x2="' + o[0].toFixed(1) + '" y2="' + o[1].toFixed(1) + '"/>';
      var lp = axisPoint(j, 10.0 + 34 / RADAR.R * 10);
      var c = Math.cos(-Math.PI / 2 + j * Math.PI / 3);
      var anchor = c > 0.2 ? 'start' : (c < -0.2 ? 'end' : 'middle');
      s += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 5).toFixed(1) + '" text-anchor="' + anchor + '">' + AXES[j] + '</text>';
    }
    grid.innerHTML = s;
    var dots = $('[data-radar-dots]');
    if (dots) dots.innerHTML = [0, 1, 2, 3, 4, 5].map(function () { return '<circle class="dot" r="5" cx="' + RADAR.cx + '" cy="' + RADAR.cy + '"/>'; }).join('');
  }
  function drawRadar() {
    var pts = [], i;
    for (i = 0; i < 6; i++) pts.push(axisPoint(i, radarCur[i]).join(','));
    var shape = $('#radar-shape'); if (shape) shape.setAttribute('points', pts.join(' '));
    var dots = $$('[data-radar-dots] circle');
    for (i = 0; i < 6; i++) {
      var p = axisPoint(i, radarCur[i]);
      if (dots[i]) { dots[i].setAttribute('cx', p[0].toFixed(1)); dots[i].setAttribute('cy', p[1].toFixed(1)); }
    }
  }
  function radarStep() {
    var moving = false;
    for (var i = 0; i < 6; i++) {
      var d = radarTarget[i] - radarCur[i];
      if (Math.abs(d) > 0.02) { radarCur[i] += d * 0.18; moving = true; } else radarCur[i] = radarTarget[i];
    }
    drawRadar();
    radarRaf = moving ? requestAnimationFrame(radarStep) : 0;
  }
  function setRadar(values) {
    radarTarget = values.slice();
    if (reduce) { radarCur = values.slice(); drawRadar(); return; }
    if (!radarRaf) radarRaf = requestAnimationFrame(radarStep);
  }

  function initProduct() {
    var id = param('id');
    var p = BY[id] || BY['low-sun'];
    document.title = 'Halden | ' + p.name + ', tasting notes and grind (concept)';
    $$('[data-bind="name"]').forEach(function (el) { el.textContent = p.name; });
    $$('[data-bind="origin"]').forEach(function (el) { el.textContent = p.origin; });
    $$('[data-bind="desc"]').forEach(function (el) { el.textContent = p.desc; });
    $$('[data-bind="roastName"]').forEach(function (el) { el.textContent = p.roast; });
    var bag = $('[data-bag]'); if (bag) bag.style.setProperty('--bag', p.color);
    var rw = $('[data-roast]'); if (rw) rw.outerHTML = roastDots(p.level).replace('<span class="roast"', '<span class="roast" data-roast');
    var notes = $('[data-notes]');
    if (notes) notes.innerHTML = p.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');

    var tl = $('[data-taste-list]');
    if (tl) tl.innerHTML = AXES.map(function (a, i) {
      return '<div class="taste-row"><span>' + a + '</span><span class="bar"><i data-taste="' + i + '"></i></span><output data-taste-out="' + i + '">' + p.taste[i] + '</output></div>';
    }).join('');
    buildRadarStatic();

    var also = $('[data-also]');
    if (also) {
      also.innerHTML = PRODUCTS.filter(function (x) { return x.id !== p.id; }).slice(0, 3).map(function (x) {
        return '<a href="product.html?id=' + x.id + '"><div class="bag-wrap">' + bagHTML(x) + '</div><strong>' + esc(x.name) + '</strong><span>' + money(x.price) + ' · ' + esc(x.roast) + '</span></a>';
      }).join('');
    }

    var form = $('[data-buy]');
    var priceEl = $('[data-price]');
    var unitEl = $('[data-unit]');
    var addBtn = $('[data-add]');
    var weightEl = $('[data-bind="weight"]');
    function current() {
      var g = $('input[name="grind"]:checked', form).value;
      var s = $('input[name="size"]:checked', form).value;
      return { g: g, s: s };
    }
    function update(animate) {
      var c = current();
      var price = unitPrice(p.id, c.g, c.s);
      var grams = parseInt(c.s, 10);
      if (priceEl) {
        priceEl.textContent = money(price);
        if (animate) { priceEl.classList.remove('bump'); void priceEl.offsetWidth; priceEl.classList.add('bump'); }
      }
      if (unitEl) unitEl.textContent = money(round2(price / (grams / 100))) + ' per 100 g';
      if (weightEl) weightEl.textContent = SIZES[c.s].weight;
      var t = [];
      for (var i = 0; i < 6; i++) t.push(Math.max(0, Math.min(10, p.taste[i] + GRIND_TASTE[c.g][i])));
      setRadar(t);
      $$('[data-taste]').forEach(function (el, i) { el.style.transform = 'scaleX(' + (t[i] / 10) + ')'; });
      $$('[data-taste-out]').forEach(function (el, i) { el.textContent = t[i]; });
      if (addBtn) addBtn.textContent = 'Add ' + SIZES[c.s].label + ' · ' + GRINDS[c.g].label + ' to bag';
    }
    if (form) {
      form.addEventListener('change', function () { update(true); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var c = current();
        addToCart(p.id, c.g, c.s, 1);
        addBtn.classList.add('is-done'); addBtn.textContent = 'Added to bag';
        setTimeout(function () { addBtn.classList.remove('is-done'); update(false); }, 1400);
      });
    }
    update(false);
  }

  /* ---------- Brew timer ---------- */
  var STAGES = [
    { t: 0, e: 40, n: 'Bloom', w: 50, d: 'Wet every grain until the bed is even. Stir once, gently.' },
    { t: 40, e: 80, n: 'Pour one', w: 150, d: 'Circle from the centre out. Keep the water level high.' },
    { t: 80, e: 125, n: 'Pour two', w: 220, d: 'Slow spiral to the mark. Let the level drop a little.' },
    { t: 125, e: 160, n: 'Pour three', w: 270, d: 'Finish at the mark, then lift the kettle. Skip the last drips.' },
    { t: 160, e: 210, n: 'Drawdown', w: 270, d: 'Let it drain. The ring turns green when the bed is clear.' }
  ];
  var TOTAL = 210;
  var CIRC = 2 * Math.PI * 130;

  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60); }

  function initBrew() {
    var root = $('[data-timer]'); if (!root) return;
    var ring = $('[data-ring]');
    var ringWrap = $('[data-ring-wrap]');
    var countEl = $('[data-count-down]');
    var nameEl = $('[data-stage-name]');
    var noteEl = $('[data-stage-note]');
    var clockEl = $('[data-clock]');
    var startBtn = $('[data-start]');
    var resetBtn = $('[data-reset]');
    var stagesEl = $('[data-stages]');
    var doseOut = $('[data-dose-out]');
    var waterEl = $('[data-water]');
    var waterBig = $('[data-water-big]');
    var doseBig = $('.recipe-card > div:first-child b');

    var dose = 18;
    var elapsed = 0; var startedAt = 0; var running = false; var raf = 0;
    var lastKey = '';
    if (ring) { ring.style.strokeDasharray = CIRC.toFixed(2); }

    function scale(w) { return Math.round(w * dose / 18); }
    function water() { return dose * 15; }

    stagesEl.innerHTML = STAGES.map(function (s, i) {
      return '<li><button class="stage-btn" type="button" data-stage="' + i + '">' +
        '<span class="n">' + (i + 1) + '</span>' +
        '<span><strong>' + s.n + '</strong><small class="st-target">to ' + scale(s.w) + ' g</small></span>' +
        '<span class="tm">' + mmss(s.t) + '</span></button></li>';
    }).join('');

    function nowSec() {
      var ms = running ? elapsed + (performance.now() - startedAt) : elapsed;
      return Math.min(ms, TOTAL * 1000) / 1000;
    }

    function render() {
      var secs = nowSec();
      var done = secs >= TOTAL;
      var idx = -1;
      if (!done) for (var i = 0; i < STAGES.length; i++) { if (secs >= STAGES[i].t && secs < STAGES[i].e) { idx = i; break; } }
      var key = done ? 'done' : (idx + ':' + Math.ceil(STAGES[idx].e - secs));
      var st = done ? null : STAGES[idx];
      var frac = done ? 0 : (st.e - secs) / (st.e - st.t);
      if (ring) ring.style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(2);
      if (ringWrap) ringWrap.classList.toggle('done', done);
      if (clockEl) clockEl.textContent = mmss(secs);
      if (key !== lastKey) {
        lastKey = key;
        if (done) {
          countEl.textContent = '0:00';
          nameEl.textContent = 'Done';
          noteEl.textContent = 'Cup ready. Drink it while it is hot.';
        } else {
          countEl.textContent = mmss(Math.ceil(st.e - secs));
          nameEl.textContent = st.n + ' · ' + (idx + 1) + ' of ' + STAGES.length;
          noteEl.textContent = st.d + ' Water to ' + scale(st.w) + ' g.';
        }
        $$('.stage-btn', stagesEl).forEach(function (b, i) {
          var li = b.parentNode;
          if (!done && i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
          li.classList.toggle('done', done ? true : i < idx);
        });
        if (startBtn) startBtn.setAttribute('aria-pressed', running ? 'true' : 'false');
      }
      if (startBtn) {
        var label = running ? 'Pause' : (done ? 'Brew again' : (elapsed > 0 ? 'Resume' : 'Start'));
        if (startBtn.textContent !== label) startBtn.textContent = label;
      }
      if (done && running) { running = false; elapsed = TOTAL * 1000; }
    }

    function loop() {
      render();
      raf = running ? requestAnimationFrame(loop) : 0;
    }

    function toggle() {
      if (running) {
        elapsed = elapsed + (performance.now() - startedAt);
        running = false;
      } else {
        if (elapsed >= TOTAL * 1000) elapsed = 0;
        startedAt = performance.now();
        running = true;
        if (!raf) raf = requestAnimationFrame(loop);
      }
      render();
    }

    function reset() {
      running = false; elapsed = 0; lastKey = '';
      if (raf) cancelAnimationFrame(raf); raf = 0;
      render();
    }

    function jump(i) {
      elapsed = STAGES[i].t * 1000;
      if (running) startedAt = performance.now();
      lastKey = '';
      if (!running) render();
      else if (!raf) raf = requestAnimationFrame(loop);
    }

    function paintRecipe() {
      if (doseOut) doseOut.textContent = dose + ' g';
      if (waterEl) waterEl.textContent = water() + ' g';
      if (waterBig) waterBig.textContent = water() + ' g';
      if (doseBig) doseBig.textContent = dose + ' g';
      $$('.st-target', stagesEl).forEach(function (el, i) { el.textContent = 'to ' + scale(STAGES[i].w) + ' g'; });
      lastKey = '';
      if (!running) render();
    }

    if (startBtn) startBtn.addEventListener('click', toggle);
    if (resetBtn) resetBtn.addEventListener('click', reset);
    stagesEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-stage]'); if (!b) return;
      jump(parseInt(b.getAttribute('data-stage'), 10));
    });
    $$('[data-dose]').forEach(function (b) {
      b.addEventListener('click', function () {
        dose = Math.max(14, Math.min(22, dose + parseInt(b.getAttribute('data-dose'), 10)));
        paintRecipe();
      });
    });
    paintRecipe();
  }

  /* ---------- Boot ---------- */
  function init() {
    renderCart();
    var page = document.body.getAttribute('data-page');
    if (page === 'shop') initShop();
    if (page === 'index') { initRail(); initPlans(); initFaq(); }
    if (page === 'product') initProduct();
    if (page === 'brew') initBrew();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
