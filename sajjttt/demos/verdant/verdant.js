(function () {
  'use strict';

  var KB = 'verdant.basket', KW = 'verdant.water', KQ = 'verdant.quiz';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DAY = 864e5;

  var store = {
    get: function (k, f) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  };

  var LIGHT = ['Dim corner, shade', 'Bright, indirect light', 'Direct sun for hours'];
  var SPACE = ['A shelf or sill', 'A side table', 'A floor corner'];

  var PLANTS = [
    { id: 'snake', name: 'Snake plant', nick: 'Sentinel', latin: 'Dracaena trifasciata', price: 24, light: 0, care: 0, space: 0, petSafe: false, water: 14,
      blurb: 'Stiff, upright and nearly unkillable. Water when the soil is dry to the second knuckle, or forget it for three weeks.' },
    { id: 'pothos', name: 'Golden pothos', nick: 'Golden Hour', latin: 'Epipremnum aureum', price: 18, light: 1, care: 0, space: 0, petSafe: false, water: 7,
      blurb: 'Trails happily off a shelf and forgives most mistakes. Trim in spring and root the cuttings in a glass of water.' },
    { id: 'monstera', name: 'Monstera', nick: 'Maya', latin: 'Monstera deliciosa', price: 38, light: 2, care: 1, space: 2, petSafe: false, water: 7,
      blurb: 'The one everyone photographs. Wants a bright spot, a moss pole and a Sunday check-in.' },
    { id: 'calathea', name: 'Calathea', nick: 'Orla', latin: 'Calathea orbifolia', price: 42, light: 1, care: 2, space: 1, petSafe: true, water: 5,
      blurb: 'Patterned leaves that fold up at night. Likes humidity, filtered water and a steady routine.' },
    { id: 'palm', name: 'Parlor palm', nick: 'Juniper', latin: 'Chamaedorea elegans', price: 29, light: 1, care: 1, space: 1, petSafe: true, water: 7,
      blurb: 'A soft, feathery palm that handles lower light well and is safe around cats and dogs.' },
    { id: 'fig', name: 'Fiddle-leaf fig', nick: 'Bramble', latin: 'Ficus lyrata', price: 64, light: 2, care: 2, space: 2, petSafe: false, water: 8,
      blurb: 'Dramatic, and a little dramatic about moving. Give it a sunny corner and a quarter turn once a week.' }
  ];

  var QUIZ = [
    { key: 'light', q: 'How much light does the spot get?', hint: 'Judge the room, not the window on a sunny day.',
      opts: [{ v: 0, t: 'Dim corner', s: 'Shade most of the day' }, { v: 1, t: 'Bright, not sunny', s: 'Filtered light through a window' }, { v: 2, t: 'Direct sun', s: 'A south or west window with hours of sun' }] },
    { key: 'space', q: 'How much room is there?', hint: 'Think about the height and width the plant will reach.',
      opts: [{ v: 0, t: 'A shelf or sill', s: 'Under 40 cm across' }, { v: 1, t: 'A side table', s: 'Around 1 m, room to grow' }, { v: 2, t: 'A floor corner', s: 'Tall and wide, plenty of space' }] },
    { key: 'pets', q: 'Do pets or small children visit?', hint: 'Some common houseplants are not safe to chew on.',
      opts: [{ v: true, t: 'Yes', s: 'Only pet-safe plants' }, { v: false, t: 'No', s: 'Any plant on the shelf' }] },
    { key: 'time', q: 'How often can you water?', hint: 'Be realistic about the weeks you actually have.',
      opts: [{ v: 0, t: 'Every two weeks or so', s: 'I travel, I forget' }, { v: 1, t: 'About once a week', s: 'A steady Sunday habit' }, { v: 2, t: 'Every few days', s: 'I enjoy the ritual' }] }
  ];

  function P(id) {
    for (var i = 0; i < PLANTS.length; i++) if (PLANTS[i].id === id) return PLANTS[i];
    return null;
  }

  /* ---------- art: hand-drawn leaves built from the page sprite ---------- */
  function art(p, n) {
    var cols = ['#2f6b3f', '#3f8a52', '#173222', '#5b9a68', '#4b7d57', '#7fb088'];
    n = n || (5 + (p.id.length % 3));
    var s = '';
    for (var i = 0; i < n; i++) {
      var a = (-70 + i * (140 / (n - 1))).toFixed(1);
      var L = 50 + ((i * 13) % 16);
      s += '<g class="sway" style="animation-delay:' + (-i * 0.9).toFixed(1) + 's">' +
        '<use href="#leaf" x="' + (50 - L / 2).toFixed(1) + '" y="' + (118 - L - 6).toFixed(1) + '" width="' + L + '" height="' + L +
        '" transform="rotate(' + a + ' 50 118)" style="color:' + cols[(i + p.id.length) % cols.length] + '"/></g>';
    }
    return '<svg class="art" viewBox="0 0 100 160" role="img" aria-label="Illustration of ' + (p.nick || 'a plant') + '">' +
      '<path class="stem" d="M50 126V112"/>' + s +
      '<path class="rim" d="M24 120H76V130H24Z"/><path class="pot" d="M27 130H73L66 158H34Z"/></svg>';
  }

  function card(p, h) {
    return '<article class="pcard"><div class="pimg">' + art(p) + '</div><div class="pbody">' +
      '<p class="eyebrow">' + p.latin + '</p>' +
      '<' + h + ' class="ptitle"><a href="plant.html?p=' + p.id + '">' + p.nick + '</a></' + h + '>' +
      '<p class="meta">' + p.name + ' · $' + p.price + ' · water every ' + p.water + ' days</p>' +
      '<button class="btn small" type="button" data-add="' + p.id + '">Add to basket</button></div></article>';
  }

  /* ---------- toast ---------- */
  var toastT;
  function toast(msg) {
    var t = $('#toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------- basket ---------- */
  function basket() { return store.get(KB, {}); }
  function total(b) { return Object.keys(b).reduce(function (a, k) { return a + (b[k] || 0); }, 0); }

  function refreshBasket(bump) {
    var b = basket(), n = total(b);
    $$('[data-basket-count]').forEach(function (el) { el.textContent = n; });
    if (bump) $$('.count').forEach(function (el) {
      el.classList.add('bump');
      setTimeout(function () { el.classList.remove('bump'); }, 380);
    });
    var list = $('#basket-list');
    if (!list) return;
    var ids = Object.keys(b).filter(function (id) { return P(id) && b[id] > 0; });
    list.innerHTML = ids.length ? ids.map(function (id) {
      var p = P(id);
      return '<li><span><strong>' + p.nick + '</strong><br><small>' + p.name + '</small></span>' +
        '<span class="qty"><button type="button" data-qty="-1" data-id="' + id + '" aria-label="Remove one ' + p.nick + '">−</button>' +
        '<span>' + b[id] + '</span>' +
        '<button type="button" data-qty="1" data-id="' + id + '" aria-label="Add one ' + p.nick + '">+</button></span>' +
        '<span>$' + (p.price * b[id]) + '</span></li>';
    }).join('') : '<li class="empty">Your basket is empty. The quiz takes about a minute.</li>';
    $('#basket-total').textContent = '$' + ids.reduce(function (s, id) { return s + P(id).price * b[id]; }, 0);
  }

  function addItem(id, qty) {
    var p = P(id);
    if (!p) return;
    var b = basket();
    b[id] = Math.min((b[id] || 0) + (qty || 1), 12);
    store.set(KB, b);
    refreshBasket(true);
    toast(p.nick + ' is in your basket');
  }

  function setQty(id, delta) {
    var b = basket();
    var n = (b[id] || 0) + delta;
    if (n <= 0) delete b[id]; else b[id] = Math.min(n, 12);
    store.set(KB, b);
    refreshBasket(false);
  }

  /* ---------- global clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var add = t.closest('[data-add]');
    if (add) {
      var wrap = add.closest('[data-stepper-wrap]');
      var out = wrap && wrap.querySelector('[data-step-out]');
      addItem(add.getAttribute('data-add'), out ? +out.textContent : 1);
      return;
    }
    var qb = t.closest('[data-qty]');
    if (qb) { setQty(qb.getAttribute('data-id'), +qb.getAttribute('data-qty')); return; }
    var bt = t.closest('[data-basket-toggle]');
    if (bt) {
      var panel = $('#basket');
      var open = panel.hidden;
      panel.hidden = !open;
      bt.setAttribute('aria-expanded', String(open));
      return;
    }
    var st = t.closest('[data-step]');
    if (st) {
      var o = st.parentElement.querySelector('[data-step-out]');
      o.textContent = Math.max(1, Math.min(9, (+o.textContent) + (+st.getAttribute('data-step'))));
      return;
    }
    if (t.closest('[data-checkout]')) toast('Demo only. Nothing was charged.');
  });

  /* ---------- nav + basket keyboard ---------- */
  var burger = $('.burger'), nav = $('#nav');
  function closeMenu() {
    if (!burger) return;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('open');
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('open', open);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeMenu();
    var panel = $('#basket');
    if (panel && !panel.hidden) {
      panel.hidden = true;
      var bt = $('[data-basket-toggle]');
      if (bt) { bt.setAttribute('aria-expanded', 'false'); bt.focus(); }
    }
  });

  /* ---------- reveal stagger (shared.js adds .in) ---------- */
  $$('[data-d]').forEach(function (el) { el.style.transitionDelay = el.getAttribute('data-d') + 'ms'; });

  /* ---------- scroll-driven vine (state only, written in rAF) ---------- */
  function onScroll(fn) {
    var ticking = false;
    function run() { ticking = false; fn(); }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(run); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    fn();
  }

  var vine = $('[data-vine]');
  if (vine) {
    var sec = vine.closest('section');
    var path = vine.querySelector('path');
    var leaves = $$('.vleaf', sec);
    onScroll(function () {
      var r = sec.getBoundingClientRect();
      var p = (window.innerHeight * 0.75 - r.top) / (r.height * 0.85);
      p = Math.max(0, Math.min(1, p));
      if (reduce) p = 1;
      path.style.strokeDashoffset = String(1 - p);
      leaves.forEach(function (l) { l.classList.toggle('on', p >= +l.getAttribute('data-at')); });
    });
  }

  /* ---------- generic tabs ---------- */
  $$('[data-tabs]').forEach(function (root) {
    var tabs = $$('[role="tab"]', root), panels = $$('[role="tabpanel"]', root);
    function select(i) {
      tabs.forEach(function (t, j) {
        t.setAttribute('aria-selected', String(j === i));
        t.tabIndex = j === i ? 0 : -1;
      });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        select(n);
        tabs[n].focus();
      });
    });
    select(0);
  });

  /* ---------- home ---------- */
  var heroArt = $('[data-hero-art]');
  if (heroArt) heroArt.insertAdjacentHTML('beforeend', art({ id: 'hero-glasshouse' }, 9).replace('<svg class="art"', '<svg class="art" aria-hidden="true"'));

  var featured = $('[data-featured]');
  if (featured) featured.innerHTML = ['monstera', 'calathea', 'snake'].map(function (id) { return card(P(id), 'h3'); }).join('');

  var lastMatch = $('[data-last-match]');
  var lastQ = store.get(KQ, null);
  if (lastMatch && lastQ && P(lastQ.result)) lastMatch.textContent = 'Last match: ' + P(lastQ.result).nick;

  /* ---------- shop ---------- */
  var shop = $('[data-shop]');
  if (shop) {
    shop.innerHTML = PLANTS.map(function (p) { return card(p, 'h2'); }).join('');
    var FILTERS = {
      all: function () { return true; },
      low: function (p) { return p.light === 0; },
      bright: function (p) { return p.light === 2; },
      pets: function (p) { return p.petSafe; },
      easy: function (p) { return p.care === 0; }
    };
    var fbtns = $$('[data-filter]');
    var cards = $$('.pcard', shop);
    var applyFilter = function (f) {
      fbtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === f)); });
      var n = 0;
      cards.forEach(function (el, i) {
        var ok = FILTERS[f](PLANTS[i]);
        el.hidden = !ok;
        if (ok) n++;
      });
      $('[data-filter-count]').textContent = 'Showing ' + n + ' of ' + PLANTS.length + ' plants';
    };
    fbtns.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); }); });
    applyFilter('all');
  }

  /* ---------- plant page ---------- */
  var plantRoot = $('[data-plant]');
  if (plantRoot) {
    var wanted = new URLSearchParams(window.location.search).get('p');
    var id = P(wanted) ? wanted : (lastQ && P(lastQ.result) ? lastQ.result : 'monstera');
    var p = P(id);
    var today = new Date(); today.setHours(0, 0, 0, 0);

    var iso = function (d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    };
    var addDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
    var parse = function (s) { return new Date(s + 'T00:00:00'); };

    $('[data-plant-art]').innerHTML = art(p);
    $('[data-plant-nick]').textContent = p.nick;
    $('[data-plant-name]').textContent = p.name;
    $('[data-plant-latin]').textContent = p.latin;
    $('[data-plant-blurb]').textContent = p.blurb;
    $('[data-plant-price]').textContent = '$' + p.price;
    $('[data-plant-facts]').innerHTML = [
      ['Light', LIGHT[p.light]],
      ['Water', 'Every ' + p.water + ' days'],
      ['Room', SPACE[p.space]],
      ['Pets', p.petSafe ? 'Safe for cats and dogs' : 'Keep out of reach']
    ].map(function (f) { return '<li class="chip"><b>' + f[0] + '</b>' + f[1] + '</li>'; }).join('');
    $('[data-add]', plantRoot).setAttribute('data-add', p.id);
    document.title = 'Verdant | ' + p.nick + ' the ' + p.name.toLowerCase() + ' (concept)';

    /* light meter */
    var meter = $('[data-meter]');
    var light = (p.light + 1) % 3;
    $$('.zones span', meter).forEach(function (z, i) { z.classList.toggle('ideal', i === p.light); });
    var setLight = function (v) {
      light = v;
      meter.style.setProperty('--v', String(v / 2));
      $$('[data-light]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-light') === v)); });
      $('#light-msg').textContent = v === p.light ? 'Right spot. ' + p.nick + ' is happy here.'
        : v < p.light ? 'Too dim. Move it closer to the window.'
        : 'Too much direct sun. Pull it back from the glass.';
    };
    $$('[data-light]').forEach(function (b) { b.addEventListener('click', function () { setLight(+b.getAttribute('data-light')); }); });
    setLight(light);

    /* watering calendar */
    var cal = $('[data-cal]');
    var allWater = store.get(KW, {});
    if (!allWater[id]) {
      allWater[id] = [iso(addDays(today, -Math.min(3, p.water - 1)))];
      store.set(KW, allWater);
    }
    var dates = function () { return store.get(KW, {})[id] || []; };
    var saveDates = function (arr) { var all = store.get(KW, {}); all[id] = arr; store.set(KW, all); };

    var renderWater = function () {
      var arr = dates().slice().sort();
      var set = {};
      arr.forEach(function (k) { set[k] = true; });
      var last = arr.length ? parse(arr[arr.length - 1]) : null;
      var todayKey = iso(today);
      var start = addDays(today, -7);
      var html = '';
      for (var i = 0; i < 28; i++) {
        var d = addDays(start, i), k = iso(d);
        var watered = !!set[k];
        var diff = last ? Math.round((d - last) / DAY) : 0;
        var due = !!last && diff > 0 && diff % p.water === 0 && !watered;
        var cls = (due ? ' due' : '') + (k === todayKey ? ' today' : '');
        var label = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (watered ? ', watered' : '') + (due ? ', due' : '');
        html += '<button type="button" class="' + cls.trim() + '" data-day="' + k + '" aria-pressed="' + watered + '" aria-label="' + label + '">' + d.getDate() + '</button>';
      }
      cal.innerHTML = html;

      var num = $('[data-water-num]'), bar = $('[data-bar]');
      if (!last) {
        num.textContent = 'Not logged';
        bar.style.transform = 'scaleX(0)';
      } else {
        var days = Math.round((addDays(last, p.water) - today) / DAY);
        var elapsed = Math.round((today - last) / DAY);
        num.textContent = days < 0 ? 'Overdue by ' + (-days) + ' day' + (days === -1 ? '' : 's')
          : days === 0 ? 'Water today'
          : 'In ' + days + ' day' + (days === 1 ? '' : 's');
        bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, elapsed / p.water)).toFixed(3) + ')';
      }
      var now = $('[data-water-now]');
      now.textContent = set[todayKey] ? 'Undo today' : 'Mark watered today';
      now.setAttribute('aria-pressed', String(!!set[todayKey]));
    };

    var toggleDay = function (k) {
      var arr = dates();
      var had = arr.indexOf(k) !== -1;
      arr = had ? arr.filter(function (x) { return x !== k; }) : arr.concat(k);
      saveDates(arr);
      renderWater();
      toast(had ? 'Watering removed' : 'Watering logged');
    };
    cal.addEventListener('click', function (e) {
      var b = e.target.closest('[data-day]');
      if (b) toggleDay(b.getAttribute('data-day'));
    });
    $('[data-water-now]').addEventListener('click', function () { toggleDay(iso(today)); });
    renderWater();
  }

  /* ---------- quiz ---------- */
  var quizRoot = $('#quiz-root');
  if (quizRoot) {
    var ans = {}, idx = 0;

    var scorePlants = function (a) {
      return PLANTS.map(function (p) {
        var s = 10 - Math.abs(p.light - a.light) * 3 - Math.abs(p.space - a.space) * 2 -
          (a.pets && !p.petSafe ? 100 : 0) - Math.max(0, p.care - a.time) * 4;
        return { p: p, s: s };
      }).sort(function (x, y) { return y.s - x.s; });
    };

    var renderStep = function (focusTitle) {
      var q = QUIZ[idx], sel = ans[q.key];
      var opts = q.opts.map(function (o, i) {
        return '<button type="button" class="qopt" data-opt="' + i + '" aria-pressed="' + (sel === o.v) + '"><b>' + o.t + '</b><span>' + o.s + '</span></button>';
      }).join('');
      quizRoot.innerHTML =
        '<div class="qstep">' +
        '<div class="qprog" aria-hidden="true"><span style="transform:scaleX(' + ((idx + 0.5) / QUIZ.length).toFixed(3) + ')"></span></div>' +
        '<p class="eyebrow">Question ' + (idx + 1) + ' of ' + QUIZ.length + '</p>' +
        '<h2 class="qtitle" tabindex="-1">' + q.q + '</h2>' +
        '<p class="qhint">' + q.hint + '</p>' +
        '<div class="qopts" role="group" aria-label="' + q.q + '">' + opts + '</div>' +
        '<div class="qnav"><button class="btn ghost" type="button" data-back' + (idx === 0 ? ' disabled' : '') + '>Back</button>' +
        '<button class="btn" type="button" data-next' + (sel === undefined ? ' disabled' : '') + '>' + (idx === QUIZ.length - 1 ? 'See my plant' : 'Next') + '</button></div>' +
        '</div>';
      if (focusTitle) { var t = $('.qtitle', quizRoot); if (t) t.focus(); }
    };

    var renderResult = function () {
      var sc = scorePlants(ans), p = sc[0].p, r = sc[1].p;
      store.set(KQ, { result: p.id, at: Date.now() });
      quizRoot.innerHTML =
        '<div class="result qstep">' +
        '<div class="plant-art">' + art(p) + '</div>' +
        '<div>' +
        '<p class="eyebrow">Your match</p>' +
        '<h2 class="display" tabindex="-1">' + p.nick + '</h2>' +
        '<p class="meta"><b>' + p.name + '</b> · ' + p.latin + '</p>' +
        '<p class="blurb-r">' + p.blurb + '</p>' +
        '<dl class="care">' +
        '<div><dt>Light</dt><dd>' + LIGHT[p.light] + '</dd></div>' +
        '<div><dt>Water</dt><dd>Every ' + p.water + ' days</dd></div>' +
        '<div><dt>Room</dt><dd>' + SPACE[p.space] + '</dd></div>' +
        '<div><dt>Pets</dt><dd>' + (p.petSafe ? 'Safe for cats and dogs' : 'Keep out of reach of pets') + '</dd></div>' +
        '</dl>' +
        '<div class="cta"><button class="btn clay" type="button" data-add="' + p.id + '">Add to basket · $' + p.price + '</button>' +
        '<a class="btn ghost" href="plant.html?p=' + p.id + '">Full care guide</a></div>' +
        '<p class="runner">Runner-up: ' + r.nick + ' (' + r.name + '). <a href="plant.html?p=' + r.id + '">Compare</a></p>' +
        '<button class="linkbtn" type="button" data-retake>Start again</button>' +
        '</div></div>';
      var h = $('.display', quizRoot);
      if (h) h.focus();
    };

    quizRoot.addEventListener('click', function (e) {
      var t = e.target;
      var o = t.closest('[data-opt]');
      if (o) {
        var q = QUIZ[idx];
        ans[q.key] = q.opts[+o.getAttribute('data-opt')].v;
        $$('[data-opt]', quizRoot).forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === o));
        });
        var nx = $('[data-next]', quizRoot);
        if (nx) nx.disabled = false;
        return;
      }
      if (t.closest('[data-next]')) {
        if (idx < QUIZ.length - 1) { idx++; renderStep(true); } else renderResult();
        return;
      }
      if (t.closest('[data-back]')) { if (idx > 0) { idx--; renderStep(true); } return; }
      if (t.closest('[data-retake]')) { ans = {}; idx = 0; renderStep(true); }
    });

    renderStep(false);
  }

  refreshBasket(false);
})();
