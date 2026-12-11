(function () {
  'use strict';
  var doc = document;
  var NS = 'http://www.w3.org/2000/svg';
  function $(id) { return doc.getElementById(id); }
  function all(sel) { return [].slice.call(doc.querySelectorAll(sel)); }

  /* Mobile menu: aria-expanded, Escape closes, link tap closes */
  function setupNav() {
    var header = doc.querySelector('.site-header');
    var btn = doc.querySelector('.burger');
    var nav = $('primary-nav');
    if (!header || !btn || !nav) return;
    function set(open) {
      header.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!header.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('open')) { set(false); btn.focus(); }
    });
    if (window.matchMedia) {
      window.matchMedia('(min-width:901px)').addEventListener('change', function (e) { if (e.matches) set(false); });
    }
  }

  /* Sticky side index: marks the section crossing the middle of the viewport */
  function setupIndex() {
    var links = all('.side a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || !map[en.target.id]) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        map[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var t = $(id); if (t) io.observe(t); });
  }

  /* Line-drawn sigils for partner portraits (generated arcs, no photos) */
  function sigil(seed, initials) {
    var s = '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">';
    s += '<circle cx="48" cy="48" r="46"/>';
    for (var i = 0; i < 4; i++) {
      var r = 38 - i * 8;
      var a0 = (seed * 47 + i * 71) % 360;
      var span = 150 - i * 25;
      var a1 = a0 + span;
      var p0 = [48 + r * Math.cos(a0 * Math.PI / 180), 48 + r * Math.sin(a0 * Math.PI / 180)];
      var p1 = [48 + r * Math.cos(a1 * Math.PI / 180), 48 + r * Math.sin(a1 * Math.PI / 180)];
      s += '<path d="M' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + (span > 180 ? 1 : 0) + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + '"/>';
    }
    s += '<line x1="48" y1="2" x2="48" y2="12" /><line x1="48" y1="84" x2="48" y2="94"/>';
    s += '<text x="48" y="55" text-anchor="middle" stroke="none" fill="currentColor" style="font:400 19px Playfair Display,Georgia,serif;letter-spacing:.04em">' + initials + '</text>';
    return s + '</svg>';
  }
  function setupSigils() {
    all('[data-sig]').forEach(function (el) {
      el.innerHTML = sigil(parseInt(el.getAttribute('data-seed'), 10) || 1, el.getAttribute('data-sig'));
    });
  }

  /* Partner bios: expandable, one button per partner */
  function setupBios() {
    all('.bio-toggle').forEach(function (b) {
      var panel = $(b.getAttribute('aria-controls'));
      var label = b.querySelector('.lbl');
      if (!panel) return;
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', open ? 'false' : 'true');
        panel.hidden = open;
        if (label) label.textContent = open ? 'Read bio' : 'Close bio';
      });
    });
  }

  /* Practice accordion: numbered, one panel per item, honours #acc-N links */
  function setupAccordion() {
    var heads = all('.acc-head');
    if (!heads.length) return;
    function open(h, on) {
      var p = $(h.getAttribute('aria-controls'));
      h.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (p) p.hidden = !on;
    }
    heads.forEach(function (h) {
      h.addEventListener('click', function () {
        open(h, h.getAttribute('aria-expanded') !== 'true');
      });
    });
    var hash = location.hash.slice(1);
    var target = hash && $(hash);
    if (target && target.classList.contains('acc-item')) {
      heads.forEach(function (h) { open(h, h.parentNode === target); });
      target.scrollIntoView({ block: 'start' });
    }
  }

  /* Case compass: three questions, a turning needle, a recommendation */
  var D = {
    sit: [
      { id: 'estate', label: 'Estate or trust', sub: 'Wills, trusts, incapacity', ang: -75, practice: 'Estates & trusts', partner: 'Judith Okafor' },
      { id: 'lease', label: 'Property or lease', sub: 'Renewals, disputes, purchases', ang: -45, practice: 'Commercial leases', partner: 'Daniel Marsh' },
      { id: 'work', label: 'Workplace dispute', sub: 'Severance, retaliation, exits', ang: -15, practice: 'Employment disputes', partner: 'Priya Raman' },
      { id: 'ip', label: 'Patent or brand', sub: 'Trademarks, licences, filings', ang: 15, practice: 'Intellectual property', partner: 'Tobias Wren' },
      { id: 'family', label: 'Family or divorce', sub: 'Separation, custody, mediation', ang: 45, practice: 'Family mediation', partner: 'Ruth Lindqvist' },
      { id: 'tax', label: 'Tax notice or audit', sub: 'Letters, audits, appeals', ang: 75, practice: 'Tax controversy', partner: 'Samuel Hale' }
    ],
    urg: [
      { id: 'now', label: 'Within 7 days', sub: 'A deadline or notice is in hand', ang: -60, next: 'Partner calls you within two business hours' },
      { id: 'month', label: 'Within a month', sub: 'A plan is needed before a date', ang: 0, next: '45-minute video consultation within ten business days' },
      { id: 'plan', label: 'Planning ahead', sub: 'No clock yet, and you want it right', ang: 60, next: 'Written scoping memo within five business days' }
    ],
    pay: [
      { id: 'fixed', label: 'Fixed fee', sub: 'One price, in writing', ang: -60, terms: 'Fixed-fee quote in writing before any work begins.' },
      { id: 'cap', label: 'Hourly with a cap', sub: 'Billed monthly, capped in writing', ang: 0, terms: 'Hourly rate with a written cap, reviewed each month.' },
      { id: 'retainer', label: 'Monthly retainer', sub: 'Ongoing counsel for one entity', ang: 60, terms: 'Retainer from $2,400 a month. Unused hours roll over one quarter.' }
    ]
  };
  var KEYS = ['sit', 'urg', 'pay'];
  var QS = [
    'Step one of three · Situation',
    'Step two of three · Urgency',
    'Step three of three · Preference'
  ];
  var S = { step: 0, sit: null, urg: null, pay: null, done: false };

  function find(k, id) {
    var list = D[k];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function setNeedle(deg) {
    var n = $('needle');
    if (n) n.style.transform = 'rotate(' + deg + 'deg)';
  }
  function announce(msg) {
    var l = $('live');
    if (l) l.textContent = msg;
  }
  function buildOptions() {
    KEYS.forEach(function (k, i) {
      var box = $('opts-' + i);
      if (!box) return;
      box.innerHTML = '';
      D[k].forEach(function (o) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('data-k', k);
        b.setAttribute('data-id', o.id);
        b.innerHTML = '<span>' + o.label + '<small>' + o.sub + '</small></span><span class="mk" aria-hidden="true"></span>';
        box.appendChild(b);
      });
    });
  }
  function render(moveFocus) {
    var cur = KEYS[S.step];
    for (var i = 0; i < 3; i++) {
      var p = $('p' + i);
      if (p) p.hidden = S.done || i !== S.step;
      var bar = $('bar' + i);
      if (bar) bar.classList.toggle('on', i <= S.step);
    }
    var res = $('result');
    if (res) res.hidden = !S.done;
    var nav = $('navrow');
    if (nav) nav.hidden = S.done;
    var back = $('back');
    if (back) back.disabled = S.step === 0 || S.done;
    var next = $('next');
    if (next) {
      next.textContent = S.step === 2 ? 'See my result' : 'Continue';
      next.disabled = !S[cur];
    }
    all('.opt').forEach(function (b) {
      b.setAttribute('aria-pressed', S[b.getAttribute('data-k')] === b.getAttribute('data-id') ? 'true' : 'false');
    });
    if (!S.done) {
      var chosen = S[cur] ? find(cur, S[cur]) : null;
      setNeedle(chosen ? chosen.ang : 0);
    }
    if (moveFocus && !S.done) { var q = $('q' + S.step); if (q) q.focus({ preventScroll: false }); }
  }
  function choose(k, id) {
    var o = find(k, id);
    if (!o) return;
    S[k] = id;
    setNeedle(o.ang);
    var nx = $('next');
    if (nx) nx.disabled = false;
    all('.opt[data-k="' + k + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-id') === id ? 'true' : 'false');
    });
    announce(o.label + ' selected.');
  }
  function showResult() {
    var sit = find('sit', S.sit), urg = find('urg', S.urg), pay = find('pay', S.pay);
    if (!sit || !urg || !pay) return;
    S.done = true;
    $('res-title').textContent = sit.practice;
    $('r-p').textContent = sit.practice;
    $('r-a').textContent = sit.partner;
    $('r-n').textContent = urg.next;
    $('r-pay').textContent = pay.terms;
    render(false);
    setNeedle(sit.ang);
    $('res-title').focus();
    announce('Your reading: ' + sit.practice + ', led by ' + sit.partner + '. Next step: ' + urg.next + '.');
  }
  function restart() {
    S = { step: 0, sit: null, urg: null, pay: null, done: false };
    render(false);
    announce('Compass reset.');
    var q = $('q0'); if (q) q.focus();
  }
  function setupCompass() {
    var dial = $('dial');
    if (!dial) return;
    var g = $('ticks');
    if (g) {
      for (var i = 0; i < 72; i++) {
        var a = i * 5 * Math.PI / 180;
        var major = i % 18 === 0;
        var r1 = 190, r2 = major ? 168 : 180;
        var ln = doc.createElementNS(NS, 'line');
        ln.setAttribute('x1', (200 + r1 * Math.sin(a)).toFixed(2));
        ln.setAttribute('y1', (200 - r1 * Math.cos(a)).toFixed(2));
        ln.setAttribute('x2', (200 + r2 * Math.sin(a)).toFixed(2));
        ln.setAttribute('y2', (200 - r2 * Math.cos(a)).toFixed(2));
        ln.setAttribute('class', 'tick');
        g.appendChild(ln);
      }
    }
    buildOptions();
    var box = doc.getElementById('compass');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.opt');
      if (b) { choose(b.getAttribute('data-k'), b.getAttribute('data-id')); return; }
      if (e.target.closest('#next')) {
        if (!S[KEYS[S.step]]) return;
        if (S.step < 2) { S.step++; render(true); } else { showResult(); }
        return;
      }
      if (e.target.closest('#back')) {
        if (S.step > 0) { S.step--; render(true); }
        return;
      }
      if (e.target.closest('#restart')) restart();
    });
    render(false);
  }

  setupNav();
  setupIndex();
  setupSigils();
  setupBios();
  setupAccordion();
  setupCompass();
})();
