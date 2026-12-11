/* Tempo concept site. Vanilla JS, no libraries. State lives in variables and the DOM; scroll handlers only queue a rAF. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (p) { return 1 - Math.pow(1 - p, 3); };

  /* ---------- Header / burger ---------- */
  var head = $('.site-head');
  var burger = $('[data-burger]');
  function setMenu(open) {
    if (!head || !burger) return;
    head.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!head.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); burger.focus(); } });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  /* ---------- Tween helpers (token guards overlapping runs) ---------- */
  function tweenText(el, to, dur, fmt) {
    var from = parseFloat(el.dataset.v || '0');
    el.dataset.v = to;
    var id = (el._t = (el._t || 0) + 1);
    if (reduce || !dur) { el.textContent = fmt(to); return; }
    var t0 = performance.now();
    (function step(now) {
      if (el._t !== id) return;
      var p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(from + (to - from) * ease(p));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Rings (pathLength=100) ---------- */
  function playRings(root) {
    var rings = $$('.rf[data-ring]', root);
    rings.forEach(function (c) { c.style.strokeDashoffset = 100; });
    if (reduce) { rings.forEach(function (c) { c.style.strokeDashoffset = 100 * (1 - parseFloat(c.dataset.ring)); }); return; }
    var t0 = null, dur = 1400;
    requestAnimationFrame(function step(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / dur), e = ease(p);
      rings.forEach(function (c, i) {
        var q = clamp(p * 1.0 - i * 0.08, 0, 1);
        var v = parseFloat(c.dataset.ring) * ease(q);
        c.style.strokeDashoffset = 100 * (1 - v);
      });
      if (p < 1) requestAnimationFrame(step);
    });
  }
  if ('IntersectionObserver' in window) {
    var ringIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { playRings(en.target); ringIO.unobserve(en.target); }
      });
    }, { threshold: 0.3 });
    $$('svg').forEach(function (s) {
      if (s.querySelector('.rf') && !s.closest('.scr')) ringIO.observe(s);
    });
  }

  /* ---------- Sticky story (phone screens follow scroll) ---------- */
  var story = document.getElementById('story');
  var screens = story ? $$('.scr', story) : [];
  var steps = story ? $$('.step', story) : [];
  var rails = story ? $$('.progress-rail i', story) : [];
  var timerEl = story ? $('[data-timer]', story) : null;
  var cur = -1, timerId = null;

  function setTimer(on) {
    clearInterval(timerId); timerId = null;
    if (!on || !timerEl) return;
    var sec = 18 * 60 + 42;
    timerId = setInterval(function () {
      if (document.hidden) return;
      sec = Math.max(0, sec - 1);
      var m = Math.floor(sec / 60), s = sec % 60;
      timerEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }, 1000);
  }

  function showScreen(i) {
    if (i === cur) return;
    cur = i;
    screens.forEach(function (sc, k) { sc.classList.toggle('on', k === i); });
    steps.forEach(function (st, k) { st.classList.toggle('on', k === i); });
    rails.forEach(function (r, k) { r.classList.toggle('on', k <= i); });
    if (i === 0) { var s0 = $('svg', screens[0]); if (s0) playRings(s0); }
    setTimer(i === 1);
  }

  /* ---------- Theme follows the section in the middle of the viewport ---------- */
  var themed = $$('[data-theme]');
  var lastTheme = null;

  function frame() {
    if (story) {
      var r = story.getBoundingClientRect();
      var range = Math.max(1, r.height - window.innerHeight);
      var s = clamp(-r.top / range, 0, 0.9999);
      showScreen(Math.min(2, Math.floor(s * 3)));
    }
    var mid = window.innerHeight * 0.5, next = 'light';
    for (var i = 0; i < themed.length; i++) {
      var b = themed[i].getBoundingClientRect();
      if (b.top < mid && b.bottom > mid) { next = themed[i].dataset.theme; break; }
    }
    if (next !== lastTheme) {
      lastTheme = next;
      document.body.dataset.theme = next;
    }
  }

  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; frame(); });
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  queue();

  /* ---------- Accordions ---------- */
  $$('.acc-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.acc-item');
      var open = !item.classList.contains('open');
      item.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Pricing toggle ---------- */
  var sw = $('[data-billing]');
  if (sw) {
    var pricesEl = $$('[data-m]');
    var notes = $$('[data-note-m]');
    var lblM = $('[data-lbl="m"]'), lblY = $('[data-lbl="y"]'), pill = $('.save-pill');
    var fmtPrice = function (v) { return '$' + Math.round(v); };
    sw.addEventListener('click', function () {
      var yearly = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(yearly));
      sw.setAttribute('aria-label', yearly ? 'Yearly billing selected. Switch to monthly' : 'Monthly billing selected. Switch to yearly');
      if (lblM) lblM.classList.toggle('on', !yearly);
      if (lblY) lblY.classList.toggle('on', yearly);
      pricesEl.forEach(function (el) {
        tweenText(el, parseFloat(yearly ? el.dataset.y : el.dataset.m), 700, fmtPrice);
      });
      notes.forEach(function (n) { n.textContent = yearly ? n.dataset.noteY : n.dataset.noteM; });
      if (pill) {
        pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop');
        setTimeout(function () { pill.classList.remove('pop'); }, 500);
      }
      var live = $('#price-status');
      if (live) live.textContent = yearly ? 'Yearly prices shown. Pro is $8 a month, billed $96 a year.' : 'Monthly prices shown. Pro is $12 a month.';
    });
  }

  /* ---------- Download tabs and QR ---------- */
  var tabs = $$('[role="tab"]');
  function drawQR(svg, seed) {
    if (!svg) return;
    var N = 25, h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var rnd = function () { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    var inFinder = function (x, y) { return (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8); };
    var d = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      if (inFinder(x, y)) continue;
      if (rnd() > 0.52) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    }
    [[0, 0], [N - 7, 0], [0, N - 7]].forEach(function (o) {
      var ox = o[0], oy = o[1];
      d += 'M' + ox + ' ' + oy + 'h7v7h-7zM' + (ox + 1) + ' ' + (oy + 1) + 'v5h5v-5z';
      d += 'M' + (ox + 2) + ' ' + (oy + 2) + 'h3v3h-3z';
    });
    svg.innerHTML = '<path fill-rule="evenodd" d="' + d + '"/>';
    svg.querySelector('path').setAttribute('fill', '#0f0a2a');
  }
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    var panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (panel) drawQR($('svg', panel), panel.dataset.seed || 'tempo');
    if (focus) tab.focus();
  }
  if (tabs.length) {
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selectTab(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); selectTab(n, true); }
      });
    });
    var first = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    selectTab(first, false);
  }
  var copyBtn = $('[data-copy]');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var label = copyBtn.querySelector('span');
      if (label) label.textContent = 'Link copied (demo)';
      copyBtn.classList.add('sent');
      setTimeout(function () { if (label) label.textContent = 'Copy download link'; copyBtn.classList.remove('sent'); }, 1800);
    });
  }

  /* ---------- Build my week (signature planner) ---------- */
  var builder = $('#builder-form');
  if (builder) {
    var POOL = {
      strength: [
        { t: 'Lower: squat 4 × 6', m: 55 }, { t: 'Upper push: bench 4 × 8', m: 50 },
        { t: 'Upper pull: row 4 × 8', m: 45 }, { t: 'Full body: deadlift 3 × 5', m: 60 },
        { t: 'Core and loaded carries', m: 25 }, { t: 'Arms and shoulders', m: 30 }],
      run: [
        { t: 'Easy run, conversational', m: 35 }, { t: 'Intervals: 6 × 400 m', m: 45 },
        { t: 'Tempo: 25 min at threshold', m: 50 }, { t: 'Long run, progressive', m: 75 },
        { t: 'Hill strides', m: 35 }, { t: 'Recovery walk', m: 30 }],
      fat: [
        { t: 'HIIT: 30 s on, 30 s off', m: 25 }, { t: 'Strength circuit', m: 40 },
        { t: 'Incline walk', m: 45 }, { t: 'Bike intervals', m: 30 },
        { t: 'Full body, dumbbells', m: 40 }, { t: 'Mobility flow', m: 20 }],
      mobility: [
        { t: 'Hip and spine flow', m: 20 }, { t: 'Shoulder control', m: 20 },
        { t: 'Yoga flow', m: 30 }, { t: 'Strength base, light', m: 30 },
        { t: 'Balance and single leg', m: 15 }, { t: 'Walk, no watch', m: 30 }]
    };
    var GOAL = { strength: 'Build strength', run: 'Run further', fat: 'Lose fat, keep strength', mobility: 'Move better' };
    var LEVEL = {
      beginner: { f: 0.8, rpe: 6, label: 'Beginner: build the habit, RPE 6' },
      intermediate: { f: 1, rpe: 7, label: 'Intermediate: push the week, RPE 7' },
      advanced: { f: 1.2, rpe: 8.5, label: 'Advanced: sharpen, RPE 8.5' }
    };
    var PATTERN = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 3, 4, 6], 6: [0, 1, 2, 4, 5, 6] };
    var DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    var plan = $('#plan'), week = $('#plan-week'), title = $('#plan-title'), sub = $('#plan-sub');
    var sumS = $('#sum-sessions'), sumM = $('#sum-minutes'), sumR = $('#sum-rest');
    var status = $('#plan-status'), buildBtn = $('#build-btn'), saveBtn = $('#save-btn');
    var building = null;

    function read() {
      var g = function (n) { var el = builder.elements[n]; return el && el.value; };
      return { goal: g('goal') || 'strength', days: parseInt(g('days') || '4', 10), level: g('level') || 'intermediate' };
    }

    function compute(p) {
      var pool = POOL[p.goal], lv = LEVEL[p.level], pat = PATTERN[p.days];
      var rows = [], total = 0, k = 0;
      for (var d = 0; d < 7; d++) {
        if (pat.indexOf(d) === -1) { rows.push({ rest: true, day: DAYS[d] }); continue; }
        var s = pool[k % pool.length]; k++;
        var mins = Math.round(s.m * lv.f / 5) * 5;
        total += mins;
        rows.push({ day: DAYS[d], t: s.t, m: mins, rpe: lv.rpe, sets: p.level === 'beginner' ? 3 : 4 });
      }
      return { rows: rows, total: total, sessions: k, rest: 7 - k, title: GOAL[p.goal] + ' · ' + p.days + ' days', sub: LEVEL[p.level].label };
    }

    function render(flash) {
      var r = compute(read());
      title.textContent = r.title;
      sub.textContent = r.sub;
      week.innerHTML = r.rows.map(function (row, i) {
        if (row.rest) {
          return '<li class="rest" style="--i:' + i + '"><span class="d">' + row.day + '</span><span class="t">Rest<small>Walk or stretch, no watch needed</small></span><span class="m">Off</span></li>';
        }
        return '<li style="--i:' + i + '"><span class="d">' + row.day + '</span><span class="t">' + row.t +
          '<small>RPE ' + row.rpe + ' · ' + row.sets + ' sets</small></span><span class="m">' + row.m + ' min</span></li>';
      }).join('');
      tweenText(sumS, r.sessions, 500, function (v) { return String(Math.round(v)); });
      tweenText(sumM, r.total, 700, function (v) { return Math.round(v) + ' min'; });
      tweenText(sumR, r.rest, 500, function (v) { return String(Math.round(v)); });
      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Save to my calendar'; saveBtn.dataset.saved = ''; }
      if (flash && plan) { plan.classList.remove('flash'); void plan.offsetWidth; plan.classList.add('flash'); }
      return r;
    }

    builder.addEventListener('change', function () {
      if (building) return;
      var r = render(true);
      if (status) status.textContent = 'Plan updated: ' + r.sessions + ' sessions, ' + r.rest + ' rest days.';
    });

    if (buildBtn) buildBtn.addEventListener('click', function () {
      if (building) return;
      buildBtn.disabled = true;
      buildBtn.textContent = 'Building your week…';
      if (status) status.textContent = 'Building your week';
      building = setTimeout(function () {
        building = null;
        buildBtn.disabled = false;
        buildBtn.textContent = 'Build my week again';
        var r = render(true);
        if (status) status.textContent = 'Your week is ready: ' + r.sessions + ' sessions, ' + Math.round(r.total / 60 * 10) / 10 + ' hours in total.';
      }, 650);
    });

    if (saveBtn) saveBtn.addEventListener('click', function () {
      var saved = saveBtn.dataset.saved === '1';
      saveBtn.dataset.saved = saved ? '' : '1';
      saveBtn.textContent = saved ? 'Save to my calendar' : 'Saved to calendar (demo)';
      if (status) status.textContent = saved ? 'Removed from calendar.' : 'Saved. Sessions added to your calendar (demo only).';
    });

    render(false);
  }
})();
