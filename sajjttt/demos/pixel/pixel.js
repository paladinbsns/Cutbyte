/* Pixel Forge concept site. Vanilla JS, no libraries. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  /* ---------- seeded pixel art (box art + avatars) ---------- */
  function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= (s << 13) >>> 0; s ^= s >>> 17; s ^= (s << 5) >>> 0; s >>>= 0; return s / 4294967296; }; }
  const ART = {
    moth:   ['#06061a', '#ffb000', '#ff3da5', '#9be7ff', '#ecfff1'],
    grid:   ['#06061a', '#7dff9b', '#ff3da5', '#ffb000', '#9be7ff'],
    bazaar: ['#1a0f1f', '#ffb000', '#7dff9b', '#ff3da5', '#f2e6c9'],
    tide:   ['#031a2b', '#9be7ff', '#2fa9c9', '#7dff9b', '#ecfff1'],
    salt:   ['#15061f', '#ff3da5', '#ffb000', '#ecfff1', '#9be7ff'],
    cart:   ['#0e0e0e', '#7dff9b', '#ffb000', '#ecfff1', '#666a8a']
  };
  function drawArt(cv) {
    const key = cv.dataset.art, pal = ART[key] || ART.grid, ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const N = 16, cs = cv.width / N, r = rng(hash(key));
    ctx.fillStyle = pal[0]; ctx.fillRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = pal[3]; ctx.fillRect(Math.floor(r() * N) * cs, Math.floor(r() * N) * cs, cs, cs); }
    const g = [];
    for (let y = 2; y < 13; y++) { g[y] = []; for (let x = 0; x < 8; x++) { const v = r(); const k = v < .35 ? 0 : v < .6 ? 1 : v < .8 ? 2 : v < .92 ? 3 : 4; g[y][x] = k; g[y][N - 1 - x] = k; } }
    for (let y = 2; y < 13; y++) for (let x = 0; x < N; x++) { const k = g[y][x]; if (k) { ctx.fillStyle = pal[k]; ctx.fillRect(x * cs, y * cs, cs, cs); } }
    ctx.drawImage(cv, 0, 6 * cs, cv.width, cs, 2 * cs, 6 * cs, cv.width, cs); // glitch slice
    ctx.fillStyle = pal[2]; ctx.fillRect(0, 14 * cs, cv.width, cs);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < cv.height; y += 2) ctx.fillRect(0, y, cv.width, 1);
  }
  function drawAvatar(cv) {
    const ctx = cv.getContext('2d'), r = rng(hash(cv.dataset.avatar)), N = 8, cs = cv.width / N;
    const pal = ['#06061a', '#7dff9b', '#ff3da5', '#ffb000', '#9be7ff'];
    ctx.fillStyle = pal[0]; ctx.fillRect(0, 0, cv.width, cv.height);
    for (let y = 1; y <= 6; y++) for (let x = 0; x < 4; x++) {
      const k = r() < .7 ? 1 + Math.floor(r() * 4) : 0;
      if (!k) continue;
      ctx.fillStyle = pal[k]; ctx.fillRect(x * cs, y * cs, cs, cs); ctx.fillRect((N - 1 - x) * cs, y * cs, cs, cs);
    }
    ctx.fillStyle = pal[0]; ctx.fillRect(2 * cs, 3 * cs, cs, cs); ctx.fillRect(5 * cs, 3 * cs, cs, cs);
  }
  $$('canvas[data-art]').forEach(drawArt);
  $$('canvas[data-avatar]').forEach(drawAvatar);

  /* ---------- burger menu ---------- */
  const burger = $('.burger'), nav = $('#nav');
  function closeNav(focus) { if (!nav) return; nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); if (focus) burger.focus(); }
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('a', nav).forEach(a => a.addEventListener('click', () => closeNav(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) closeNav(true); });
  }

  /* ---------- typewriter ---------- */
  function type(el) {
    const full = el.textContent.trim();
    if (!full) return;
    el.textContent = '';
    el.classList.add('type-cur');
    let i = 0;
    const t = setInterval(() => {
      i++;
      el.textContent = full.slice(0, i);
      if (i >= full.length) { clearInterval(t); el.classList.remove('type-cur'); }
    }, 26);
  }
  if (!reduce) $$('[data-type]').forEach(type);

  /* ---------- demo forms ---------- */
  $$('form[data-demo]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    f.classList.add('sent');
    const m = f.querySelector('.form-msg');
    if (m) m.textContent = f.dataset.sent;
  }));

  /* ---------- games filter and wishlist ---------- */
  const fbtns = $$('[data-filter]');
  fbtns.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    fbtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    let n = 0;
    const cards = $$('#grid .game');
    cards.forEach(c => { const show = f === 'all' || c.dataset.status === f; c.style.display = show ? '' : 'none'; if (show) n++; });
    $('#count').textContent = 'Showing ' + n + ' of ' + cards.length + ' games.';
  }));
  const wished = new Set();
  $$('.wish').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.title, on = !wished.has(t);
    on ? wished.add(t) : wished.delete(t);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'On wishlist' : 'Wishlist';
    b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + t + (on ? ' from' : ' to') + ' wishlist');
  }));

  /* ---------- devlog tabs ---------- */
  const tabs = $$('[role="tab"]');
  function selectTab(t) {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    t.focus();
    const tag = t.dataset.tag;
    let n = 0;
    const posts = $$('#posts .post');
    posts.forEach(p => { const show = tag === 'all' || (p.dataset.tags || '').split(' ').includes(tag); p.style.display = show ? '' : 'none'; if (show) n++; });
    $('#posts').setAttribute('aria-labelledby', t.id);
    $('#dl-count').textContent = 'Showing ' + n + ' posts.';
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      let j;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabs.length - 1;
      else return;
      e.preventDefault();
      selectTab(tabs[j]);
    });
  });

  /* ---------- accordions ---------- */
  $$('.accord h2 button').forEach(b => b.addEventListener('click', () => {
    const p = document.getElementById(b.getAttribute('aria-controls'));
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    if (p) p.hidden = !open;
  }));

  /* ---------- Gridrunner cabinet ---------- */
  const cv = $('#game');
  if (cv) {
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = 240, H = 280, PY = H - 26, PW = 16, PH = 10;
    const COL = { green: '#7dff9b', mag: '#ff3da5', amb: '#ffb000', ice: '#9be7ff', white: '#ecfff1', night: '#06061a', dim: '#3a3a80' };
    const ENEMY = [
      ['..X....X..', '...X..X...', '..XXXXXX..', '.XX.XX.XX.', 'XXXXXXXXXX', 'X.XXXXXX.X', 'X.X....X.X', '...XX.XX..'],
      ['..X....X..', 'X..X..X..X', 'X.XXXXXX.X', 'XXX.XX.XXX', 'XXXXXXXXXX', '.XXXXXXXX.', '..X....X..', '.X......X.']
    ];
    const SHIP = ['...XX...', '..XXXX..', '.XXXXXX.', 'XXXXXXXX', 'X.X..X.X'];
    const btnStart = $('#btn-start'), btnPause = $('#btn-pause'), btnCrt = $('#btn-crt'), btnMute = $('#btn-mute');
    const status = $('#status'), cab = $('#cab');
    const storeKey = 'pf-gridrunner-hi';
    function loadHi() { try { return parseInt(sessionStorage.getItem(storeKey), 10) || 0; } catch (e) { return 0; } }
    function saveHi(v) { try { sessionStorage.setItem(storeKey, String(v)); } catch (e) { /* storage blocked: keep in memory */ } }

    let state = 'idle', score = 0, lives = 3, wave = 1, hi = loadHi();
    let px = 112, invul = 0, vis = false, raf = 0, running = false, last = 0, acc = 0;
    const held = { left: false, right: false };
    let enemies = [], gx = 20, gy = 34, dir = 1, stepT = 0, stepN = 0;
    let pb = null, eb = [], parts = [];
    const stars = [];
    for (let L = 0; L < 3; L++) for (let i = 0; i < 26; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, s: [.15, .35, .7][L], c: [COL.dim, COL.ice, COL.white][L] });

    let ac = null, master = null, muted = false;
    function audio() {
      if (!ac) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          ac = new AC();
          master = ac.createGain();
          master.gain.value = muted ? 0 : 0.2;
          master.connect(ac.destination);
        } catch (e) { ac = null; }
      }
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    }
    function beep(f, d, type, when) {
      if (!ac || muted) return;
      try {
        const t = ac.currentTime + (when || 0);
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type || 'square';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.6, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g); g.connect(master);
        o.start(t); o.stop(t + d + 0.02);
      } catch (e) { /* audio is optional */ }
    }

    const pad = n => String(n).padStart(6, '0');
    function hud() {
      $('#score').textContent = pad(score);
      $('#hi').textContent = pad(hi);
      $('#hi2').textContent = pad(hi);
      $('#lives').textContent = lives;
      $('#wave').textContent = wave;
    }
    function say(m) { status.textContent = m; }
    function spawnWave() {
      enemies = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) enemies.push({ c, r, a: true });
      gx = 20; gy = 34 + Math.min(wave - 1, 3) * 6; dir = 1; stepT = 0; stepN = 0; pb = null; eb = [];
    }
    const alive = () => enemies.reduce((n, e) => n + (e.a ? 1 : 0), 0);
    const ex = e => gx + e.c * 30;
    const ey = e => gy + e.r * 22;
    function burst(x, y) {
      for (let i = 0; i < 10; i++) parts.push({ x, y, vx: (Math.random() - .5) * 3, vy: (Math.random() - .5) * 3, l: 20 + Math.floor(Math.random() * 10), c: Math.random() < .5 ? COL.mag : COL.amb });
    }
    function shakeCab() {
      if (reduce) return;
      cab.classList.remove('shake'); void cab.offsetWidth; cab.classList.add('shake');
    }
    function setPause(on) {
      btnPause.textContent = on ? 'RESUME' : 'PAUSE';
      btnPause.setAttribute('aria-pressed', String(on));
    }
    function reset() {
      score = 0; lives = 3; wave = 1; px = 112; invul = 0; parts = [];
      spawnWave();
      state = 'play';
      btnStart.textContent = 'RESTART';
      setPause(false);
      audio();
      beep(660, .08, 'square'); beep(990, .12, 'square', .09);
      say('WAVE 1. DEFEND THE GRID.');
      hud(); updateRun();
    }
    function over() {
      state = 'over';
      if (score > hi) { hi = score; saveHi(hi); say('NEW HIGH SCORE ' + pad(hi) + '. ENTER TO RETRY.'); }
      else say('GAME OVER. ENTER TO RETRY.');
      beep(220, .18, 'square'); beep(165, .3, 'square', .2);
      btnStart.textContent = 'RETRY';
      hud();
    }
    function hit() {
      lives--; invul = 90; shakeCab();
      beep(140, .25, 'sawtooth');
      if (lives <= 0) { lives = 0; hud(); over(); }
      else { say('LIFE LOST. ' + lives + (lives === 1 ? ' LEFT.' : ' LEFT.')); hud(); }
    }
    function fire() {
      audio();
      if (state !== 'play' || pb) return;
      pb = { x: px + 7, y: PY - 6 };
      beep(880, .05, 'square');
    }
    function togglePause() {
      if (state === 'play') { state = 'pause'; say('PAUSED. P OR PAUSE TO RESUME.'); setPause(true); }
      else if (state === 'pause') { state = 'play'; say('GO.'); setPause(false); }
      else return;
      updateRun();
    }

    function step() {
      for (const s of stars) { s.y += s.s; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }
      if (state !== 'play') return;
      if (held.left) px -= 2;
      if (held.right) px += 2;
      px = Math.max(0, Math.min(W - PW, px));
      if (invul > 0) invul--;
      if (pb) { pb.y -= 4; if (pb.y < 0) pb = null; }
      for (const b of eb) b.y += 1.6 + wave * 0.12;
      eb = eb.filter(b => b.y < H);
      if (eb.length < 2 + Math.floor(wave / 2) && Math.random() < 0.012 + wave * 0.003) {
        const cols = [...new Set(enemies.filter(e => e.a).map(e => e.c))];
        if (cols.length) {
          const c = cols[Math.floor(Math.random() * cols.length)];
          const low = enemies.filter(e => e.a && e.c === c).sort((a, b) => b.r - a.r)[0];
          eb.push({ x: ex(low) + 9, y: ey(low) + 16 });
        }
      }
      const n = alive();
      if (n === 0) {
        wave++; score += 100; spawnWave();
        say('WAVE ' + wave + '. +100 BONUS.');
        beep(523, .08, 'square'); beep(784, .1, 'square', .09);
        hud(); return;
      }
      const lowest = Math.max(...enemies.filter(e => e.a).map(e => ey(e) + 16));
      if (lowest >= PY - 4) { lives = 0; hud(); over(); return; }
      stepT++;
      const every = Math.max(2, Math.round(9 - wave * 0.4 - (15 - n) * 0.3));
      if (stepT >= every) {
        stepT = 0; stepN++;
        const live = enemies.filter(e => e.a);
        const minC = Math.min(...live.map(e => e.c)), maxC = Math.max(...live.map(e => e.c));
        const nx = gx + dir * 4;
        const L = nx + minC * 30, R = nx + maxC * 30 + 20;
        if (R > W - 4 || L < 4) { dir = -dir; gy += 8; } else gx = nx;
      }
      if (pb) {
        for (const e of enemies) {
          if (!e.a) continue;
          const x = ex(e), y = ey(e);
          if (pb.x + 2 > x && pb.x < x + 20 && pb.y < y + 16 && pb.y + 6 > y) {
            e.a = false; pb = null;
            const pts = [30, 20, 10][e.r];
            score += pts; burst(x + 10, y + 8); beep(1200, .05, 'square');
            say('+' + pts);
            hud();
            break;
          }
        }
      }
      if (invul === 0) {
        for (let i = eb.length - 1; i >= 0; i--) {
          const b = eb[i];
          if (b.x < px + PW && b.x + 2 > px && b.y < PY + PH && b.y + 4 > PY) { eb.splice(i, 1); hit(); break; }
        }
      }
      for (const p of parts) { p.x += p.vx; p.y += p.vy; p.l--; }
      parts = parts.filter(p => p.l > 0);
    }

    function sprite(m, x, y, color) {
      ctx.fillStyle = color;
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) if (m[r][c] === 'X') ctx.fillRect(Math.round(x + c * 2), Math.round(y + r * 2), 2, 2);
    }
    function overlay(lines) {
      ctx.fillStyle = 'rgba(6,6,26,.72)'; ctx.fillRect(0, 92, W, 86);
      ctx.textAlign = 'center';
      ctx.font = '12px "Press Start 2P", monospace';
      lines.forEach(([t, y, c]) => { ctx.fillStyle = c; ctx.fillText(t, W / 2, y); });
    }
    function draw() {
      ctx.fillStyle = COL.night; ctx.fillRect(0, 0, W, H);
      for (const s of stars) { ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }
      ctx.fillStyle = COL.dim; ctx.fillRect(0, PY + PH + 3, W, 1);
      const f = stepN % 2;
      for (const e of enemies) if (e.a) sprite(ENEMY[f], ex(e), ey(e), [COL.mag, COL.amb, COL.ice][e.r]);
      if (!(invul > 0 && Math.floor(invul / 6) % 2 === 0)) sprite(SHIP, px, PY, COL.green);
      if (pb) { ctx.fillStyle = COL.green; ctx.fillRect(Math.round(pb.x), Math.round(pb.y), 2, 6); }
      ctx.fillStyle = COL.amb;
      for (const b of eb) ctx.fillRect(Math.round(b.x), Math.round(b.y), 2, 4);
      for (const p of parts) { ctx.globalAlpha = Math.max(0, p.l / 30); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
      ctx.globalAlpha = 1;
      const blink = Math.floor(Date.now() / 500) % 2 === 0;
      if (state === 'idle') overlay([['GRIDRUNNER', 118, COL.green], [blink ? 'PRESS ENTER' : ' ', 152, COL.white]]);
      if (state === 'over') overlay([['GAME OVER', 118, COL.mag], [blink ? 'ENTER TO RETRY' : ' ', 152, COL.white]]);
      if (state === 'pause') overlay([['PAUSED', 130, COL.amb]]);
    }

    function frame(t) {
      raf = 0;
      if (!running) return;
      acc += Math.min(100, t - last); last = t;
      while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
      draw();
      raf = requestAnimationFrame(frame);
    }
    function updateRun() {
      const want = vis && !document.hidden;
      if (want && !running) { running = true; last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); }
      else if (!want && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    }

    /* input: keyboard */
    const keyMap = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
    document.addEventListener('keydown', e => {
      const k = keyMap[e.code];
      if (k) { held[k] = true; if (state === 'play') e.preventDefault(); return; }
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        if (state === 'play') { e.preventDefault(); if (!e.repeat) fire(); }
        return;
      }
      if (e.code === 'Enter' && e.target.tagName !== 'BUTTON' && (state === 'idle' || state === 'over')) { reset(); return; }
      if (e.code === 'KeyP') togglePause();
    });
    document.addEventListener('keyup', e => { const k = keyMap[e.code]; if (k) held[k] = false; });
    window.addEventListener('blur', () => { held.left = held.right = false; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') togglePause(); updateRun(); });

    /* input: buttons (pointer hold for move, single tap for everything) */
    $$('.controls [data-key]').forEach(b => {
      const k = b.dataset.key;
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        b.classList.add('down');
        audio();
        if (k === 'fire') { if (state === 'play') fire(); else if (state !== 'pause') reset(); }
        else held[k] = true;
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => {
        b.classList.remove('down');
        if (k !== 'fire') held[k] = false;
      }));
      b.addEventListener('click', e => {
        if (e.detail !== 0) return; // pointer clicks handled on pointerdown
        if (k === 'fire') { if (state === 'play') fire(); else if (state !== 'pause') reset(); }
        else px = Math.max(0, Math.min(W - PW, px + (k === 'left' ? -8 : 8)));
      });
    });
    btnStart.addEventListener('click', reset);
    btnPause.addEventListener('click', togglePause);
    btnCrt.addEventListener('click', () => {
      const on = !cab.classList.contains('crt');
      cab.classList.toggle('crt', on);
      btnCrt.setAttribute('aria-pressed', String(on));
      btnCrt.textContent = 'CRT SCANLINES: ' + (on ? 'ON' : 'OFF');
    });
    btnMute.addEventListener('click', () => {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.2;
      btnMute.setAttribute('aria-pressed', String(muted));
      btnMute.textContent = 'SOUND: ' + (muted ? 'OFF' : 'ON');
    });

    spawnWave();
    hud();
    draw();
    try {
      new IntersectionObserver(es => { vis = es[0].isIntersecting; updateRun(); }, { threshold: 0 }).observe(cv);
    } catch (e) { vis = true; updateRun(); }
  }
})();
