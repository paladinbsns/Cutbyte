/* Northwind concept: nav, saved places, filters, route map, live planner */
(() => {
  'use strict';
  const d = document;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  };
  const money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  /* ---------- mobile menu ---------- */
  const burger = $('.burger'), menu = $('#menu');
  if (burger && menu) {
    const setMenu = open => {
      burger.setAttribute('aria-expanded', String(open));
      if (open) menu.dataset.open = ''; else delete menu.dataset.open;
    };
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
    });
  }

  /* ---------- saved places (shared across pages) ---------- */
  const saved = new Set(store.get('nw-saved') || []);
  const savedOut = $('#saved-count');
  const paintSavedCount = () => { if (savedOut) savedOut.textContent = String(saved.size); };
  $$('[data-save]').forEach(btn => {
    const id = btn.dataset.save;
    const paint = () => {
      const on = saved.has(id);
      btn.setAttribute('aria-pressed', String(on));
      const lbl = $('.lbl', btn);
      if (lbl) lbl.textContent = on ? 'Saved' : 'Save';
    };
    paint();
    btn.addEventListener('click', () => {
      if (saved.has(id)) saved.delete(id); else saved.add(id);
      store.set('nw-saved', [...saved]);
      paint();
      paintSavedCount();
    });
  });
  paintSavedCount();

  /* ---------- polaroid tilt (pointer enhancement only) ---------- */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    $$('.polaroid').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
    });
  }

  /* ---------- destination filter: season + budget ---------- */
  const grid = $('#dest-grid');
  if (grid) {
    const cards = $$('.dest', grid);
    const meta = $('#dest-count'), empty = $('#dest-empty');
    const st = { season: 'all', budget: '0' };
    const press = (name, btn) => $$(`[data-filter="${name}"]`).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    const apply = () => {
      let n = 0;
      cards.forEach(c => {
        const seasonOk = st.season === 'all' || c.dataset.seasons.split(' ').includes(st.season);
        const budgetOk = st.budget === '0' || c.dataset.budget === st.budget;
        const show = seasonOk && budgetOk;
        c.hidden = !show;
        if (show) n++;
      });
      if (meta) meta.textContent = `${n} of ${cards.length} places`;
      if (empty) empty.hidden = n > 0;
    };
    $$('[data-filter]').forEach(b => b.addEventListener('click', () => {
      st[b.dataset.filter] = b.dataset.value;
      press(b.dataset.filter, b);
      apply();
    }));
    apply();
  }

  /* ---------- trip route: scroll draws the line, stops pop in ---------- */
  const path = $('#route-path');
  if (path) {
    const zone = path.closest('.route-zone');
    const pins = $$('.pin', zone);
    const traveller = $('#traveller');
    const meter = $('#route-meter'), stopName = $('#route-stop'), stopDays = $('#route-days');
    const L = path.getTotalLength();
    path.style.strokeDasharray = `${L} ${L}`;
    // find where along the line each stop sits
    const at = pins.map(pin => {
      const [x, y] = pin.dataset.xy.split(',').map(Number);
      let best = 0, bestD = Infinity;
      for (let i = 0; i <= 400; i++) {
        const pt = path.getPointAtLength(L * i / 400);
        const dd = (pt.x - x) ** 2 + (pt.y - y) ** 2;
        if (dd < bestD) { bestD = dd; best = i / 400; }
      }
      return best;
    });
    let lastIdx = -2, ticking = false, inView = true;
    const frame = () => {
      ticking = false;
      const span = zone.offsetHeight - innerHeight;
      let p = span > 0 ? -zone.getBoundingClientRect().top / span : 1;
      p = reduce ? 1 : Math.min(1, Math.max(0, p));
      path.style.strokeDashoffset = String(L * (1 - p));
      const pt = path.getPointAtLength(L * p);
      traveller.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      let passed = -1;
      pins.forEach((pin, i) => {
        const on = p >= at[i] - 0.015;
        pin.classList.toggle('on', on);
        if (on) passed = i;
      });
      if (meter) meter.style.setProperty('--p', p.toFixed(3));
      if (passed !== lastIdx) {
        lastIdx = passed;
        const pin = pins[Math.max(0, passed)];
        if (stopName) stopName.textContent = passed < 0 ? 'Departing ' + pins[0].dataset.name : pin.dataset.name;
        if (stopDays) stopDays.textContent = passed < 0 ? pins[0].dataset.days : pin.dataset.days;
      }
    };
    const request = () => {
      if (!ticking && inView) { ticking = true; requestAnimationFrame(frame); }
    };
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      if (inView) request();
    }).observe(zone);
    frame();
  }

  /* ---------- planner: live price calculator ---------- */
  const planner = $('#planner');
  if (planner) {
    const RATE = { flight: 380, ridge: 140, transfer: 90, sunrise: 220, offset: 18, tax: 0.12, insure: 0.06 };
    const TIER = { 140: 'Harbour', 250: 'Atelier', 420: 'Summit' };
    const ADDONS = ['ridge', 'transfer', 'sunrise', 'offset', 'insure'];
    const st = { trav: 2, nights: 6, tier: 250, add: [] };
    const saved0 = store.get('nw-plan');
    if (saved0 && typeof saved0 === 'object') {
      if ([1, 2, 3, 4, 5, 6].includes(saved0.trav)) st.trav = saved0.trav;
      if (Number.isInteger(saved0.nights) && saved0.nights >= 2 && saved0.nights <= 21) st.nights = saved0.nights;
      if ([140, 250, 420].includes(saved0.tier)) st.tier = saved0.tier;
      if (Array.isArray(saved0.add)) st.add = saved0.add.filter(a => ADDONS.includes(a));
    }

    const nights = $('#nights'), nightsOut = $('#nights-out');
    const total = $('#total'), note = $('#note'), skyLabel = $('#sky-label');
    const sun = $('#sun2'), track = $('#sky-track');
    const tierInputs = $$('input[name="tier"]');
    const addInputs = $$('[data-add]');
    const stepBtns = $$('[data-step]');
    const reset = $('#reset-quote');
    let shown = null, raf = 0;

    const calc = () => {
      const t = st.trav, n = st.nights, a = new Set(st.add);
      const flight = RATE.flight * t;
      const stay = st.tier * t * n;
      let add = 0;
      if (a.has('ridge')) add += RATE.ridge * t;
      if (a.has('transfer')) add += RATE.transfer;
      if (a.has('sunrise')) add += RATE.sunrise;
      if (a.has('offset')) add += RATE.offset * t;
      const sub = flight + stay + add;
      const fee = sub * RATE.tax + (a.has('insure') ? sub * RATE.insure : 0);
      return { flight, stay, add, fee, total: sub + fee };
    };

    const tween = to => {
      cancelAnimationFrame(raf);
      const from = shown === null ? to : shown;
      shown = to;
      if (reduce || from === to) { total.textContent = money(to); return; }
      const t0 = performance.now(), dur = 560;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        total.textContent = money(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const bump = el => {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    };

    const render = () => {
      const c = calc();
      const sum = c.total;
      $('#trav').textContent = String(st.trav);
      nightsOut.textContent = `${st.nights} nights`;
      nights.value = String(st.nights);
      nights.style.setProperty('--fill', ((st.nights - 2) / 19 * 100).toFixed(1) + '%');
      skyLabel.textContent = `${st.nights} nights`;
      stepBtns.forEach(b => {
        const dir = Number(b.dataset.step);
        b.setAttribute('aria-disabled', String(dir < 0 ? st.trav === 1 : st.trav === 6));
      });
      const parts = { flight: c.flight, stay: c.stay, add: c.add, fee: c.fee };
      Object.keys(parts).forEach(k => {
        const v = parts[k];
        const out = $('#v-' + k);
        if (out) out.textContent = money(v);
        const bar = $('.s-' + k, planner) || $('i.s-' + k);
        const legend = $('i.s-' + k, planner);
        const seg = $(`.bar-stack i.s-${k}`);
        if (seg) seg.style.width = (v / sum * 100).toFixed(2) + '%';
        void bar; void legend;
      });
      const count = st.add.length;
      note.textContent = `${st.trav} traveller${st.trav > 1 ? 's' : ''} · ${st.nights} nights · ${TIER[st.tier]} · ${count} add-on${count === 1 ? '' : 's'}`;
      tween(sum);
      if (sun && track) {
        const f = (st.nights - 2) / 19;
        const x = f * Math.max(0, track.clientWidth - sun.offsetWidth - 24);
        const y = -Math.sin(f * Math.PI) * 0.7 * track.clientHeight;
        sun.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
      store.set('nw-plan', { trav: st.trav, nights: st.nights, tier: st.tier, add: st.add });
    };

    const sync = () => {
      tierInputs.forEach(r => { r.checked = Number(r.value) === st.tier; });
      addInputs.forEach(c => { c.checked = st.add.includes(c.dataset.add); });
      nights.value = String(st.nights);
    };

    stepBtns.forEach(b => b.addEventListener('click', () => {
      const next = Math.min(6, Math.max(1, st.trav + Number(b.dataset.step)));
      if (next === st.trav) return;
      st.trav = next;
      render();
      bump($('#trav'));
    }));
    nights.addEventListener('input', () => { st.nights = Number(nights.value); render(); });
    tierInputs.forEach(r => r.addEventListener('change', () => { st.tier = Number(r.value); render(); }));
    addInputs.forEach(c => c.addEventListener('change', () => {
      st.add = addInputs.filter(x => x.checked).map(x => x.dataset.add);
      render();
    }));
    if (reset) reset.addEventListener('click', () => {
      Object.assign(st, { trav: 2, nights: 6, tier: 250, add: [] });
      sync();
      render();
    });

    sync();
    render();
  }
})();
