(function () {
  'use strict';
  var root = document.documentElement, body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:860px)');
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* 12-column overlay, toggled from the header */
  var ov = document.createElement('div');
  ov.className = 'grid-overlay';
  ov.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 12; i++) ov.appendChild(document.createElement('i'));
  body.appendChild(ov);
  $$('[data-grid]').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = !root.classList.contains('show-grid');
      root.classList.toggle('show-grid', on);
      b.setAttribute('aria-pressed', String(on));
    });
  });

  /* Mobile menu */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    body.classList.toggle('menu-open', open);
    if (open) { var first = $('a', menu); if (first) first.focus(); }
  }
  if (burger) burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width:860px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* Accordions (process stages) */
  $$('[data-acc]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    var open = btn.getAttribute('aria-expanded') === 'true';
    function sync() {
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('open', open);
      panel.inert = !open;
    }
    sync();
    btn.addEventListener('click', function () { open = !open; sync(); });
  });

  /* Elevation drawing generated from storey heights (metres) */
  function elevation(name, heights, id) {
    var bx = 60, bw = 280, base = 440, top = 70, total = 0, k, y, out = [];
    heights.forEach(function (h) { total += h; });
    k = (base - top) / total;
    y = base;
    var lit = (parseInt(id, 10) || 1) % heights.length;
    heights.forEach(function (h, si) {
      var hh = h * k, y0 = y - hh, cols = 4, ww = 34, gap = (bw - cols * ww) / (cols + 1);
      out.push('<rect x="' + bx + '" y="' + y0.toFixed(1) + '" width="' + bw + '" height="' + hh.toFixed(1) + '"/>');
      for (var c = 0; c < cols; c++) {
        var x = bx + gap + c * (ww + gap), wy = y0 + hh * 0.26, wh = hh * 0.46;
        if (si === lit && c === 1) {
          out.push('<rect x="' + x.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="' + ww + '" height="' + wh.toFixed(1) + '" fill="#ff3b1f" stroke="none"/>');
        } else {
          out.push('<rect x="' + x.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="' + ww + '" height="' + wh.toFixed(1) + '"/>');
        }
      }
      y = y0;
    });
    var ground = base + 16;
    return '<svg viewBox="0 0 400 500" role="img" aria-label="Generated elevation of ' + name + '">' +
      '<g fill="none" stroke="#111" stroke-width="1.4">' + out.join('') +
      '<line x1="30" y1="' + ground + '" x2="370" y2="' + ground + '" stroke-width="2.2"/>' +
      '<line x1="' + (bx + bw + 24) + '" y1="' + top + '" x2="' + (bx + bw + 24) + '" y2="' + base + '"/>' +
      '<line x1="' + (bx + bw + 18) + '" y1="' + top + '" x2="' + (bx + bw + 30) + '" y2="' + top + '"/>' +
      '<line x1="' + (bx + bw + 18) + '" y1="' + base + '" x2="' + (bx + bw + 30) + '" y2="' + base + '"/>' +
      '</g>' +
      '<text x="30" y="34" font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing="1" fill="#111">ELEV. ' + id + '  1:200</text>' +
      '<text x="30" y="478" font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing="1" fill="#111">' + heights.length + ' STOREYS  H ' + total.toFixed(1) + ' M</text>' +
      '</svg>';
  }

  /* Projects index: filters, hover/tap preview, row focus */
  var list = $('[data-plist]');
  if (list) {
    var rows = $$('.prow', list);
    var prev = $('[data-preview]');
    var pvBox = $('[data-pv]', prev), pvName = $('[data-pv-name]', prev), pvMeta = $('[data-pv-meta]', prev);
    var countOut = $('[data-count-out]');
    var active = null, tx = 0, ty = 0, cx = 0, cy = 0, pvRaf = 0;

    function placeAt(x, y) {
      var w = prev.offsetWidth || 400, h = prev.offsetHeight || 500;
      tx = x; ty = clamp(y, 72, window.innerHeight - h - 16);
      if (tx + w > window.innerWidth - 16) tx = window.innerWidth - w - 16;
      if (tx < 16) tx = 16;
    }
    function follow() {
      pvRaf = 0;
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      prev.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) pvRaf = requestAnimationFrame(follow);
    }
    function kick() { if (!pvRaf) pvRaf = requestAnimationFrame(follow); }

    function show(row) {
      if (active === row) return;
      active = row;
      rows.forEach(function (r) { r.classList.toggle('active', r === row); });
      pvBox.innerHTML = elevation(row.dataset.name, row.dataset.elev.split(',').map(Number), row.querySelector('.idx').textContent);
      pvName.textContent = row.dataset.name;
      pvMeta.textContent = row.dataset.meta;
      prev.classList.add('show');
    }
    function hide() {
      active = null;
      rows.forEach(function (r) { r.classList.remove('active'); });
      prev.classList.remove('show');
    }

    rows.forEach(function (row) {
      row.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse' && wide.matches) show(row);
      });
      row.addEventListener('focus', function () {
        if (!wide.matches) return;
        var r = row.getBoundingClientRect();
        placeAt(window.innerWidth * 0.5, r.top - 40);
        show(row);
        cx = tx; cy = ty; kick();
      });
      row.addEventListener('blur', hide);
      row.addEventListener('click', function (e) {
        // Touch and narrow screens: first tap previews, second tap opens the project
        if (!wide.matches && active !== row) { e.preventDefault(); show(row); }
      });
    });
    list.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !wide.matches || !active) return;
      placeAt(e.clientX + 28, e.clientY - 120);
      kick();
    });
    list.addEventListener('pointerleave', function () { if (wide.matches) hide(); });

    $$('[data-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.dataset.filter, n = 0;
        $$('[data-filter]').forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        rows.forEach(function (r) {
          var show = f === 'all' || r.dataset.type === f;
          r.hidden = !show;
          if (show) {
            n++;
            r.classList.remove('enter');
            void r.offsetWidth;
            r.classList.add('enter');
          }
        });
        if (active && active.hidden) hide();
        if (countOut) countOut.textContent = 'Showing ' + n + ' of ' + rows.length;
      });
    });
  }

  /* Case study: plan draws itself on scroll, plus view toggle */
  var stage = $('[data-stage]');
  if (stage) {
    var scheduled = false;
    function paint() {
      scheduled = false;
      var vh = window.innerHeight, r = stage.getBoundingClientRect();
      var p = reduce ? 1 : clamp((vh * 0.9 - r.top) / (vh * 0.7), 0, 1);
      stage.style.setProperty('--draw', p.toFixed(3));
    }
    function request() { if (!scheduled) { scheduled = true; requestAnimationFrame(paint); } }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    paint();

    var views = $$('.views button');
    var labels = { plan: 'Fig. 1 Ground floor plan, 1:200', elev: 'Fig. 2 North elevation, 1:200', axo: 'Fig. 3 Axonometric, three levels' };
    var label = $('[data-view-label]');
    views.forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.dataset.view;
        views.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-panel]', stage).forEach(function (p) {
          var on = p.dataset.panel === v;
          p.classList.toggle('on', on);
          p.setAttribute('aria-hidden', String(!on));
          p.inert = !on;
        });
        stage.dataset.view = v;
        if (label) label.textContent = labels[v];
      });
    });
  }

  /* Studio hero: canvas contour field, paused when off screen */
  var cv = $('canvas[data-field]');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = 0, H = 0, visible = false, running = false, t0 = performance.now();
    var mx = 0.62, my = 0.4;
    function draw(now) {
      var t = (now - t0) / 1000, rows = 30, step = W / 120;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      var hot = Math.floor(t * 1.5) % rows;
      for (var j = 0; j < rows; j++) {
        var y0 = (j + 0.5) * (H / rows);
        ctx.beginPath();
        for (var s = 0; s <= 120; s++) {
          var x = s * step;
          var dx = x / W - mx, dy = y0 / H - my;
          var bump = 46 * Math.exp(-(dx * dx + dy * dy) * 14);
          var y = y0 + Math.sin(x * 0.011 + t * 0.9 + j * 0.25) * 5 - bump;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = j === hot ? '#ff3b1f' : 'rgba(244,244,242,.3)';
        ctx.lineWidth = j === hot ? 1.6 : 1;
        ctx.stroke();
      }
    }
    function size() {
      var r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    }
    function loop(now) {
      if (!visible) { running = false; return; }
      draw(now);
      requestAnimationFrame(loop);
    }
    size();
    window.addEventListener('resize', size);
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width;
      my = (e.clientY - r.top) / r.height;
    });
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !running) { running = true; requestAnimationFrame(loop); }
      });
      io.observe(cv);
    }
  }
})();
