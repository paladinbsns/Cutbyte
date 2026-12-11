/* Orbit concept site. Vanilla JS, one IIFE. All prices are simulated. */
(function () {
  'use strict';

  var doc = document, win = window, TAU = Math.PI * 2;
  var reduce = false;
  try { reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduce = false; }

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svgEl(tag, attrs) {
    var n = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function loadJSON(key, fallback) {
    try { var v = JSON.parse(win.localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function saveJSON(key, v) { try { win.localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  function fmtPrice(v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function fmtUsd(v, d) { return '$' + fmtPrice(v, d == null ? 2 : d); }
  function signUsd(v) { return (v >= 0 ? '+' : '-') + '$' + fmtPrice(Math.abs(v), 2); }
  function fmtBig(m) { return m >= 1000 ? '$' + (m / 1000).toFixed(1) + 'B' : '$' + Math.round(m) + 'M'; }
  function fmtPct(p) { return (p >= 0 ? '+' : '') + (p * 100).toFixed(2) + '%'; }
  function dirCls(p) { return p >= 0 ? 'up' : 'down'; }
  function gauss() {
    var u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }
  function setText(node, text) {
    if (node && !node._roll && node.textContent !== text) node.textContent = text;
  }
  function hexA(color, a) {
    if (!/^#[0-9a-f]{6}$/i.test(color)) return color;
    var n = parseInt(color.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function fnv(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8);
  }

  /* number roll: tween a value into text */
  function roll(node, from, to, dur, fmt) {
    if (!node) return;
    if (reduce || !win.requestAnimationFrame) { node.textContent = fmt(to); return; }
    node._roll = true;
    var t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.textContent = fmt(from + (to - from) * e);
      if (p < 1) win.requestAnimationFrame(step); else node._roll = false;
    }
    win.requestAnimationFrame(step);
  }
  /* digit roll: random digits that settle left to right on the target */
  function slotRoll(node, target, dur) {
    if (!node) return;
    if (reduce || !win.requestAnimationFrame) { node.textContent = target; return; }
    node._roll = true;
    var t0 = null, len = target.length;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), out = '';
      for (var i = 0; i < len; i++) out += p >= (i + 1) / len ? target.charAt(i) : String(Math.floor(Math.random() * 10));
      node.textContent = out;
      if (p < 1) win.requestAnimationFrame(step); else node._roll = false;
    }
    win.requestAnimationFrame(step);
  }

  /* ---------- simulated market ---------- */
  // name, symbol, start price, decimals, market cap ($M), hue, volatility per second
  var RAW = [
    ['Nimbus', 'NMB', 4120.5, 2, 81200, 198, 0.00028],
    ['Helix', 'HLX', 218.4, 2, 12900, 262, 0.00034],
    ['Quasar', 'QSR', 96.12, 2, 4100, 70, 0.0004],
    ['Aura', 'AURA', 1.84, 3, 1450, 150, 0.00055],
    ['Volt', 'VLT', 14.72, 2, 2630, 25, 0.00045],
    ['Prism', 'PRSM', 38.9, 2, 1210, 300, 0.00052],
    ['Meridian', 'MRQ', 512.8, 2, 9800, 210, 0.0003],
    ['Snowfall', 'SNW', 0.0472, 4, 640, 190, 0.00072],
    ['Cedar', 'CDR', 61.25, 2, 1880, 110, 0.00038],
    ['Moss', 'MOSS', 0.0716, 4, 420, 90, 0.0008],
    ['Ember', 'EMB', 7.315, 3, 760, 15, 0.0006],
    ['Tidal', 'TDL', 2.906, 3, 510, 230, 0.00066],
    ['Lantern', 'LTR', 0.4418, 4, 310, 330, 0.00078],
    ['Fennel', 'FNL', 22.07, 2, 970, 40, 0.0005],
    ['Glacier', 'GLC', 3.418, 3, 430, 175, 0.00063],
    ['Orchid', 'ORC', 88.44, 2, 2100, 285, 0.00042],
    ['Basalt', 'BSL', 0.9126, 4, 260, 220, 0.00085],
    ['Kestrel', 'KST', 145.2, 2, 3300, 50, 0.0004],
    ['Harbor', 'HRB', 6.704, 3, 380, 160, 0.00061],
    ['Ion', 'IOX', 0.0289, 4, 190, 260, 0.0009]
  ];
  var ASSETS = RAW.map(function (r, i) {
    return {
      i: i, name: r[0], sym: r[1], price: r[2], dec: r[3], capM: r[4], hue: r[5], vol: r[6],
      supply: r[4] / r[2], volM: r[4] * 0.0335, capNow: r[4], dir: 0, ch: 0, open: r[2],
      series: {}, row: null, spark: null, sparkDirty: true, mvLi: null, mvChg: null
    };
  });
  var BY = {};
  ASSETS.forEach(function (a) { BY[a.sym] = a; });

  // timeframes: number of points and minutes per point
  var TF = { '1H': { n: 60, step: 1 }, '1D': { n: 96, step: 15 }, '1W': { n: 168, step: 60 }, '1M': { n: 120, step: 360 } };
  ASSETS.forEach(function (a) {
    Object.keys(TF).forEach(function (k) {
      var t = TF[k], arr = new Array(t.n), p = a.price, s = a.vol * Math.sqrt(t.step) * 1.4;
      arr[t.n - 1] = p;
      for (var j = t.n - 2; j >= 0; j--) { p = p / (1 + gauss() * s); arr[j] = p; }
      a.series[k] = arr;
    });
    a.open = a.series['1D'][0];
    a.ch = a.price / a.open - 1;
  });

  var totals = { cap: 0, vol: 0, up: 0, down: 0 };
  var subs = [];
  function computeTotals() {
    var t = { cap: 0, vol: 0, up: 0, down: 0 };
    ASSETS.forEach(function (a) {
      t.cap += a.capNow; t.vol += a.volM;
      if (a.ch >= 0) t.up++; else t.down++;
    });
    totals = t;
  }
  function tick() {
    ASSETS.forEach(function (a) {
      var prev = a.price;
      a.price = Math.max(prev * (1 + gauss() * a.vol), 1e-9);
      a.dir = a.price > prev ? 1 : (a.price < prev ? -1 : 0);
      a.volM = Math.max(1, a.volM * (1 + gauss() * 0.004));
      a.capNow = a.price * a.supply;
      a.ch = a.price / a.open - 1;
      Object.keys(a.series).forEach(function (k) { var s = a.series[k]; s[s.length - 1] = a.price; });
      a.sparkDirty = true;
    });
    computeTotals();
    if (chart) chart.dirty = true;
    if (orbit) orbit.dirty = true;
    subs.forEach(function (fn) { fn(); });
    kick();
  }
  function startSim() {
    win.setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ---------- visibility + one shared rAF loop ---------- */
  var seen = new Set();
  var io = win.IntersectionObserver ? new win.IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
    kick();
  }, { rootMargin: '120px' }) : null;
  function watch(node) { if (io) io.observe(node); else seen.add(node); }
  function onScreen(node) { return io ? seen.has(node) : true; }

  var running = false, lastT = 0, C = {};
  function readColors() {
    var cs = win.getComputedStyle(doc.body);
    function g(n, d) { var v = cs.getPropertyValue(n).trim(); return v || d; }
    return { up: g('--up', '#c6ff3d'), down: g('--down', '#ff4d6d'), accent: g('--accent', '#c6ff3d'), text: g('--text', '#e5ecff'), muted: g('--muted', '#9aa6c2') };
  }
  function kick() {
    if (running || doc.hidden) return;
    running = true;
    win.requestAnimationFrame(frame);
  }
  function frame(t) {
    running = false;
    if (doc.hidden) return;
    var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016;
    lastT = t;
    C = readColors();
    var more = false;
    if (orbit && onScreen(orbit.canvas)) {
      if (!reduce || orbit.dirty) drawOrbit(dt);
      orbit.dirty = false;
      if (!reduce) more = true;
    }
    if (chart && onScreen(chart.canvas)) {
      if (chart.anim < 1) { chart.anim = reduce ? 1 : Math.min(1, chart.anim + dt / 0.6); more = true; }
      if (chart.dirty || chart.anim < 1) { drawChart(); chart.dirty = false; }
    }
    ASSETS.forEach(function (a) {
      if (a.sparkDirty && a.spark && onScreen(a.spark)) { drawSpark(a); a.sparkDirty = false; }
    });
    if (more) { running = true; win.requestAnimationFrame(frame); }
  }
  function fitCanvas(c) {
    var r = c.getBoundingClientRect();
    var dpr = Math.min(win.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    var ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: r.width, h: r.height };
  }

  /* ---------- ticker (index) ---------- */
  function paintTicker() {
    $$('[data-tk]').forEach(function (n) {
      var a = BY[n.getAttribute('data-tk')];
      if (a) n.textContent = fmtPrice(a.price, a.dec);
    });
    $$('[data-tc]').forEach(function (n) {
      var a = BY[n.getAttribute('data-tc')];
      if (!a) return;
      n.textContent = fmtPct(a.ch);
      n.className = 'chg ' + dirCls(a.ch);
    });
  }

  /* ---------- orbit diagram (index) ---------- */
  var orbit = null;
  var ORBIT_RINGS = [0.3, 0.46, 0.62, 0.8];
  function initOrbit() {
    var root = $('[data-orbit]');
    if (!root) return;
    var canvas = $('canvas', root), read = $('#orbit-read', root);
    if (!canvas || !read) return;
    orbit = {
      canvas: canvas, read: read, active: 0, lastInput: 0, ticks: 0, dirty: true,
      planets: ASSETS.map(function (a, i) {
        var ring = Math.floor(i / 5), k = i % 5;
        return {
          a: a, rx: ORBIT_RINGS[ring], theta: k * TAU / 5 + ring * 0.6,
          speed: (ring % 2 ? -1 : 1) * (0.46 - ring * 0.08),
          r: 2.6 + 6.5 * Math.sqrt(a.capM / 81200), color: 'hsl(' + a.hue + ' 95% 62%)', x: 0, y: 0
        };
      })
    };
    watch(canvas);
    function nearest(e) {
      var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
      var best = -1, bd = Infinity;
      orbit.planets.forEach(function (p, i) {
        var d = Math.hypot(x - p.x, y - p.y);
        if (d < bd) { bd = d; best = i; }
      });
      return best >= 0 && bd <= Math.max(18, orbit.planets[best].r + 10) ? best : -1;
    }
    function pointAt(e) {
      orbit.lastInput = performance.now();
      var n = nearest(e);
      if (n >= 0 && n !== orbit.active) setActive(n);
    }
    canvas.addEventListener('pointermove', pointAt);
    canvas.addEventListener('pointerdown', pointAt);
    updateRead();
  }
  function setActive(n) {
    orbit.active = n;
    updateRead();
    kick();
  }
  function updateRead() {
    if (!orbit) return;
    var a = ASSETS[orbit.active], r = orbit.read;
    r.textContent = '';
    r.appendChild(el('b', null, a.name + ' · ' + a.sym));
    r.appendChild(doc.createTextNode('$' + fmtPrice(a.price, a.dec) + ' · 24h '));
    r.appendChild(el('span', dirCls(a.ch), fmtPct(a.ch)));
  }
  function drawOrbit(dt) {
    var o = orbit, f = fitCanvas(o.canvas), ctx = f.ctx, w = f.w, h = f.h;
    var cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.44, k = 0.42;
    ctx.clearRect(0, 0, w, h);
    ORBIT_RINGS.forEach(function (fr, ri) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, R * fr, R * fr * k, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(229,236,255,' + (ri === 0 ? 0.12 : 0.07) + ')';
      ctx.lineWidth = 1;
      ctx.setLineDash(ri % 2 ? [2, 6] : []);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.34);
    gr.addColorStop(0, hexA(C.accent, 0.32));
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.34, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.09, 0, TAU);
    ctx.fillStyle = C.accent; ctx.fill();
    var step = reduce ? 0 : dt;
    o.planets.forEach(function (p, i) {
      p.theta += p.speed * step;
      p.x = cx + R * p.rx * Math.cos(p.theta);
      p.y = cy + R * p.rx * k * Math.sin(p.theta);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fillStyle = p.color; ctx.fill();
      if (i === o.active) {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 6, 0, TAU);
        ctx.strokeStyle = C.text; ctx.lineWidth = 1.5; ctx.stroke();
      }
    });
  }

  /* ---------- markets page ---------- */
  var state = { sel: 0, tf: '1D', sortKey: 'cap', sortDir: -1, q: '', favOnly: false, favs: [], sig: '' };
  var chart = null, markets = null, pf = null;
  var PADL = 12, PADR = 64, PADT = 14, PADB = 30;
  var STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';

  function agoShort(mins) {
    if (mins <= 0) return 'now';
    if (mins < 60) return '-' + mins + 'm';
    if (mins < 1440) return '-' + Math.round(mins / 60) + 'h';
    return '-' + Math.round(mins / 1440) + 'd';
  }
  function agoLong(mins) {
    if (mins < 60) return mins + ' min ago';
    if (mins < 1440) return Math.round(mins / 60) + ' h ago';
    return Math.round(mins / 1440) + ' d ago';
  }
  function drawChart() {
    var a = ASSETS[state.sel], s = a.series[state.tf], n = s.length;
    var f = fitCanvas(chart.canvas), ctx = f.ctx, w = f.w, h = f.h;
    var lo = Infinity, hi = -Infinity, i;
    for (i = 0; i < n; i++) { if (s[i] < lo) lo = s[i]; if (s[i] > hi) hi = s[i]; }
    var pad = (hi - lo) * 0.12 || hi * 0.01;
    lo -= pad; hi += pad;
    var iw = w - PADL - PADR, ih = h - PADT - PADB;
    function X(k) { return PADL + k / (n - 1) * iw; }
    function Y(v) { return PADT + (1 - (v - lo) / (hi - lo)) * ih; }
    ctx.clearRect(0, 0, w, h);
    ctx.font = '500 11px ui-monospace, Menlo, Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    for (var g = 0; g <= 4; g++) {
      var gy = PADT + g / 4 * ih;
      ctx.beginPath(); ctx.moveTo(PADL, gy); ctx.lineTo(w - PADR, gy);
      ctx.strokeStyle = 'rgba(229,236,255,.08)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.fillText(fmtPrice(hi - g / 4 * (hi - lo), a.dec), w - PADR + 8, gy);
    }
    var step = TF[state.tf].step, marks = [0, Math.round((n - 1) / 3), Math.round(2 * (n - 1) / 3), n - 1];
    ctx.textBaseline = 'middle';
    marks.forEach(function (k, j) {
      ctx.textAlign = j === 0 ? 'left' : (j === 3 ? 'right' : 'center');
      ctx.fillStyle = C.muted;
      ctx.fillText(agoShort((n - 1 - k) * step), X(k), h - PADB / 2);
    });
    ctx.textAlign = 'left';
    var col = s[n - 1] >= s[0] ? C.up : C.down;
    var kk = Math.max(1, Math.round(chart.anim * (n - 1)));
    ctx.beginPath();
    for (i = 0; i <= kk; i++) { if (i) ctx.lineTo(X(i), Y(s[i])); else ctx.moveTo(X(0), Y(s[0])); }
    ctx.lineTo(X(kk), PADT + ih); ctx.lineTo(X(0), PADT + ih); ctx.closePath();
    var fg = ctx.createLinearGradient(0, PADT, 0, PADT + ih);
    fg.addColorStop(0, col); fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = fg; ctx.fill(); ctx.restore();
    ctx.beginPath();
    for (i = 0; i <= kk; i++) { if (i) ctx.lineTo(X(i), Y(s[i])); else ctx.moveTo(X(0), Y(s[0])); }
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    if (chart.hover >= 0 && chart.hover <= kk) {
      var hx = X(chart.hover), hy = Y(s[chart.hover]);
      ctx.save();
      ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(229,236,255,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(hx, PADT); ctx.lineTo(hx, PADT + ih); ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.arc(hx, hy, 4.5, 0, TAU); ctx.fillStyle = C.text; ctx.fill();
    } else {
      ctx.save();
      ctx.shadowColor = col; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(X(kk), Y(s[kk]), 4, 0, TAU); ctx.fillStyle = col; ctx.fill();
      ctx.restore();
    }
  }
  function drawSpark(a) {
    var c = a.spark, f = fitCanvas(c), ctx = f.ctx, w = f.w, h = f.h;
    var s = a.series['1W'], n = s.length, lo = Infinity, hi = -Infinity, i;
    for (i = 0; i < n; i++) { if (s[i] < lo) lo = s[i]; if (s[i] > hi) hi = s[i]; }
    var span = (hi - lo) || hi * 0.01 || 1;
    var col = s[n - 1] >= s[0] ? C.up : C.down;
    function Y(v) { return 3 + (1 - (v - lo) / span) * (h - 6); }
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    for (i = 0; i < n; i++) { var x = i / (n - 1) * w; if (i) ctx.lineTo(x, Y(s[i])); else ctx.moveTo(x, Y(s[i])); }
    ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(w - 2, Y(s[n - 1]), 2.2, 0, TAU); ctx.fillStyle = col; ctx.fill();
  }

  function renderHeader() {
    var a = ASSETS[state.sel], s = a.series[state.tf];
    var coin = $('#q-coin');
    coin.textContent = a.sym.charAt(0);
    coin.style.setProperty('--h', a.hue);
    $('#q-name').textContent = a.name;
    $('#q-sym').textContent = a.sym;
    $('#q-price').textContent = '$' + fmtPrice(a.price, a.dec);
    var chg = a.price / s[0] - 1, q = $('#q-chg');
    q.textContent = fmtPct(chg) + ' over ' + state.tf;
    q.className = 'q-chg ' + dirCls(chg);
  }
  function renderHover() {
    var out = $('#q-hover'), a = ASSETS[state.sel], s = a.series[state.tf], k = chart.hover;
    if (!out) return;
    if (k < 0 || k > s.length - 1) { out.textContent = 'Move across the chart to scrub the price.'; return; }
    var mins = (s.length - 1 - k) * TF[state.tf].step;
    out.textContent = (mins === 0 ? 'Now' : agoLong(mins)) + ' · $' + fmtPrice(s[k], a.dec) + ' · ' + fmtPct(s[k] / s[0] - 1) + ' vs ' + state.tf + ' open';
  }
  function select(i) {
    state.sel = i;
    chart.anim = 0; chart.hover = -1; chart.dirty = true;
    renderHeader(); renderHover(); renderTable(); kick();
  }
  function toggleFav(sym) {
    var k = state.favs.indexOf(sym);
    if (k < 0) state.favs.push(sym); else state.favs.splice(k, 1);
    saveJSON('orbit-favs', state.favs);
    renderTable();
  }
  function renderTable() {
    var rowsEl = $('#rows');
    if (!rowsEl) return;
    var q = state.q.trim().toLowerCase(), key = state.sortKey, dir = state.sortDir;
    var get = {
      name: function (a) { return a.name; }, price: function (a) { return a.price; },
      ch: function (a) { return a.ch; }, vol: function (a) { return a.volM; }, cap: function (a) { return a.capNow; }
    }[key];
    var order = ASSETS.slice().sort(function (x, y) {
      var p = get(x), r = get(y);
      return typeof p === 'string' ? p.localeCompare(r) * dir : (p - r) * dir;
    });
    var sig = order.map(function (a) { return a.i; }).join(',');
    if (sig !== state.sig && !rowsEl.contains(doc.activeElement)) {
      order.forEach(function (a) { rowsEl.appendChild(a.row.tr); });
      state.sig = sig;
    }
    var n = 0;
    ASSETS.forEach(function (a) {
      var r = a.row, match = !q || a.name.toLowerCase().indexOf(q) > -1 || a.sym.toLowerCase().indexOf(q) > -1;
      var fav = state.favs.indexOf(a.sym) > -1;
      var show = match && (!state.favOnly || fav);
      r.tr.hidden = !show;
      if (show) n++;
      r.tr.classList.toggle('sel', a.i === state.sel);
      r.star.setAttribute('aria-pressed', String(fav));
    });
    setText($('#count'), n + (q || state.favOnly ? ' of ' + ASSETS.length : '') + ' assets');
    var empty = $('#empty');
    empty.classList.toggle('show', n === 0);
    empty.textContent = n === 0 && state.favOnly && !state.favs.length
      ? 'No favorites yet. Star an asset to pin it here.'
      : markets.emptyText;
    $$('th button[data-sort]').forEach(function (b) {
      var k = b.getAttribute('data-sort');
      b.parentNode.setAttribute('aria-sort', k === key ? (dir > 0 ? 'ascending' : 'descending') : 'none');
    });
  }
  function flash(td, dir) {
    td.classList.remove('t-up', 't-dn');
    void td.offsetWidth;
    td.classList.add(dir > 0 ? 't-up' : 't-dn');
  }
  function paintMarkets() {
    setText($('#st-cap'), fmtBig(totals.cap));
    setText($('#st-vol'), fmtBig(totals.vol));
    setText($('#st-ud'), totals.up + ' / ' + totals.down);
    ASSETS.forEach(function (a) {
      var r = a.row;
      r.px.textContent = fmtPrice(a.price, a.dec);
      if (a.dir) flash(r.px, a.dir);
      r.ch.textContent = fmtPct(a.ch);
      r.ch.className = dirCls(a.ch);
      r.vol.textContent = fmtBig(a.volM);
      r.cap.textContent = fmtBig(a.capNow);
      if (a.mvChg) { a.mvChg.textContent = fmtPct(a.ch); a.mvChg.className = dirCls(a.ch); }
    });
    renderTable();
    renderHeader();
    renderHover();
  }
  function fillMovers(ul, list) {
    if (!ul || ul.contains(doc.activeElement)) return;
    list.forEach(function (a) {
      if (!a.mvLi) {
        var li = el('li'), b = el('button'), nm = el('span');
        b.type = 'button';
        nm.appendChild(doc.createTextNode(a.name));
        nm.appendChild(el('small', null, a.sym));
        var chg = el('span', dirCls(a.ch), fmtPct(a.ch));
        b.appendChild(nm); b.appendChild(chg);
        b.addEventListener('click', function () { select(a.i); });
        li.appendChild(b);
        a.mvLi = li; a.mvChg = chg;
      }
      ul.appendChild(a.mvLi);
    });
    Array.prototype.slice.call(ul.children).forEach(function (li) {
      if (list.every(function (a) { return a.mvLi !== li; })) ul.removeChild(li);
    });
  }
  function renderMovers() {
    var sorted = ASSETS.slice().sort(function (x, y) { return y.ch - x.ch; });
    fillMovers($('#gainers'), sorted.slice(0, 5));
    fillMovers($('#losers'), sorted.slice(-5).reverse());
  }
  function scrub(e) {
    var r = chart.wrap.getBoundingClientRect(), n = ASSETS[state.sel].series[state.tf].length;
    var iw = r.width - PADL - PADR, x = e.clientX - r.left - PADL;
    chart.hover = Math.max(0, Math.min(n - 1, Math.round(x / iw * (n - 1))));
    chart.dirty = true;
    renderHover();
    kick();
  }

  function initMarkets() {
    var rowsEl = $('#rows');
    if (!rowsEl || !$('#chart')) return;
    markets = { emptyText: $('#empty').textContent };
    var saved = loadJSON('orbit-favs', null);
    state.favs = Array.isArray(saved) ? saved : ['NMB', 'HLX', 'MRQ'];

    ASSETS.forEach(function (a) {
      var tr = el('tr');
      tr.setAttribute('data-i', String(a.i));
      var tdStar = el('td', 'l'), star = el('button', 'star');
      star.type = 'button';
      star.setAttribute('aria-label', 'Favorite ' + a.name);
      star.innerHTML = STAR_SVG;
      tdStar.appendChild(star);
      var tdName = el('td', 'l'), sb = el('button', 'sym-btn');
      sb.type = 'button';
      var coin = el('span', 'coin', a.sym.charAt(0));
      coin.style.setProperty('--h', a.hue);
      coin.setAttribute('aria-hidden', 'true');
      var nm = el('span');
      nm.appendChild(el('b', null, a.name));
      nm.appendChild(el('small', null, a.sym));
      sb.appendChild(coin); sb.appendChild(nm);
      tdName.appendChild(sb);
      var tdPx = el('td', 'px'), tdCh = el('td'), tdSp = el('td'), tdVol = el('td', 'hide-sm'), tdCap = el('td', 'hide-sm');
      var cv = el('canvas', 'spark');
      cv.setAttribute('aria-hidden', 'true');
      tdSp.appendChild(cv);
      tr.appendChild(tdStar); tr.appendChild(tdName); tr.appendChild(tdPx); tr.appendChild(tdCh);
      tr.appendChild(tdSp); tr.appendChild(tdVol); tr.appendChild(tdCap);
      rowsEl.appendChild(tr);
      a.row = { tr: tr, star: star, px: tdPx, ch: tdCh, vol: tdVol, cap: tdCap };
      a.spark = cv;
      watch(cv);
    });
    rowsEl.addEventListener('click', function (e) {
      var tr = e.target.closest('tr');
      if (!tr || tr.getAttribute('data-i') == null) return;
      var a = ASSETS[+tr.getAttribute('data-i')];
      if (e.target.closest('.star')) toggleFav(a.sym); else select(a.i);
    });
    $$('th button[data-sort]').forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-sort');
        if (state.sortKey === key) state.sortDir *= -1;
        else { state.sortKey = key; state.sortDir = key === 'name' ? 1 : -1; }
        renderTable();
      });
    });
    var search = $('#q');
    if (search) search.addEventListener('input', function () { state.q = search.value; renderTable(); });
    var fav = $('#fav-only');
    if (fav) fav.addEventListener('click', function () {
      state.favOnly = !state.favOnly;
      fav.setAttribute('aria-pressed', String(state.favOnly));
      renderTable();
    });

    $$('.tf button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tf = b.getAttribute('data-tf');
        $$('.tf button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        chart.anim = 0; chart.hover = -1; chart.dirty = true;
        renderHeader(); renderHover(); kick();
      });
    });
    var wrap = $('#chart-wrap');
    chart = { canvas: $('#chart'), wrap: wrap, anim: 0, hover: -1, dirty: true };
    watch(chart.canvas);
    wrap.addEventListener('pointermove', scrub);
    wrap.addEventListener('pointerdown', scrub);
    wrap.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      chart.hover = -1; chart.dirty = true; renderHover(); kick();
    });

    renderMovers();
    win.setInterval(function () { if (!doc.hidden) renderMovers(); }, 5000);
    paintMarkets();
    subs.push(paintMarkets);
  }

  /* ---------- portfolio page ---------- */
  var POS = [['NMB', 1.8, 3920], ['VLT', 286, 12.4], ['HLX', 9.2, 201.1], ['CDR', 40, 58.9], ['SNW', 60000, 0.0531], ['QSR', 22, 91.3]];
  var PF_COLORS = ['#c6ff3d', '#35e0ff', '#ff4d6d', '#b08cff', '#ffb24a', '#5cf2b0'];
  function arcPath(cx, cy, R, r, a0, a1) {
    var g = 0.012, s0 = a0 + g, s1 = a1 - g;
    var large = s1 - s0 > Math.PI ? 1 : 0;
    function p(rad, a) { return (cx + rad * Math.cos(a)).toFixed(2) + ',' + (cy + rad * Math.sin(a)).toFixed(2); }
    return 'M' + p(R, s0) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + p(R, s1) +
      ' L' + p(r, s1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 0 ' + p(r, s0) + ' Z';
  }
  function pfPaint() {
    var act = pf.hover >= 0 ? pf.hover : pf.sel;
    pf.items.forEach(function (it, i) {
      it.seg.classList.toggle('on', i === act);
      it.seg.classList.toggle('dim', act >= 0 && i !== act);
      it.legendBtn.classList.toggle('on', i === act);
      it.holdLi.classList.toggle('on', i === act);
    });
    var c = act >= 0 ? pf.items[act] : null;
    setText($('#dc-label'), c ? c.a.name : 'Total');
    setText($('#dc-value'), c ? fmtUsd(c.value, 0) : fmtUsd(pf.total, 0));
    setText($('#dc-share'), c ? (c.share * 100).toFixed(1) + '% of portfolio' : '100% of portfolio');
  }
  function pfRender() {
    var total = 0, cost = 0, day = 0, maxShare = 0;
    pf.items.forEach(function (it) {
      it.value = it.a.price * it.qty;
      it.cost = it.qty * it.costPx;
      it.pnl = it.value - it.cost;
      it.pnlPct = it.pnl / it.cost;
      it.day = it.value * it.a.ch / (1 + it.a.ch);
      total += it.value; cost += it.cost; day += it.day;
    });
    pf.total = total;
    pf.items.forEach(function (it) { it.share = it.value / total; if (it.share > maxShare) maxShare = it.share; });
    var a0 = -Math.PI / 2, best = null;
    pf.items.forEach(function (it) {
      var a1 = a0 + it.share * TAU;
      it.path.setAttribute('d', arcPath(100, 100, 96, 66, a0, a1));
      a0 = a1;
      it.pcEl.textContent = (it.share * 100).toFixed(1) + '%';
      it.vvEl.textContent = fmtUsd(it.value, 0);
      it.valEl.textContent = fmtUsd(it.value);
      it.valPct.textContent = (it.share * 100).toFixed(1) + '% of book';
      it.bar.style.setProperty('--s', String(it.share / maxShare));
      it.allocEl.style.flexGrow = String(it.share);
      if (!best || it.pnlPct > best.pnlPct) best = it;
    });
    var pnl = total - cost;
    setText($('#pf-total'), fmtUsd(total));
    var pnlEl = $('#pf-pnl');
    setText(pnlEl, signUsd(pnl) + ' (' + fmtPct(pnl / cost) + ') all time');
    pnlEl.className = 'num ' + dirCls(pnl);
    setText($('#st-cost'), fmtUsd(cost, 0));
    var sp = $('#st-pnl'), sd = $('#st-day');
    setText(sp, signUsd(pnl)); sp.className = dirCls(pnl);
    setText(sd, signUsd(day)); sd.className = dirCls(day);
    setText($('#st-best'), best.a.name + ' ' + fmtPct(best.pnlPct));
    pfPaint();
  }
  function initPortfolio() {
    var svg = $('#donut-svg'), legend = $('#legend'), hold = $('#hold'), alloc = $('#alloc');
    if (!svg || !legend || !hold || !alloc) return;
    pf = { items: [], sel: -1, hover: -1, total: 0 };
    pf.items = POS.map(function (p, i) { return { a: BY[p[0]], qty: p[1], costPx: p[2], color: PF_COLORS[i] }; });
    pf.items.forEach(function (it, i) {
      var g = svgEl('g', { 'class': 'seg', tabindex: '0', role: 'button', 'aria-label': it.a.name + ' position' });
      var path = svgEl('path', { fill: it.color, stroke: '#0a0d14', 'stroke-width': '2' });
      g.appendChild(path);
      svg.appendChild(g);
      it.seg = g; it.path = path;

      var li = el('li'), lb = el('button');
      lb.type = 'button';
      var sw = el('i'); sw.style.background = it.color; sw.setAttribute('aria-hidden', 'true');
      it.pcEl = el('span', 'pc');
      it.vvEl = el('span', 'vv');
      lb.appendChild(sw); lb.appendChild(el('span', null, it.a.name));
      lb.appendChild(it.pcEl); lb.appendChild(it.vvEl);
      li.appendChild(lb); legend.appendChild(li);
      it.legendBtn = lb;

      var hli = el('li'), nmDiv = el('div', 'nm'), coin = el('span', 'coin', it.a.sym.charAt(0)), nmTxt = el('span');
      coin.style.setProperty('--h', it.a.hue);
      coin.setAttribute('aria-hidden', 'true');
      nmTxt.appendChild(doc.createTextNode(it.a.name));
      nmTxt.appendChild(el('small', null, it.qty.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' ' + it.a.sym));
      nmDiv.appendChild(coin); nmDiv.appendChild(nmTxt);
      var valDiv = el('div', 'val');
      it.valEl = el('span');
      it.valPct = el('small');
      valDiv.appendChild(it.valEl); valDiv.appendChild(it.valPct);
      var barDiv = el('div', 'bar'), bar = el('i');
      bar.style.setProperty('--c', it.color);
      barDiv.appendChild(bar);
      hli.appendChild(nmDiv); hli.appendChild(valDiv); hli.appendChild(barDiv);
      hold.appendChild(hli);
      it.holdLi = hli; it.bar = bar;

      var seg = el('span');
      seg.style.background = it.color;
      alloc.appendChild(seg);
      it.allocEl = seg;

      function hoverOn(e) { if (e.pointerType === 'mouse') { pf.hover = i; pfPaint(); } }
      function hoverOff(e) { if (e.pointerType === 'mouse') { pf.hover = -1; pfPaint(); } }
      function toggle() { pf.sel = pf.sel === i ? -1 : i; pfPaint(); }
      [g, lb].forEach(function (node) {
        node.addEventListener('pointerenter', hoverOn);
        node.addEventListener('pointerleave', hoverOff);
        node.addEventListener('focus', function () { pf.hover = i; pfPaint(); });
        node.addEventListener('blur', function () { pf.hover = -1; pfPaint(); });
        node.addEventListener('click', toggle);
      });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
      hli.addEventListener('pointerenter', hoverOn);
      hli.addEventListener('pointerleave', hoverOff);
    });
    pfRender();
    roll($('#pf-total'), 0, pf.total, 1200, function (v) { return fmtUsd(v); });
    subs.push(pfRender);
  }

  /* ---------- security page ---------- */
  function initSecurity() {
    var cold = $('#cold');
    if (!cold) return;
    var checks = $$('[data-check]');
    var coldCheck = checks.filter(function (c) {
      var lb = c.closest('label');
      return lb && /Cold split/.test(lb.textContent);
    })[0];
    var lastScore = 0;
    function paintSplit() {
      var c = +cold.value, h = 100 - c;
      setText($('#cold-pct'), c + '%');
      setText($('#hot-pct'), h + '%');
      $('#cold-bar').style.setProperty('--v', String(c / 100));
      $('#hot-bar').style.setProperty('--v', String(h / 100));
      setText($('#cold-note'), 'Your setting moves ' + c + '% of balances into air-gapped vaults, with ' + h + '% kept hot for trading.');
    }
    function paintScore() {
      var s = 0;
      checks.forEach(function (c) { if (c.checked) s += +c.getAttribute('data-check'); });
      if (s !== lastScore) { roll($('#score'), lastScore, s, 500, function (v) { return String(Math.round(v)); }); lastScore = s; }
      $('#score-bar').style.setProperty('--v', String(s / 100));
      setText($('#score-txt'), s >= 80 ? 'Hardened. Desk meets the Orbit baseline.'
        : s >= 50 ? 'Solid. Two more controls fortify the desk.'
        : 'Exposed. Add controls to lift the score.');
    }
    cold.addEventListener('input', function () {
      if (coldCheck) coldCheck.checked = +cold.value >= 80;
      paintSplit(); paintScore();
    });
    checks.forEach(function (c) { c.addEventListener('change', paintScore); });
    if (coldCheck) coldCheck.checked = +cold.value >= 80;
    paintSplit();
    paintScore();

    var vault = $('#vault-n');
    if (vault) win.setTimeout(function () { slotRoll(vault, '0', 1400); }, 250);

    var log = $('#log'), replay = $('#replay');
    if (log && replay) {
      var items = $$('li[data-l]', log), busy = false, pending = [];
      var replayLabel = replay.textContent;
      function play(done) {
        busy = true;
        pending.forEach(function (t) { win.clearTimeout(t); });
        pending = [];
        items.forEach(function (li) { li.classList.remove('show'); });
        items.forEach(function (li, i) {
          pending.push(win.setTimeout(function () {
            li.classList.add('show');
            if (i === items.length - 1) { busy = false; if (done) done(); }
          }, reduce ? 0 : (i + 1) * 380));
        });
      }
      replay.addEventListener('click', function () {
        if (busy) return;
        replay.disabled = true;
        replay.textContent = 'Replaying…';
        play(function () {
          var h = 'orbit';
          items.forEach(function (li) { h = fnv(h + li.textContent); });
          replay.disabled = false;
          replay.textContent = 'Chain verified · ' + h.slice(0, 8);
          win.setTimeout(function () { replay.textContent = replayLabel; }, 2800);
        });
      });
      if (win.IntersectionObserver) {
        var once = new win.IntersectionObserver(function (es) {
          if (es.some(function (e) { return e.isIntersecting; })) {
            once.disconnect();
            play();
          }
        }, { threshold: 0.3 });
        once.observe(log);
      } else {
        play();
      }
    }
  }

  /* ---------- shared UI ---------- */
  function initNav() {
    var burger = $('.burger'), nav = $('#nav');
    if (!burger || !nav) return;
    function set(open) {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    }
    burger.addEventListener('click', function () { set(burger.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) set(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    try {
      win.matchMedia('(min-width: 861px)').addEventListener('change', function (m) { if (m.matches) set(false); });
    } catch (e) { /* older browsers */ }
  }
  function initAccordion() {
    doc.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.acc-btn');
      if (!b) return;
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      var p = doc.getElementById(b.getAttribute('aria-controls'));
      if (p) p.classList.toggle('open', open);
    });
  }
  function initPricing() {
    var btns = $$('[data-billing]');
    if (!btns.length) return;
    var prices = $$('[data-price-m]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var yearly = b.getAttribute('data-billing') === 'year';
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        prices.forEach(function (p) {
          var to = +(yearly ? p.getAttribute('data-price-y') : p.getAttribute('data-price-m'));
          var from = parseFloat(p.textContent.replace(/[^0-9.]/g, '')) || 0;
          roll(p, from, to, 500, function (v) { return '$' + Math.round(v); });
        });
      });
    });
  }
  function initGlow() {
    doc.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.glow-card');
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      c.classList.add('lit');
    });
    doc.addEventListener('pointerout', function (e) {
      var c = e.target.closest && e.target.closest('.glow-card');
      if (c && !(e.relatedTarget && c.contains(e.relatedTarget))) c.classList.remove('lit');
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    initNav();
    initAccordion();
    initPricing();
    initGlow();
    if ($$('[data-tk]').length) { paintTicker(); subs.push(paintTicker); }
    if (orbit === null) initOrbit();
    if (orbit) subs.push(function () {
      updateRead();
      orbit.ticks++;
      if (performance.now() - orbit.lastInput > 4000 && orbit.ticks % 3 === 0) {
        orbit.active = (orbit.active + 1) % ASSETS.length;
        updateRead();
      }
    });
    initMarkets();
    initPortfolio();
    initSecurity();
    computeTotals();
    startSim();
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) kick(); });
    kick();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
