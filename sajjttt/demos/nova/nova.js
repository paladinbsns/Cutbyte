/* NOVA MOTORS concept. Car builder, CSS-3D scroll drive, pointer tilt, configurator, specs, drive booking. */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var usd = function (n) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n); };

  /* ---------- header + burger ---------- */
  var header = $('.nav');
  var burger = $('.burger');
  var drawer = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.classList.toggle('open', open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  drawer.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------- the car: layered SVG parts, pushed apart in Z ---------- */
  var BODY = 'M28 172 L28 146 Q30 128 56 124 L118 112 Q170 84 246 78 L380 74 Q436 76 470 104 L556 120 Q604 128 612 152 L614 168 Q614 182 600 182 L40 182 Q28 182 28 172 Z';
  var GLASS = 'M134 110 Q176 90 246 86 L368 84 Q418 86 446 106 Z';
  var CABIN = 'M160 110 Q196 96 250 94 L366 92 Q400 94 420 108 Z';
  var WHEEL_X = [140, 470];

  function wheelSVG(cx, cy, style) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="34" fill="url(#nvTire)"/>';
    var i;
    if (style === 'turbine') {
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="26" fill="url(#nvRim)"/>';
      for (i = 0; i < 5; i++) {
        s += '<path d="M' + (cx - 4) + ' ' + (cy - 4) + ' L' + (cx + 4) + ' ' + (cy - 4) + ' L' + (cx + 8) + ' ' + (cy - 24) +
          ' L' + cx + ' ' + (cy - 26) + ' L' + (cx - 6) + ' ' + (cy - 14) + ' Z" fill="#0b1018" transform="rotate(' + (i * 72) + ' ' + cx + ' ' + cy + ')"/>';
      }
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#c9d6e8"/>';
    } else if (style === 'mesh') {
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="27" fill="#0b1018"/>';
      for (i = 0; i < 12; i++) {
        s += '<line x1="' + cx + '" y1="' + (cy - 9) + '" x2="' + cx + '" y2="' + (cy - 25) + '" stroke="#c9d6e8" stroke-width="3" stroke-linecap="round" transform="rotate(' + (i * 30) + ' ' + cx + ' ' + cy + ')"/>';
      }
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="url(#nvRim)"/>';
    } else {
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="28" fill="url(#nvRim)"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="12" fill="#1b2a42"/>';
      s += '<path d="M' + (cx - 26) + ' ' + cy + ' A26 26 0 0 1 ' + cx + ' ' + (cy - 26) + '" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/>';
    }
    return s;
  }

  function bodyInner() {
    return '' +
      '<defs>' +
        '<linearGradient id="nvPaint" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" style="stop-color:var(--p1)"/><stop offset=".42" style="stop-color:var(--p2)"/>' +
          '<stop offset=".62" style="stop-color:var(--p3)"/><stop offset="1" style="stop-color:var(--p4)"/></linearGradient>' +
        '<linearGradient id="nvSheen" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".32"/>' +
          '<stop offset=".48" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#fff" stop-opacity=".16"/>' +
          '<stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<path d="' + BODY + '" fill="url(#nvPaint)"/>' +
      '<path d="' + BODY + '" fill="url(#nvSheen)"/>' +
      '<path d="M40 176 L602 174 L604 182 L40 182 Z" fill="#000" fill-opacity=".38"/>' +
      '<path d="M70 146 Q220 118 470 112 Q540 114 590 136" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>' +
      '<path d="M262 86 Q350 78 402 86" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="' + WHEEL_X[0] + '" cy="178" r="41" fill="#020307"/>' +
      '<circle cx="' + WHEEL_X[1] + '" cy="178" r="41" fill="#020307"/>';
  }

  function layers(opts) {
    var shadow = '<svg class="L L-shadow" viewBox="0 0 640 240" aria-hidden="true"><defs><radialGradient id="nvShadow"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="330" cy="208" rx="300" ry="18" fill="url(#nvShadow)"/></svg>';
    var body = '<svg class="L L-body" viewBox="0 0 640 240" aria-hidden="true">' + bodyInner() + '</svg>';
    var int = '<svg class="L L-int" viewBox="0 0 640 240" aria-hidden="true"><defs><linearGradient id="nvInt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--int-a)"/><stop offset="1" style="stop-color:var(--int-b)"/></linearGradient></defs>' +
      '<path d="' + CABIN + '" fill="url(#nvInt)"/>' +
      '<path d="M172 108 Q210 98 252 97 L364 95 Q392 97 410 108" fill="none" style="stroke:var(--stitch)" stroke-width="2" stroke-dasharray="5 6"/>' +
      '<rect x="196" y="100" width="34" height="14" rx="6" fill="#000" fill-opacity=".25"/><rect x="330" y="100" width="34" height="14" rx="6" fill="#000" fill-opacity=".25"/></svg>';
    var glass = '<svg class="L L-glass" viewBox="0 0 640 240" aria-hidden="true"><defs><linearGradient id="nvGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9ff" stop-opacity=".7"/><stop offset=".6" stop-color="#1a2d4a" stop-opacity=".88"/><stop offset="1" stop-color="#05070d" stop-opacity=".95"/></linearGradient></defs>' +
      '<path d="' + GLASS + '" fill="url(#nvGlass)"/><path d="M246 86 L250 110" stroke="#05070d" stroke-width="4"/></svg>';
    var spec = '<svg class="L L-spec" viewBox="0 0 640 240" aria-hidden="true"><path d="M150 104 Q200 92 250 90 L300 89" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M372 88 Q410 92 438 106" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
    var light = '<svg class="L L-light" viewBox="0 0 640 240" aria-hidden="true"><path d="M560 127 L608 146" stroke="#fff" stroke-width="7" stroke-opacity=".22" stroke-linecap="round"/><path d="M556 124 L610 146 L606 152 L552 130 Z" fill="#eaf4ff"/>' +
      '<path d="M30 134 L60 132 L58 140 L28 146 Z" fill="#ff3d8b"/><path d="M36 142 L58 140" stroke="#ff3d8b" stroke-width="6" stroke-opacity=".35" stroke-linecap="round"/></svg>';
    var wheels = '<svg class="L L-wheels" viewBox="0 0 640 240" aria-hidden="true"><defs>' +
      '<radialGradient id="nvRim" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#8ea2bd"/><stop offset="1" stop-color="#2a3650"/></radialGradient>' +
      '<radialGradient id="nvTire"><stop offset=".7" stop-color="#1a1f2a"/><stop offset="1" stop-color="#020306"/></radialGradient></defs>' +
      '<g class="wheelset">' + wheelSVG(WHEEL_X[0], 178, opts.wheel || 'aero') + wheelSVG(WHEEL_X[1], 178, opts.wheel || 'aero') + '</g></svg>';
    return shadow + body + int + glass + spec + light + wheels;
  }

  function buildCar(el, opts) {
    opts = opts || {};
    el.innerHTML = layers(opts) + (opts.reflect ? '<div class="refl" aria-hidden="true"><svg viewBox="0 0 640 240">' + bodyInner() + '</svg></div>' : '');
    var e = ['#c4e4ff', '#3aa0ff', '#1566c2', '#0a2e5c'];
    el.style.setProperty('--p1', e[0]); el.style.setProperty('--p2', e[1]);
    el.style.setProperty('--p3', e[2]); el.style.setProperty('--p4', e[3]);
    return el;
  }

  function setWheels(el, style) {
    var g = el.querySelector('.wheelset');
    if (g) g.innerHTML = wheelSVG(WHEEL_X[0], 178, style) + wheelSVG(WHEEL_X[1], 178, style);
  }

  /* ---------- rAF loop: state only, lerped ---------- */
  var cars = $$('[data-car]');
  cars.forEach(function (el) { if (el.getAttribute('data-car') !== 'cfg') buildCar(el); });
  var stage = $('[data-stage]');
  var zone = stage && stage.parentElement;
  var orb = $('[data-orb]');
  var tilts = cars.map(function (el) { return { el: el, rx: 0, ry: 0 }; });
  var vis = [];
  var px = 0.5, py = 0.5, raf = 0, zl = -900, lastP = -1;

  function tele(p) {
    $$('[data-tele]').forEach(function (n) {
      var k = n.getAttribute('data-tele'), v;
      if (k === 'speed') v = Math.round(p * 132);
      if (k === 'batt') v = Math.round(80 - 9 * p);
      if (k === 'range') v = Math.round(446 - 56 * p);
      if (String(v) !== n.textContent) n.textContent = String(v);
    });
  }

  function ensure() { if (!raf && !RM) raf = requestAnimationFrame(frame); }

  function frame() {
    raf = 0;
    var busy = false;
    header.classList.toggle('solid', window.scrollY > 40);
    if (stage && vis.indexOf(stage) > -1) {
      var r = zone.getBoundingClientRect();
      var span = Math.max(1, zone.offsetHeight - window.innerHeight);
      var pt = clamp(-r.top / span, 0, 1);
      var zt = lerp(-600, 300, pt);
      zl += (zt - zl) * 0.14;
      if (Math.abs(zt - zl) > 0.05) busy = true;
      stage.style.setProperty('--z', zl.toFixed(1));
      stage.style.setProperty('--g', (pt * 1800).toFixed(1));
      if (Math.abs(pt - lastP) > 0.0005) { lastP = pt; tele(pt); }
    }
    tilts.forEach(function (t) {
      if (vis.indexOf(t.el) < 0) return;
      var tx = (px - 0.5) * 30, ty = (py - 0.5) * -16;
      var dr = (ty - t.rx) * 0.09, dy = (tx - t.ry) * 0.09;
      t.rx += dr; t.ry += dy;
      if (Math.abs(dr) + Math.abs(dy) > 0.003) busy = true;
      t.el.style.setProperty('--rx', t.rx.toFixed(2) + 'deg');
      t.el.style.setProperty('--ry', t.ry.toFixed(2) + 'deg');
    });
    if (busy) raf = requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', ensure, { passive: true });
  window.addEventListener('resize', ensure);
  window.addEventListener('pointermove', function (e) {
    px = e.clientX / window.innerWidth; py = e.clientY / window.innerHeight; ensure();
  }, { passive: true });
  window.addEventListener('pointerleave', function () { px = 0.5; py = 0.5; ensure(); });

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var i = vis.indexOf(e.target);
      if (e.isIntersecting && i < 0) vis.push(e.target);
      if (!e.isIntersecting && i > -1) vis.splice(i, 1);
      if (e.target === orb) orb.style.animationPlayState = e.isIntersecting ? 'running' : 'paused';
    });
    ensure();
  }, { rootMargin: '120px 0px' }) : null;
  if (io) {
    [stage].concat(cars).concat([orb]).forEach(function (el) { if (el) io.observe(el); });
    var solo = $$('[data-showroom]');
    solo.forEach(function (el) { io.observe(el); });
  } else {
    vis = [stage].concat(cars);
  }
  if (RM && orb) orb.style.animationPlayState = 'paused';

  /* ---------- reveal + count-up is handled by shared.js; bars below ---------- */

  /* ---------- configurator ---------- */
  var cfg = $('[data-cfg]');
  if (cfg) {
    var PAINTS = {
      abyss: { name: 'Abyss Black', c: ['#2a3850', '#101828', '#0a0f1a', '#04060b'], price: 0 },
      glacier: { name: 'Glacier Ice', c: ['#ffffff', '#dfeaf7', '#9fb3cc', '#5d7290'], price: 1200 },
      electric: { name: 'Electric Blue', c: ['#c4e4ff', '#3aa0ff', '#1566c2', '#0a2e5c'], price: 1500 },
      pulse: { name: 'Magenta Pulse', c: ['#ffc2dc', '#ff3d8b', '#b3145a', '#4a0a26'], price: 1800 }
    };
    var WHEELS = {
      aero: { name: 'Aero disc', price: 0, range: 0 },
      turbine: { name: 'Five-blade turbine', price: 900, range: -18 },
      mesh: { name: 'Twelve-spoke mesh', price: 1400, range: -34 }
    };
    var INTERIORS = {
      obsidian: { name: 'Obsidian leather', price: 0, a: '#0b1018', b: '#1c2a40', stitch: 'transparent' },
      ice: { name: 'Ice knit', price: 1100, a: '#d6e4f5', b: '#7e96b5', stitch: 'transparent' },
      suede: { name: 'Magenta suede', price: 1600, a: '#3a1424', b: '#7a1c44', stitch: '#ff3d8b' }
    };
    var BATTERIES = {
      std: { name: '68 kWh standard', price: 0, range: 412, zero: 4.6, dc: 26 },
      long: { name: '92 kWh long range', price: 6400, range: 556, zero: 3.4, dc: 21 }
    };
    var BASE = 58900;
    var S = { paint: 'electric', wheel: 'aero', int: 'obsidian', bat: 'long' };
    var car = $('[data-car="cfg"]');
    var status = $('[data-out="status"]');
    var priceEl = $('[data-out="price"]');
    var rangeEl = $('[data-out="range"]');
    var priceSub = $('[data-out="priceSub"]');
    var lastPrice = 0, lastRange = 0, changed = false;

    buildCar(car, { wheel: S.wheel, reflect: true });
    // reflection: a flat, mirrored copy below the car (leaf, mask only on the leaf)
    var refl = car.querySelector('.refl');
    if (refl) refl.style.height = '100%';

    function tween(el, from, to, fmt) {
      var t0 = null, dur = 520;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var k = clamp((ts - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(Math.round(lerp(from, to, e)));
        if (k < 1) requestAnimationFrame(step);
      }
      if (RM) el.textContent = fmt(to); else requestAnimationFrame(step);
    }

    function totals() {
      var P = PAINTS[S.paint], W = WHEELS[S.wheel], I = INTERIORS[S.int], B = BATTERIES[S.bat];
      return { P: P, W: W, I: I, B: B, price: BASE + P.price + W.price + I.price + B.price, range: B.range + W.range };
    }

    function render(announce) {
      var t = totals();
      car.style.setProperty('--p1', t.P.c[0]);
      car.style.setProperty('--p2', t.P.c[1]);
      car.style.setProperty('--p3', t.P.c[2]);
      car.style.setProperty('--p4', t.P.c[3]);
      car.style.setProperty('--int-a', t.I.a);
      car.style.setProperty('--int-b', t.I.b);
      car.style.setProperty('--stitch', t.I.stitch);
      car.setAttribute('aria-label', 'Preview: Nova Arc in ' + t.P.name + ', ' + t.W.name.toLowerCase() + ' wheels');
      setWheels(car, S.wheel);
      if (refl) refl.innerHTML = '<svg viewBox="0 0 640 240">' + bodyInner().replace(/<defs>[\s\S]*?<\/defs>/, '') + '</svg>';
      if (t.price !== lastPrice) { tween(priceEl, lastPrice || t.price, t.price, usd); lastPrice = t.price; }
      if (t.range !== lastRange) { tween(rangeEl, lastRange || t.range, t.range, String); lastRange = t.range; }
      priceSub.textContent = t.B.name + ' battery, ' + t.B.zero.toFixed(1) + ' s to 100 km/h';
      $('[data-out="zero"]').textContent = t.B.zero.toFixed(1) + ' s';
      $('[data-out="dc"]').textContent = t.B.dc + ' min';
      $('[data-paint-name]').textContent = t.P.name;
      $('[data-wheel-name]').textContent = t.W.name;
      $('[data-int-name]').textContent = t.I.name;
      $$('[data-opt]').forEach(function (group) {
        var key = group.getAttribute('data-opt');
        $$('[role="radio"]', group).forEach(function (b) {
          var on = S[key] === b.getAttribute('data-v');
          b.setAttribute('aria-checked', String(on));
          b.tabIndex = on ? 0 : -1;
        });
      });
      if (announce) {
        status.textContent = 'Updated: ' + t.P.name + ', ' + t.W.name.toLowerCase() + ', ' + t.I.name.toLowerCase() + '. ' + usd(t.price) + ', ' + t.range + ' km.';
      }
    }

    function build() {
      var PRICE_TXT = function (n) { return n ? '+' + usd(n) : 'Included'; };
      var swatchGroup = $('[data-opt="paint"]');
      swatchGroup.innerHTML = Object.keys(PAINTS).map(function (k) {
        var p = PAINTS[k];
        return '<button class="sw" type="button" role="radio" data-v="' + k + '" aria-label="' + p.name + (p.price ? ', plus ' + usd(p.price) : ', included') + '" style="--c1:' + p.c[0] + ';--c2:' + p.c[1] + ';--c3:' + p.c[3] + '"></button>';
      }).join('');
      function pills(group, map) {
        group.innerHTML = Object.keys(map).map(function (k) {
          var o = map[k];
          return '<button class="pill" type="button" role="radio" data-v="' + k + '"><b>' + o.name + '</b><small>' + PRICE_TXT(o.price) + '</small></button>';
        }).join('');
      }
      pills($('[data-opt="wheel"]'), WHEELS);
      pills($('[data-opt="int"]'), INTERIORS);
      pills($('[data-opt="bat"]'), BATTERIES);
    }
    build();

    cfg.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[role="radio"]');
      if (!b) return;
      var group = b.parentElement.getAttribute('data-opt');
      S[group] = b.getAttribute('data-v');
      changed = true;
      render(true);
      b.focus({ preventScroll: true });
    });

    cfg.addEventListener('keydown', function (e) {
      var b = e.target.closest && e.target.closest('[role="radio"]');
      if (!b) return;
      var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      var all = $$('[role="radio"]', b.parentElement);
      var i = all.indexOf(b);
      var n = all[(i + keys[e.key] + all.length) % all.length];
      n.focus();
      n.click();
    });

    $('[data-reserve]').addEventListener('click', function () {
      var t = totals();
      status.textContent = 'Build held for 48 hours: ' + t.P.name + ', ' + t.W.name.toLowerCase() + ', ' + usd(t.price) + '. Pick a delivery city next.';
    });

    render(false);
    if (changed === false) { /* initial state rendered */ }
  }

  /* ---------- specs ---------- */
  var tabs = $('[data-tabs]');
  if (tabs) {
    var SPEC = {
      std: { zero: 4.6, range: 412, dc: 26, power: 260 },
      long: { zero: 3.4, range: 556, dc: 21, power: 420 }
    };
    var last = { zero: 0, range: 0, dc: 0, power: 0 };
    var sheet = $('[data-sheet]');
    function countNum(el, from, to, dec, suffix) {
      var t0 = null, dur = 700;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var k = clamp((ts - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
        el.textContent = lerp(from, to, e).toFixed(dec) + suffix;
        if (k < 1) requestAnimationFrame(step);
      }
      if (RM) el.textContent = to.toFixed(dec) + suffix; else requestAnimationFrame(step);
    }
    function showTab(key, focus) {
      var s = SPEC[key];
      $$('[role="tab"]', tabs).forEach(function (t) {
        var on = t.getAttribute('data-tab') === key;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      sheet.setAttribute('aria-labelledby', 'tab-' + key);
      countNum($('[data-m="zero"]'), last.zero, s.zero, 1, ' s');
      countNum($('[data-m="range"]'), last.range, s.range, 0, ' km');
      countNum($('[data-m="dc"]'), last.dc, s.dc, 0, ' min');
      countNum($('[data-m="power"]'), last.power, s.power, 0, ' kW');
      last = { zero: s.zero, range: s.range, dc: s.dc, power: s.power };
      $('[data-bar="zero"]').style.setProperty('--w', clamp((6 - s.zero) / 3.5, 0, 1).toFixed(3));
      $('[data-bar="range"]').style.setProperty('--w', (s.range / 600).toFixed(3));
      $('[data-bar="dc"]').style.setProperty('--w', clamp((40 - s.dc) / 25, 0, 1).toFixed(3));
      $('[data-bar="power"]').style.setProperty('--w', (s.power / 500).toFixed(3));
      var arc = $('[data-arc]');
      arc.style.strokeDashoffset = (100 * (1 - s.range / 600)).toFixed(1);
      $('[data-gauge-num]').textContent = s.range + ' km';
      if (focus) $('[role="tab"][aria-selected="true"]', tabs).focus();
    }
    tabs.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[role="tab"]');
      if (t) showTab(t.getAttribute('data-tab'), false);
    });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var keys = ['std', 'long'];
      var cur = $('[role="tab"][aria-selected="true"]', tabs).getAttribute('data-tab');
      var next = keys[(keys.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : -1) + keys.length) % keys.length];
      showTab(next, true);
    });
    var setBarsOnce = false;
    var sIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !setBarsOnce) {
          setBarsOnce = true;
          sheet.classList.add('in');
          showTab('long', false);
          sIO.disconnect();
        }
      });
    }, { threshold: 0.2 }) : null;
    if (sIO) sIO.observe(sheet); else showTab('long', false);
    if (RM) showTab('long', false);
    // initial numbers before the sheet is in view
    $('[data-m="zero"]').textContent = '4.6 s';
  }

  /* ---------- drive booking ---------- */
  var slots = $('[data-slots]');
  if (slots) {
    var date = $('#drive-date');
    var sum = {
      model: $('[data-sum="model"]'), date: $('[data-sum="date"]'), time: $('[data-sum="time"]'), city: $('[data-sum="city"]')
    };
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    date.min = iso;
    if (!date.value) {
      var d = new Date(today.getTime() + 3 * 86400000);
      date.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    }
    var chosenTime = '';
    function refresh() {
      var m = $('input[name="model"]:checked');
      sum.model.textContent = m ? m.getAttribute('data-name') : 'Choose a model';
      sum.date.textContent = date.value ? new Date(date.value + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Pick a date';
      sum.time.textContent = chosenTime || 'Pick a time';
      var c = $('select[name="city"]');
      sum.city.textContent = c ? c.value : '';
    }
    slots.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.slot');
      if (!b || b.disabled) return;
      $$('.slot', slots).forEach(function (s) { s.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      chosenTime = b.textContent.trim();
      $('[data-slot-help]').textContent = 'Selected ' + chosenTime + '. Drives last 40 minutes.';
      refresh();
    });
    $$('input[name="model"]').forEach(function (r) { r.addEventListener('change', refresh); });
    date.addEventListener('change', refresh);
    var city = $('select[name="city"]');
    if (city) city.addEventListener('change', refresh);
    refresh();
    var form = $('[data-demo]');
    if (form) form.addEventListener('submit', function (e) {
      if (!chosenTime) {
        e.preventDefault();
        e.stopImmediatePropagation();
        $('[data-slot-help]').textContent = 'Pick a time slot first.';
        slots.querySelector('.slot:not([disabled])').focus();
      }
    }, true);
  }

  /* ---------- reveal bars for metrics that are not in the specs sheet ---------- */
  ensure();
})();
