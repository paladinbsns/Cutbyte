(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = (n) => '£' + n.toFixed(2);
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fmt = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const setPressed = (group, btn) => $$('[aria-pressed]', group).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

  /* Mobile menu */
  const burger = $('.burger');
  const nav = $('#site-nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      nav.dataset.open = String(open);
    });
  }

  /* Drifting petals: canvas, paused when off screen or hidden */
  const cv = $('#petals');
  if (cv && !reduce && cv.getContext) {
    const ctx = cv.getContext('2d');
    const COLS = ['#ffc2cf', '#e8607f', '#ffc9b0', '#fff8f3'];
    let w = 0, h = 0, petals = [], raf = 0, onScreen = false, running = false;
    const spawn = (init) => ({
      x: Math.random() * w, y: init ? Math.random() * h : -20,
      vx: 0.12 + Math.random() * 0.3, vy: 0.25 + Math.random() * 0.5,
      r: 5 + Math.random() * 6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02,
      sway: Math.random() * 6.28, c: COLS[(Math.random() * COLS.length) | 0]
    });
    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      petals = Array.from({ length: Math.min(34, Math.round((w * h) / 26000)) }, () => spawn(true));
    };
    const step = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.sway += 0.01; p.x += p.vx + Math.sin(p.sway) * 0.3; p.y += p.vy; p.rot += p.vr;
        if (p.y > h + 20 || p.x > w + 20) Object.assign(p, spawn(false));
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = 0.7; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    };
    const frame = () => { if (!running) return; step(); raf = requestAnimationFrame(frame); };
    const update = () => {
      const should = onScreen && !document.hidden;
      if (should && !running) { running = true; raf = requestAnimationFrame(frame); }
      else if (!should && running) { running = false; cancelAnimationFrame(raf); }
    };
    size();
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); }).observe(cv);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('resize', size, { passive: true });
  }

  /* Bouquets: filter buttons */
  const filters = $$('[data-filter]');
  if (filters.length) {
    const items = $$('[data-cat]');
    const count = $('#product-count');
    filters.forEach((btn) => btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      setPressed(btn.parentElement, btn);
      items.forEach((it) => { it.hidden = f !== 'all' && it.dataset.cat !== f; });
      if (count) count.textContent = items.filter((i) => !i.hidden).length + ' bouquets shown';
    }));
  }

  /* Delivery: zone map, buttons and postcode check */
  const zoneMap = $('#zone-map');
  if (zoneMap) {
    const ZONES = {
      a: { name: 'Little Mere', max: 4, fee: 4.5, note: 'Our home zone. Vans leave the studio at 07:30 for the morning window.' },
      b: { name: 'Harbour Row', max: 6, fee: 6, note: 'Covered by the midday van, with a second drop on Thursdays.' },
      c: { name: 'Outer Fields', max: 9, fee: 9, note: 'Afternoon window only. Orders for these postcodes close at 12:00.' }
    };
    const CODES = { LM: 'a', HR: 'b', OF: 'c' };
    const btns = $$('[data-zone]');
    const paths = $$('[data-zone-path]');
    const zoneName = $('#zone-name');
    const zoneDetail = $('#zone-detail');
    const input = $('#postcode');
    const msg = $('#check-msg');
    const setZone = (z) => {
      setPressed(btns[0].parentElement, btns.find((b) => b.dataset.zone === z));
      paths.forEach((p) => p.classList.toggle('on', p.dataset.zonePath === z));
      zoneName.textContent = ZONES[z].name + ', ' + money(ZONES[z].fee) + ' delivery';
      zoneDetail.textContent = ZONES[z].note;
    };
    btns.forEach((b) => b.addEventListener('click', () => setZone(b.dataset.zone)));
    paths.forEach((p) => p.addEventListener('click', () => setZone(p.dataset.zonePath)));
    $('#check-btn').addEventListener('click', () => {
      const m = input.value.trim().toUpperCase().replace(/\s+/g, '').match(/^([A-Z]{2})(\d{1,2})$/);
      const z = m && CODES[m[1]];
      if (z && +m[2] >= 1 && +m[2] <= ZONES[z].max) {
        setZone(z);
        msg.textContent = 'Yes. We deliver to ' + ZONES[z].name + ' for ' + money(ZONES[z].fee) + '.';
      } else {
        msg.textContent = m ? 'Not in our zones yet. Try LM2, HR4 or OF7.' : 'Enter a postcode such as LM2, HR4 or OF7.';
      }
    });
    setZone('a');
  }

  /* Bouquet builder (signature feature) */
  const svg = $('#bouquet');
  if (svg) {
    const FLOWERS = {
      rose: { name: 'Rose', price: 9, size: 104, sym: 'f-rose' },
      tulip: { name: 'Tulip', price: 6, size: 92, sym: 'f-tulip' },
      peony: { name: 'Peony', price: 12, size: 120, sym: 'f-peony' },
      daisy: { name: 'Daisy', price: 4, size: 92, sym: 'f-daisy' },
      ranunculus: { name: 'Ranunculus', price: 8, size: 100, sym: 'f-ranunculus' }
    };
    const COLORS = [
      { name: 'Rose', hex: '#e8607f' }, { name: 'Blush', hex: '#ffb7c5' }, { name: 'Peach', hex: '#ffab8a' },
      { name: 'Ivory', hex: '#fff3e0' }, { name: 'Lilac', hex: '#c9a7e8' }, { name: 'Plum', hex: '#7a2e4f' },
      { name: 'Sunshine', hex: '#f4c542' }
    ];
    const GREEN = {
      none: { name: 'No greenery', price: 0, hex: null },
      eucalyptus: { name: 'Eucalyptus', price: 4, hex: '#8fb99a' },
      fern: { name: 'Fern', price: 3, hex: '#2f6b4f' }
    };
    const PACK = {
      wrap: { name: 'Hand-tied wrap', price: 6 },
      glass: { name: 'Glass cylinder vase', price: 18 },
      ceramic: { name: 'Ceramic bud vase', price: 24 }
    };
    const WRAPS = [
      { name: 'Kraft', hex: '#d9b99b' }, { name: 'Forest', hex: '#1f4d3a' },
      { name: 'Blush', hex: '#ffd3dc' }, { name: 'Sage', hex: '#b7c9b1' }
    ];
    const ZONES = { a: { name: 'Little Mere', fee: 4.5 }, b: { name: 'Harbour Row', fee: 6 }, c: { name: 'Outer Fields', fee: 9 } };
    const WINDOWS = ['Morning, 08:00 to 11:00', 'Midday, 11:00 to 14:00', 'Afternoon, 14:00 to 17:00'];
    const MAX = 5;

    const S = {
      stems: [{ id: 1, f: 'rose', c: 0 }, { id: 2, f: 'peony', c: 1 }, { id: 3, f: 'daisy', c: 3 }],
      nextId: 4, fresh: new Set([1, 2, 3]), green: 'eucalyptus', pack: 'wrap', wrap: 0, win: 0, zone: 'a', msg: '', basket: 0
    };
    const stemsEl = $('#stems');
    const addBtn = $('#add-stem');
    const dateEl = $('#date');
    const dateMsg = $('#date-msg');
    const panel = $('.build-panel');
    const minDate = new Date();
    minDate.setHours(0, 0, 0, 0);
    minDate.setDate(minDate.getDate() + 2);

    const announce = (t) => { $('#announce').textContent = t; };

    const renderStems = () => {
      stemsEl.innerHTML = S.stems.map((s, i) => `
        <li class="stem" data-id="${s.id}">
          <span class="stem-label">Stem ${i + 1}</span>
          <button class="ghost-sm" type="button" data-remove="${s.id}" aria-label="Remove stem ${i + 1}"${S.stems.length === 1 ? ' disabled' : ''}>Remove</button>
          <select data-flower="${s.id}" aria-label="Flower for stem ${i + 1}">
            ${Object.entries(FLOWERS).map(([k, F]) => `<option value="${k}"${k === s.f ? ' selected' : ''}>${F.name}, £${F.price}</option>`).join('')}
          </select>
          <div class="swatches" role="group" aria-label="Colour for stem ${i + 1}">
            ${COLORS.map((c, ci) => `<button class="sw" type="button" style="--sw:${c.hex}" data-stem="${s.id}" data-color="${ci}" aria-label="${c.name}" aria-pressed="${ci === s.c}"></button>`).join('')}
          </div>
        </li>`).join('');
      addBtn.disabled = S.stems.length >= MAX;
      $('#stem-count').textContent = S.stems.length + ' of ' + MAX + ' stems';
    };

    const dateCheck = () => {
      const v = dateEl.value;
      if (!v) { dateMsg.textContent = 'Choose a delivery date.'; return false; }
      if (v < iso(minDate)) {
        dateMsg.textContent = 'We need two days to design and cut. The earliest date is ' + fmt(minDate) + '.';
        return false;
      }
      const d = new Date(v + 'T00:00');
      if (d.getDay() === 0) { dateMsg.textContent = 'We do not deliver on Sundays. Try Monday.'; return false; }
      dateMsg.textContent = 'Delivered ' + fmt(d) + ', ' + WINDOWS[S.win] + '.';
      return true;
    };

    const totals = () => {
      const flowers = S.stems.reduce((t, s) => t + FLOWERS[s.f].price, 0);
      const green = GREEN[S.green].price;
      const pack = PACK[S.pack].price;
      const delivery = ZONES[S.zone].fee;
      return { flowers, green, pack, delivery, total: flowers + green + pack + delivery };
    };

    const drawBouquet = (fresh) => {
      const cx = 200;
      const base = S.pack === 'wrap' ? 352 : 330;
      const n = S.stems.length;
      let greens = '', stems = '', heads = '', pack = '';
      const gr = GREEN[S.green];
      if (gr.hex) {
        const count = S.green === 'fern' ? 7 : 5;
        for (let k = 0; k < count; k++) {
          const a = -64 + (128 * k) / (count - 1);
          const rad = (a * Math.PI) / 180;
          const r = 150 + (k % 2) * 26;
          const hx = cx + Math.sin(rad) * r, hy = base - Math.cos(rad) * r;
          const mx = cx + Math.sin(rad) * r * 0.45 + (k % 2 ? 16 : -16), my = base - Math.cos(rad) * r * 0.6;
          greens += `<path d="M${cx} ${base} Q${mx.toFixed(1)} ${my.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}" fill="none" stroke="${gr.hex}" stroke-width="2.5"/>`;
          greens += `<ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="10" ry="26" fill="${gr.hex}" transform="rotate(${a.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)})"/>`;
        }
      }
      S.stems.forEach((s, i) => {
        const t = n === 1 ? 0.5 : i / (n - 1);
        const a = ((-40 + 80 * t) * Math.PI) / 180;
        const r = 150 + (i % 2) * 22;
        const hx = cx + Math.sin(a) * r, hy = base - Math.cos(a) * r;
        const mx = cx + Math.sin(a) * r * 0.4 + (i % 2 ? -14 : 14), my = base - Math.cos(a) * r * 0.55;
        stems += `<path d="M${cx} ${base - 8} Q${mx.toFixed(1)} ${my.toFixed(1)} ${hx.toFixed(1)} ${(hy + 14).toFixed(1)}" fill="none" stroke="#5c7a4e" stroke-width="3" stroke-linecap="round"/>`;
        const F = FLOWERS[s.f], sz = F.size;
        const cls = fresh.has(s.id) ? 'head fresh' : 'head';
        heads += `<g class="${cls}" style="--d:${i * 140}ms;transform-origin:${hx.toFixed(1)}px ${hy.toFixed(1)}px"><use href="#${F.sym}" x="${(hx - sz / 2).toFixed(1)}" y="${(hy - sz / 2).toFixed(1)}" width="${sz}" height="${sz}" color="${COLORS[s.c].hex}"/></g>`;
      });
      const wrapHex = WRAPS[S.wrap].hex;
      if (S.pack === 'wrap') {
        pack = `<path d="M146 352 L254 352 L286 490 L114 490 Z" fill="${wrapHex}"/>
          <path d="M146 352 L254 352 L262 374 L138 374 Z" fill="#000" fill-opacity=".08"/>
          <path d="M200 352 L200 490" stroke="#fff8f3" stroke-width="5"/>
          <ellipse cx="184" cy="346" rx="16" ry="10" fill="#fff8f3" transform="rotate(-24 184 346)"/>
          <ellipse cx="216" cy="346" rx="16" ry="10" fill="#fff8f3" transform="rotate(24 216 346)"/>`;
      } else if (S.pack === 'glass') {
        pack = `<path d="M136 326 L264 326 L254 470 Q252 486 236 486 L164 486 Q148 486 146 470 Z" fill="#fff" fill-opacity=".38" stroke="#7fa39a" stroke-width="2"/>
          <path d="M139 384 L261 384 L254 470 Q252 486 236 486 L164 486 Q148 486 146 470 Z" fill="#a9d3c7" fill-opacity=".55"/>
          <rect x="130" y="318" width="140" height="12" rx="6" fill="#fff" fill-opacity=".7" stroke="#7fa39a" stroke-width="1.5"/>`;
      } else {
        pack = `<path d="M176 332 L224 332 Q216 372 232 404 Q254 440 232 474 Q222 490 200 490 Q178 490 168 474 Q146 440 168 404 Q184 372 176 332 Z" fill="#1f4d3a"/>
          <rect x="170" y="324" width="60" height="12" rx="5" fill="#1f4d3a"/>`;
      }
      svg.innerHTML = greens + stems + pack + heads;
      svg.setAttribute('aria-label', 'Bouquet: ' + S.stems.map((s) => FLOWERS[s.f].name + ' in ' + COLORS[s.c].name.toLowerCase()).join(', ') + ', in ' + PACK[S.pack].name.toLowerCase() + '.');
    };

    const renderLines = (t) => {
      const rows = [
        [S.stems.length + ' stems', money(t.flowers)],
        [GREEN[S.green].name, t.green ? money(t.green) : 'Included'],
        [PACK[S.pack].name, money(t.pack)],
        ['Delivery, ' + ZONES[S.zone].name, money(t.delivery)]
      ];
      $('#lines').innerHTML = rows.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('');
    };

    const update = () => {
      const t = totals();
      drawBouquet(S.fresh);
      S.fresh = new Set();
      renderLines(t);
      $('#total').textContent = money(t.total);
      $('#note-text').textContent = S.msg.trim() || 'Your note appears here.';
      $('#count').textContent = S.msg.length + ' / 140';
      $('#wrap-fs').hidden = S.pack !== 'wrap';
      dateCheck();
    };

    /* Events */
    stemsEl.addEventListener('click', (e) => {
      const colour = e.target.closest('[data-color]');
      if (colour) {
        const s = S.stems.find((x) => x.id == colour.dataset.stem);
        s.c = +colour.dataset.color;
        setPressed(colour.parentElement, colour);
        update();
        return;
      }
      const rm = e.target.closest('[data-remove]');
      if (rm && S.stems.length > 1) {
        S.stems = S.stems.filter((x) => x.id != rm.dataset.remove);
        renderStems(); update();
        announce('Stem removed. ' + S.stems.length + ' of ' + MAX + ' stems.');
        addBtn.focus();
      }
    });
    stemsEl.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-flower]');
      if (!sel) return;
      const s = S.stems.find((x) => x.id == sel.dataset.flower);
      s.f = sel.value;
      S.fresh.add(s.id);
      update();
    });
    addBtn.addEventListener('click', () => {
      if (S.stems.length >= MAX) return;
      const used = S.stems.map((s) => s.f);
      const pick = Object.keys(FLOWERS).find((k) => !used.includes(k)) || 'tulip';
      const id = S.nextId++;
      S.stems.push({ id, f: pick, c: S.stems.length % COLORS.length });
      S.fresh.add(id);
      renderStems(); update();
      announce('Added ' + FLOWERS[pick].name + '. ' + S.stems.length + ' of ' + MAX + ' stems.');
    });

    panel.addEventListener('click', (e) => {
      const g = e.target.closest('[data-green]');
      if (g) { S.green = g.dataset.green; setPressed(g.parentElement, g); update(); return; }
      const p = e.target.closest('[data-pack]');
      if (p) { S.pack = p.dataset.pack; setPressed(p.parentElement, p); update(); return; }
      const w = e.target.closest('[data-wrap]');
      if (w) { S.wrap = +w.dataset.wrap; setPressed(w.parentElement, w); update(); return; }
      const win = e.target.closest('[data-win]');
      if (win) { S.win = +win.dataset.win; setPressed(win.parentElement, win); update(); }
    });

    $('#msg').addEventListener('input', (e) => { S.msg = e.target.value; update(); });
    dateEl.addEventListener('change', update);
    dateEl.addEventListener('input', update);
    $('#zone').addEventListener('change', (e) => { S.zone = e.target.value; update(); });

    $('#add').addEventListener('click', () => {
      const status = $('#status');
      if (!dateCheck()) {
        status.textContent = 'Pick a delivery date that works, then add the bouquet.';
        dateEl.focus();
        return;
      }
      S.basket += 1;
      const btn = $('#add');
      btn.textContent = 'Added. Basket (' + S.basket + ')';
      status.textContent = 'Added to basket: ' + S.stems.length + ' stems, ' + money(totals().total) + ', delivered ' + dateEl.value + '. Demo only, nothing was charged.';
      setTimeout(() => { btn.textContent = 'Add to basket'; }, 2600);
    });

    /* Init */
    $('#wrap-sw').innerHTML = WRAPS.map((w, i) => `<button class="sw" type="button" style="--sw:${w.hex}" data-wrap="${i}" aria-label="${w.name} wrap" aria-pressed="${i === S.wrap}"></button>`).join('');
    dateEl.min = iso(minDate);
    dateEl.value = iso(minDate);
    renderStems();
    update();
  }
})();
