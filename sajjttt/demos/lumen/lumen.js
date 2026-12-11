/* Lumen Dental (fictional concept) - behaviour. Every block is guarded, so it runs on any page. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- mobile menu ---------- */
  var header = $('.site-header');
  var burger = $('.burger');
  if (header && burger) {
    var setMenu = function (open) {
      header.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () {
      setMenu(!header.classList.contains('open'));
    });
    $$('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('open')) {
        setMenu(false);
        burger.focus();
      }
    });
  }

  /* ---------- collapsible panels (FAQ + team bios) ---------- */
  $$('[data-toggle]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    panel.inert = true;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      var box = panel.closest('.faq-item') || panel;
      box.classList.toggle('open', open);
      if (panel.classList.contains('collapse')) panel.classList.toggle('open', open);
      panel.inert = !open;
      var label = btn.querySelector('[data-label]');
      if (label) label.textContent = open ? (btn.dataset.close || 'Hide') : (btn.dataset.open || 'Read more');
    });
  });

  /* ---------- treatments: filter tabs ---------- */
  var tabs = $$('.tab');
  var cards = $$('.tx-card');
  var txCount = $('#tx-count');
  if (tabs.length && cards.length) {
    var applyFilter = function (tab, animate) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      var f = tab.dataset.filter;
      var shown = 0;
      cards.forEach(function (c) {
        var show = f === 'all' || c.dataset.cat === f;
        c.hidden = !show;
        if (show) {
          shown++;
          if (animate) {
            c.classList.remove('enter');
            void c.offsetWidth;
            c.classList.add('enter');
          }
        }
      });
      if (txCount) txCount.textContent = 'Showing ' + shown + ' of ' + cards.length + ' treatments';
    };
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { applyFilter(t, true); });
      t.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(t);
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (n !== null) { e.preventDefault(); tabs[n].focus(); applyFilter(tabs[n], true); }
      });
    });
    applyFilter(tabs[0], false);
  }

  /* ---------- treatments: before / after shade slider ---------- */
  var shade = $('.shade');
  if (shade) {
    var pos = 50;
    var readout = $('#shade-read');
    var setPos = function (v) {
      pos = Math.max(0, Math.min(100, v));
      shade.style.setProperty('--pos', pos.toFixed(1) + '%');
      shade.setAttribute('aria-valuenow', String(Math.round(pos)));
      var text = pos >= 92 ? 'Fully after, shade B1' : pos <= 8 ? 'Fully before, shade A3.5' : Math.round(pos) + '% revealed';
      shade.setAttribute('aria-valuetext', text);
      if (readout) readout.textContent = text;
    };
    var fromX = function (x) {
      var r = shade.getBoundingClientRect();
      return ((x - r.left) / r.width) * 100;
    };
    var dragging = false;
    shade.addEventListener('pointerdown', function (e) {
      dragging = true;
      try { shade.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      setPos(fromX(e.clientX));
    });
    shade.addEventListener('pointermove', function (e) {
      if (dragging) setPos(fromX(e.clientX));
    });
    var stopDrag = function () { dragging = false; };
    shade.addEventListener('pointerup', stopDrag);
    shade.addEventListener('pointercancel', stopDrag);
    shade.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 3;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setPos(pos - step); e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setPos(pos + step); e.preventDefault(); }
      else if (e.key === 'Home') { setPos(0); e.preventDefault(); }
      else if (e.key === 'End') { setPos(100); e.preventDefault(); }
    });
    setPos(50);
  }

  /* ---------- booking stepper ---------- */
  var form = $('#book-form');
  if (form) {
    var TIMES = ['08:30', '09:15', '10:00', '10:45', '11:30', '13:00', '13:45', '14:30', '15:15', '16:00', '16:45', '17:30'];
    var STEP_NAMES = ['Treatment', 'Day and time', 'Your details', 'Confirm'];
    var NEXT_LABELS = ['Choose a day and time', 'Add your details', 'Review booking'];
    var HINTS = ['Select a treatment to continue.', 'Pick a day, then a time.', 'Name and a valid email are needed.'];

    var days = [];
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    for (var i = 1; i <= 14; i++) {
      var d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push(d);
    }
    var fmtShort = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    var fmtLong = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var fmtWd = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });

    var st = { step: 0, service: null, dayIdx: null, time: null, done: false };

    var stepper = $('#stepper');
    var tabBtns = $$('.step-btn');
    var panels = $$('[data-panel]');
    var progress = $('#progress');
    var dayGrid = $('#day-grid');
    var slotList = $('#slot-list');
    var slotTitle = $('#slot-title');
    var slotCount = $('#slot-count');
    var fName = $('#f-name');
    var fEmail = $('#f-email');
    var fPhone = $('#f-phone');
    var fNotes = $('#f-notes');
    var errName = $('#err-name');
    var errEmail = $('#err-email');
    var back = $('#back');
    var next = $('#next');
    var hint = $('#hint');
    var nav = $('#nav-row');
    var review = $('#review');
    var confirmBox = $('#confirm');
    var submitRow = $('#submit-row');
    var refEl = $('#ref');
    var confirmList = $('#confirm-list');
    var again = $('#book-again');
    var sum = {
      service: $('#sum-service'), date: $('#sum-date'), time: $('#sum-time'),
      price: $('#sum-price'), total: $('#sum-total'), status: $('#sum-status')
    };

    var services = $$('input[name="service"]');
    var priceOf = function (id) {
      var el = services.filter(function (s) { return s.value === id; })[0];
      return el ? el : null;
    };

    var freeSlots = function (idx) {
      var d = days[idx];
      var dow = d.getDay();
      if (dow === 0) return [];
      return TIMES.filter(function (t, k) {
        if (dow === 6 && k > 5) return false;
        return !((idx * 5 + k * 3) % 7 === 2);
      });
    };

    var renderDays = function () {
      dayGrid.innerHTML = days.map(function (d, idx) {
        var free = freeSlots(idx);
        var closed = d.getDay() === 0;
        var label = closed ? 'Closed' : (free.length ? free.length + ' free' : 'Full');
        var off = closed || !free.length;
        return '<button type="button" class="day" data-i="' + idx + '" aria-pressed="' + (st.dayIdx === idx) + '"' +
          (off ? ' disabled' : '') + ' aria-label="' + fmtLong.format(d) + ', ' + label + '">' +
          '<small>' + fmtWd.format(d) + '</small><strong>' + d.getDate() + '</strong><em>' + label + '</em></button>';
      }).join('');
    };

    var renderSlots = function () {
      if (st.dayIdx === null) {
        slotList.innerHTML = '';
        slotTitle.textContent = 'Pick a day first';
        slotCount.textContent = '';
        return;
      }
      var free = freeSlots(st.dayIdx);
      slotTitle.textContent = fmtLong.format(days[st.dayIdx]);
      slotCount.textContent = free.length + ' times free';
      slotList.innerHTML = TIMES.map(function (t) {
        var ok = free.indexOf(t) !== -1;
        return '<button type="button" class="slot" data-t="' + t + '" aria-pressed="' + (st.time === t) + '"' +
          (ok ? '' : ' disabled') + '>' + t + '</button>';
      }).join('');
    };

    var detailsValid = function (show) {
      var name = fName.value.trim();
      var email = fEmail.value.trim();
      var nameOk = name.length >= 2;
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      if (show || fName.getAttribute('aria-invalid') === 'true') {
        fName.setAttribute('aria-invalid', String(!nameOk));
        errName.textContent = nameOk ? '' : 'Please enter your full name.';
      }
      if (show || fEmail.getAttribute('aria-invalid') === 'true') {
        fEmail.setAttribute('aria-invalid', String(!emailOk));
        errEmail.textContent = emailOk ? '' : 'Enter an email like name@brand.example.';
      }
      return nameOk && emailOk;
    };

    var valid = [
      function () { return !!st.service; },
      function () { return st.dayIdx !== null && st.time !== null; },
      function () { return detailsValid(false); },
      function () { return true; }
    ];
    var canGo = function (idx) {
      for (var j = 0; j < idx; j++) if (!valid[j]()) return false;
      return true;
    };

    var setText = function (el, text) {
      if (!el || el.textContent === text) return;
      el.textContent = text;
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
    };

    var update = function () {
      var svc = st.service ? priceOf(st.service) : null;
      tabBtns.forEach(function (b, idx) {
        var current = idx === st.step;
        b.setAttribute('aria-selected', String(current));
        b.tabIndex = current ? 0 : -1;
        b.classList.toggle('done', idx < st.step && valid[idx]());
        b.disabled = st.done || (!current && !canGo(idx));
      });
      panels.forEach(function (p, idx) { p.hidden = idx !== st.step; });
      progress.style.setProperty('--p', ((st.step + 1) / 4 * 100) + '%');
      progress.setAttribute('aria-label', 'Step ' + (st.step + 1) + ' of 4: ' + STEP_NAMES[st.step]);

      back.hidden = st.step === 0 || st.done;
      nav.hidden = st.step === 3 || st.done;
      next.textContent = NEXT_LABELS[st.step] || 'Next';
      next.setAttribute('aria-disabled', String(!valid[st.step]()));
      hint.textContent = valid[st.step]() ? '' : HINTS[st.step];

      setText(sum.service, svc ? svc.dataset.name : 'Not chosen yet');
      setText(sum.date, st.dayIdx !== null ? fmtLong.format(days[st.dayIdx]) : 'Not chosen yet');
      setText(sum.time, st.time || 'Not chosen yet');
      setText(sum.price, svc ? '$' + svc.dataset.price : '$0');
      setText(sum.total, svc ? '$' + svc.dataset.price : '$0');

      var status = st.done ? 'Booked. A summary is on screen.'
        : !st.service ? 'Choose a treatment to start.'
        : (st.dayIdx === null || st.time === null) ? 'Choose a day and time.'
        : st.step < 2 ? 'Almost there. Add your details next.'
        : 'Ready to review.';
      sum.status.textContent = status;
    };

    var go = function (idx) {
      if (idx > st.step && !canGo(idx)) return;
      st.step = idx;
      update();
      var panel = panels[idx];
      var h = panel && panel.querySelector('h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      if (stepper.getBoundingClientRect().top < 0) stepper.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };

    /* events */
    tabBtns.forEach(function (b) {
      b.addEventListener('click', function () { go(+b.dataset.step); });
    });
    back.addEventListener('click', function () { go(st.step - 1); });
    next.addEventListener('click', function () {
      if (st.step === 2) {
        if (!detailsValid(true)) { (fName.getAttribute('aria-invalid') === 'true' ? fName : fEmail).focus(); return; }
        go(3);
        return;
      }
      if (!valid[st.step]()) {
        hint.classList.remove('nudge'); void hint.offsetWidth; hint.classList.add('nudge');
        return;
      }
      go(st.step + 1);
    });

    services.forEach(function (s) {
      s.addEventListener('change', function () {
        if (s.checked) { st.service = s.value; update(); }
      });
    });

    dayGrid.addEventListener('click', function (e) {
      var b = e.target.closest('.day');
      if (!b || b.disabled) return;
      st.dayIdx = +b.dataset.i;
      st.time = null;
      $$('.day', dayGrid).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      renderSlots();
      update();
    });

    slotList.addEventListener('click', function (e) {
      var b = e.target.closest('.slot');
      if (!b || b.disabled) return;
      st.time = b.dataset.t;
      $$('.slot', slotList).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      update();
    });

    [fName, fEmail, fPhone, fNotes].forEach(function (f) {
      if (!f) return;
      f.addEventListener('input', function () { detailsValid(false); update(); });
      f.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && f !== fNotes) { e.preventDefault(); next.click(); }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid[0]() || !valid[1]() || !valid[2]()) { go(!valid[0]() ? 0 : !valid[1]() ? 1 : 2); return; }
      var svc = priceOf(st.service);
      st.done = true;
      refEl.textContent = 'LUM-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      confirmList.innerHTML = [
        ['Treatment', svc.dataset.name],
        ['When', fmtLong.format(days[st.dayIdx]) + ', ' + st.time],
        ['Name', fName.value.trim()],
        ['Email', fEmail.value.trim()],
        ['Total', '$' + svc.dataset.price + ' (paid at the chair)']
      ].map(function (r) {
        return '<div><dt>' + r[0] + '</dt><dd>' + r[1].replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</dd></div>';
      }).join('');
      review.hidden = true;
      confirmBox.classList.add('show');
      confirmBox.setAttribute('tabindex', '-1');
      confirmBox.focus({ preventScroll: true });
      tabBtns.forEach(function (b) { b.disabled = true; });
      nav.hidden = true;
      sum.status.textContent = 'Booked. A summary is on screen.';
    });

    if (again) {
      again.addEventListener('click', function () {
        st.step = 0; st.service = null; st.dayIdx = null; st.time = null; st.done = false;
        services.forEach(function (s) { s.checked = false; });
        $$('.day', dayGrid).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        confirmBox.classList.remove('show');
        review.hidden = false;
        renderSlots();
        update();
        stepper.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    }

    /* init */
    renderDays();
    renderSlots();
    var pre = null;
    try { pre = new URLSearchParams(window.location.search).get('service'); } catch (err) { pre = null; }
    if (pre) {
      var match = services.filter(function (s) { return s.value === pre; })[0];
      if (match) { match.checked = true; st.service = pre; }
    }
    update();
  }
})();

