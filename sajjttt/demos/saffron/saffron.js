/* Saffron Spa - concept behaviour (fictional). Vanilla JS, no libraries. */
(function () {
  'use strict';

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function store(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, value);
      return value;
    } catch (e) { return null; }
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* reveal delays from data-d (shared.js adds the .in class) */
  $$('.rv[data-d]').forEach(function (el) {
    el.style.transitionDelay = el.getAttribute('data-d') + 'ms';
  });

  /* header state, set inside rAF only */
  var head = $('.site-head');
  var ticking = false;
  function syncHeader() {
    ticking = false;
    head.classList.toggle('scrolled', window.scrollY > 40);
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(syncHeader); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  syncHeader();

  /* mobile drawer */
  var burger = $('.burger');
  var drawer = $('#drawer');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.classList.toggle('open', open);
    drawer.inert = !open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) {
      var first = $('a', drawer);
      if (first) first.focus({ preventScroll: true });
    }
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      burger.focus();
    }
  });
  drawer.inert = true;

  /* floating motes on canvas, paused when hidden or off-screen */
  $$('canvas[data-motes]').forEach(function (cv) {
    var count = parseInt(cv.getAttribute('data-motes'), 10) || 30;
    var ctx = cv.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = 0, h = 0, parts = [], raf = 0, running = false, visible = false, t0 = 0;

    function make(initial) {
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 12,
        r: Math.random() * 1.5 + 0.5,
        vy: -(Math.random() * 0.1 + 0.035),
        vx: (Math.random() - 0.5) * 0.05,
        p: Math.random() * 6.283,
        a: Math.random() * 0.55 + 0.3
      };
    }
    function size() {
      var rect = cv.getBoundingClientRect();
      w = rect.width; h = rect.height;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = [];
      for (var i = 0; i < count; i++) parts.push(make(true));
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 0.0005 + p.p) * 0.06;
        if (p.y < -12) parts[i] = make(false);
        var glow = 0.5 + 0.5 * Math.sin(t * 0.0008 + p.p);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,226,160,' + (p.a * glow).toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fill();
      }
    }
    function loop(t) {
      if (!running) return;
      draw(t - t0);
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduce) return;
      running = true;
      t0 = performance.now();
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }
    size();
    if (reduce) { draw(0); return; }
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !document.hidden) start(); else stop();
    });
    io.observe(cv);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else if (visible) start();
    });
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { size(); }, 200);
    });
  });

  /* accordion (ritual page) */
  $$('.acc-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.classList.toggle('open', open);
    });
  });

  /* ---------- BREATH GUIDE (signature feature) ---------- */
  var guide = $('[data-guide]');
  if (guide) {
    var PATTERNS = {
      calm: { phases: [['Breathe in', 4, 1], ['Breathe out', 6, 0.56]],
              note: 'Calm: four counts in, six counts out. Gentle and easy to hold for a long time.' },
      box: { phases: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, 0.56], ['Hold', 4, 0.56]],
             note: 'Box: four counts each for in, hold, out and hold. Steady and even.' },
      '478': { phases: [['Breathe in', 4, 1], ['Hold', 7, 1], ['Breathe out', 8, 0.56]],
               note: '4-7-8: four in, seven hold, eight out. Slows the pulse quickly, so start with two minutes.' }
    };
    var REST = 0.56;
    var orb = $('[data-orb]', guide);
    var cue = $('[data-cue]', guide);
    var countCue = $('[data-count-cue]', guide);
    var ring = $('[data-ring]', guide);
    var doneBox = $('[data-done]', guide);
    var summary = $('[data-summary]', guide);
    var timerEl = $('[data-timer]');
    var breathsEl = $('[data-breaths]');
    var keptEl = $('[data-kept]');
    var startBtn = $('[data-start]');
    var pauseBtn = $('[data-pause]');
    var stopBtn = $('[data-stop]');
    var againBtn = $('[data-again]');
    var desc = $('[data-desc]');
    var KEY = 'saffron-breath-sessions';

    var st = {
      pattern: 'calm', minutes: 2, running: false, started: false, done: false,
      elapsed: 0, last: 0, timer: 0, anim: null, phaseIdx: -1, cueText: 'Ready when you are', target: REST
    };

    function cfg() { return PATTERNS[st.pattern]; }
    function cycleMs() {
      return cfg().phases.reduce(function (s, p) { return s + p[1] * 1000; }, 0);
    }
    function sessionMs() { return st.minutes * 60000; }
    function fmt(ms) {
      var s = Math.max(0, Math.ceil(ms / 1000));
      var m = Math.floor(s / 60), r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    }
    function locate(t) {
      var c = cycleMs();
      var cyc = Math.floor(t / c);
      var r = t - cyc * c;
      var acc = 0, ph = cfg().phases;
      for (var i = 0; i < ph.length; i++) {
        var d = ph[i][1] * 1000;
        if (r < acc + d) return { idx: i, start: acc, end: acc + d, t: r - acc, cycle: cyc };
        acc += d;
      }
      return { idx: 0, start: 0, end: ph[0][1] * 1000, t: 0, cycle: cyc };
    }
    function setCue(text) {
      st.cueText = text;
      cue.textContent = text;
    }
    function enterPhase(loc) {
      var ph = cfg().phases[loc.idx];
      var remain = loc.end - loc.t;
      setCue(ph[0]);
      if (st.anim) { st.anim.cancel(); st.anim = null; }
      if (reduce) {
        orb.style.transform = 'scale(' + ph[2] + ')';
      } else {
        st.anim = orb.animate(
          [{ transform: 'scale(' + st.target + ')' }, { transform: 'scale(' + ph[2] + ')' }],
          { duration: Math.max(remain, 60), easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' }
        );
        if (!st.running) st.anim.pause();
      }
      st.target = ph[2];
      st.phaseIdx = loc.idx;
    }
    function paintReadout() {
      var left = sessionMs() - st.elapsed;
      timerEl.textContent = fmt(left);
      breathsEl.textContent = String(Math.floor(st.elapsed / cycleMs()));
      ring.style.strokeDashoffset = String(100 - Math.min(100, 100 * st.elapsed / sessionMs()));
    }
    function tick() {
      var now = performance.now();
      st.elapsed += now - st.last;
      st.last = now;
      if (st.elapsed >= sessionMs()) { finish(); return; }
      var loc = locate(st.elapsed);
      if (loc.idx !== st.phaseIdx) enterPhase(loc);
      countCue.textContent = String(Math.ceil((loc.end - loc.t) / 1000));
      paintReadout();
    }
    function setButtons() {
      startBtn.disabled = st.running;
      startBtn.textContent = st.started && !st.done ? 'Running' : 'Begin session';
      pauseBtn.disabled = !st.started || st.done;
      pauseBtn.textContent = st.running ? 'Pause' : 'Resume';
      pauseBtn.setAttribute('aria-pressed', String(!st.running && st.started));
      stopBtn.disabled = !st.started || st.done;
      guide.classList.toggle('is-live', st.running);
      $('.orb', guide).classList.toggle('live', st.running);
    }
    function resume() {
      if (st.running || st.done) return;
      st.running = true;
      st.last = performance.now();
      if (st.anim) st.anim.play();
      clearInterval(st.timer);
      st.timer = setInterval(tick, 100);
      setCue(st.cueText === 'Paused' || !st.cueText ? cfg().phases[Math.max(0, st.phaseIdx)][0] : st.cueText);
      tick();
      setButtons();
    }
    function pause(message) {
      if (!st.running) return;
      st.running = false;
      clearInterval(st.timer);
      if (st.anim) st.anim.pause();
      setCue(message || 'Paused');
      setButtons();
    }
    function reset() {
      clearInterval(st.timer);
      if (st.anim) { st.anim.cancel(); st.anim = null; }
      st.running = false; st.started = false; st.done = false;
      st.elapsed = 0; st.phaseIdx = -1; st.target = REST;
      orb.style.transform = 'scale(' + REST + ')';
      setCue('Ready when you are');
      countCue.textContent = '·';
      doneBox.classList.remove('show');
      doneBox.hidden = true;
      paintReadout();
      setButtons();
    }
    function start() {
      reset();
      st.started = true;
      st.last = performance.now();
      setButtons();
      resume();
    }
    function finish() {
      clearInterval(st.timer);
      st.running = false;
      st.done = true;
      st.elapsed = sessionMs();
      if (st.anim) { st.anim.cancel(); st.anim = null; }
      orb.style.transform = 'scale(' + REST + ')';
      var breaths = Math.floor(sessionMs() / cycleMs());
      var kept = (parseInt(store(KEY), 10) || 0) + 1;
      store(KEY, String(kept));
      keptEl.textContent = String(kept);
      breathsEl.textContent = String(breaths);
      timerEl.textContent = '00:00';
      ring.style.strokeDashoffset = '0';
      summary.textContent = 'You completed ' + breaths + ' breaths in ' + st.minutes + ' minutes. Notice the slower pace in your shoulders.';
      doneBox.hidden = false;
      requestAnimationFrame(function () { doneBox.classList.add('show'); });
      setCue('Complete');
      countCue.textContent = '✓';
      setButtons();
      setTimeout(function () { doneBox.focus({ preventScroll: true }); }, 60);
    }

    /* options */
    $$('[data-pattern]', guide.parentNode).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (st.running) return;
        st.pattern = btn.getAttribute('data-pattern');
        $$('[data-pattern]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        desc.textContent = cfg().note;
        reset();
      });
    });
    $$('[data-length]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (st.running) return;
        st.minutes = parseInt(btn.getAttribute('data-length'), 10);
        $$('[data-length]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        reset();
      });
    });

    /* controls */
    startBtn.addEventListener('click', function () { start(); });
    pauseBtn.addEventListener('click', function () {
      if (st.running) pause('Paused'); else resume();
    });
    stopBtn.addEventListener('click', function () { reset(); });
    againBtn.addEventListener('click', function () { start(); });

    /* pause when hidden or off-screen */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pause('Paused');
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) pause('Paused');
      }, { threshold: 0 }).observe(guide);
    }

    var kept0 = parseInt(store(KEY), 10) || 0;
    keptEl.textContent = String(kept0);
    desc.textContent = cfg().note;
    reset();
  }

  /* ---------- TREATMENT MENU ---------- */
  var tablist = $('[role="tablist"]');
  if (tablist) {
    var tabs = $$('[role="tab"]', tablist);
    var rows = $$('.t-row');
    var countEl = $('[data-count-label]');

    function applyFilter(cat) {
      var shown = 0;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-filter') === cat;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      rows.forEach(function (r) {
        var match = cat === 'all' || r.getAttribute('data-cat') === cat;
        r.hidden = !match;
        if (match) shown++;
      });
      if (countEl) countEl.textContent = 'Showing ' + shown + ' of ' + rows.length + ' treatments';
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { applyFilter(t.getAttribute('data-filter')); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        tabs[n].focus();
        applyFilter(tabs[n].getAttribute('data-filter'));
      });
    });

    function setDuration(row, btn) {
      $$('.dur', row).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var price = $('.t-price', row);
      var mins = btn.getAttribute('data-mins');
      price.querySelector('.amount').textContent = btn.getAttribute('data-price');
      price.querySelector('small').textContent = mins + ' minutes';
      var book = $('[data-book]', row);
      if (book) book.setAttribute('href', 'book.html?treatment=' + row.id + '&mins=' + mins);
    }
    rows.forEach(function (row) {
      var durs = $$('.dur', row);
      durs.forEach(function (btn) {
        btn.addEventListener('click', function () { setDuration(row, btn); });
      });
      if (durs[0]) setDuration(row, durs[0]);
    });

    var initial = (location.hash || '').replace('#', '');
    var initRow = initial && document.getElementById(initial);
    applyFilter('all');
    if (initRow && initRow.classList.contains('t-row')) {
      setTimeout(function () { initRow.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300);
    }
  }

  /* ---------- BOOKING STEPPER ---------- */
  var stepper = $('[data-stepper]');
  if (stepper) {
    var SLOTS = ['10:00', '10:45', '11:30', '12:15', '13:00', '13:45', '14:30', '15:15', '16:00', '16:45', '17:30'];
    var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var THERAPISTS = { ines: 'Ines Calloway', marek: 'Marek Doyle', ada: 'Ada Mori' };
    var TREAT_NAMES = {};
    var panels = $$('[data-panel]', stepper);
    var inds = $$('.step-ind');
    var bar = $('.bar i');
    var errEl = $('[data-err]', stepper);
    var backBtn = $('[data-back]', stepper);
    var nextBtn = $('[data-next]', stepper);
    var submitBtn = $('[data-submit]', stepper);
    var dateBox = $('[data-dates]', stepper);
    var timeBox = $('[data-times]', stepper);
    var minsBox = $('[data-mins-box]', stepper);
    var confirmed = $('[data-confirmed]');
    var stepIndex = 0;

    $$('[data-treat]', stepper).forEach(function (lab) {
      TREAT_NAMES[$('input', lab).value] = $('b', lab).textContent;
    });

    function el(tag, attrs, text) {
      var n = document.createElement(tag);
      Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      if (text != null) n.textContent = text;
      return n;
    }

    /* dates: the next seven days starting tomorrow */
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var dates = [];
    for (var i = 1; i <= 7; i++) {
      var d = new Date(today.getTime());
      d.setDate(today.getDate() + i);
      dates.push({ idx: i - 1, date: d, label: DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] });
    }
    dates.forEach(function (dt) {
      var lab = el('label', { class: 'choice' });
      var inp = el('input', { type: 'radio', name: 'date', value: String(dt.idx), 'data-label': dt.label });
      lab.appendChild(inp);
      lab.appendChild(el('b', null, DAYS[dt.date.getDay()]));
      lab.appendChild(el('span', null, dt.date.getDate() + ' ' + MONTHS[dt.date.getMonth()]));
      dateBox.appendChild(lab);
    });

    /* availability: deterministic per day, therapist and slot */
    function busy(dayIdx, therapist, slotIdx) {
      var tIdx = { ines: 0, marek: 1, ada: 2 }[therapist];
      return ((dayIdx * 31 + slotIdx * 17 + tIdx * 13) % 5) === 0 || (tIdx === 2 && slotIdx === 0);
    }
    function renderTimes() {
      var therapist = (stepper.querySelector('input[name="therapist"]:checked') || {}).value;
      var dayInp = stepper.querySelector('input[name="date"]:checked');
      var prev = (stepper.querySelector('input[name="time"]:checked') || {}).value;
      timeBox.innerHTML = '';
      if (!therapist || !dayInp) {
        timeBox.appendChild(el('p', { class: 'small' }, 'Choose a therapist and a day to see free times.'));
        return;
      }
      var dayIdx = parseInt(dayInp.value, 10);
      var kept = false;
      SLOTS.forEach(function (s, si) {
        var isBusy = busy(dayIdx, therapist, si);
        var lab = el('label', { class: 'choice' });
        var inp = el('input', { type: 'radio', name: 'time', value: s });
        if (isBusy) inp.disabled = true;
        if (!isBusy && s === prev) { inp.checked = true; kept = true; }
        lab.appendChild(inp);
        lab.appendChild(el('b', null, s));
        lab.appendChild(el('span', null, isBusy ? 'Booked' : 'Free'));
        timeBox.appendChild(lab);
      });
      if (!kept) {
        var checked = stepper.querySelector('input[name="time"]:checked');
        if (checked) checked.checked = false;
      }
    }

    /* therapists chosen by staff name, times reset when they change */
    stepper.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'treatment') renderMins(true);
      if (t.name === 'therapist' || t.name === 'date') renderTimes();
      updateSummary();
    });

    /* durations offered per treatment */
    function renderMins(resetIfNeeded) {
      var sel = stepper.querySelector('input[name="treatment"]:checked');
      var prices = sel ? JSON.parse(sel.closest('[data-treat]').getAttribute('data-prices')) : {};
      $$('[data-mins]', minsBox).forEach(function (lab) {
        var inp = $('input', lab);
        var m = inp.value;
        var offered = Object.prototype.hasOwnProperty.call(prices, m);
        inp.disabled = !offered;
        lab.style.display = offered ? '' : 'none';
        $('.price', lab).textContent = offered ? '$' + prices[m] : '';
        if (!offered && inp.checked) inp.checked = false;
      });
      var cur = stepper.querySelector('input[name="mins"]:checked');
      if (sel && (!cur || cur.disabled || resetIfNeeded)) {
        var first = $$('input[name="mins"]', minsBox).filter(function (x) { return !x.disabled; })[0];
        if (first && (!cur || cur.disabled)) first.checked = true;
      }
    }

    function label(name) {
      var c = stepper.querySelector('input[name="' + name + '"]:checked');
      return c ? c : null;
    }
    function priceNow() {
      var sel = label('treatment'), mins = label('mins');
      if (!sel || !mins) return null;
      var prices = JSON.parse(sel.closest('[data-treat]').getAttribute('data-prices'));
      return prices[mins.value] != null ? prices[mins.value] : null;
    }
    function updateSummary() {
      var sel = label('treatment'), mins = label('mins'), th = label('therapist'), dt = label('date'), tm = label('time');
      var set = function (key, text) {
        var n = $('[data-s="' + key + '"]');
        if (n) n.textContent = text;
      };
      set('treat', sel ? TREAT_NAMES[sel.value] : 'Not chosen');
      set('mins', mins ? mins.value + ' minutes' : 'Not chosen');
      set('ther', th ? THERAPISTS[th.value] : 'Not chosen');
      set('when', dt ? dt.getAttribute('data-label') : 'Not chosen');
      set('time', tm ? tm.value : 'Not chosen');
      var p = priceNow();
      set('total', p != null ? '$' + p : '—');
    }

    function validate(step) {
      if (step === 0) {
        if (!label('treatment') || !label('mins')) return 'Choose a treatment and a length to continue.';
      }
      if (step === 1 && !label('therapist')) return 'Choose a therapist to continue.';
      if (step === 2) {
        if (!label('date')) return 'Choose a day to continue.';
        if (!label('time')) return 'Choose a free time to continue.';
      }
      return '';
    }

    function goTo(n) {
      stepIndex = n;
      panels.forEach(function (p, i) { p.hidden = i !== n; });
      inds.forEach(function (li, i) {
        li.classList.toggle('done', i < n);
        if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      bar.style.transform = 'scaleX(' + ((n + 1) / panels.length) + ')';
      backBtn.disabled = n === 0;
      nextBtn.hidden = n === panels.length - 1;
      submitBtn.hidden = n !== panels.length - 1;
      errEl.textContent = '';
      updateSummary();
      var h = $('h2', panels[n]);
      if (h) h.focus({ preventScroll: false });
    }
    function next() {
      var msg = validate(stepIndex);
      if (msg) { errEl.textContent = msg; return; }
      goTo(Math.min(panels.length - 1, stepIndex + 1));
    }
    nextBtn.addEventListener('click', next);
    backBtn.addEventListener('click', function () { goTo(Math.max(0, stepIndex - 1)); });

    /* submit: earlier steps advance, final step confirms (shared.js handles the demo message) */
    stepper.addEventListener('submit', function (e) {
      e.preventDefault();
      if (stepIndex < panels.length - 1) {
        e.stopImmediatePropagation();
        next();
        return;
      }
      var msg = validate(2);
      if (msg) { e.stopImmediatePropagation(); errEl.textContent = msg; return; }
      if (!stepper.checkValidity()) { e.stopImmediatePropagation(); stepper.reportValidity(); return; }
      var ref = 'SAF-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      var name = (stepper.querySelector('input[name="name"]') || {}).value || 'Guest';
      $('[data-ref]').textContent = ref;
      $('[data-confirm-text]').textContent = name.split(' ')[0] + ', your ' + $('[data-s="treat"]').textContent +
        ' with ' + $('[data-s="ther"]').textContent + ' is held for ' + $('[data-s="when"]').textContent +
        ' at ' + $('[data-s="time"]').textContent + '. A confirmation will follow by email.';
      stepper.hidden = true;
      $('[data-summary-card]').hidden = true;
      $('.steps-wrap').hidden = true;
      confirmed.hidden = false;
      confirmed.focus({ preventScroll: true });
    }, true);

    var again = $('[data-again-book]');
    if (again) {
      again.addEventListener('click', function () {
        stepper.reset();
        stepper.hidden = false;
        $('[data-summary-card]').hidden = false;
        $('.steps-wrap').hidden = false;
        confirmed.hidden = true;
        renderTimes();
        renderMins(true);
        goTo(0);
      });
    }

    /* preselect from links such as book.html?treatment=gold-facial&mins=60 */
    try {
      var qs = new URLSearchParams(location.search);
      var tr = qs.get('treatment');
      if (tr) {
        var tInp = stepper.querySelector('input[name="treatment"][value="' + tr + '"]');
        if (tInp && !tInp.disabled) tInp.checked = true;
      }
      renderMins(false);
      var mm = qs.get('mins');
      if (mm) {
        var mInp = stepper.querySelector('input[name="mins"][value="' + mm + '"]');
        if (mInp && !mInp.disabled) mInp.checked = true;
      }
    } catch (e) { renderMins(false); }
    renderTimes();
    goTo(0);
  }
})();
