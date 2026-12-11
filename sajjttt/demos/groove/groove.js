(function () {
  'use strict';

  var RECORDS = [
    { id: 'hot-tar-sunset', n: 'Hot Tar Sunset', artist: 'The Lantern Brothers', genre: 'Funk', year: 1974, decade: '70s', price: 24, shape: 'sun', pal: ['#f26b21', '#3b1f10', '#f2b134'], label: 'Sunset Pressing', cat: 'GL-014', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'Recorded in one weekend in a converted bowling alley. Horn stabs, a talkbox solo that outstays its welcome, and the best closing groove on any funk LP from the year.', tracks: ['Hot Tar Sunset', 'Bowling Alley Shuffle', 'Night Shift at the Pier', 'Brass Under Glass', 'Slow Down, Ferris', 'Lantern Drive (Closing)'] },
    { id: 'velvet-bus-station', n: 'Velvet Bus Station', artist: 'Nadia Oyelaran Quartet', genre: 'Soul', year: 1971, decade: '70s', price: 31, shape: 'arcs', pal: ['#1f7a72', '#fbeedb', '#f2b134'], label: 'Crosstown Records', cat: 'GL-021', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'Strings arranged around a Hammond that never quite sits still. Written between two cities and recorded in a single night in March.', tracks: ['Last Bus Out', 'Velvet Bus Station', 'Rain on the Transfer', 'Ticket Booth Blues', 'Fare for the Ride'] },
    { id: 'saturday-chrome', n: 'Saturday Chrome', artist: 'Dee Halloway Band', genre: 'Disco', year: 1978, decade: '70s', price: 19, shape: 'waves', pal: ['#f2b134', '#3b1f10', '#f26b21'], label: 'Mirror Ball Music', cat: 'GL-027', grade: 'VG+ sleeve, VG vinyl', blurb: 'The disco record your aunt owns and forgot about. Side A is a nine-minute edit with a hi-hat that sounds like rain on a tin roof.', tracks: ['Saturday Chrome (Long Edit)', 'Dance Floor Weather', 'Hold the Light', 'Chrome Heart', 'Last Call at Seven'] },
    { id: 'kettle-and-coal', n: 'Kettle & Coal', artist: 'The Morrow Sisters', genre: 'Jazz', year: 1963, decade: '60s', price: 36, shape: 'triangle', pal: ['#3b1f10', '#fbeedb', '#f26b21'], label: 'Blue Harbor Jazz', cat: 'GL-003', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'A late-night trio record cut on a single microphone. The brushes are louder than the piano, which is the point. First pressing, original sleeve.', tracks: ['Kettle', 'Coal Smoke', 'Morrow Waltz', 'Three Chairs and a Lamp', 'Coal & Cream'] },
    { id: 'pocket-radio-blues', n: 'Pocket Radio Blues', artist: 'Reggie Sands', genre: 'Soul', year: 1969, decade: '60s', price: 28, shape: 'circle', pal: ['#fbeedb', '#3b1f10', '#f26b21'], label: 'Pocket Records', cat: 'GL-008', grade: 'VG sleeve, VG+ vinyl', blurb: 'Small-label soul with a voice built for AM radio. Ten songs in just over twenty-six minutes, each one arriving before you want it to end.', tracks: ['Pocket Radio', 'Second Shift Baby', 'Bus Stop Rain', 'Wire Hanger Heart', 'Nightlight Blues', 'Pocket Radio (Reprise)'] },
    { id: 'neon-gardenia', n: 'Neon Gardenia', artist: 'Solar Tide', genre: 'Disco', year: 1979, decade: '70s', price: 22, shape: 'stripes', pal: ['#1f7a72', '#fbeedb', '#f2b134'], label: 'Gardenia Sound', cat: 'GL-031', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'Synth bass rolling under a vocal recorded in a stairwell. The sleeve has a die-cut window, and the inner sleeve is still in its original plastic.', tracks: ['Neon Gardenia', 'Stairwell Sessions', 'Pulse Garden', 'Open Window', 'Gardenia Slow Dance', 'Fade at Dawn'] },
    { id: 'fuzz-pedal-weather', n: 'Fuzz Pedal Weather', artist: 'The Halfmoon Drive', genre: 'Rock', year: 1972, decade: '70s', price: 33, shape: 'zigzag', pal: ['#f26b21', '#3b1f10', '#fbeedb'], label: 'Halfmoon Records', cat: 'GL-016', grade: 'VG+ sleeve, VG vinyl', blurb: 'Three guitars, one amp and a fuzz pedal the band nearly lost in a motel fire. Side B opens with forty seconds of feedback that still makes people flinch.', tracks: ['Weather Report Fuzz', 'Halfmoon', 'Motel Fire Blues', 'Feedback Prayer', 'Long Drive Home', 'Static Loop'] },
    { id: 'cassette-lighthouse', n: 'Cassette Lighthouse', artist: 'Ivy Kwan', genre: 'Rock', year: 1985, decade: '80s', price: 17, shape: 'half', pal: ['#3b1f10', '#fbeedb', '#1f7a72'], label: 'Lighthouse Tapes', cat: 'GL-041', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'Synth-pop reshaped by a songwriter who learned on a four-track in her parents’ garage. The album is about leaving the coast and never quite managing it.', tracks: ['Cassette Lighthouse', 'Harbor Lights Sequence', 'Lowtide', 'Ferry at Nine', 'Ivy in the Rain', 'Signal Fades'] },
    { id: 'ballroom-afterhours', n: 'Ballroom Afterhours', artist: 'Lorne Estrada Orchestra', genre: 'Jazz', year: 1966, decade: '60s', price: 26, shape: 'rings', pal: ['#fbeedb', '#1f7a72', '#f26b21'], label: 'Afterhours Music', cat: 'GL-006', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'Big-band jazz for the last set, when the lights come up and the band is still playing. Recorded live at a dance hall that closed in 1971.', tracks: ['Last Set', 'Ballroom Waltz for Two', 'Afterhours', 'Cigarette Smoke Stomp', 'House Lights', 'Cloakroom Blues'] },
    { id: 'tangerine-hustle', n: 'Tangerine Hustle', artist: 'Frankie Lum Unit', genre: 'Funk', year: 1976, decade: '70s', price: 29, shape: 'sun', pal: ['#f2b134', '#3b1f10', '#f26b21'], label: 'Hustle Hall', cat: 'GL-019', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'A fast, fierce funk LP with a bassline you can feel in your back teeth. Frankie Lum wrote the horn charts on the back of bus tickets.', tracks: ['Tangerine Hustle', 'Two Dollar Bass', 'Corner Store Breakdown', 'Hustle in the Hall', 'Orange Peel', 'Late Bus Home'] },
    { id: 'long-walk-groove', n: 'Long Walk Groove', artist: 'The Ravel Kids', genre: 'Disco', year: 1981, decade: '80s', price: 18, shape: 'waves', pal: ['#1f7a72', '#fbeedb', '#f2b134'], label: 'Kids Label', cat: 'GL-037', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'Early-eighties boogie with a children’s choir in the chorus, a drum machine that refuses to sit still, and a twelve-inch remix on side two.', tracks: ['Long Walk', 'Groove on the Corner', 'Ravel Street', 'Choir in the Kitchen', 'Long Walk (Remix)'] },
    { id: 'midnight-vinyl-mass', n: 'Midnight Vinyl Mass', artist: 'Oona Brisk', genre: 'Soul', year: 1973, decade: '70s', price: 34, shape: 'rings', pal: ['#3b1f10', '#f2b134', '#f26b21'], label: 'Brisk Sound', cat: 'GL-024', grade: 'VG+ sleeve, VG+ vinyl', blurb: 'Gospel-tinged soul cut in a church basement with the choir on the stairs. The photo on the sleeve was taken from the back pew, which is why it is the best sleeve in the crate.', tracks: ['Midnight Mass', 'Stairs Full of Singers', 'Brisk Hand', 'Vinyl Prayer', 'Basement Light', 'Amen (Fade)'] }
  ];

  var DUR = ['3:42', '4:18', '2:56', '5:07', '3:31', '4:24'];

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function byId(id) {
    for (var i = 0; i < RECORDS.length; i++) if (RECORDS[i].id === id) return RECORDS[i];
    return null;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------- generated cover art (inline SVG) ---------- */
  var uid = 0;
  function cover(r, deco) {
    var bg = r.pal[0], fg = r.pal[1], ac = r.pal[2];
    var pid = 'hp' + (++uid) + r.id.replace(/[^a-z]/g, '');
    var s = '';
    var i;
    switch (r.shape) {
      case 'sun':
        s = '<circle cx="100" cy="92" r="52" fill="' + ac + '"/><rect x="0" y="128" width="200" height="72" fill="' + fg + '"/>';
        for (i = 0; i < 5; i++) s += '<rect x="0" y="' + (136 + i * 12) + '" width="200" height="' + (3 + i) + '" fill="' + bg + '"/>';
        break;
      case 'arcs':
        [30, 60, 90, 120].forEach(function (rr) { s += '<circle cx="100" cy="200" r="' + rr + '" fill="none" stroke="' + ac + '" stroke-width="10"/>'; });
        break;
      case 'waves':
        [70, 100, 130, 160].forEach(function (y, k) {
          s += '<path d="M-10 ' + y + ' q 20 -18 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0" fill="none" stroke="' + (k % 2 ? ac : fg) + '" stroke-width="9" stroke-linecap="round"/>';
        });
        break;
      case 'triangle':
        s = '<polygon points="100,28 176,170 24,170" fill="' + ac + '"/><circle cx="100" cy="128" r="18" fill="' + fg + '"/>';
        break;
      case 'circle':
        s = '<circle cx="100" cy="100" r="72" fill="' + ac + '"/><circle cx="100" cy="100" r="22" fill="' + bg + '"/><circle cx="100" cy="100" r="6" fill="' + fg + '"/>';
        break;
      case 'stripes':
        for (i = 0; i < 8; i++) s += '<rect x="' + (i * 25) + '" y="0" width="12" height="200" fill="' + (i % 2 ? ac : fg) + '"/>';
        break;
      case 'zigzag':
        s = '<polyline points="0,150 25,60 50,150 75,60 100,150 125,60 150,150 175,60 200,150" fill="none" stroke="' + ac + '" stroke-width="16" stroke-linejoin="round"/>';
        break;
      case 'half':
        s = '<path d="M20 170 A80 80 0 0 1 180 170 Z" fill="' + ac + '"/><rect x="0" y="170" width="200" height="30" fill="' + fg + '"/>';
        break;
      case 'rings':
        [84, 68, 52, 36, 20].forEach(function (rr, k) { s += '<circle cx="100" cy="100" r="' + rr + '" fill="none" stroke="' + (k % 2 ? fg : ac) + '" stroke-width="7"/>'; });
        break;
    }
    return '<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" ' +
      (deco ? 'aria-hidden="true" focusable="false"' : 'role="img" aria-label="' + esc(r.n) + ' cover art"') + '>' +
      '<defs><pattern id="' + pid + '" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2" fill="' + fg + '"/></pattern></defs>' +
      '<rect width="200" height="200" fill="' + bg + '"/>' + s +
      '<rect width="200" height="200" fill="url(#' + pid + ')" opacity=".2"/>' +
      '<text x="12" y="190" font-family="Work Sans, Arial, sans-serif" font-size="10" font-weight="600" letter-spacing="2" fill="' + fg + '">GROOVE LAB · ' + esc(r.cat) + '</text></svg>';
  }

  /* ---------- bag (per-viewer, storage inside try/catch) ---------- */
  var bag = loadBag();
  function loadBag() {
    try {
      var v = JSON.parse(localStorage.getItem('groove-bag') || '[]');
      return Array.isArray(v) ? v.filter(function (id) { return !!byId(id); }) : [];
    } catch (e) { return []; }
  }
  function saveBag() {
    try { localStorage.setItem('groove-bag', JSON.stringify(bag)); } catch (e) { /* storage blocked: keep in memory */ }
  }
  function inBag(id) { return bag.indexOf(id) > -1; }

  var live = document.createElement('p');
  live.className = 'sr';
  live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  function say(msg) { live.textContent = ''; live.textContent = msg; }

  function toggleBag(id) {
    var r = byId(id);
    if (!r) return;
    if (inBag(id)) {
      bag = bag.filter(function (x) { return x !== id; });
      say(r.n + ' removed from your bag.');
    } else {
      bag.push(id);
      say(r.n + ' added to your bag. ' + bag.length + ' in bag.');
    }
    saveBag();
    renderBag();
  }

  function renderBag() {
    var count = bag.length, sum = 0;
    $$('.bag-count').forEach(function (el) {
      if (el.textContent !== String(count)) {
        el.textContent = count;
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
      }
    });
    var list = $('#bag-list');
    if (list) {
      if (count) {
        list.innerHTML = bag.map(function (id) {
          var r = byId(id); sum += r.price;
          return '<li><span>' + esc(r.n) + ' <small>$' + r.price + '</small></span><button type="button" data-remove="' + id + '">Remove</button></li>';
        }).join('');
      } else {
        list.innerHTML = '<li class="bag-empty">Your bag is empty. Dig the crate and pull a sleeve.</li>';
      }
    }
    var tot = $('#bag-total');
    if (tot) tot.textContent = count ? count + (count === 1 ? ' record' : ' records') + ' · $' + sum + ' before tax' : '';
    $$('[data-add]').forEach(function (btn) {
      var on = inBag(btn.getAttribute('data-add'));
      btn.textContent = on ? 'Remove from bag' : 'Add to bag';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ---------- header, bag popover, accordions ---------- */
  var head = $('.site-head');
  var menuBtn = $('.menu-btn');
  var bagBtn = $('.bag-btn');
  var bagPop = $('#bag-pop');

  function setBag(open) {
    if (!bagPop) return;
    bagPop.hidden = !open;
    bagBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function setMenu(open) {
    head.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (bagBtn) bagBtn.addEventListener('click', function () { setBag(bagPop.hidden); });
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!head.classList.contains('open')); });

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    var add = t.closest('[data-add]');
    if (add) { toggleBag(add.getAttribute('data-add')); return; }
    var rm = t.closest('[data-remove]');
    if (rm) { toggleBag(rm.getAttribute('data-remove')); return; }
    var acc = t.closest('.acc-btn');
    if (acc) {
      var open = acc.getAttribute('aria-expanded') === 'true';
      acc.setAttribute('aria-expanded', open ? 'false' : 'true');
      var panel = document.getElementById(acc.getAttribute('aria-controls'));
      if (panel) panel.hidden = open;
      return;
    }
    if (bagPop && !bagPop.hidden && !t.closest('#bag-pop, .bag-btn')) setBag(false);
    if (head.classList.contains('open') && !t.closest('.site-head')) setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setBag(false); setMenu(false); }
  });

  function chipGroup(selector, el) {
    $$(selector).forEach(function (b) { b.setAttribute('aria-pressed', b === el ? 'true' : 'false'); });
  }

  /* ---------- CRATE (signature, part 1) ---------- */
  function initCrate() {
    var grid = $('#grid'), now = $('#now'), countEl = $('#count'), empty = $('#empty');
    var state = { genre: 'All', decade: 'all', sel: null };

    grid.innerHTML = RECORDS.map(function (r) {
      return '<article class="item" data-id="' + r.id + '" data-genre="' + r.genre + '" data-decade="' + r.decade + '">' +
        '<button class="sleeve" type="button" aria-pressed="false" aria-label="Pull ' + esc(r.n) + ' by ' + esc(r.artist) + '">' +
        '<span class="disc-peek" aria-hidden="true"></span>' +
        '<span class="jacket">' + cover(r, true) + '</span></button>' +
        '<p class="meta"><span class="t">' + esc(r.n) + '</span><span class="a">' + esc(r.artist) + '</span>$' + r.price + ' · ' + r.genre + ' ' + r.year + '</p></article>';
    }).join('');

    function visibleItems() { return $$('.item', grid).filter(function (i) { return !i.hidden; }); }

    function applyFilter() {
      var shown = 0;
      $$('.item', grid).forEach(function (it) {
        var ok = (state.genre === 'All' || it.getAttribute('data-genre') === state.genre) &&
                 (state.decade === 'all' || it.getAttribute('data-decade') === state.decade);
        it.hidden = !ok;
        if (ok) shown++;
      });
      if (state.sel) {
        var selItem = $('.item[data-id="' + state.sel + '"]', grid);
        if (selItem && selItem.hidden) pull(null);
      }
      countEl.textContent = shown;
      empty.hidden = shown > 0;
    }

    function renderNow() {
      var r = state.sel ? byId(state.sel) : null;
      if (!r) {
        now.innerHTML = '<div class="now-idle"><span class="eyebrow">Nothing pulled yet</span>' +
          '<p class="small">Tap a sleeve to slide it out. Its details and a bag button land here.</p></div>';
        return;
      }
      now.innerHTML = '<div class="now-cover">' + cover(r, false) + '</div>' +
        '<span class="eyebrow">' + r.genre + ' · ' + r.year + ' · ' + esc(r.label) + '</span>' +
        '<h3>' + esc(r.n) + '</h3>' +
        '<p>' + esc(r.artist) + '</p>' +
        '<p class="small">' + esc(r.blurb) + '</p>' +
        '<p class="price">$' + r.price + ' · ' + esc(r.grade) + '</p>' +
        '<div class="now-actions"><button class="btn primary" type="button" data-add="' + r.id + '">Add to bag</button>' +
        '<a class="btn ghost" href="record.html?r=' + r.id + '">Open the record</a></div>';
      renderBag();
    }

    function pull(id) {
      state.sel = id;
      $$('.item', grid).forEach(function (it) {
        var s = $('.sleeve', it);
        var on = it.getAttribute('data-id') === id;
        s.classList.toggle('is-pulled', on);
        s.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderNow();
    }

    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('.sleeve');
      if (!btn) return;
      var id = btn.closest('.item').getAttribute('data-id');
      pull(state.sel === id ? null : id);
    });

    $$('[data-genre-chip]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.genre = b.getAttribute('data-genre-chip');
        chipGroup('[data-genre-chip]', b);
        applyFilter();
      });
    });
    $$('[data-decade-chip]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.decade = b.getAttribute('data-decade-chip');
        chipGroup('[data-decade-chip]', b);
        applyFilter();
      });
    });

    $('#random').addEventListener('click', function () {
      var vis = visibleItems();
      if (!vis.length) return;
      var pickItem = vis[Math.floor(Math.random() * vis.length)];
      pull(pickItem.getAttribute('data-id'));
      var s = $('.sleeve', pickItem);
      s.classList.remove('flash');
      void s.offsetWidth;
      s.classList.add('flash');
    });

    $('#reset').addEventListener('click', function () {
      state.genre = 'All';
      state.decade = 'all';
      chipGroup('[data-genre-chip]', $('[data-genre-chip="All"]'));
      chipGroup('[data-decade-chip]', $('[data-decade-chip="all"]'));
      applyFilter();
    });

    applyFilter();
    renderNow();
  }

  /* ---------- RECORD (signature, part 2): turntable + 8 s Web Audio loop ---------- */
  function initRecord() {
    var id = 'hot-tar-sunset';
    try {
      var q = new URLSearchParams(location.search).get('r');
      if (q && byId(q)) id = q;
    } catch (e) { /* keep default */ }
    var r = byId(id);

    function setText(sel, txt) { var el = $(sel); if (el) el.textContent = txt; }
    setText('#rec-eyebrow', 'Record of the week · ' + r.genre + ' · ' + r.year);
    setText('#rec-t', r.n);
    setText('#rec-artist', r.artist);
    setText('#blurb', r.blurb);
    setText('#price', '$' + r.price);
    setText('#s-label', r.label);
    setText('#s-cat', r.cat);
    setText('#s-grade', r.grade);
    setText('#s-year', String(r.year));
    setText('#s-genre', r.genre);
    document.title = 'Groove Lab | ' + r.n + ' (concept)';
    var cov = $('[data-cover="current"]');
    if (cov) cov.innerHTML = cover(r, true);
    var add = $('#add');
    if (add) add.setAttribute('data-add', r.id);

    $('#tracks').innerHTML = r.tracks.map(function (t, i) {
      return '<li><span>' + esc(t) + '</span><span class="dur">' + DUR[i % DUR.length] + '</span></li>';
    }).join('');

    var notes = [
      { t: 'Liner notes', b: r.blurb },
      { t: 'Condition report', b: 'Graded ' + r.grade + ' by the Monday team. Cleaned on the vacuum machine, checked on a turntable with a stylus gauge, and sleeved in a new inner. Catalogue ' + r.cat + '.' },
      { t: 'Shipping and returns', b: 'Pickup at 418 Alder Street, or a padded mailer for orders over $40. Returns accepted within seven days if a side skips. Store credit on request.' }
    ];
    var acc = $('#notes');
    if (acc) {
      acc.innerHTML = notes.map(function (n, i) {
        return '<div class="acc"><h3><button class="acc-btn" type="button" aria-expanded="' + (i === 0 ? 'true' : 'false') + '" aria-controls="note-' + i + '">' + n.t + '</button></h3>' +
          '<div class="acc-body" id="note-' + i + '"' + (i === 0 ? '' : ' hidden') + '><p>' + esc(n.b) + '</p></div></div>';
      }).join('');
    }

    var pairs = $('#pairs');
    if (pairs) {
      pairs.innerHTML = RECORDS.filter(function (x) { return x.id !== r.id; })
        .sort(function (a, b) { return (b.genre === r.genre) - (a.genre === r.genre); })
        .slice(0, 3).map(function (x) {
          return '<a class="pick" href="record.html?r=' + x.id + '"><span class="jacket-mini">' + cover(x, true) + '</span>' +
            '<span class="pick-body"><span class="eyebrow">' + x.genre + ' · ' + x.year + '</span>' +
            '<span class="pick-t">' + esc(x.n) + '</span><span class="pick-a">' + esc(x.artist) + '</span>' +
            '<span class="price">$' + x.price + '</span></span></a>';
        }).join('');
    }

    /* turntable state */
    var deck = $('#deck'), playBtn = $('#play'), stopBtn = $('#stop'), muteBtn = $('#mute');
    var volIn = $('#vol'), status = $('#status'), beatsEl = $('#beats');
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx = null, master = null, noiseBuf = null, timer = 0, raf = 0;
    var playing = false, nextT = 0, step = 0, queue = [], vol = 0.6, muted = false;
    var BEAT = 0.5; /* 120 bpm, 16 beats = 8 seconds */
    var CHORDS = [[146.83, 174.61, 220, 261.63], [233.08, 293.66, 349.23, 440], [196, 246.94, 293.66, 369.99], [220, 277.18, 329.63, 392]];
    var ROOTS = [73.42, 58.27, 98, 55];

    for (var b = 0; b < 16; b++) {
      var dot = document.createElement('span');
      if (b && b % 4 === 0) dot.className = 'bar';
      beatsEl.appendChild(dot);
    }
    var beatDots = $$('span', beatsEl);

    function ensure() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
      if (!AC) return false;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        var len = Math.floor(ctx.sampleRate * 0.5);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        return true;
      } catch (e) { ctx = null; return false; }
    }

    function applyVol() {
      if (!master) return;
      var target = (playing && !muted) ? vol * 0.25 : 0; /* master never above 0.25 */
      master.gain.setTargetAtTime(target, ctx.currentTime, 0.03);
    }

    function tone(freq, t, dur, type, gain, cut) {
      var o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = type; o.frequency.value = freq;
      f.type = 'lowpass'; f.frequency.value = cut;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f); f.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.05);
    }
    function kick(t) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.15);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.32);
    }
    function noise(t, dur, type, freq, gain) {
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf;
      f.type = type; f.frequency.value = freq;
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      s.connect(f); f.connect(g); g.connect(master);
      s.start(t); s.stop(t + dur + 0.02);
    }
    function schedule(b, t) {
      var bar = b >> 2, inBar = b & 3, chord = CHORDS[bar];
      if (inBar === 0) chord.forEach(function (f) { tone(f, t, 1.9, 'sawtooth', 0.035, 1400); });
      tone(inBar === 1 || inBar === 3 ? ROOTS[bar] * 2 : ROOTS[bar], t, 0.42, 'square', 0.12, 500);
      if (inBar === 0 || inBar === 2) kick(t);
      if (inBar === 1 || inBar === 3) noise(t, 0.18, 'bandpass', 1800, 0.5);
      noise(t, 0.05, 'highpass', 7000, 0.18);
      noise(t + BEAT / 2, 0.05, 'highpass', 7000, 0.12);
      if (inBar === 2) tone(chord[3] * 2, t, 0.3, 'triangle', 0.05, 3000);
    }
    function pump() {
      if (!playing || !ctx) return;
      var horizon = ctx.currentTime + 0.12;
      while (nextT < horizon) {
        schedule(step, nextT);
        queue.push({ t: nextT, b: step });
        nextT += BEAT;
        step = (step + 1) % 16;
      }
    }
    function tick() {
      if (!playing || !ctx) return;
      var now2 = ctx.currentTime;
      while (queue.length && queue[0].t <= now2) {
        var q = queue.shift();
        beatDots.forEach(function (d, i) { d.classList.toggle('on', i === q.b); });
      }
      raf = requestAnimationFrame(tick);
    }
    function setDeck(on) { deck.classList.toggle('playing', on); }
    function setPlayBtn(on) {
      playBtn.textContent = on ? 'Pause loop' : 'Spin the loop';
      playBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    function play() {
      if (playing) return;
      if (!ensure()) {
        setDeck(true);
        status.textContent = 'Audio is not available in this browser. The record still spins.';
        return;
      }
      playing = true;
      nextT = ctx.currentTime + 0.06;
      applyVol();
      pump();
      timer = setInterval(pump, 25);
      raf = requestAnimationFrame(tick);
      setDeck(true);
      setPlayBtn(true);
      status.textContent = 'Playing the 8-second loop. Chords, bassline and drums.';
    }
    function pause() {
      if (!playing) return;
      playing = false;
      clearInterval(timer);
      cancelAnimationFrame(raf);
      queue = [];
      applyVol();
      setDeck(false);
      setPlayBtn(false);
      status.textContent = 'Paused. Press Spin to carry on.';
    }
    function stop() {
      pause();
      step = 0;
      beatDots.forEach(function (d) { d.classList.remove('on'); });
      status.textContent = 'Stopped. Press Spin to hear the loop from the top.';
    }

    playBtn.addEventListener('click', function () { if (playing) pause(); else play(); });
    stopBtn.addEventListener('click', stop);
    muteBtn.addEventListener('click', function () {
      muted = !muted;
      muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
      muteBtn.textContent = muted ? 'Unmute' : 'Mute';
      applyVol();
    });
    volIn.addEventListener('input', function () {
      vol = Number(volIn.value) / 100;
      applyVol();
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    window.addEventListener('pagehide', pause);
  }

  /* ---------- VISIT ---------- */
  function initVisit() {
    var H = { 0: [12, 18], 2: [11, 20], 3: [11, 20], 4: [11, 20], 5: [11, 20], 6: [10, 21] };
    var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    function fmt(h) { return (h % 12 || 12) + ' ' + (h >= 12 ? 'pm' : 'am'); }
    function refresh() {
      var d = new Date(), day = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
      var r = H[day], st = $('#open-status'), dot = $('#open-dot'), line = $('#open-line');
      if (r && h >= r[0] && h < r[1]) {
        st.textContent = 'open now';
        dot.classList.remove('closed');
        line.textContent = 'Open until ' + fmt(r[1]) + ' today.';
      } else {
        st.textContent = 'closed';
        dot.classList.add('closed');
        var next = null;
        for (var i = 0; i < 8 && !next; i++) {
          var dd = (day + i) % 7, rr = H[dd];
          if (rr && (i > 0 || h < rr[0])) next = { i: i, dd: dd, t: rr[0] };
        }
        if (next) {
          var when = next.i === 0 ? 'today' : next.i === 1 ? 'tomorrow' : names[next.dd];
          line.textContent = 'We open ' + when + ' at ' + fmt(next.t) + '.';
        }
      }
      $$('tr[data-day]').forEach(function (tr) { tr.classList.toggle('today', Number(tr.getAttribute('data-day')) === day); });
    }
    refresh();
    setInterval(refresh, 60000);

    var pins = $$('.pin'), info = $('#map-info');
    pins.forEach(function (p) {
      p.addEventListener('click', function () {
        pins.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        p.setAttribute('aria-pressed', 'true');
        info.textContent = p.getAttribute('data-info');
      });
    });

    var slots = $$('.slot'), timeIn = $('#time-input');
    slots.forEach(function (s) {
      s.addEventListener('click', function () {
        slots.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        s.setAttribute('aria-pressed', 'true');
        timeIn.value = s.textContent.trim();
      });
    });
  }

  /* ---------- boot ---------- */
  $$('[data-cover]').forEach(function (el) {
    var r = byId(el.getAttribute('data-cover'));
    if (r) el.innerHTML = cover(r, true);
  });

  var page = document.body.getAttribute('data-page');
  if (page === 'crate') initCrate();
  if (page === 'record') initRecord();
  if (page === 'visit') initVisit();
  renderBag();
})();