/* ---------- booking: jump back to an earlier step from the review ---------- */
(function () {
  'use strict';
  var jumps = Array.prototype.slice.call(document.querySelectorAll('[data-go]'));
  jumps.forEach(function (b) {
    b.addEventListener('click', function () {
      var tab = document.querySelector('.step-btn[data-step="' + b.getAttribute('data-go') + '"]');
      if (tab && !tab.disabled) tab.click();
    });
  });
})();

/* ---------- team: today's row, open-now status, copy address ---------- */
(function () {
  'use strict';
  var rows = Array.prototype.slice.call(document.querySelectorAll('.hours tr[data-dow]'));
  var status = document.getElementById('open-status');
  if (rows.length) {
    var now = new Date();
    var dow = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();
    var hhmm = function (m) {
      return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
    };
    var today = rows.filter(function (r) { return +r.dataset.dow === dow; })[0];
    rows.forEach(function (r) { r.classList.toggle('today', r === today); });
    if (status) {
      var text;
      var open = false;
      if (!today || today.dataset.close === undefined) {
        text = 'Closed today. Book Monday to Saturday.';
      } else if (mins < +today.dataset.open) {
        text = 'Closed now. Opens today at ' + hhmm(+today.dataset.open) + '.';
      } else if (mins < +today.dataset.close) {
        open = true;
        text = 'Open now, until ' + hhmm(+today.dataset.close) + '.';
      } else {
        text = 'Closed for today. Next visit slot tomorrow.';
      }
      status.textContent = text;
      status.classList.toggle('closed', !open);
    }
  }

  var copy = document.getElementById('copy-addr');
  if (copy) {
    var reset = function (label) {
      copy.textContent = label;
      setTimeout(function () { copy.textContent = 'Copy address'; }, 1800);
    };
    copy.addEventListener('click', function () {
      var text = copy.getAttribute('data-copy') || '';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { reset('Copied'); }, function () { reset('Copy blocked here'); });
        } else {
          reset('Copy blocked here');
        }
      } catch (err) {
        reset('Copy blocked here');
      }
    });
  }
})();
