/* Foundry Homes - fictional concept. Vanilla JS, no libraries. */
(function () {
  'use strict';

  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var D2R = Math.PI / 180;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var norm = function (v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  // same sign conventions as CSS rotateX / rotateY
  var rotY = function (v, a) { var c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
  var rotX = function (v, a) { var c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
  var eur = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  var num = new Intl.NumberFormat('en-GB');
  var el = function (tag, cls) { var e = document.createElement(tag || 'div'); if (cls) e.className = cls; return e; };

  /* ---------- mobile menu ---------- */
  (function menu() {
    var burger = $('.burger'), nav = $('#menu');
    if (!burger || !nav) return;
    var set = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('open', open);
    };
    burger.addEventListener('click', function () { set(burger.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); burger.focus(); } });
  })();

  /* ---------- house model ---------- */
  // Units are CSS px. Footprint 260 x 200, walls 170 high, gable roof 110 high.
  var W = 260, DP = 200, H = 170, RH = 110, HH = H / 2, HD = DP / 2, HW = W / 2, OV = 14;
  var PHI = Math.atan2(RH, HD), PHIDEG = PHI / D2R, SL = Math.hypot(RH, HD);
  var K = 168 / (W * DP); // scale so the rooms add up to 168 m2
  var ROOMS = [
    { id: 'kitchen', name: 'Kitchen', x0: -130, x1: -30, z0: -100, z1: -30, note: 'Morning sun over the sink. The island seats four and the hob is induction.' },
    { id: 'dining', name: 'Dining room', x0: -30, x1: 50, z0: -100, z1: -30, note: 'Seats eight. The west window opens onto the garden terrace.' },
    { id: 'study', name: 'Study', x0: 50, x1: 130, z0: -100, z1: -30, note: 'Quiet north-facing room with built-in shelves and fibre cabling.' },
    { id: 'living', name: 'Living room', x0: -130, x1: 0, z0: -30, z1: 40, note: 'Largest room. Fireplace on the back wall, lit windows until 10 pm.' },
    { id: 'hall', name: 'Hall', x0: 0, x1: 50, z0: -30, z1: 40, note: 'Coat store and the link between living room and bathroom.' },
    { id: 'bath', name: 'Bathroom', x0: 50, x1: 130, z0: -30, z1: 40, note: 'Walk-in shower, heated oak floor and a laundry cupboard.' },
    { id: 'main', name: 'Main bedroom', x0: -130, x1: -30, z0: 40, z1: 100, note: 'Faces the garden. Wardrobe wall and a reading window.' },
    { id: 'bed2', name: 'Bedroom 2', x0: -30, x1: 50, z0: 40, z1: 100, note: 'Faces the lane. Room for a desk and a double bed.' },
    { id: 'bed3', name: 'Bedroom 3', x0: 50, x1: 130, z0: 40, z1: 100, note: 'Smallest bedroom, ideal for a nursery or guest room.' }
  ];
  ROOMS.forEach(function (r) {
    r.m2 = Math.round((r.x1 - r.x0) * (r.z1 - r.z0) * K * 10) / 10;
    r.cx = (r.x0 + r.x1) / 2; r.cz = (r.z0 + r.z1) / 2;
    r.w = r.x1 - r.x0; r.d = r.z1 - r.z0;
  });

  var DAY_L = norm([0.55, -0.6, 0.58]);
  var NIGHT_L = norm([-0.5, -0.35, -0.8]);

  function buildHouse(rig, faces, rooms) {
    var F = function (parent, cls, w, h, tf, n, store) {
      var e = el('div', 'f ' + cls);
      e.style.width = w + 'px'; e.style.height = h + 'px';
      e.style.marginLeft = (-w / 2) + 'px'; e.style.marginTop = (-h / 2) + 'px';
      e.style.transform = tf;
      parent.appendChild(e);
      if (store && n) faces.push({ el: e, n: n });
      return e;
    };
    var roof = el('div', 'g roof');
    rig.appendChild(roof);

    // walls: plane transform = rotation then translateZ to the wall, then the in-plane offset (u, v)
    var planes = {
      front: { w: W, t: 'translateZ(' + HD + 'px)', d: HD + 1, n: [0, 0, 1] },
      back: { w: W, t: 'rotateY(180deg) translateZ(' + HD + 'px)', d: HD + 1, n: [0, 0, -1], rot: 'rotateY(180deg)' },
      right: { w: DP, t: 'rotateY(90deg) translateZ(' + HW + 'px)', d: HW + 1, n: [1, 0, 0], rot: 'rotateY(90deg)' },
      left: { w: DP, t: 'rotateY(-90deg) translateZ(' + HW + 'px)', d: HW + 1, n: [-1, 0, 0], rot: 'rotateY(-90deg)' }
    };
    Object.keys(planes).forEach(function (k) {
      var p = planes[k];
      F(rig, 'wall', p.w, H, p.t, p.n, true);
    });
    F(rig, 'floor', W, DP, 'rotateX(-90deg) translateZ(' + HH + 'px)', [0, 1, 0], true);

    // windows and door, one px proud of the wall
    var winAt = function (plane, u, v, w, h, cls) {
      var pl = planes[plane];
      var tf = (pl.rot ? pl.rot + ' ' : '') + 'translateZ(' + pl.d + 'px) translate3d(' + u + 'px,' + v + 'px,0)';
      F(rig, cls || 'win', w, h, tf, pl.n, true);
    };
    winAt('front', -95, -20, 38, 50); winAt('front', 52, -20, 38, 50);
    winAt('back', -82, -20, 38, 50); winAt('back', 0, -20, 38, 50); winAt('back', 82, -20, 38, 50);
    winAt('right', -48, -20, 36, 50); winAt('right', 48, -20, 36, 50);
    winAt('left', -48, -20, 36, 50); winAt('left', 48, -20, 36, 50);
    winAt('front', -40, 45, 38, 80, 'door');

    // gable ends: triangles on the wall tops, leaf faces with clip-path
    var gy = -(HH + RH / 2);
    F(roof, 'gable', DP, RH, 'translate3d(' + HW + 'px,' + gy + 'px,0) rotateY(90deg)', [1, 0, 0], true);
    F(roof, 'gable', DP, RH, 'translate3d(' + (-HW) + 'px,' + gy + 'px,0) rotateY(-90deg)', [-1, 0, 0], true);

    // two sloped roof slabs (rotateX of the slope angle), overhang on the width
    var yc = -(HH + RH / 2);
    F(roof, 'roofc', W + 2 * OV, SL + 6, 'translate3d(0px,' + yc + 'px,' + (HD / 2) + 'px) rotateX(' + (90 - PHIDEG) + 'deg)',
      [0, -Math.cos(PHI), Math.sin(PHI)], true);
    F(roof, 'roofc', W + 2 * OV, SL + 6, 'translate3d(0px,' + yc + 'px,' + (-HD / 2) + 'px) rotateX(' + (PHIDEG - 90) + 'deg)',
      [0, -Math.cos(PHI), -Math.sin(PHI)], true);
    // copper ridge cap
    F(roof, 'trim', W + 2 * OV, 9, 'translate3d(0px,' + (-(HH + RH)) + 'px,0px) rotateX(90deg)', [0, -1, 0], true);

    // chimney: a box on the back slope
    var cx = 56, cz = -40, cw = 24, ch = 105, cy = -172;
    F(roof, 'chim', cw, ch, 'translate3d(' + cx + 'px,' + cy + 'px,' + (cz + cw / 2) + 'px)', [0, 0, 1], true);
    F(roof, 'chim', cw, ch, 'translate3d(' + cx + 'px,' + cy + 'px,' + (cz - cw / 2) + 'px) rotateY(180deg)', [0, 0, -1], true);
    F(roof, 'chim', cw, ch, 'translate3d(' + (cx + cw / 2) + 'px,' + cy + 'px,' + cz + 'px) rotateY(90deg)', [1, 0, 0], true);
    F(roof, 'chim', cw, ch, 'translate3d(' + (cx - cw / 2) + 'px,' + cy + 'px,' + cz + 'px) rotateY(-90deg)', [-1, 0, 0], true);
    F(roof, 'chim', cw, cw, 'translate3d(' + cx + 'px,' + (cy - ch / 2) + 'px,' + cz + 'px) rotateX(90deg)', [0, -1, 0], true);

    // rooms: floor tiles just above the slab, toggled in the cutaway
    ROOMS.forEach(function (r, i) {
      var tf = 'rotateX(-90deg) translateZ(' + (HH - 1) + 'px) translate3d(' + r.cx + 'px,' + (-r.cz) + 'px,0)';
      var e = F(rig, 'room', r.w - 4, r.d - 4, tf, null, false);
      rooms[i] = e;
    });
    return roof;
  }

  /* ---------- viewer ---------- */
  function Viewer(root) {
    var faces = [], rooms = [];
    var st = { yaw: 24, yawT: 24, vel: 0, tilt: -16, tiltT: -16, lift: 0, liftT: 0, nm: 0, nmT: 0,
      plan: false, night: false, room: -1, drag: false, lastX: 0, vis: true, run: false, lastT: 0, idleAt: 0, lastInput: 0 };
    var scope = root.closest('[data-scope]') || root.parentNode;
    var autoSpin = !RM && root.hasAttribute('data-auto');
    var mini = root.getAttribute('data-house') === 'mini';

    // scaffolding
    var skyn = el('div', 'skyn'), stars = el('div', 'stars'), sun = el('div', 'sun'), moon = el('div', 'moon'), ground = el('div', 'ground');
    for (var i = 0; i < 26; i++) {
      var s = el('i'); s.style.left = (Math.random() * 100) + '%'; s.style.top = (Math.random() * 62) + '%';
      s.style.opacity = (0.3 + Math.random() * 0.7).toFixed(2); stars.appendChild(s);
    }
    var stage = el('div', 'stage');
    stage.tabIndex = 0;
    stage.setAttribute('role', 'application');
    stage.setAttribute('aria-label', root.getAttribute('data-label') || '3D model of the house. Drag, swipe or use the arrow keys to turn it.');
    var wrap = el('div', 'wrap3d');
    var rig = el('div', 'g rig');
    wrap.appendChild(rig); stage.appendChild(wrap);
    root.insertBefore(stage, root.firstChild);
    root.insertBefore(ground, stage);
    root.insertBefore(moon, ground); root.insertBefore(sun, moon); root.insertBefore(stars, sun); root.insertBefore(skyn, stars);
    var roof = buildHouse(rig, faces, rooms);
    root.classList.add('viewer-ready');

    var readout = root.querySelector('[data-readout]');
    var labels = $$('.lab', root);

    function describe() {
      if (!readout) return;
      var r = st.room >= 0 ? ROOMS[st.room] : null;
      readout.innerHTML = r
        ? '<b>' + r.name + ' · ' + r.m2 + ' m²</b>' + r.note
        : '<b>Maple Lane 14 · 168 m²</b>' + (st.plan ? 'Floor plan. Pick a room to light it up.' : 'Drag or swipe to turn the house. Pick a room to see it.');
    }

    function kick() {
      if (!st.run && st.vis) { st.run = true; st.lastT = 0; requestAnimationFrame(frame); }
    }

    function frame(t) {
      if (!st.vis) { st.run = false; st.lastT = 0; return; }
      var dt = st.lastT ? Math.min(40, t - st.lastT) : 16.7;
      st.lastT = t;
      if (!st.drag) {
        st.yawT += st.vel; st.vel *= 0.92; if (Math.abs(st.vel) < 0.002) st.vel = 0;
        if (autoSpin && t - st.idleAt > 2600) st.yawT += 0.045 * dt;
      }
      var k = 1 - Math.pow(1 - 0.14, dt / 16.7);
      st.yaw = lerp(st.yaw, st.yawT, k);
      st.tilt = lerp(st.tilt, st.tiltT, k);
      st.lift = lerp(st.lift, st.liftT, k);
      st.nm = lerp(st.nm, st.nmT, k);
      if (Math.abs(st.nm - st.nmT) < 0.001) st.nm = st.nmT;
      if (Math.abs(st.lift - st.liftT) < 0.001) st.lift = st.liftT;
      if (Math.abs(st.tilt - st.tiltT) < 0.01) st.tilt = st.tiltT;

      rig.style.setProperty('--yaw', st.yaw.toFixed(2) + 'deg');
      rig.style.setProperty('--tilt', st.tilt.toFixed(2) + 'deg');
      roof.style.transform = 'translate3d(0,' + (-st.lift * 96).toFixed(1) + 'px,0)';
      skyn.style.opacity = st.nm.toFixed(3);
      stars.style.opacity = st.nm.toFixed(3);
      sun.style.opacity = (1 - st.nm).toFixed(3);
      moon.style.opacity = st.nm.toFixed(3);

      // shade every face by how much it turns away from the light
      var Lv = norm([
        lerp(DAY_L[0], NIGHT_L[0], st.nm), lerp(DAY_L[1], NIGHT_L[1], st.nm), lerp(DAY_L[2], NIGHT_L[2], st.nm)]);
      var yr = st.yaw * D2R, tr = st.tilt * D2R;
      for (var i = 0; i < faces.length; i++) {
        var f = faces[i];
        var v = rotX(rotY(f.n, yr), tr);
        var b = Math.max(0, dot(v, Lv));
        var sh = lerp(0.04 + 0.45 * (1 - b), 0.55 + 0.4 * (1 - b), st.nm);
        f.el.style.setProperty('--sh', sh.toFixed(3));
      }
      ground.style.setProperty('--sx', (-Lv[0] * 80).toFixed(1) + 'px');
      ground.style.setProperty('--sy', (10 - Lv[1] * 4).toFixed(1) + 'px');

      var settled = !st.drag && !st.vel && !autoSpin &&
        Math.abs(st.yawT - st.yaw) < 0.02 && st.tilt === st.tiltT && st.lift === st.liftT && st.nm === st.nmT;
      if (!settled || (autoSpin && !st.drag)) requestAnimationFrame(frame);
      else { st.run = false; st.lastT = 0; }
    }

    function turn(d) { st.yawT += d; st.vel = 0; st.idleAt = performance.now(); kick(); }

    function setPlan(on) {
      st.plan = on; st.liftT = on ? 1 : 0; st.tiltT = on ? -64 : -16;
      root.classList.toggle('plan', on);
      labels.forEach(function (l) { l.classList.toggle('p-hide', on); });
      $$('[data-toggle="plan"]', scope).forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
      describe(); kick();
    }
    function setNight(on) {
      st.night = on; st.nmT = on ? 1 : 0;
      root.classList.toggle('night', on);
      $$('[data-toggle="night"]', scope).forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
      kick();
    }
    function setRoom(i) {
      st.room = (st.room === i) ? -1 : i;
      rooms.forEach(function (e, j) { e.classList.toggle('on', j === st.room); });
      $$('[data-room]', scope).forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-room')) === st.room)); });
      if (st.room >= 0 && !st.plan) setPlan(true);
      describe();
      kick();
    }

    // pointer drag: horizontal turns the house, vertical is left to the page (touch-action: pan-y)
    stage.addEventListener('pointerdown', function (e) {
      st.drag = true; st.vel = 0; st.lastX = e.clientX; st.idleAt = performance.now();
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      kick();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!st.drag) return;
      var dx = e.clientX - st.lastX; st.lastX = e.clientX;
      st.yawT += dx * 0.42; st.vel = dx * 0.42; st.idleAt = performance.now();
      kick();
    });
    var end = function () { st.drag = false; st.idleAt = performance.now(); kick(); };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-18); }
      if (e.key === 'ArrowRight') { e.preventDefault(); turn(18); }
    });

    // page-level controls inside the same scope
    $$('[data-act]', scope).forEach(function (b) {
      b.addEventListener('click', function () { turn(b.getAttribute('data-act') === 'left' ? -45 : 45); });
    });
    $$('[data-toggle="night"]', scope).forEach(function (b) {
      b.addEventListener('click', function () { setNight(!st.night); });
    });
    $$('[data-toggle="plan"]', scope).forEach(function (b) {
      b.addEventListener('click', function () { setPlan(!st.plan); });
    });
    $$('[data-room]', scope).forEach(function (b) {
      b.addEventListener('click', function () { setRoom(Number(b.getAttribute('data-room'))); });
    });
    var list = $('[data-rooms]', scope);
    if (list) {
      ROOMS.forEach(function (r, i) {
        var li = el('li'), b = el('button');
        b.type = 'button'; b.setAttribute('data-room', String(i)); b.setAttribute('aria-pressed', 'false');
        b.innerHTML = '<b>' + r.name + '</b><small>' + r.m2 + ' m²</small>';
        li.appendChild(b); list.appendChild(li);
        b.addEventListener('click', function () { setRoom(i); });
      });
    }

    // only animate while on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        st.vis = entries[0].isIntersecting;
        if (st.vis) kick();
      }).observe(root);
    }

    describe();
    st.idleAt = performance.now();
    kick();
    return { setPlan: setPlan, setNight: setNight, setRoom: setRoom };
  }

  $$('[data-house]').forEach(function (root) { try { Viewer(root); } catch (err) { /* keep page usable */ } });

  /* ---------- listings ---------- */
  var HOMES = [
    { name: 'Maple Lane 14', town: 'Ashgrove North', price: 480000, beds: 4, baths: 2, type: 'House', m2: 168, year: 2019, tint: '#dce9f2' },
    { name: 'Quarry Row 3', town: 'Old Quarry', price: 365000, beds: 3, baths: 1, type: 'Bungalow', m2: 131, year: 1987, tint: '#ece3d4' },
    { name: 'Linden Court 2', town: 'Linden Hill', price: 612000, beds: 4, baths: 3, type: 'House', m2: 214, year: 2023, tint: '#d7e2ea' },
    { name: 'Mill Yard 5', town: 'Mill District', price: 292000, beds: 2, baths: 1, type: 'Townhouse', m2: 96, year: 2011, tint: '#e4ebe2' },
    { name: 'Harbour Flats 12', town: 'Harbour', price: 255000, beds: 1, baths: 1, type: 'Apartment', m2: 62, year: 2016, tint: '#dfe6ee' },
    { name: 'Cedar Close 8', town: 'Ashgrove South', price: 428000, beds: 3, baths: 2, type: 'Townhouse', m2: 142, year: 2008, tint: '#ebe4da' },
    { name: 'Orchard Way 1', town: 'Orchard Bank', price: 735000, beds: 5, baths: 3, type: 'House', m2: 260, year: 2021, tint: '#dbe6e3' },
    { name: 'Station Road 40', town: 'Ashgrove Central', price: 318000, beds: 2, baths: 2, type: 'Apartment', m2: 88, year: 2014, tint: '#e2e7ef' },
    { name: 'Kiln Lane 7', town: 'Old Quarry', price: 398000, beds: 3, baths: 2, type: 'House', m2: 150, year: 2002, tint: '#eee5d9' },
    { name: 'Fern Court 4', town: 'Linden Hill', price: 289000, beds: 2, baths: 1, type: 'Bungalow', m2: 104, year: 1994, tint: '#e3ebe6' }
  ];

  function homeArt(h) {
    var roof = '#3f4f5c', wall = '#fbf8f3', win = '#9fc0d6', door = '#c87f4a', sky = h.tint, ground = '#cfd8c9';
    var body;
    if (h.type === 'Apartment') {
      body = '<rect x="92" y="70" width="216" height="162" fill="' + wall + '"/>' +
        [0, 1, 2].map(function (r) { return [0, 1, 2, 3].map(function (c) { return '<rect x="' + (110 + c * 50) + '" y="' + (88 + r * 48) + '" width="30" height="30" fill="' + win + '"/>'; }).join(''); }).join('');
      body += '<rect x="186" y="200" width="28" height="32" fill="' + door + '"/>';
    } else if (h.type === 'Bungalow') {
      body = '<path d="M80 232V150L200 110 320 150V232Z" fill="' + wall + '"/><path d="M68 156L200 104 332 156" fill="none" stroke="' + roof + '" stroke-width="14" stroke-linejoin="round"/>' +
        '<rect x="110" y="170" width="38" height="36" fill="' + win + '"/><rect x="252" y="170" width="38" height="36" fill="' + win + '"/><rect x="186" y="186" width="28" height="46" fill="' + door + '"/>';
    } else if (h.type === 'Townhouse') {
      body = '<path d="M130 232V60L200 36 270 60V232Z" fill="' + wall + '"/><path d="M118 70L200 34 282 70" fill="none" stroke="' + roof + '" stroke-width="12" stroke-linejoin="round"/>' +
        '<rect x="152" y="98" width="28" height="34" fill="' + win + '"/><rect x="220" y="98" width="28" height="34" fill="' + win + '"/><rect x="152" y="160" width="28" height="34" fill="' + win + '"/><rect x="220" y="160" width="28" height="34" fill="' + win + '"/><rect x="186" y="196" width="28" height="36" fill="' + door + '"/>';
    } else {
      body = '<path d="M90 232V132L200 60 310 132V232Z" fill="' + wall + '"/><path d="M76 138L200 56 324 138" fill="none" stroke="' + roof + '" stroke-width="14" stroke-linejoin="round"/>' +
        '<rect x="112" y="156" width="36" height="40" fill="' + win + '"/><rect x="252" y="156" width="36" height="40" fill="' + win + '"/><rect x="186" y="170" width="28" height="62" fill="' + door + '"/><rect x="196" y="92" width="16" height="30" fill="' + door + '"/>';
    }
    return '<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="260" fill="' + sky + '"/><rect y="232" width="400" height="28" fill="' + ground + '"/>' + body + '</svg>';
  }

  var listRoot = $('[data-listings]');
  if (listRoot) {
    var fPrice = $('#f-price'), fType = $('#f-type'), fSort = $('#f-sort'), grid = $('[data-grid]'), out = $('[data-count-out]'), empty = $('[data-empty]');
    var minBeds = 0, favs = [];
    try { favs = JSON.parse(localStorage.getItem('foundry-favs') || '[]') || []; } catch (e) { favs = []; }
    var saveFavs = function () { try { localStorage.setItem('foundry-favs', JSON.stringify(favs)); } catch (e) { /* private mode */ } };
    var fill = function (inp) { var p = (inp.value - inp.min) / (inp.max - inp.min) * 100; inp.style.setProperty('--fill', p + '%'); };

    var render = function () {
      var max = Number(fPrice.value), type = fType.value, sort = fSort.value;
      var list = HOMES.filter(function (h) {
        return h.price <= max && h.beds >= minBeds && (type === 'Any' || h.type === type);
      });
      list.sort(function (a, b) {
        if (sort === 'price-asc') return a.price - b.price;
        if (sort === 'price-desc') return b.price - a.price;
        if (sort === 'area') return b.m2 - a.m2;
        return b.year - a.year;
      });
      grid.innerHTML = '';
      list.forEach(function (h, i) {
        var id = HOMES.indexOf(h);
        var on = favs.indexOf(id) > -1;
        var a = el('article', 'lcard');
        a.style.animation = 'fIn .6s ' + (i * 0.06) + 's var(--ease) backwards';
        a.innerHTML = '<span class="badge">' + h.type + '</span>' +
          '<button class="fav" type="button" aria-pressed="' + on + '" aria-label="Save ' + h.name + '"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 12c-2.3 4.6-9.3 9-9.3 9z"/></svg></button>' +
          '<div class="art" aria-hidden="true">' + homeArt(h) + '</div>' +
          '<div class="body"><p class="price num">' + eur.format(h.price) + '</p>' +
          '<h3><a class="lk" href="property.html" style="color:inherit;text-decoration:none">' + h.name + '</a></h3>' +
          '<p class="loc">' + h.town + ' · ' + h.m2 + ' m²</p>' +
          '<ul class="tags"><li>' + h.beds + ' beds</li><li>' + h.baths + ' baths</li><li>Built ' + h.year + '</li></ul></div>';
        var lk = a.querySelector('.lk');
        lk.insertAdjacentHTML('afterend', '');
        var fav = a.querySelector('.fav');
        fav.addEventListener('click', function () {
          var k = favs.indexOf(id);
          if (k > -1) favs.splice(k, 1); else favs.push(id);
          fav.setAttribute('aria-pressed', String(favs.indexOf(id) > -1));
          saveFavs();
          var c = $('[data-favs]'); if (c) c.textContent = favs.length;
        });
        grid.appendChild(a);
      });
      out.textContent = 'Showing ' + list.length + ' of ' + HOMES.length + ' homes';
      empty.classList.toggle('show', list.length === 0);
    };

    fPrice.addEventListener('input', function () {
      fill(fPrice);
      $('[data-price-out]').textContent = 'Up to ' + eur.format(Number(fPrice.value));
      render();
    });
    fType.addEventListener('change', render);
    fSort.addEventListener('change', render);
    $$('[data-beds]').forEach(function (b) {
      b.addEventListener('click', function () {
        minBeds = Number(b.getAttribute('data-beds'));
        $$('[data-beds]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        render();
      });
    });
    $('[data-reset]') && $('[data-reset]').addEventListener('click', function () {
      fPrice.value = fPrice.max; fill(fPrice); $('[data-price-out]').textContent = 'Up to ' + eur.format(Number(fPrice.max));
      fType.value = 'Any'; minBeds = 0;
      $$('[data-beds]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-beds') === '0')); });
      render();
    });
    fill(fPrice);
    var fc = $('[data-favs]'); if (fc) fc.textContent = favs.length;
    render();
  }

  /* ---------- mortgage ---------- */
  var calcRoot = $('[data-calc]');
  if (calcRoot) {
    var inp = { price: $('#m-price'), dep: $('#m-dep'), rate: $('#m-rate') };
    var st = { price: 480000, dep: 20, rate: 4.25, term: 30, pay: 0, payT: 0, pr: 50, prT: 50, bal: [] };
    var termBtns = $$('[data-term]', calcRoot);
    var out = { price: $('[data-o="price"]'), dep: $('[data-o="dep"]'), rate: $('[data-o="rate"]'), pay: $('[data-pay]'),
      loan: $('[data-loan]'), int: $('[data-int]'), total: $('[data-total]'), prBar: $('[data-bar-pr]'), inBar: $('[data-bar-in]'), prLbl: $('[data-pr-pct]'), amort: $('[data-amort]') };
    var raf = 0, lastT = 0;

    var compute = function () {
      var loan = st.price * (1 - st.dep / 100);
      var r = st.rate / 1200, n = st.term * 12;
      var pmt = r > 0 ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
      var total = pmt * n, interest = total - loan;
      // balance at the end of each year, for the amortisation bars
      var bal = loan, arr = [loan];
      for (var y = 0; y < st.term; y++) {
        for (var m = 0; m < 12; m++) { bal = bal - (pmt - bal * r); }
        arr.push(Math.max(0, bal));
      }
      return { loan: loan, pmt: pmt, total: total, interest: interest, bal: arr };
    };
    var target = function () { return compute(); };

    var paint = function (c) {
      var pct = Math.round(c.loan / c.total * 100);
      out.prBar.style.width = st.pr.toFixed(2) + '%';
      out.inBar.style.width = (100 - st.pr).toFixed(2) + '%';
      out.prLbl.textContent = Math.round(st.pr) + '% principal';
      out.pay.textContent = eur.format(Math.round(st.pay));
      out.loan.textContent = eur.format(Math.round(c.loan));
      out.int.textContent = eur.format(Math.round(c.interest));
      out.total.textContent = eur.format(Math.round(c.total));
      out.price.textContent = eur.format(st.price);
      out.dep.textContent = st.dep + '% · ' + eur.format(Math.round(st.price * st.dep / 100));
      out.rate.textContent = st.rate.toFixed(2) + '%';
      termBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-term')) === st.term)); });
      return pct;
    };
    var cur = null;
    var tick = function (t) {
      var dt = lastT ? Math.min(40, t - lastT) : 16.7; lastT = t;
      var k = 1 - Math.pow(1 - 0.16, dt / 16.7);
      st.pay = lerp(st.pay, cur.pmt, k);
      st.pr = lerp(st.pr, cur.loan / cur.total * 100, k);
      paint(cur);
      var done = Math.abs(st.pay - cur.pmt) < 0.5 && Math.abs(st.pr - cur.loan / cur.total * 100) < 0.05;
      if (done) { st.pay = cur.pmt; st.pr = cur.loan / cur.total * 100; paint(cur); raf = 0; lastT = 0; }
      else raf = requestAnimationFrame(tick);
    };
    var update = function () {
      cur = compute();
      // amortisation bars, one per year: remaining balance
      if (out.amort && out.amort.children.length !== cur.bal.length) {
        out.amort.innerHTML = '';
        cur.bal.forEach(function () { out.amort.appendChild(el('i')); });
      }
      if (out.amort) {
        Array.prototype.forEach.call(out.amort.children, function (bar, i) {
          bar.style.setProperty('--h', Math.max(2, cur.bal[i] / cur.loan * 100).toFixed(1) + '%');
        });
      }
      if (!raf) { lastT = 0; raf = requestAnimationFrame(tick); }
    };
    var sync = function () {
      st.price = Number(inp.price.value); st.dep = Number(inp.dep.value); st.rate = Number(inp.rate.value);
      [inp.price, inp.dep, inp.rate].forEach(function (i) {
        var p = (i.value - i.min) / (i.max - i.min) * 100; i.style.setProperty('--fill', p + '%');
      });
      update();
    };
    [inp.price, inp.dep, inp.rate].forEach(function (i) { i.addEventListener('input', sync); });
    termBtns.forEach(function (b) {
      b.addEventListener('click', function () { st.term = Number(b.getAttribute('data-term')); update(); });
    });
    st.pay = compute().pmt; st.pr = compute().loan / compute().total * 100;
    sync();
    if (RM) { st.pay = cur.pmt; st.pr = cur.loan / cur.total * 100; paint(cur); }
  }
})();
