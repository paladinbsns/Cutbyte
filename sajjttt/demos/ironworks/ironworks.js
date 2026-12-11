/* Ironworks concept: CSS 3D plates (hero stack + plate loader), programs filter, 1RM, tiers. Fictional. */
(function () {
  'use strict';
  var RM = false;
  try { RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { RM = false; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function store(fn) { try { return fn(); } catch (e) { return null; } }

  /* ---------- Header burger ---------- */
  var head = $('.top'), burger = $('.burger');
  if (burger && head) {
    burger.addEventListener('click', function () {
      var open = head.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('.links a').forEach(function (a) {
      a.addEventListener('click', function () { head.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* ---------- Plate geometry: thickness faked by stacked discs ---------- */
  var PL = {
    '25':   { c: '#ff3b2e', r: '#7d1912', t: 20,   R: 146, fs: 70, ink: '#0c0c0c' },
    '20':   { c: '#ffd400', r: '#8a7400', t: 18,   R: 142, fs: 62, ink: '#0c0c0c' },
    '15':   { c: '#f2f2f2', r: '#8a8a8a', t: 15.5, R: 138, fs: 56, ink: '#0c0c0c' },
    '10':   { c: '#8e8e8e', r: '#3a3a3a', t: 13,   R: 132, fs: 52, ink: '#0c0c0c' },
    '5':    { c: '#232323', r: '#000000', t: 10.5, R: 126, fs: 48, ink: '#f2f2f2' },
    '2.5':  { c: '#5c5c5c', r: '#232323', t: 9,    R: 122, fs: 42, ink: '#f2f2f2' },
    '1.25': { c: '#c9c9c9', r: '#777777', t: 8.5,  R: 120, fs: 36, ink: '#0c0c0c' }
  };
  var KGS = [25, 20, 15, 10, 5, 2.5, 1.25];

  function sizeDisc(d, R) {
    d.style.left = (-R) + 'px';
    d.style.top = (-R) + 'px';
    d.style.width = (2 * R) + 'px';
    d.style.height = (2 * R) + 'px';
  }

  /* One plate = anchor (preserve-3d) + 7 rim discs + 1 face disc, stacked along local Z */
  function makePlate(kg) {
    var p = PL[String(kg)], N = 8, T = p.t, R = p.R;
    var anc = el('div', 'anc');
    anc.dataset.plate = String(kg);
    for (var i = 0; i < N - 1; i++) {
      var d = el('div', 'disc rim');
      sizeDisc(d, R);
      d.style.setProperty('--r', p.r);
      d.style.transform = 'translateZ(' + (-T / 2 + i * T / (N - 1)).toFixed(2) + 'px)';
      anc.appendChild(d);
    }
    var f = el('div', 'disc face');
    sizeDisc(f, R);
    f.style.setProperty('--c', p.c);
    f.style.transform = 'translateZ(' + (T / 2).toFixed(2) + 'px)';
    var k = el('span', 'kg');
    k.innerHTML = String(kg) + '<small>kg</small>';
    k.style.color = p.ink;
    k.style.setProperty('--fs', p.fs + 'px');
    f.appendChild(k);
    anc.appendChild(f);
    return anc;
  }

  /* ---------- Home hero: plate tree that spins and spreads with scroll and pointer ---------- */
  var stack = $('#stack'), stackRig = $('#stackRig');
  if (stack && stackRig) {
    var list = [25, 25, 20, 15, 10, 10, 5, 2.5];
    var cum = [], total = 0;
    list.forEach(function (kg) { var T = PL[String(kg)].t + 3; cum.push(T); total += T; });
    var acc = -total / 2;
    list.forEach(function (kg, idx) {
      var T = cum[idx];
      var y = acc + T / 2;
      acc += T;
      var a = makePlate(kg);
      a.style.setProperty('--y', y.toFixed(1));
      a.style.setProperty('--k', (idx - (list.length - 1) / 2).toFixed(2));
      a.style.transform = 'translate3d(0,calc((var(--y) + var(--sp,0) * var(--k)) * 1px),0) rotateX(90deg)';
      stackRig.appendChild(a);
    });

    var hs = { rx: -14, ry: -24, sp: 6, px: 0, py: 0, on: false, raf: 0 };
    var hero = stack.closest('.hero') || stack;

    var heroTick = function (now) {
      var p = clamp(window.scrollY / (window.innerHeight * 1.4), 0, 1);
      var tRy = -24 + p * 420 + hs.px * 30 + (RM ? 0 : Math.sin(now / 2600) * 5);
      var tRx = -14 + hs.py * -12 - p * 10;
      var tSp = 6 + 46 * Math.sin(p * Math.PI);
      var k = RM ? 0.5 : 0.085;
      hs.rx += (tRx - hs.rx) * k;
      hs.ry += (tRy - hs.ry) * k;
      hs.sp += (tSp - hs.sp) * k;
      stack.style.setProperty('--rx', hs.rx.toFixed(2));
      stack.style.setProperty('--ry', hs.ry.toFixed(2));
      stack.style.setProperty('--sp', hs.sp.toFixed(2));
    };
    var heroLoop = function (now) {
      if (!hs.on) { hs.raf = 0; return; }
      heroTick(now);
      hs.raf = requestAnimationFrame(heroLoop);
    };
    var heroStart = function () { if (!hs.on) { hs.on = true; if (!hs.raf) hs.raf = requestAnimationFrame(heroLoop); } };
    var heroStop = function () { hs.on = false; };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (ents) {
        ents.forEach(function (e) { if (e.isIntersecting) heroStart(); else heroStop(); });
      }).observe(hero);
    } else { heroStart(); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) heroStop(); else heroStart(); });
    window.addEventListener('scroll', heroStart, { passive: true });

    stack.addEventListener('pointermove', function (e) {
      var r = stack.getBoundingClientRect();
      hs.px = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
      hs.py = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
      heroStart();
    });
    stack.addEventListener('pointerleave', function () { hs.px = 0; hs.py = 0; });
    heroStart();
  }

  /* ---------- Plate loader (signature feature) ---------- */
  var buildRig = $('#buildRig'), stage = $('#stage');
  if (buildRig && stage) {
    var halves = { l: $('#halfL'), r: $('#halfR') };
    var sides = { l: [], r: [] };
    var seq = 0, hist = [];
    var ui = {
      total: $('#totalKg'), lb: $('#totalLb'), per: $('#perSide'), status: $('#status'),
      meter: $('#loadMeter'), flex: $('#flexNote'), target: $('#target'), fill: $('#fillTarget'),
      clear: $('#clearAll'), undo: $('#undoPair'), count: $('#pairCount')
    };
    var chips = $$('[data-kg]');

    function sideSum(s) { var t = 0; sides[s].forEach(function (e) { t += e.kg; }); return t; }
    function setStatus(msg) {
      if (ui.status) ui.status.textContent = msg;
    }
    function computeX() {
      ['l', 'r'].forEach(function (s) {
        // Plates load from the sleeve (outer end, 0 on the left half, 330 on the right) inward; heaviest outermost.
        var c = 6;
        sides[s].forEach(function (e) {
          var T = PL[String(e.kg)].t;
          var mid = c + T / 2;
          c += T + 1.5;
          e.x = s === 'l' ? mid : 330 - mid;
        });
      });
    }
    function applyX() {
      ['l', 'r'].forEach(function (s) {
        sides[s].forEach(function (e) {
          e.el.style.transform = 'translate3d(' + e.x.toFixed(1) + 'px,0,0) rotateY(90deg)';
        });
      });
    }
    function readouts(note) {
      var a = sideSum('l'), b = sideSum('r');
      var sum = Math.max(a, b);
      var total = 20 + a + b;
      var lb = Math.round(total * 2.20462);
      if (ui.total) ui.total.textContent = String(+total.toFixed(2));
      if (ui.lb) ui.lb.textContent = lb + ' lb';
      if (ui.per) ui.per.textContent = sides.l.length ? sides.l.map(function (e) { return e.kg; }).join(' + ') + ' = ' + a + ' kg per side' : 'Empty bar: 20 kg';
      var flex = Math.min(5, 0.8 + sum / 40);
      buildRig.style.setProperty('--f', flex.toFixed(2));
      if (ui.meter) ui.meter.style.setProperty('--v', clamp(total / 320, 0, 1).toFixed(3));
      if (ui.count) ui.count.textContent = sides.l.length + ' ' + (sides.l.length === 1 ? 'pair' : 'pairs');
      chips.forEach(function (c) {
        var kg = c.getAttribute('data-kg');
        var n = sides.l.filter(function (e) { return String(e.kg) === kg; }).length;
        var t = c.querySelector('.tl');
        if (t) t.textContent = 'x' + n;
        c.setAttribute('aria-label', 'Add ' + kg + ' kg to each side, ' + n + ' loaded per side');
      });
      if (ui.flex) ui.flex.textContent = total >= 150 ? 'Bar flex: ' + flex.toFixed(1) + ' deg under load' : 'Bar flex: ' + flex.toFixed(1) + ' deg';
      if (note) setStatus(note);
    }

    function addPair(kg, quiet) {
      if (sides.l.length >= 10) {
        stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
        setStatus('Each side holds ten plates. Remove a pair first.');
        return false;
      }
      var id = ++seq;
      var fresh = [];
      ['l', 'r'].forEach(function (s) {
        var a = sides[s], i = 0;
        while (i < a.length && a[i].kg >= kg) i++;
        var e = { kg: kg, id: id, el: makePlate(kg), x: 0 };
        e.el.classList.add('wplate');
        a.splice(i, 0, e);
        fresh.push(e);
      });
      computeX();
      // Start outside the sleeve, then slide in on the next style flush.
      fresh.forEach(function (e, idx) {
        var s = idx === 0 ? 'l' : 'r';
        var off = s === 'l' ? -230 : 230;
        e.el.style.transform = 'translate3d(' + (e.x + off).toFixed(1) + 'px,0,120px) rotateY(90deg)';
        halves[s].appendChild(e.el);
      });
      void buildRig.offsetWidth;
      applyX();
      hist.push(id);
      if (!quiet) readouts(kg + ' kg loaded to each side. Total ' + (20 + 2 * sideSum('l')) + ' kg.');
      else readouts();
      return true;
    }

    function removeById(id) {
      ['l', 'r'].forEach(function (s) {
        var a = sides[s];
        for (var i = 0; i < a.length; i++) {
          if (a[i].id === id) {
            var e = a.splice(i, 1)[0];
            var off = s === 'l' ? -260 : 260;
            e.el.style.transform = 'translate3d(' + (e.x + off).toFixed(1) + 'px,0,160px) rotateY(90deg)';
            (function (node) { setTimeout(function () { node.remove(); }, 720); })(e.el);
            break;
          }
        }
      });
      computeX();
      applyX();
    }

    function undo() {
      if (!hist.length) { setStatus('Nothing to remove. Tap a plate to load the bar.'); return; }
      var id = hist.pop();
      removeById(id);
      readouts('Removed the last pair. Total ' + (20 + 2 * sideSum('l')) + ' kg.');
    }

    function clearAll() {
      var n = 0;
      while (hist.length) { removeById(hist.pop()); n++; }
      if (!n) { setStatus('The bar is already empty.'); return; }
      readouts('Bar cleared. 20 kg bar only.');
    }

    function fillTo(target) {
      var t = parseFloat(target);
      if (!isFinite(t) || t < 20) { setStatus('Enter a target of 20 kg or more.'); return; }
      clearAll();
      var need4 = Math.round((t - 20) / 2 * 4); // quarter-kg units per side
      var sizes4 = [100, 80, 60, 40, 20, 10, 5];
      var guard = 0;
      while (need4 >= 5 && guard++ < 40) {
        var placed = false;
        for (var i = 0; i < sizes4.length; i++) {
          if (need4 >= sizes4[i]) {
            if (sides.l.length >= 10) break;
            addPair(sizes4[i] / 4, true);
            need4 -= sizes4[i];
            placed = true;
            break;
          }
        }
        if (!placed) break;
      }
      var got = 20 + 2 * sideSum('l');
      readouts('Closest load to ' + t + ' kg: ' + (+got.toFixed(2)) + ' kg.');
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function () { addPair(parseFloat(c.getAttribute('data-kg'))); });
    });
    if (ui.undo) ui.undo.addEventListener('click', undo);
    if (ui.clear) ui.clear.addEventListener('click', clearAll);
    if (ui.fill) ui.fill.addEventListener('click', function () { fillTo(ui.target ? ui.target.value : 0); });
    if (ui.target) ui.target.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fillTo(ui.target.value); } });
    readouts('Tap a plate to load both sides.');

    /* Drag / swipe to turn the bar, lerped in rAF */
    var bs = { rx: -16, ry: -32, base: -32, tRy: -32, dragging: false, lastX: 0, on: false, raf: 0, px: 0 };
    stage.addEventListener('pointerdown', function (e) {
      bs.dragging = true; bs.lastX = e.clientX; bs.px = e.clientX;
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* not supported */ }
      bsStart();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!bs.dragging) return;
      var dx = e.clientX - bs.lastX;
      bs.lastX = e.clientX;
      bs.base = clamp(bs.base + dx * 0.35, -78, 78);
    });
    function bsEnd() { bs.dragging = false; }
    stage.addEventListener('pointerup', bsEnd);
    stage.addEventListener('pointercancel', bsEnd);
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { bs.base = clamp(bs.base - 12, -78, 78); bsStart(); }
      if (e.key === 'ArrowRight') { bs.base = clamp(bs.base + 12, -78, 78); bsStart(); }
    });
    stage.setAttribute('tabindex', '0');
    stage.setAttribute('aria-label', 'Barbell. Drag or use left and right arrow keys to turn it.');

    function bTick(now) {
      var wobble = RM ? 0 : Math.sin(now / 2400) * 5;
      bs.tRy = bs.base + wobble;
      var k = RM ? 0.5 : 0.1;
      bs.ry += (bs.tRy - bs.ry) * k;
      bs.rx += ((-16 + (bs.dragging ? 0 : 0)) - bs.rx) * k;
      buildRig.style.setProperty('--ry', bs.ry.toFixed(2));
      buildRig.style.setProperty('--rx', bs.rx.toFixed(2));
    }
    function bLoop(now) {
      if (!bs.on) { bs.raf = 0; return; }
      bTick(now);
      bs.raf = requestAnimationFrame(bLoop);
    }
    function bsStart() {
      if (!bs.on) { bs.on = true; if (!bs.raf) bs.raf = requestAnimationFrame(bLoop); }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (ents) {
        ents.forEach(function (e) { if (e.isIntersecting) bsStart(); else bs.on = false; });
      }).observe(stage);
    } else { bsStart(); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) bs.on = false; else bsStart(); });
    bsStart();
  }

  /* ---------- 1RM calculator ---------- */
  var rmW = $('#rm-w'), rmR = $('#rm-r');
  if (rmW && rmR) {
    var out1 = $('#rm-out'), rmTable = $('#rm-table'), rmReps = $('#rm-reps');
    var PCT = [[100, 1], [95, 2], [93, 3], [90, 4], [87, 5], [85, 6], [83, 7], [80, 8], [77, 9], [75, 10], [70, 12]];
    var calc = function () {
      var w = parseFloat(rmW.value), r = parseInt(rmR.value, 10) || 1;
      if (!isFinite(w) || w <= 0) { if (out1) out1.textContent = 'Enter a weight'; return; }
      var one = r === 1 ? w : w * (1 + r / 30); // Epley
      if (rmReps) rmReps.textContent = r + (r === 1 ? ' rep' : ' reps');
      if (out1) out1.textContent = String(Math.round(one * 2) / 2) + ' kg';
      var lbEl = $('#rm-lb');
      if (lbEl) lbEl.textContent = Math.round(one * 2.20462) + ' lb';
      if (rmTable) {
        rmTable.innerHTML = PCT.map(function (row) {
          var kg = Math.round(one * row[0] / 100 * 2) / 2;
          return '<tr><td>' + row[0] + '%</td><td>' + kg + ' kg</td><td>' + row[1] + '</td></tr>';
        }).join('');
      }
    };
    rmW.addEventListener('input', calc);
    rmR.addEventListener('input', calc);
    calc();
  }

  /* ---------- Programs filter ---------- */
  var filters = $$('[data-filter]');
  if (filters.length) {
    var cards = $$('.prog');
    var countLine = $('#prog-count');
    var empty = $('#prog-empty');
    var applyFilter = function (f) {
      var shown = 0;
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === f ? 'true' : 'false'); });
      cards.forEach(function (c) {
        var ok = f === 'all' || c.getAttribute('data-cat') === f;
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (countLine) countLine.textContent = 'Showing ' + shown + ' of ' + cards.length + ' programs';
      if (empty) empty.hidden = shown > 0;
      store(function () { window.sessionStorage.setItem('iw-filter', f); });
    };
    filters.forEach(function (b) {
      b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
    });
    var saved = store(function () { return window.sessionStorage.getItem('iw-filter'); });
    applyFilter(saved || 'all');
    $$('.more-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var region = document.getElementById(btn.getAttribute('aria-controls'));
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? 'Hide the week' : 'See the week';
        if (region) region.hidden = !open;
      });
    });
  }

  /* ---------- Join: billing toggle and tier prices ---------- */
  var bill = $$('[data-bill]');
  if (bill.length) {
    var setBill = function (mode) {
      bill.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-bill') === mode ? 'true' : 'false'); });
      $$('[data-m]').forEach(function (p) {
        p.textContent = mode === 'y' ? p.getAttribute('data-y') : p.getAttribute('data-m');
      });
      $$('[data-per]').forEach(function (p) { p.textContent = mode === 'y' ? '/mo billed yearly' : '/mo, no contract'; });
    };
    bill.forEach(function (b) { b.addEventListener('click', function () { setBill(b.getAttribute('data-bill')); }); });
    setBill('m');
  }
  var tierInputs = $$('input[name="tier"]');
  var tierOut = $('#tier-out');
  if (tierInputs.length && tierOut) {
    tierInputs.forEach(function (i) {
      i.addEventListener('change', function () { tierOut.textContent = 'Selected: ' + i.getAttribute('data-label'); });
    });
  }
})();
