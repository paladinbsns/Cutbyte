/* Kite Learning - concept demo behaviour (vanilla JS, no libraries) */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STAR = 'M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.4 5.7 21.1l1.5-7L2 9.3l7-.8z';
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#ff6fa5" stroke="#1a1a40" stroke-width="2" stroke-linejoin="round"/></svg>';
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  };
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function bump(el) { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  /* ---------- mobile burger ---------- */
  var burger = $('.burger');
  var nav = $('#site-nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- home: Kit follows the pointer ---------- */
  var kw = $('#kit-wrap');
  if (kw && !reduce) {
    var hero = kw.closest('.hero');
    var tx = 0, ty = 0, cx = 0, cy = 0, kraf = 0;
    var kstep = function () {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      kw.style.transform = 'translate(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px) rotate(' + (cx * 0.15).toFixed(2) + 'deg)';
      kraf = (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) ? requestAnimationFrame(kstep) : 0;
    };
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 36;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 24;
      if (!kraf) kraf = requestAnimationFrame(kstep);
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!kraf) kraf = requestAnimationFrame(kstep); });
  }

  /* ---------- home: one-question quiz ---------- */
  var say = $('#quiz-say');
  $$('.choice').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.choice').forEach(function (o) { o.classList.remove('is-right', 'is-wrong'); });
      void b.offsetWidth;
      if (b.getAttribute('data-v') === '12') {
        b.classList.add('is-right');
        if (say) say.textContent = 'Pop! 12 is right. Seven and five make a dozen.';
      } else {
        b.classList.add('is-wrong');
        if (say) say.textContent = 'Almost. ' + b.getAttribute('data-v') + ' is not it. Count on from 7 by five.';
      }
    });
  });

  /* ---------- lessons library ---------- */
  var LESSONS = [
    ['count20', 'Counting to 20', 'numbers', 'Numbers · 9 lessons', 75, '#5bd66b'],
    ['friends10', 'Friends of 10', 'numbers', 'Numbers · 6 lessons', 100, '#ffd23f'],
    ['bigger', 'Bigger or smaller', 'numbers', 'Numbers · 5 lessons', 30, '#4cc9ff'],
    ['add5s', 'Adding in 5s', 'numbers', 'Numbers · 4 lessons', 0, '#ff6fa5'],
    ['abc', 'Letter sounds A to F', 'letters', 'Letters · 6 lessons', 60, '#ff6fa5'],
    ['rhyme', 'Rhyme time', 'letters', 'Letters · 5 lessons', 20, '#ffd23f'],
    ['roll', 'Shapes that roll', 'shapes', 'Shapes · 6 lessons', 40, '#5bd66b'],
    ['corners', 'Corners and sides', 'shapes', 'Shapes · 5 lessons', 100, '#4cc9ff'],
    ['kite', 'Build a kite', 'shapes', 'Shapes · 4 lessons', 0, '#ff6fa5'],
    ['clock', 'Read the clock', 'time', 'Time · 8 lessons', 10, '#4cc9ff'],
    ['half', 'Half past', 'time', 'Time · 4 lessons', 0, '#ffd23f'],
    ['week', 'Days of the week', 'time', 'Time · 5 lessons', 50, '#5bd66b']
  ];
  var STICKERS = [
    ['#ffd23f', '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.4 5.7 21.1l1.5-7L2 9.3l7-.8z"/>'],
    ['#ff6fa5', '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>'],
    ['#4cc9ff', '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2 2M16.7 16.7l2 2M5.3 18.7l2-2M16.7 7.3l2-2" stroke="#1a1a40" stroke-width="2" stroke-linecap="round" fill="none"/>'],
    ['#5bd66b', '<path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.5-1.5A4 4 0 0 1 17 18z"/>'],
    ['#ff6fa5', '<path d="M14 3a9 9 0 1 0 7 14 7 7 0 0 1-7-14z"/>'],
    ['#ffd23f', '<path d="M12 2L22 12 12 22 2 12z"/>']
  ];

  var listEl = $('#lessons');
  if (listEl) {
    var prog = {};
    try { prog = JSON.parse(store.get('kite-progress') || '{}') || {}; } catch (e) { prog = {}; }
    var filter = 'all';
    var stickersEl = $('#stickers');

    var getP = function (id) {
      if (typeof prog[id] === 'number') return prog[id];
      for (var i = 0; i < LESSONS.length; i++) if (LESSONS[i][0] === id) return LESSONS[i][4];
      return 0;
    };
    var starsFor = function (p) { return p >= 100 ? 3 : p >= 60 ? 2 : p >= 25 ? 1 : 0; };
    var saveProg = function () { store.set('kite-progress', JSON.stringify(prog)); };
    var starsHTML = function () { var s = ''; for (var k = 0; k < 3; k++) s += '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR + '"/></svg>'; return s; };

    var cardHTML = function (l) {
      var id = l[0], p = getP(id), label = p >= 100 ? 'Replay' : p > 0 ? 'Continue' : 'Start lesson';
      return '<article class="card lesson" data-id="' + id + '" data-s="' + l[2] + '" style="--c:' + l[5] + '">' +
        '<div class="lesson-head"><div class="ring"><svg viewBox="0 0 88 88" aria-hidden="true"><circle class="track" cx="44" cy="44" r="36"/><circle class="bar" cx="44" cy="44" r="36"/></svg><span class="ring-num">' + p + '%</span></div>' +
        '<div><h3>' + l[1] + '</h3><p class="lesson-meta">' + l[3] + '</p></div></div>' +
        '<div class="stars" role="img" aria-label="' + starsFor(p) + ' of 3 stars">' + starsHTML() + '</div>' +
        '<div class="lesson-foot"><button class="btn btn--sm" type="button" data-start="' + id + '">' + label + '</button></div>' +
        '</article>';
    };

    var updateCard = function (id) {
      var card = listEl.querySelector('[data-id="' + id + '"]');
      if (!card) return;
      var p = getP(id), n = starsFor(p);
      card.querySelector('.bar').style.setProperty('--off', (226.19 * (1 - p / 100)).toFixed(1));
      card.querySelector('.ring-num').textContent = p + '%';
      card.querySelector('.stars').setAttribute('aria-label', n + ' of 3 stars');
      $$('.star', card).forEach(function (st, i) {
        var was = st.classList.contains('on');
        var on = i < n;
        st.classList.toggle('on', on);
        if (on && !was) { st.classList.remove('pop'); void st.getBoundingClientRect(); st.classList.add('pop'); }
      });
      card.querySelector('[data-start]').textContent = p >= 100 ? 'Replay' : p > 0 ? 'Continue' : 'Start lesson';
    };

    var applyFilter = function () {
      $$('.lesson', listEl).forEach(function (c) { c.hidden = filter !== 'all' && c.getAttribute('data-s') !== filter; });
    };

    var updateQuest = function () {
      var done = LESSONS.filter(function (l) { return getP(l[0]) >= 100; }).length;
      var q = Math.min(done, 3);
      var fill = $('#quest-fill');
      if (fill) fill.style.setProperty('--f', (q / 3).toFixed(3));
      var qt = $('#quest-text'); if (qt) qt.textContent = q + ' of 3 lessons finished';
      var qb = $('#quest-bar'); if (qb) qb.setAttribute('aria-valuenow', String(q));
      var sc = $('#sticker-count'); if (sc) sc.textContent = Math.min(done, 6) + '/6';
      if (stickersEl) {
        $$('.sticker', stickersEl).forEach(function (s, i) {
          var got = i < done;
          var was = s.classList.contains('got');
          s.classList.toggle('got', got);
          if (got && !was) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
        });
      }
    };

    var renderStickers = function () {
      if (!stickersEl) return;
      stickersEl.innerHTML = STICKERS.map(function (s, i) {
        return '<div class="sticker" style="--c:' + s[0] + '" aria-hidden="true"><svg viewBox="0 0 24 24" fill="#1a1a40">' + s[1] + '</svg></div>';
      }).join('');
    };

    var render = function () {
      listEl.innerHTML = LESSONS.map(cardHTML).join('');
      applyFilter();
      // start rings empty, then fill them so the progress visibly animates in
      renderStickers();
      updateQuest();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { LESSONS.forEach(function (l) { updateCard(l[0]); }); });
      });
    };

    listEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-start]');
      if (!btn) return;
      var id = btn.getAttribute('data-start');
      var p = getP(id);
      if (p >= 100) {
        updateCard(id);
        var card = listEl.querySelector('[data-id="' + id + '"]');
        $$('.star', card).forEach(function (st) { st.classList.remove('pop'); void st.getBoundingClientRect(); st.classList.add('pop'); });
        return;
      }
      prog[id] = Math.min(100, p + 25);
      saveProg();
      updateCard(id);
      updateQuest();
    });

    var tabs = $$('.tab');
    var setFilter = function (f) {
      filter = f;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-f') === f;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      applyFilter();
    };
    tabs.forEach(function (t, idx) {
      t.addEventListener('click', function () { setFilter(t.getAttribute('data-f')); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (idx + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (idx - 1 + tabs.length) % tabs.length;
        if (n === null) return;
        e.preventDefault();
        tabs[n].focus();
        setFilter(tabs[n].getAttribute('data-f'));
      });
    });

    render();
  }

  /* ---------- parents: monthly / yearly switch ---------- */
  var billSwitch = $('#bill-switch');
  if (billSwitch) {
    billSwitch.addEventListener('click', function () {
      var on = billSwitch.getAttribute('aria-checked') !== 'true';
      billSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
      $$('[data-price-m]').forEach(function (el) {
        el.textContent = '$' + (on ? el.getAttribute('data-price-y') : el.getAttribute('data-price-m'));
      });
    });
  }

  /* ---------- parents: FAQ accordion ---------- */
  $$('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (panel) panel.hidden = !open;
    });
  });

  /* ---------- play: tip button ---------- */
  var tipBtn = $('#tip');
  if (tipBtn) {
    var tips = [
      'Count on from the bigger number. For 7 + 5, start at 7 and count five more.',
      'Pairs that make 10 are friends: 3 and 7, 4 and 6, 2 and 8.',
      'Times tables are repeated adding. 4 x 3 is 4 + 4 + 4.'
    ];
    var tipI = -1;
    tipBtn.addEventListener('click', function () {
      tipI = (tipI + 1) % tips.length;
      $('#tip-text').textContent = tips[tipI];
    });
  }

  /* ---------- play: Balloon Math ---------- */
  var cv = $('#game');
  if (cv) {
    var ctx = cv.getContext('2d');
    var stage = $('#stage');
    var overlay = $('#overlay');
    var startBtn = $('#start');
    var ovH = $('#ov-h'), ovP = $('#ov-p');
    var ansBtns = $$('.answer');
    var qEl = $('#question'), fb = $('#feedback'), heartsEl = $('#hearts'), bestEl = $('#best');
    var scoreEl = $('#score'), streakEl = $('#streak'), levelEl = $('#level');
    var hudScore = $('#hud-score'), hudStreak = $('#hud-streak');
    var COLORS = ['#ffd23f', '#ff6fa5', '#4cc9ff', '#5bd66b'];
    var R_MAX = 44;

    var W = 300, H = 380, R = 36, dpr = 1;
    var state = 'idle';
    var score = 0, streak = 0, correct = 0, lives = 3, level = 1, answer = 0;
    var balloons = [], parts = [];
    var best = Number(store.get('kite-best')) || 0;
    var visible = true, raf = 0, last = 0, clock = 0;

    var laneX = function (i) { return W * (i + 0.5) / 4; };
    var feedback = function (msg, cls) { fb.textContent = msg; fb.className = 'feedback' + (cls ? ' ' + cls : ''); };

    var resize = function () {
      W = stage.clientWidth;
      H = Math.round(Math.min(560, Math.max(380, W * 1.15)));
      R = Math.min(R_MAX, W / 9.5);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    var makeQ = function () {
      var x, y;
      if (level === 1) { x = rnd(1, 9); y = rnd(1, 10 - x); return { q: x + ' + ' + y, a: x + y }; }
      if (level === 2) { x = rnd(2, 19); y = rnd(1, 20 - x); return { q: x + ' + ' + y, a: x + y }; }
      if (level === 3 && rnd(0, 1) === 0) { x = rnd(3, 19); y = rnd(1, 20 - x); return { q: x + ' + ' + y, a: x + y }; }
      if (level === 3 || (level >= 4 && rnd(0, 1) === 0)) { x = rnd(5, 20); y = rnd(1, x); return { q: x + ' - ' + y, a: x - y }; }
      x = rnd(2, 5); y = rnd(2, 10); return { q: x + ' x ' + y, a: x * y };
    };

    var distractors = function (a) {
      var set = [a], guard = 0;
      while (set.length < 4 && guard++ < 300) {
        var d = a + rnd(-4, 4);
        if (d >= 0 && set.indexOf(d) < 0) set.push(d);
      }
      for (var k = 1; set.length < 4; k++) set.push(a + 10 + k);
      return shuffle(set);
    };

    var setValues = function (vals) {
      balloons.forEach(function (b, i) {
        b.v = vals[i];
        ansBtns[i].querySelector('span').textContent = vals[i];
      });
    };

    var newQuestion = function () {
      var m = makeQ();
      answer = m.a;
      setValues(distractors(answer));
      qEl.textContent = m.q + ' = ?';
      bump(qEl);
    };

    var speed = function () { return (50 + (level - 1) * 12) * (0.85 + Math.random() * 0.3); };
    var spawn = function (b, stagger) {
      b.y = H + R * 1.6 + (stagger ? Math.random() * H * 0.55 : 0);
      b.vy = speed();
      b.ph = Math.random() * 6.28;
    };

    var burst = function (x, y, colors, n) {
      n = reduce ? Math.min(n, 6) : n;
      for (var k = 0; k < n && parts.length < 240; k++) {
        parts.push({
          x: x, y: y,
          vx: (Math.random() - 0.5) * 380,
          vy: -(Math.random() * 340 + 120),
          r: Math.random() * 6, vr: (Math.random() - 0.5) * 12,
          s: 6 + Math.random() * 6,
          c: colors[k % colors.length],
          life: 1.1 + Math.random() * 0.6, max: 1.7
        });
      }
      ensureLoop();
    };

    var updateHud = function () {
      scoreEl.textContent = score;
      streakEl.textContent = streak;
      levelEl.textContent = level;
      heartsEl.setAttribute('aria-label', lives + ' lives left');
      heartsEl.innerHTML = [0, 1, 2].map(function (i) {
        return '<span class="' + (i < lives ? '' : 'lost') + '">' + HEART + '</span>';
      }).join('');
      bestEl.textContent = best;
    };

    var gameOver = function () {
      state = 'over';
      ansBtns.forEach(function (b) { b.disabled = true; });
      if (score > best) { best = score; store.set('kite-best', String(best)); }
      ovH.textContent = 'Splat! Game over';
      ovP.textContent = 'You scored ' + score + (score >= best && score > 0 ? '. New best!' : '. Best: ' + best + '.');
      startBtn.textContent = 'Fly again';
      overlay.hidden = false;
      updateHud();
      startBtn.focus({ preventScroll: true });
      ensureLoop();
    };

    var escapeBalloon = function (i) {
      var b = balloons[i];
      spawn(b, false);
      if (b.v === answer) {
        lives--;
        streak = 0;
        feedback('It floated away! ' + answer + ' was the one.', 'bad');
        updateHud();
        if (lives <= 0) { gameOver(); return; }
        newQuestion();
      } else {
        var others = balloons.map(function (x) { return x.v; });
        var nv = answer + 1, guard = 0;
        do { nv = Math.max(0, answer + rnd(-4, 4)); guard++; } while ((nv === answer || others.indexOf(nv) >= 0) && guard < 100);
        b.v = nv;
        ansBtns[i].querySelector('span').textContent = nv;
      }
    };

    var pick = function (i) {
      if (state !== 'playing') return;
      var b = balloons[i];
      if (!b) return;
      if (b.v === answer) {
        streak++;
        var pts = 10 + 5 * Math.floor(streak / 5);
        score += pts;
        correct++;
        burst(laneX(i), b.y, [COLORS[i], '#ffffff', COLORS[(i + 1) % 4]], 26);
        spawn(b, false);
        feedback('Pop! +' + pts + (streak >= 5 ? ' · streak ' + streak : ''), 'good');
        var nl = 1 + Math.floor(correct / 6);
        if (nl > level) {
          level = nl;
          burst(W / 2, H * 0.35, COLORS, 60);
          feedback('Level ' + level + '! The balloons climb faster.', 'good');
        }
        newQuestion();
      } else {
        streak = 0;
        b.shake = 0.5;
        feedback('Not ' + b.v + '. Find ' + answer + '!', 'bad');
      }
      bump(hudScore); bump(hudStreak);
      updateHud();
      ensureLoop();
    };

    var start = function () {
      score = 0; streak = 0; correct = 0; lives = 3; level = 1;
      if (!balloons.length) {
        balloons = [0, 1, 2, 3].map(function (i) { return { lane: i, v: 0, y: 0, vy: 0, ph: 0, shake: 0, dx: 0 }; });
      }
      balloons.forEach(function (b) { spawn(b, true); });
      state = 'playing';
      overlay.hidden = true;
      ansBtns.forEach(function (b) { b.disabled = false; });
      newQuestion();
      feedback('Find the answer and pop it!', '');
      updateHud();
      ensureLoop();
      ansBtns[0].focus({ preventScroll: true });
    };

    var update = function (dt) {
      if (state !== 'playing') { /* frozen balloons under the overlay */ }
      else {
        for (var i = 0; i < balloons.length; i++) {
          var b = balloons[i];
          b.y -= b.vy * dt;
          if (b.shake > 0) b.shake -= dt;
          if (b.y < -R * 1.3) { escapeBalloon(i); if (state !== 'playing') break; }
        }
      }
      parts = parts.filter(function (p) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.vx *= 0.99; p.r += p.vr * dt; p.life -= dt;
        return p.life > 0 && p.y < H + 30;
      });
    };

    var roundRectPath = function () {};

    var draw = function () {
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#7fd3ff'); g.addColorStop(0.7, '#e4f8ff'); g.addColorStop(1, '#fff3c4');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // drifting clouds
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (var c = 0; c < 3; c++) {
        var cxp = ((clock * (10 + c * 4) + c * W * 0.45) % (W + 140)) - 70;
        var cyp = H * (0.1 + c * 0.11);
        ctx.beginPath();
        ctx.ellipse(cxp, cyp, 34, 16, 0, 0, Math.PI * 2);
        ctx.ellipse(cxp + 26, cyp + 4, 26, 13, 0, 0, Math.PI * 2);
        ctx.ellipse(cxp - 24, cyp + 5, 22, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // balloons
      balloons.forEach(function (b, i) {
        var shakeX = b.shake > 0 ? Math.sin(b.shake * 60) * 8 * (b.shake / 0.5) : 0;
        var x = laneX(i) + Math.sin(clock * 1.4 + b.ph) * 6 + shakeX;
        var y = b.y;
        b.dx = x;
        var col = COLORS[i];
        ctx.strokeStyle = '#1a1a40';
        ctx.globalAlpha = 0.55; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y + R * 1.2);
        ctx.bezierCurveTo(x - 10, y + R * 1.9, x + 10, y + R * 2.4, x, y + R * 2.95);
        ctx.stroke();
        ctx.globalAlpha = 1;
        var grd = ctx.createRadialGradient(x - R * 0.35, y - R * 0.45, R * 0.1, x, y, R * 1.2);
        grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.3, col); grd.addColorStop(1, col);
        ctx.beginPath();
        ctx.ellipse(x, y, R * 0.9, R * 1.08, 0, 0, Math.PI * 2);
        ctx.fillStyle = grd; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#1a1a40'; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 6, y + R * 1.06); ctx.lineTo(x + 6, y + R * 1.06); ctx.lineTo(x, y + R * 1.06 + 8); ctx.closePath();
        ctx.fillStyle = col; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1a1a40';
        ctx.font = '700 ' + Math.round(R * 0.85) + 'px Fredoka, "Trebuchet MS", system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(b.v), x, y + 2);
      });

      // grass hill along the bottom
      var gy = H - H * 0.085;
      ctx.fillStyle = '#5bd66b';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, gy);
      var step = W / 6;
      for (var x0 = 0; x0 < W; x0 += step) ctx.arc(x0 + step / 2, gy, step / 2, Math.PI, 0, false);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#1a1a40'; ctx.stroke();

      // confetti and pop sparks
      parts.forEach(function (p) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max));
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      });
    };

    var tick = function (t) {
      raf = 0;
      var dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
      last = t;
      clock += dt;
      update(dt);
      draw();
      ensureLoop();
    };

    // loop only runs while playing or celebrating, and only while visible on screen
    var ensureLoop = function () {
      var want = visible && !document.hidden && (state === 'playing' || parts.length > 0);
      if (want) {
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      } else {
        draw();
      }
    };

    cv.addEventListener('pointerdown', function (e) {
      if (state !== 'playing') return;
      var rect = cv.getBoundingClientRect();
      var px = e.clientX - rect.left, py = e.clientY - rect.top;
      var hit = -1, bestD = 1e9;
      balloons.forEach(function (b, i) {
        var dx = (px - b.dx) / (R * 1.1), dy = (py - b.y) / (R * 1.3);
        var d = dx * dx + dy * dy;
        if (d <= 1 && d < bestD) { bestD = d; hit = i; }
      });
      if (hit >= 0) pick(hit);
    });
    ansBtns.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    document.addEventListener('keydown', function (e) {
      if (state !== 'playing') return;
      if (e.key >= '1' && e.key <= '4') pick(Number(e.key) - 1);
    });
    startBtn.addEventListener('click', start);
    $('#restart').addEventListener('click', start);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; ensureLoop(); }).observe(stage);
    }
    document.addEventListener('visibilitychange', ensureLoop);
    window.addEventListener('resize', function () { resize(); ensureLoop(); });

    resize();
    updateHud();
    draw();
  }
})();
