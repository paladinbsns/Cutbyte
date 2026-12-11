/* Drift Surf - concept site behaviour (vanilla JS, no libraries) */
(function () {
  'use strict';

  var doc = document;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignore */ }

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function money(n) { return '$' + Number(n).toLocaleString('en-US'); }
  function feet(inches) { return Math.floor(inches / 12) + "'" + (inches % 12) + '"'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtTime(h) {
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    if (mm === 60) { hh += 1; mm = 0; }
    return pad2(hh % 24) + ':' + pad2(mm);
  }
  function setPct(input) {
    var min = +input.min, max = +input.max, v = +input.value;
    input.style.setProperty('--pct', ((v - min) / (max - min) * 100) + '%');
  }

  /* ---------- cart (localStorage in try/catch, memory fallback) ---------- */
  var KEY = 'drift-cart', mem = null;
  function readCart() {
    if (mem) return mem;
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY) || '[]');
      mem = Array.isArray(v) ? v : [];
    } catch (e) { mem = []; }
    return mem;
  }
  function writeCart(c) {
    mem = c;
    try { window.localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* ignore */ }
  }
  function cartCount() {
    return readCart().reduce(function (n, it) { return n + it.qty; }, 0);
  }
  function renderCount(bump) {
    var n = cartCount();
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      if (bump) {
        el.classList.add('bump');
        setTimeout(function () { el.classList.remove('bump'); }, 350);
      }
    });
    $$('[data-cart-open]').forEach(function (b) {
      b.setAttribute('aria-label', 'Open cart, ' + n + (n === 1 ? ' item' : ' items'));
    });
  }
  function addToCart(item) {
    var c = readCart().slice(), found = null;
    c.forEach(function (x) { if (x.id === item.id) found = x; });
    if (found) found.qty += 1;
    else c.push({ id: item.id, name: item.name, price: item.price, spec: item.spec, color: item.color, qty: 1 });
    writeCart(c);
    renderCount(true);
    renderCart();
  }

  function buildCart() {
    var shade = doc.createElement('div');
    shade.className = 'cart-shade';
    shade.setAttribute('data-cart-shade', '');
    var wrap = doc.createElement('div');
    wrap.innerHTML =
      '<aside class="cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-h" inert aria-hidden="true">' +
      '<header><h2 id="cart-h">Your cart</h2>' +
      '<button class="cart-x" type="button" data-cart-close aria-label="Close cart">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>' +
      '<div class="cart-body" data-cart-body></div>' +
      '<div class="cart-foot"><div class="cart-total"><span>Total</span><span data-cart-total>$0</span></div>' +
      '<button class="btn" type="button" data-checkout>Checkout</button>' +
      '<p>Demo only. Nothing was sent.</p></div></aside>';
    doc.body.appendChild(shade);
    while (wrap.firstChild) doc.body.appendChild(wrap.firstChild);

    $('[data-cart-body]').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-q]');
      if (!btn) return;
      var line = btn.closest('.cart-line');
      var c = readCart().slice();
      c.forEach(function (x) { if (x.id === line.dataset.id) x.qty += +btn.dataset.q; });
      writeCart(c.filter(function (x) { return x.qty > 0; }));
      renderCount(false);
      renderCart();
    });
    $('[data-checkout]').addEventListener('click', function (e) {
      e.currentTarget.textContent = 'Demo only. Nothing was sent.';
    });
    $$('[data-cart-open]').forEach(function (b) { b.addEventListener('click', openCart); });
    $$('[data-cart-close]').forEach(function (b) { b.addEventListener('click', closeCart); });
    $('[data-cart-shade]').addEventListener('click', closeCart);
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeCart(); closeNav(); }
    });
  }

  function renderCart() {
    var body = $('[data-cart-body]');
    if (!body) return;
    var c = readCart(), total = 0;
    body.innerHTML = '';
    if (!c.length) {
      body.innerHTML = '<p class="cart-empty">Nothing here yet.</p>' +
        '<p style="margin:0;max-width:none">Boards are built to order. Wax and fins ship from the shelf.</p>';
    }
    c.forEach(function (it) {
      total += it.price * it.qty;
      var line = doc.createElement('div');
      line.className = 'cart-line';
      line.dataset.id = it.id;
      line.innerHTML =
        '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M28 6c8 0 10 24 10 34s-3 10-10 10-10 0-10-10 2-34 10-34z" fill="' + it.color + '" stroke="#0b2a4a" stroke-width="2"/></svg>' +
        '<div><b></b><small></small><div class="qty"><button type="button" data-q="-1" aria-label="Remove one">&minus;</button>' +
        '<output></output><button type="button" data-q="1" aria-label="Add one">+</button></div></div>' +
        '<b class="line-price"></b>';
      line.querySelector('b').textContent = it.name;
      line.querySelector('small').textContent = it.spec;
      line.querySelector('output').textContent = it.qty;
      line.querySelector('.line-price').textContent = money(it.price * it.qty);
      body.appendChild(line);
    });
    $('[data-cart-total]').textContent = money(total);
  }

  function openCart() {
    var d = $('#cart'), s = $('[data-cart-shade]');
    if (!d) return;
    renderCart();
    d.removeAttribute('inert');
    d.setAttribute('aria-hidden', 'false');
    d.classList.add('open');
    s.classList.add('open');
    setTimeout(function () { var x = $('[data-cart-close]'); if (x) x.focus(); }, 60);
  }
  function closeCart() {
    var d = $('#cart'), s = $('[data-cart-shade]');
    if (!d || !d.classList.contains('open')) return;
    d.classList.remove('open');
    s.classList.remove('open');
    d.setAttribute('inert', '');
    d.setAttribute('aria-hidden', 'true');
  }

  /* ---------- mobile nav ---------- */
  var navBtn = $('.nav-toggle'), nav = $('#site-nav');
  function closeNav() {
    if (!nav || !nav.classList.contains('open')) return;
    nav.classList.remove('open');
    navBtn.setAttribute('aria-expanded', 'false');
  }
  if (navBtn && nav) {
    navBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navBtn.setAttribute('aria-expanded', String(open));
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  }

  /* ---------- ripple trail (fine pointers only) ---------- */
  if (!reduce && window.matchMedia && window.matchMedia('(pointer:fine)').matches) {
    var last = 0;
    doc.addEventListener('pointermove', function (e) {
      var now = performance.now();
      if (now - last < 60) return;
      last = now;
      var r = doc.createElement('span');
      r.className = 'ripple';
      r.style.left = e.clientX + 'px';
      r.style.top = e.clientY + 'px';
      doc.body.appendChild(r);
      setTimeout(function () { r.remove(); }, 720);
    }, { passive: true });
  }

  /* ---------- forms: demo only ---------- */
  $$('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = $('.form-msg', f);
      if (m) m.textContent = f.getAttribute('data-sent') || 'Demo only. Nothing was sent.';
    });
  });

  /* ---------- index: draw-in line ---------- */
  var drawLine = $('.rv-line');
  if (drawLine) {
    if ('IntersectionObserver' in window) {
      var lio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { en.target.style.strokeDashoffset = '0'; lio.disconnect(); }
        });
      }, { threshold: 0.4 });
      lio.observe(drawLine);
    } else {
      drawLine.style.strokeDashoffset = '0';
    }
  }

  /* ---------- shop: filters + add to cart ---------- */
  var filters = $$('[data-filter]');
  if (filters.length) {
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var f = b.getAttribute('data-filter'), n = 0;
        $$('.product').forEach(function (p) {
          var show = f === 'all' || p.getAttribute('data-cat') === f;
          p.hidden = !show;
          if (show) n++;
        });
        var out = $('#shop-count');
        if (out) out.textContent = n + (n === 1 ? ' product' : ' products');
      });
    });
  }
  $$('.product [data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = btn.closest('.product');
      addToCart({
        id: p.dataset.id,
        name: p.dataset.name,
        price: +p.dataset.price,
        spec: p.dataset.spec,
        color: p.dataset.color
      });
      var label = btn.textContent;
      btn.textContent = 'Added to cart';
      btn.classList.add('added');
      setTimeout(function () { btn.textContent = label; btn.classList.remove('added'); }, 1400);
    });
  });

  /* ---------- board finder (signature) ---------- */
  var stage = $('#board-stage');
  var TYPES = {
    glider:   { label: 'Glider',     base: 108, half: 11.25, nose: 0.55, tail: 0.72, fins: 'single',   color: '#c64b8a', price: 690, why: 'Wide nose and soft rails. Easy to paddle and catches small waves early.' },
    funboard: { label: 'Funboard',   base: 84,  half: 10.75, nose: 0.7,  tail: 0.68, fins: 'thruster', color: '#ffcf6b', price: 620, why: 'Extra length for glide and stability, with more turn than a longboard.' },
    fish:     { label: 'Quad Fish',  base: 68,  half: 10,    nose: 0.8,  tail: 0.8,  fins: 'quad',     color: '#ff8a5c', price: 540, why: 'Four fins and a wide tail for loose, quick turns in soft surf.' },
    short:    { label: 'Shortboard', base: 74,  half: 9.25,  nose: 1.25, tail: 0.6,  fins: 'thruster', color: '#0b2a4a', price: 575, why: 'Pulled-in nose and tight rails for steep, hollow waves.' }
  };
  var TABLE = {
    beginner:     { mush: 'glider', beach: 'glider', point: 'glider', reef: 'funboard' },
    intermediate: { mush: 'fish',   beach: 'fish',   point: 'funboard', reef: 'short' },
    advanced:     { mush: 'fish',   beach: 'fish',   point: 'short',  reef: 'short' }
  };
  var SKILL_MUL = { beginner: 1.35, intermediate: 1, advanced: 0.85 };
  var WAVE_MUL = { mush: 1.08, beach: 1, point: 0.98, reef: 0.92 };
  var SKILL_LABEL = { beginner: 'learning', intermediate: 'linking turns', advanced: 'barrel hunting' };
  var WAVE_LABEL = { mush: 'small, mushy waves', beach: 'beach-break surf', point: 'point waves', reef: 'hollow reef' };

  function initFinder() {
    var form = $('#finder-form');
    var st = { h: 178, w: 75, skill: 'intermediate', wave: 'beach' };
    var lastRec = null;
    var elH = $('#f-height'), elW = $('#f-weight');

    function compute() {
      var type = TABLE[st.skill][st.wave];
      var t = TYPES[type];
      var adj = Math.max(-6, Math.min(6, Math.round((st.h - 178) * 0.18)));
      var inches = t.base + adj;
      var vol = (st.w * 0.45 + (st.h - 178) * 0.08) * SKILL_MUL[st.skill] * WAVE_MUL[st.wave];
      vol = Math.round(vol * 2) / 2;
      return { type: type, t: t, inches: inches, vol: vol };
    }

    function boardSVG(r) {
      var t = r.t, L = r.inches * 3.4, cx = 110, top = 210 - L / 2, bot = 210 + L / 2;
      var hw = t.half * 3.4, N = 44, i, u, x, y, d = 'M' + cx + ' ' + top.toFixed(1);
      function prof(v) {
        if (v < 0.5) return Math.pow(Math.sin((v / 0.5) * Math.PI / 2), t.nose);
        var w = (v - 0.5) / 0.5;
        return 1 - (1 - t.tail) * w * w;
      }
      for (i = 1; i <= N; i++) {
        u = i / N; x = cx + hw * prof(u); y = top + u * L;
        d += ' L' + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      for (i = N - 1; i >= 1; i--) {
        u = i / N; x = cx - hw * prof(u); y = top + u * L;
        d += ' L' + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      d += ' Z';

      var fins = '';
      var ocean = '#0b2a4a';
      function fin(px, py, s) {
        // small swept fin, s = +1 right side, -1 left
        return '<path d="M' + px + ' ' + py + ' L' + (px + s * 14) + ' ' + (py + 30) + ' L' + (px + s * 2) + ' ' + (py + 26) + ' Z" fill="' + ocean + '"/>';
      }
      if (t.fins === 'single') {
        fins = '<path d="M' + (cx - 7) + ' ' + (bot - 30) + ' L' + cx + ' ' + (bot - 2) + ' L' + (cx + 7) + ' ' + (bot - 30) + ' Z" fill="' + ocean + '"/>';
      } else if (t.fins === 'thruster') {
        fins = fin(cx - 18, bot - 74, -1) + fin(cx + 18, bot - 74, 1) +
          '<path d="M' + (cx - 6) + ' ' + (bot - 28) + ' L' + cx + ' ' + (bot - 2) + ' L' + (cx + 6) + ' ' + (bot - 28) + ' Z" fill="' + ocean + '"/>';
      } else {
        fins = fin(cx - 20, bot - 98, -1) + fin(cx + 20, bot - 98, 1) +
          fin(cx - 14, bot - 44, -1) + fin(cx + 14, bot - 44, 1);
      }

      var ruler = '', feetMarks = Math.floor(r.inches / 12);
      for (i = 0; i <= feetMarks; i++) {
        y = top + i * 12 * 3.4;
        ruler += '<path d="M222 ' + y.toFixed(1) + ' H230" stroke="' + ocean + '" stroke-width="2"/>' +
          '<text x="232" y="' + (y + 4).toFixed(1) + '" font-family="Barlow, sans-serif" font-weight="600" font-size="10" fill="' + ocean + '">' + i + "'</text>";
      }

      return '<svg class="board-svg" viewBox="0 0 240 420" role="img" aria-label="Drawing of a ' + t.label + ', ' + feet(r.inches) + ', ' + r.vol + ' liters">' +
        '<path d="M' + cx + ' ' + (top - 2).toFixed(1) + ' L' + cx + ' ' + (top + 2).toFixed(1) + '" stroke="none"/>' +
        '<path d="' + d + '" fill="#fff6e6" stroke="' + ocean + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<rect x="' + (cx - 4) + '" y="' + (top + L * 0.18).toFixed(1) + '" width="8" height="' + (L * 0.62).toFixed(1) + '" rx="4" fill="' + t.color + '"/>' +
        '<text transform="rotate(90 ' + cx + ' 210)" x="' + cx + '" y="214" text-anchor="middle" font-family="Bowlby One, Arial Black, sans-serif" font-size="13" fill="' + ocean + '" opacity=".75">DRIFT SURF</text>' +
        fins + ruler + '</svg>';
    }

    function render(flash) {
      var r = compute();
      lastRec = r;
      $('#o-height').textContent = st.h + ' cm';
      $('#o-weight').textContent = st.w + ' kg';
      setPct(elH); setPct(elW);
      stage.innerHTML = boardSVG(r);
      $('#out-len').textContent = feet(r.inches);
      $('#out-vol').textContent = r.vol + ' L';
      $('#out-type').textContent = r.t.label;
      $('#out-why').textContent = r.t.why + ' Picked for ' + SKILL_LABEL[st.skill] + ' in ' + WAVE_LABEL[st.wave] + '.';
      $('#finder-status').textContent = 'Recommended: ' + r.t.label + ' ' + feet(r.inches) + ', ' + r.vol + ' liters.';
      $$('[data-skill]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.skill === st.skill)); });
      $$('[data-wave]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.wave === st.wave)); });
      if (flash && !reduce && stage.firstElementChild && stage.firstElementChild.animate) {
        stage.firstElementChild.animate(
          [{ transform: 'scale(.94)', opacity: 0.55 }, { transform: 'scale(1)', opacity: 1 }],
          { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    }

    elH.addEventListener('input', function () { st.h = +elH.value; render(false); });
    elW.addEventListener('input', function () { st.w = +elW.value; render(false); });
    $$('[data-skill]').forEach(function (b) {
      b.addEventListener('click', function () { st.skill = b.dataset.skill; render(true); });
    });
    $$('[data-wave]').forEach(function (b) {
      b.addEventListener('click', function () { st.wave = b.dataset.wave; render(true); });
    });
    $('#rec-add').addEventListener('click', function () {
      var r = lastRec, btn = this;
      addToCart({
        id: 'board-' + r.type + '-' + r.inches,
        name: r.t.label + ' ' + feet(r.inches),
        price: r.t.price,
        spec: r.vol + ' L · built to order',
        color: r.t.color
      });
      btn.textContent = 'Added to cart. Open cart to check out';
      btn.classList.add('btn--add-done');
      setTimeout(function () { btn.textContent = 'Add this board to cart'; btn.classList.remove('btn--add-done'); }, 2000);
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    setPct(elH); setPct(elW);
    render(false);
  }
  if (stage) initFinder();

  /* ---------- forecast: canvas swell chart, wind + tide dials ---------- */
  var cv = $('#fc-canvas');
  var DAYS = [
    { d: 'Thu', n: 12, h: 4.2, p: 11, w: 8,  dir: 340, cond: 'Offshore NW at 8 kt. Glassy from 6 to 10 am.' },
    { d: 'Fri', n: 13, h: 6.8, p: 13, w: 11, dir: 20,  cond: 'Groundswell builds through the day. Crowds from 9.' },
    { d: 'Sat', n: 14, h: 8.1, p: 14, w: 6,  dir: 355, cond: 'Best day of the week. Get in by 7.' },
    { d: 'Sun', n: 15, h: 7.4, p: 14, w: 16, dir: 130, cond: 'Onshore after noon. Surf the early window.' },
    { d: 'Mon', n: 16, h: 5.0, p: 12, w: 9,  dir: 300, cond: 'Cleaning up with a fun fish swell.' },
    { d: 'Tue', n: 17, h: 3.6, p: 10, w: 12, dir: 60,  cond: 'Mushy and small. Good for a longboard.' },
    { d: 'Wed', n: 18, h: 4.4, p: 11, w: 5,  dir: 340, cond: 'Clean and small. Bring the fish.' }
  ];
  var COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  function compass(deg) { return COMPASS[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16]; }
  function windType(deg) {
    var d = ((deg % 360) + 360) % 360;
    var off = Math.min(d, 360 - d), on = Math.abs(d - 180);
    if (off <= 50) return 'Offshore';
    if (on <= 50) return 'Onshore';
    return 'Cross-shore';
  }
  function tideHigh(i) { return (6.2 + i * 0.83) % 12.42; }
  function tideFt(t, i) { return 3.2 + 2.2 * Math.cos(2 * Math.PI * (t - tideHigh(i)) / 12.42); }

  function initForecast(canvas) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, prog = 0, sel = 0, windOverride = null, tideHour = 9;
    var pad = { l: 40, r: 16, t: 26, b: 48 };
    var anim = false, started = false;

    function xAt(i) { return pad.l + (W - pad.l - pad.r) * i / (DAYS.length - 1); }
    function yAt(h) { return pad.t + (H - pad.t - pad.b) * (1 - h / 10); }

    function curve(pts) {
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length - 1; i++) {
        var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      var last = pts[pts.length - 1];
      ctx.lineTo(last[0], last[1]);
    }

    function draw() {
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      ctx.font = '600 12px Barlow, system-ui, sans-serif';
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,246,230,.16)';
      ctx.fillStyle = 'rgba(255,246,230,.8)';
      for (var g = 0; g <= 10; g += 2) {
        var gy = yAt(g);
        ctx.beginPath(); ctx.moveTo(pad.l, gy); ctx.lineTo(W - pad.r, gy); ctx.stroke();
        ctx.fillText(g + ' ft', 2, gy + 4);
      }
      var pts = DAYS.map(function (d, i) { return [xAt(i), yAt(d.h)]; });
      var reveal = pad.l + (W - pad.l - pad.r) * prog + 2;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, reveal, H); ctx.clip();

      // area
      ctx.beginPath(); curve(pts);
      ctx.lineTo(xAt(DAYS.length - 1), H - pad.b); ctx.lineTo(xAt(0), H - pad.b); ctx.closePath();
      ctx.fillStyle = 'rgba(255,207,107,.22)'; ctx.fill();
      // line
      ctx.beginPath(); curve(pts);
      ctx.strokeStyle = '#ffcf6b'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
      // selected guide
      var sx = xAt(sel);
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,246,230,.5)';
      ctx.beginPath(); ctx.moveTo(sx, pad.t - 6); ctx.lineTo(sx, H - pad.b); ctx.stroke();
      ctx.setLineDash([]);
      // points
      DAYS.forEach(function (d, i) {
        ctx.beginPath();
        ctx.arc(pts[i][0], pts[i][1], i === sel ? 8 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = i === sel ? '#c64b8a' : '#ff8a5c';
        ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff6e6'; ctx.stroke();
      });
      ctx.restore();

      // labels (always drawn, not clipped)
      ctx.textAlign = 'center';
      DAYS.forEach(function (d, i) {
        ctx.fillStyle = i === sel ? '#ffcf6b' : 'rgba(255,246,230,.85)';
        ctx.font = (i === sel ? '700' : '600') + ' 12px Barlow, system-ui, sans-serif';
        ctx.fillText(d.d + ' ' + d.n, xAt(i), H - pad.b + 22);
      });
      ctx.font = '700 15px Barlow, system-ui, sans-serif';
      ctx.fillStyle = '#ffcf6b';
      if (prog > 0.95) ctx.fillText(DAYS[sel].h + ' ft', sx, pts[sel][1] - 16);
      ctx.textAlign = 'left';
    }

    function size() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function intro() {
      if (reduce) { prog = 1; draw(); return; }
      anim = true;
      var t0 = null, dur = 1500;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        prog = 1 - Math.pow(1 - k, 3);
        draw();
        if (k < 1) requestAnimationFrame(step); else anim = false;
      }
      requestAnimationFrame(step);
    }

    function setDay(i) {
      sel = i;
      windOverride = null;
      $$('#day-tabs button').forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
      renderAll();
    }

    function renderDetails() {
      var d = DAYS[sel], dir = windOverride !== null ? windOverride : d.dir;
      var wt = windType(dir);
      $('#d-height').textContent = d.h + ' ft';
      $('#d-period').textContent = d.p + ' s';
      $('#d-wind').textContent = d.w + ' kt ' + compass(dir);
      $('#d-tide').textContent = fmtTime(tideHigh(sel));
      $('#verdict').textContent = d.h >= 7 && wt === 'Offshore' ? 'Pumping. Be in by 7.'
        : wt === 'Onshore' ? 'Messy. Surf early.'
        : d.h >= 5 ? 'Solid and clean enough.'
        : 'Small. Fish and longboards.';
      $('#verdict-note').textContent = windOverride !== null
        ? wt + ' from ' + compass(dir) + ' at ' + d.w + ' kt. You set this wind yourself.'
        : wt + ' from ' + compass(dir) + ' at ' + d.w + ' kt. ' + d.cond;
      $('#fc-status').textContent = d.d + ' ' + d.n + ': ' + d.h + ' ft swell, ' + wt.toLowerCase() + ' wind.';
    }

    function renderDials() {
      var d = DAYS[sel], dir = windOverride !== null ? windOverride : d.dir;
      var needle = $('#wind-needle');
      needle.style.transform = 'rotate(' + dir + 'deg)';
      $('#wind-read').textContent = compass(dir) + ' · ' + d.w + ' kt';
      $('#wind-label').textContent = windType(dir);
      $('#wind-range').value = dir;
      setPct($('#wind-range'));

      var ft = tideFt(tideHour, sel);
      var rising = tideFt(tideHour + 0.25, sel) > ft;
      var shift = Math.max(0, Math.min(120, (6.5 - ft) / 6 * 120));
      $('#tide-water').style.transform = 'translateY(' + shift.toFixed(1) + 'px)';
      $('#tide-hand').style.transform = 'rotate(' + (tideHour / 24 * 360) + 'deg)';
      $('#tide-read').textContent = ft.toFixed(1) + ' ft';
      $('#tide-meta').textContent = (rising ? 'Rising' : 'Falling') + ' at ' + fmtTime(tideHour);
      $('#tide-range').value = tideHour;
      setPct($('#tide-range'));
    }

    function renderAll() { renderDetails(); renderDials(); draw(); }

    // day tabs
    var tabs = $('#day-tabs');
    DAYS.forEach(function (d, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(i === 0));
      b.innerHTML = '<b></b>';
      b.querySelector('b').textContent = d.d;
      b.appendChild(doc.createTextNode(' ' + d.n));
      b.addEventListener('click', function () { setDay(i); });
      tabs.appendChild(b);
    });

    // chart pointer selection
    canvas.addEventListener('pointerdown', function (e) {
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var i = Math.round((x - pad.l) / (W - pad.l - pad.r) * (DAYS.length - 1));
      i = Math.max(0, Math.min(DAYS.length - 1, i));
      if (i !== sel) setDay(i);
    });

    // wind dial: drag or range
    function angleFrom(svg, e) {
      var r = svg.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      return (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    }
    var windSvg = $('#wind-svg'), tideSvg = $('#tide-svg');
    windSvg.addEventListener('pointerdown', function (e) {
      windSvg.setPointerCapture(e.pointerId);
      windOverride = Math.round(angleFrom(windSvg, e) / 5) * 5 % 360;
      renderAll();
    });
    windSvg.addEventListener('pointermove', function (e) {
      if (!windSvg.hasPointerCapture(e.pointerId)) return;
      windOverride = Math.round(angleFrom(windSvg, e) / 5) * 5 % 360;
      renderAll();
    });
    $('#wind-range').addEventListener('input', function () { windOverride = +this.value; renderAll(); });

    tideSvg.addEventListener('pointerdown', function (e) {
      tideSvg.setPointerCapture(e.pointerId);
      tideHour = Math.round(angleFrom(tideSvg, e) / 360 * 48) / 2 % 24;
      renderDials();
    });
    tideSvg.addEventListener('pointermove', function (e) {
      if (!tideSvg.hasPointerCapture(e.pointerId)) return;
      tideHour = Math.round(angleFrom(tideSvg, e) / 360 * 48) / 2 % 24;
      renderDials();
    });
    $('#tide-range').addEventListener('input', function () { tideHour = +this.value; renderDials(); });

    // size + intro when on screen
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(canvas);
    else window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting && !started) { started = true; intro(); cio.disconnect(); }
        });
      }, { threshold: 0.3 });
      cio.observe(canvas);
    } else { started = true; intro(); }
    renderAll();
    setPct($('#wind-range')); setPct($('#tide-range'));
  }
  if (cv) initForecast(cv);

  /* ---------- boot ---------- */
  buildCart();
  renderCount(false);
  renderCart();
})();
