(function () {
  'use strict';
  var doc = document, win = window, body = doc.body;
  var reduce = false;
  try { reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setText(id, t) { var el = doc.getElementById(id); if (el) el.textContent = t; }

  /* Reveal delays from data-d */
  $$('[data-d]').forEach(function (el) { el.style.transitionDelay = el.getAttribute('data-d') + 'ms'; });

  /* Header state, burger menu */
  var topBar = $('#top'), burger = $('.burger'), menu = $('#menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { burger.setAttribute('aria-expanded', 'false'); menu.hidden = true; });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { burger.setAttribute('aria-expanded', 'false'); menu.hidden = true; burger.focus(); }
    });
  }

  /* Starfield canvas with parallax (scroll only sets state) */
  var sky = $('canvas.sky'), ctx = sky ? sky.getContext('2d') : null, stars = [], W = 0, H = 0, DPR = 1;
  function sizeSky() {
    if (!sky || !ctx) return;
    DPR = Math.min(2, win.devicePixelRatio || 1);
    W = win.innerWidth; H = win.innerHeight;
    sky.width = Math.round(W * DPR); sky.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var n = Math.round(clamp(W * H / 5200, 90, 380));
    stars = [];
    for (var i = 0; i < n; i++) {
      var r = Math.random();
      stars.push({
        x: Math.random() * W, y: Math.random() * H, z: 0.25 + Math.random() * 0.9,
        p: Math.random() * 6.28, t: 0.5 + Math.random() * 1.6,
        c: r < 0.1 ? '255,217,160' : (r < 0.2 ? '77,255,184' : '226,231,255')
      });
    }
  }
  function drawSky(t) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var y = (s.y - state.y * s.z * 0.2) % H; if (y < 0) y += H;
      var a = reduce ? 0.6 : 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.t + s.p));
      ctx.fillStyle = 'rgba(' + s.c + ',' + (a * s.z).toFixed(3) + ')';
      var r = 0.5 + s.z * 1.1;
      ctx.fillRect(s.x, y, r, r);
    }
  }

  /* Solar scenes (CSS 3D). Tilt and orbit state are written as CSS variables in rAF. */
  var scenes = [], planetScene = null, state = { y: 0 }, last = 0;
  var io = ('IntersectionObserver' in win) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.target._scene) e.target._scene.vis = e.isIntersecting; });
  }, { rootMargin: '120px 0px' }) : null;

  $$('[data-scene]').forEach(function (el) {
    var sec = el.closest('section') || el.parentNode;
    var s = { el: el, sec: sec, cam: $('.cam', el), orbits: [], tx: -62, ty: 0, px: 0, py: 0, focus: -1, vis: true };
    $$('.orbit', el).forEach(function (o) {
      s.orbits.push({
        el: o, a: parseFloat(o.getAttribute('data-a0')) || 0, s: parseFloat(o.getAttribute('data-s')) || 0,
        R: parseFloat(o.style.getPropertyValue('--R')) || 0, lock: false
      });
    });
    el._scene = s;
    if (io) io.observe(el);
    sec.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      s.px = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      s.py = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
    }, { passive: true });
    var reset = function () { s.px = 0; s.py = 0; };
    sec.addEventListener('pointerleave', reset);
    sec.addEventListener('pointercancel', reset);
    if (el.getAttribute('data-focus') === 'planets') planetScene = s;
    scenes.push(s);
  });

  function stepScene(s, dt) {
    if (!s.vis) return;
    var sc = clamp(win.scrollY / Math.max(1, win.innerHeight), 0, 1);
    var ttx = s.focus >= 0 ? -30 : (-62 + sc * 22 - s.py * 12);
    var tty = s.focus >= 0 ? 0 : s.px * 18;
    s.tx += (ttx - s.tx) * 0.07;
    s.ty += (tty - s.ty) * 0.07;
    var st = s.el.style;
    st.setProperty('--tx', s.tx.toFixed(3));
    st.setProperty('--ty', s.ty.toFixed(3));
    for (var i = 0; i < s.orbits.length; i++) {
      var o = s.orbits[i];
      if (o.lock) {
        var tgt = Math.round(o.a / 360) * 360, d = tgt - o.a;
        o.a = Math.abs(d) < 0.05 ? tgt : o.a + d * 0.06;
      } else if (!reduce) {
        o.a = (o.a + o.s * dt) % 360;
      }
      o.el.style.setProperty('--a', o.a.toFixed(3));
    }
  }

  function frame(t) {
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    state.y = win.scrollY;
    var nowScrolled = state.y > 12;
    if (topBar && topBar.classList.contains('scrolled') !== nowScrolled) topBar.classList.toggle('scrolled', nowScrolled);
    if (ctx && !(reduce && stars.length && frame.drawn)) { drawSky(t); frame.drawn = true; }
    for (var i = 0; i < scenes.length; i++) stepScene(scenes[i], dt);
    if (!doc.hidden) win.requestAnimationFrame(frame);
    else last = 0;
  }
  sizeSky();
  win.addEventListener('resize', sizeSky);
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) { last = 0; win.requestAnimationFrame(frame); } });
  win.requestAnimationFrame(frame);

  /* Planets page: click a planet, the camera flies, the data panel updates */
  var empty = { name: 'Choose a planet', diam: '—', day: '—', moons: '—', fact: 'Pick a planet in the model or from the list. The camera flies in and the orbit holds still while you look.' };
  function fillPanel(src) {
    if (!src) { setText('p-name', empty.name); setText('p-diam', empty.diam); setText('p-day', empty.day); setText('p-moons', empty.moons); setText('p-fact', empty.fact); return; }
    setText('p-name', src.getAttribute('data-name'));
    setText('p-diam', src.getAttribute('data-diam'));
    setText('p-day', src.getAttribute('data-day'));
    setText('p-moons', src.getAttribute('data-moons'));
    setText('p-fact', src.getAttribute('data-fact'));
  }
  function choose(i) {
    if (!planetScene) return;
    var next = planetScene.focus === i ? -1 : i;
    planetScene.focus = next;
    planetScene.orbits.forEach(function (o, k) { o.lock = (k === next); });
    $$('[data-planet]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(parseInt(b.getAttribute('data-planet'), 10) === next));
    });
    var u = planetScene.el.offsetWidth / 720;
    planetScene.cam.style.transform = next >= 0
      ? 'translate3d(' + (-planetScene.orbits[next].R * u).toFixed(1) + 'px,0,' + (340 * u).toFixed(1) + 'px)'
      : '';
    var src = next >= 0 ? $('.pick[data-planet="' + next + '"]') : null;
    fillPanel(src);
    setText('p-live', src ? (src.getAttribute('data-name') + ' is in view. Orbit held.') : 'Orbit released. Full model in view.');
  }
  $$('[data-planet]').forEach(function (b) {
    b.addEventListener('click', function () { choose(parseInt(b.getAttribute('data-planet'), 10)); });
  });
  var resetBtn = $('[data-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () { if (planetScene && planetScene.focus >= 0) choose(planetScene.focus); });
  if (planetScene) fillPanel(null);

  /* Shows page: curved seat map under the dome, ticket total */
  var bowl = $('.bowl');
  if (bowl) {
    var shows = [
      { name: 'Deep Sky Tuesday', time: '19:00' },
      { name: 'Starfield Live', time: '20:30' },
      { name: 'Telescope Friday', time: '22:00' }
    ];
    var rowsDef = [{ R: 150, n: 9, price: 22, id: 'A' }, { R: 196, n: 11, price: 22, id: 'B' }, { R: 242, n: 13, price: 16, id: 'C' }, { R: 288, n: 15, price: 16, id: 'D' }, { R: 334, n: 17, price: 12, id: 'E' }];
    var MAX = 8, showIdx = 1, chosen = {}, order = [];
    var ORIGIN_X = 320, ORIGIN_Y = 372, SPAN = 62 * Math.PI / 180;
    function isTaken(r, i) { return ((r * 17 + i * 11 + showIdx * 7) % 6) === 0 || (r === 4 && (i === 0 || i === 16 && showIdx === 0)); }
    function seatKey(r, i) { return rowsDef[r].id + (i + 1); }
    function totalPrice() {
      var t = 0; order.forEach(function (k) { t += chosen[k].price; }); return t;
    }
    function renderTicket() {
      var n = order.length, t = totalPrice();
      setText('seat-total', '€' + t);
      setText('seat-count', n === 0 ? 'No seats yet' : (n + (n === 1 ? ' seat' : ' seats')));
      var list = doc.getElementById('seat-list');
      if (list) {
        list.innerHTML = '';
        order.forEach(function (k) {
          var c = doc.createElement('span'); c.textContent = k + ' · €' + chosen[k].price; list.appendChild(c);
        });
        if (!n) { var e = doc.createElement('span'); e.style.background = 'transparent'; e.style.color = '#aab2e6'; e.textContent = 'Tap seats on the dome'; list.appendChild(e); }
      }
      var fld = doc.getElementById('seat-field'); if (fld) fld.value = order.join(', ');
      setText('seat-live', n ? (n + (n === 1 ? ' seat' : ' seats') + ' selected, total €' + t + '.') : 'Selection cleared.');
    }
    function build() {
      bowl.innerHTML = '';
      rowsDef.forEach(function (row, r) {
        var span = SPAN;
        for (var i = 0; i < row.n; i++) {
          var th = -span + (row.n > 1 ? i * (2 * span / (row.n - 1)) : 0);
          var x = ORIGIN_X + row.R * Math.sin(th), y = ORIGIN_Y - row.R * Math.cos(th);
          var b = doc.createElement('button');
          b.type = 'button';
          b.className = 'seat';
          var key = seatKey(r, i);
          var taken = isTaken(r, i);
          b.style.transform = 'translate3d(' + (x - 15).toFixed(1) + 'px,' + (y - 13).toFixed(1) + 'px,0) rotate(' + (th * 180 / Math.PI).toFixed(2) + 'deg)';
          b.setAttribute('data-key', key);
          b.setAttribute('aria-label', 'Row ' + row.id + ', seat ' + (i + 1) + ', €' + row.price + (taken ? ', taken' : ', available'));
          if (taken) { b.disabled = true; b.setAttribute('aria-pressed', 'false'); }
          else { b.setAttribute('aria-pressed', String(!!chosen[key])); }
          bowl.appendChild(b);
        }
        var lab = doc.createElement('span');
        lab.className = 'rowlab';
        var lt = -SPAN - 0.12, lr = row.R + 26;
        lab.textContent = row.id;
        lab.style.left = (ORIGIN_X + lr * Math.sin(lt) - 6).toFixed(1) + 'px';
        lab.style.top = (ORIGIN_Y - lr * Math.cos(lt) - 6).toFixed(1) + 'px';
        bowl.appendChild(lab);
      });
    }
    bowl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.seat') : null;
      if (!b || b.disabled) return;
      var key = b.getAttribute('data-key');
      var r = rowsDef.findIndex(function (row) { return row.id === key.charAt(0); });
      if (chosen[key]) {
        delete chosen[key];
        order = order.filter(function (k) { return k !== key; });
        b.setAttribute('aria-pressed', 'false');
      } else {
        if (order.length >= MAX) { setText('seat-live', 'Online limit is 8 seats. Call the desk for larger groups.'); return; }
        chosen[key] = { price: rowsDef[r].price };
        order.push(key);
        b.setAttribute('aria-pressed', 'true');
      }
      renderTicket();
    });
    $$('[data-show]').forEach(function (c) {
      c.addEventListener('click', function () {
        showIdx = parseInt(c.getAttribute('data-show'), 10);
        $$('[data-show]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        chosen = {}; order = [];
        build(); renderTicket();
        setText('seat-live', shows[showIdx].name + ' at ' + shows[showIdx].time + ' selected. Seats reset.');
      });
    });
    var clearBtn = doc.getElementById('seat-clear');
    if (clearBtn) clearBtn.addEventListener('click', function () { chosen = {}; order = []; build(); renderTicket(); });
    build(); renderTicket();
  }

  /* Visit page: tabs, accordion, copy, countdown, dome dots */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        var p = doc.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          select(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true);
        }
      });
    });
  });
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', String(!open));
      var p = doc.getElementById(q.getAttribute('aria-controls'));
      if (p) p.hidden = open;
    });
  });
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var out = doc.getElementById(b.getAttribute('data-out'));
      var say = function (ok) { if (out) out.textContent = ok ? 'Address copied' : 'Copy blocked. Select the address instead.'; };
      try { navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () { say(true); }, function () { say(false); }); }
      catch (e) { say(false); }
    });
  });
  var clockEl = doc.getElementById('clock'), nextEl = doc.getElementById('next-show');
  var showTimes = [[19, 0], [20, 30], [22, 0]];
  function tickClock() {
    var now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
    if (clockEl) clockEl.textContent = (now.getHours() < 10 ? '0' : '') + now.getHours() + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    if (nextEl) {
      var best = null;
      showTimes.forEach(function (t) { var d = t[0] * 60 + t[1] - mins; if (d > 0 && (best === null || d < best)) best = d; });
      nextEl.textContent = best === null ? 'Next show tomorrow 19:00' : 'Next show in ' + Math.floor(best / 60) + ' h ' + (best % 60) + ' min';
    }
  }
  if (clockEl || nextEl) { tickClock(); setInterval(tickClock, 15000); }

  var globe = $('.dome3d');
  if (globe) {
    var R = globe.parentNode.offsetWidth / 2 || 200;
    for (var k = 0; k < 26; k++) {
      var d = doc.createElement('i');
      d.className = 'star3';
      var lon = (k * 137.508) % 360, lat = Math.asin(((k * 0.618034) % 1) * 1.6 - 0.8) * 180 / Math.PI;
      d.style.transform = 'rotateY(' + lon.toFixed(1) + 'deg) rotateX(' + lat.toFixed(1) + 'deg) translateZ(' + R.toFixed(0) + 'px)';
      d.style.opacity = (0.45 + ((k * 37) % 55) / 100).toFixed(2);
      globe.appendChild(d);
    }
  }

  /* Home: distance bars grow once in view */
  var bars = $$('#dist .bar');
  if (bars.length && 'IntersectionObserver' in win) {
    var bio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { bars.forEach(function (b) { b.classList.add('go'); }); bio.disconnect(); } });
    }, { threshold: 0.3 });
    bio.observe(doc.getElementById('dist'));
  } else { bars.forEach(function (b) { b.classList.add('go'); }); }
})();
