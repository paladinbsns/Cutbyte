(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  /* ---------- kinetic split headings ---------- */
  $$('[data-split]').forEach(function (el) {
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    var i = 0;
    text.split(' ').forEach(function (word, wi) {
      var w = document.createElement('span');
      w.className = 'word';
      w.setAttribute('aria-hidden', 'true');
      Array.prototype.forEach.call(word, function (ch) {
        var s = document.createElement('span');
        s.className = 'ch';
        s.textContent = ch;
        s.style.setProperty('--i', i++);
        w.appendChild(s);
      });
      el.appendChild(w);
      if (wi < text.split(' ').length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- countdown to the next 1 July, 00:00 local ---------- */
  function nextJuly(now) {
    var d = new Date(now.getFullYear(), 6, 1, 0, 0, 0);
    if (d <= now) d = new Date(now.getFullYear() + 1, 6, 1, 0, 0, 0);
    return d;
  }
  var cdEls = $$('[data-cd]');
  function countdown() {
    if (!cdEls.length) return;
    var now = new Date();
    var left = Math.max(0, Math.floor((nextJuly(now) - now) / 1000));
    var vals = {
      d: Math.floor(left / 86400),
      h: Math.floor((left % 86400) / 3600),
      m: Math.floor((left % 3600) / 60),
      s: left % 60
    };
    cdEls.forEach(function (el) {
      var v = String(vals[el.getAttribute('data-cd')]);
      if (v.length < 2) v = '0' + v;
      if (el.textContent !== v) el.textContent = v;
    });
  }
  countdown();
  setInterval(countdown, 1000);

  /* ---------- logo dot, pulses with the sequencer ---------- */
  var dot = $('#dot');
  function beatDot() {
    if (!dot) return;
    dot.classList.add('beat');
    setTimeout(function () { dot.classList.remove('beat'); }, 110);
  }

  /* ---------- burger menu ---------- */
  var burger = $('.burger'), nav = $('#nav');
  if (burger && nav) {
    var setMenu = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('open', open);
      document.documentElement.classList.toggle('menu-open', open);
      if (open) { var first = $('a', nav); if (first) first.focus(); }
    };
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  /* ---------- cursor trail (fine pointers only) ---------- */
  if (!reduce && window.matchMedia && matchMedia('(pointer: fine)').matches) {
    var tc = document.createElement('canvas');
    tc.id = 'trail';
    tc.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tc);
    var tx = tc.getContext('2d'), TW = 0, TH = 0, TD = 1;
    var sizeTrail = function () {
      TD = Math.min(2, window.devicePixelRatio || 1);
      TW = window.innerWidth; TH = window.innerHeight;
      tc.width = TW * TD; tc.height = TH * TD;
      tx.setTransform(TD, 0, 0, TD, 0, 0);
    };
    sizeTrail();
    window.addEventListener('resize', sizeTrail);
    var pts = [], trailRaf = 0, cols = ['#ff2d87', '#ff8a2b', '#e8ff3a'];
    var trailFrame = function () {
      tx.clearRect(0, 0, TW, TH);
      for (var i = pts.length - 1; i >= 0; i--) {
        var p = pts[i];
        p.life -= 0.05;
        if (p.life <= 0) { pts.splice(i, 1); continue; }
        tx.globalAlpha = Math.max(0, p.life) * 0.85;
        tx.fillStyle = cols[i % 3];
        tx.beginPath();
        tx.arc(p.x, p.y, p.life * 13, 0, Math.PI * 2);
        tx.fill();
      }
      tx.globalAlpha = 1;
      trailRaf = pts.length ? requestAnimationFrame(trailFrame) : 0;
    };
    window.addEventListener('pointermove', function (e) {
      pts.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (pts.length > 26) pts.shift();
      if (!trailRaf) trailRaf = requestAnimationFrame(trailFrame);
    }, { passive: true });
  }

  /* ---------- signature 1: Make your beat (sequencer) ---------- */
  var seqRows = $('#seqRows');
  if (seqRows) {
    var INST = [
      { id: 'kick', name: 'Kick', c: '#ff2d87' },
      { id: 'snare', name: 'Snare', c: '#ff8a2b' },
      { id: 'hat', name: 'Hat', c: '#e8ff3a' },
      { id: 'clap', name: 'Clap', c: '#a58cff' }
    ];
    var DEFAULT = {
      kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [12]
    };
    var pat = {}, cols16 = [], playBtn = $('#seqPlay'), muteBtn = $('#seqMute');
    var bpmIn = $('#bpm'), bpmOut = $('#bpmOut'), statusEl = $('#seqStatus'), codeEl = $('#seqCode');
    var audio = null, master = null, analyser = null, noiseBuf = null;
    var playing = false, muted = false, timer = 0, step = 0, nextTime = 0, queue = [];
    var bpm = 124;

    INST.forEach(function (ins) {
      pat[ins.id] = [];
      for (var k = 0; k < 16; k++) pat[ins.id].push(false);
      (DEFAULT[ins.id] || []).forEach(function (i) { pat[ins.id][i] = true; });
      var row = document.createElement('div');
      row.className = 'row';
      row.style.setProperty('--c', ins.c);
      var label = document.createElement('div');
      label.className = 'row__name';
      label.textContent = ins.name;
      var steps = document.createElement('div');
      steps.className = 'steps';
      steps.setAttribute('role', 'group');
      steps.setAttribute('aria-label', ins.name + ' steps');
      for (var s = 0; s < 16; s++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'step';
        b.setAttribute('data-inst', ins.id);
        b.setAttribute('data-step', s);
        b.setAttribute('aria-pressed', String(pat[ins.id][s]));
        b.setAttribute('aria-label', ins.name + ', step ' + (s + 1));
        steps.appendChild(b);
        (cols16[s] = cols16[s] || []).push(b);
      }
      row.appendChild(label);
      row.appendChild(steps);
      seqRows.appendChild(row);
    });

    function hits() {
      var n = 0;
      INST.forEach(function (ins) { pat[ins.id].forEach(function (v) { if (v) n++; }); });
      return n;
    }
    function code() {
      var parts = INST.map(function (ins) {
        var idx = [];
        pat[ins.id].forEach(function (v, i) { if (v) idx.push(i + 1); });
        return ins.name.toLowerCase() + ' ' + (idx.length ? idx.join('·') : '–');
      });
      codeEl.textContent = parts.join('  |  ');
    }
    function refresh(announce) {
      code();
      if (announce) statusEl.textContent = (playing ? 'Playing' : 'Stopped') + ' · ' + bpm + ' BPM · ' + hits() + ' hits';
      else statusEl.textContent = (playing ? 'Playing' : 'Stopped') + ' · ' + bpm + ' BPM · ' + hits() + ' hits';
    }
    function setCell(btn, on) {
      var inst = btn.getAttribute('data-inst'), s = +btn.getAttribute('data-step');
      pat[inst][s] = on;
      btn.setAttribute('aria-pressed', String(on));
    }

    seqRows.addEventListener('click', function (e) {
      var b = e.target.closest('.step');
      if (!b) return;
      setCell(b, b.getAttribute('aria-pressed') !== 'true');
      refresh(false);
      if (!playing && !audio) { /* silent edit, no audio before a gesture */ }
      else if (audio && pat[b.getAttribute('data-inst')][+b.getAttribute('data-step')]) {
        previewHit(b.getAttribute('data-inst'));
      }
    });

    function allCells() { return $$('.step', seqRows); }
    function setAll(on) { allCells().forEach(function (b) { setCell(b, on); }); }

    /* audio */
    function ensureAudio() {
      if (audio) { if (audio.state === 'suspended') audio.resume(); return audio; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        audio = new AC();
        master = audio.createGain();
        master.gain.value = muted ? 0 : 0.22;
        analyser = audio.createAnalyser();
        analyser.fftSize = 256;
        master.connect(analyser);
        analyser.connect(audio.destination);
        noiseBuf = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.5), audio.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (err) { audio = null; return null; }
      return audio;
    }
    function noise(t, dur) {
      var s = audio.createBufferSource();
      s.buffer = noiseBuf;
      s.start(t, Math.random() * 0.3, dur);
      return s;
    }
    var SOUND = {
      kick: function (t) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(150, t);
        o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        g.gain.setValueAtTime(1, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        o.connect(g); g.connect(master);
        o.start(t); o.stop(t + 0.4);
      },
      snare: function (t) {
        var s = noise(t, 0.25), f = audio.createBiquadFilter(), g = audio.createGain();
        f.type = 'bandpass'; f.frequency.value = 1800;
        g.gain.setValueAtTime(0.9, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        s.connect(f); f.connect(g); g.connect(master);
        var o = audio.createOscillator(), og = audio.createGain();
        o.type = 'triangle'; o.frequency.value = 190;
        og.gain.setValueAtTime(0.4, t);
        og.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        o.connect(og); og.connect(master);
        o.start(t); o.stop(t + 0.15);
      },
      hat: function (t) {
        var s = noise(t, 0.08), f = audio.createBiquadFilter(), g = audio.createGain();
        f.type = 'highpass'; f.frequency.value = 7000;
        g.gain.setValueAtTime(0.35, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        s.connect(f); f.connect(g); g.connect(master);
      },
      clap: function (t) {
        for (var k = 0; k < 3; k++) {
          var tt = t + k * 0.012;
          var s = noise(tt, 0.12), f = audio.createBiquadFilter(), g = audio.createGain();
          f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 1.2;
          g.gain.setValueAtTime(0.7, tt);
          g.gain.exponentialRampToValueAtTime(0.001, tt + 0.11);
          s.connect(f); f.connect(g); g.connect(master);
        }
      }
    };
    function previewHit(inst) {
      if (!audio || playing || muted) return;
      SOUND[inst](audio.currentTime + 0.01);
    }

    function setPlayhead(s) {
      cols16.forEach(function (col, i) {
        col.forEach(function (b) { b.classList.toggle('now', i === s); });
      });
    }
    function schedule() {
      if (!audio) return;
      var stepDur = 60 / bpm / 4;
      while (nextTime < audio.currentTime + 0.12) {
        var s = step;
        INST.forEach(function (ins) { if (pat[ins.id][s]) SOUND[ins.id](nextTime); });
        queue.push({ s: s, t: nextTime });
        nextTime += stepDur;
        step = (step + 1) % 16;
      }
    }
    function tickVisual() {
      if (!audio) return;
      while (queue.length && queue[0].t <= audio.currentTime) {
        var q = queue.shift();
        setPlayhead(q.s);
        if (q.s % 4 === 0) beatDot();
      }
    }
    var visTimer = 0;
    function start() {
      var a = ensureAudio();
      if (!a) { statusEl.textContent = 'Web Audio is not available in this browser'; return; }
      playing = true;
      step = 0; queue = [];
      nextTime = a.currentTime + 0.08;
      playBtn.textContent = 'Stop';
      playBtn.setAttribute('aria-pressed', 'true');
      clearInterval(timer);
      timer = setInterval(function () { schedule(); tickVisual(); }, 25);
      refresh(true);
      kickViz();
    }
    function stop() {
      playing = false;
      clearInterval(timer);
      queue = [];
      setPlayhead(-1);
      playBtn.textContent = 'Play';
      playBtn.setAttribute('aria-pressed', 'false');
      refresh(true);
      kickViz();
    }
    playBtn.addEventListener('click', function () { playing ? stop() : start(); });

    muteBtn.addEventListener('click', function () {
      muted = !muted;
      muteBtn.setAttribute('aria-pressed', String(muted));
      muteBtn.textContent = muted ? 'Unmute' : 'Mute';
      if (audio && master) master.gain.setTargetAtTime(muted ? 0 : 0.22, audio.currentTime, 0.02);
      statusEl.textContent = (muted ? 'Muted' : (playing ? 'Playing' : 'Stopped')) + ' · ' + bpm + ' BPM · ' + hits() + ' hits';
    });

    $('#seqClear').addEventListener('click', function () { setAll(false); refresh(true); });
    $('#seqRand').addEventListener('click', function () {
      var odds = { kick: 0.28, snare: 0.18, hat: 0.5, clap: 0.14 };
      INST.forEach(function (ins) {
        for (var s = 0; s < 16; s++) {
          var on = Math.random() < odds[ins.id];
          if (ins.id === 'kick' && s === 0) on = true;
          pat[ins.id][s] = on;
        }
      });
      allCells().forEach(function (b) {
        b.setAttribute('aria-pressed', String(pat[b.getAttribute('data-inst')][+b.getAttribute('data-step')]));
      });
      refresh(true);
    });

    bpmIn.addEventListener('input', function () {
      bpm = +bpmIn.value;
      bpmOut.textContent = bpm;
      refresh(false);
    });

    /* visualizer, animates only while playing and on screen */
    var viz = $('#viz'), vctx = viz.getContext('2d'), vw = 0, vh = 0, vd = 1, vcolor = '#f6f1ff';
    var vizRaf = 0, vizVisible = true;
    function sizeViz() {
      var r = viz.getBoundingClientRect();
      vd = Math.min(2, window.devicePixelRatio || 1);
      vw = r.width; vh = r.height;
      viz.width = Math.round(vw * vd); viz.height = Math.round(vh * vd);
      vctx.setTransform(vd, 0, 0, vd, 0, 0);
      vcolor = getComputedStyle(viz).color || '#f6f1ff';
      drawViz();
    }
    function drawViz() {
      vctx.clearRect(0, 0, vw, vh);
      var n = 48, bw = vw / n, data = new Uint8Array(128);
      if (analyser && playing) analyser.getByteFrequencyData(data);
      for (var i = 0; i < n; i++) {
        var v = playing ? data[i * 2] / 255 : 0;
        var bh = Math.max(4, Math.pow(v, 1.3) * vh * 0.92);
        vctx.globalAlpha = 0.25 + 0.75 * v;
        vctx.fillStyle = v > 0.7 ? '#ff2d87' : vcolor;
        vctx.fillRect(i * bw + 2, vh - bh, Math.max(1, bw - 4), bh);
      }
      vctx.globalAlpha = 1;
    }
    function vizLoop() {
      vizRaf = 0;
      if (!vizVisible || document.hidden) return;
      drawViz();
      if (playing) vizRaf = requestAnimationFrame(vizLoop);
    }
    function kickViz() {
      if (!vizRaf && vizVisible && !document.hidden) vizRaf = requestAnimationFrame(vizLoop);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        vizVisible = entries[0].isIntersecting;
        if (vizVisible) kickViz();
      }).observe(viz);
    }
    document.addEventListener('visibilitychange', kickViz);
    window.addEventListener('resize', sizeViz);
    sizeViz();
    refresh(false);
  }

  /* ---------- lineup: day and stage filter ---------- */
  var lineup = $('#lineup');
  if (lineup) {
    var acts = $$('.act', lineup);
    var dayBtns = $$('[data-filter="day"] button'), stageBtns = $$('[data-filter="stage"] button');
    var out = $('#countOut'), empty = $('#empty');
    var dayF = 'all', stageF = 'all';
    var dayNames = { fri: 'Friday 13', sat: 'Saturday 14', sun: 'Sunday 15' };
    var stageNames = { main: 'Main Stage', basin: 'Basin', night: 'Night Room' };
    function applyLineup() {
      var n = 0;
      acts.forEach(function (a) {
        var ok = (dayF === 'all' || a.getAttribute('data-day') === dayF) &&
                 (stageF === 'all' || a.getAttribute('data-stage') === stageF);
        a.hidden = !ok;
        if (ok) {
          n++;
          a.classList.remove('enter');
          void a.offsetWidth;
          a.classList.add('enter');
        }
      });
      var label = (dayF === 'all' ? 'all days' : dayNames[dayF]) + ' · ' + (stageF === 'all' ? 'all stages' : stageNames[stageF]);
      out.textContent = 'Showing ' + n + ' of ' + acts.length + ' acts · ' + label;
      empty.hidden = n > 0;
    }
    function bindGroup(btns, which) {
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          if (which === 'day') dayF = b.getAttribute('data-value'); else stageF = b.getAttribute('data-value');
          applyLineup();
        });
      });
    }
    bindGroup(dayBtns, 'day');
    bindGroup(stageBtns, 'stage');
    var reset = $('#resetFilters');
    if (reset) reset.addEventListener('click', function () {
      dayF = 'all'; stageF = 'all';
      dayBtns.concat(stageBtns).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-value') === 'all')); });
      applyLineup();
    });
    applyLineup();
  }

  /* ---------- tickets: tiers, quantity, camping, live total ---------- */
  var tform = $('#ticketForm');
  if (tform) {
    var tierIns = $$('input[name="tier"]', tform);
    var qtyOut = $('#qty'), qMinus = $('#qMinus'), qPlus = $('#qPlus');
    var campIn = $('#camp');
    var lnTier = $('#lnTier'), lnTierAmt = $('#lnTierAmt'), lnCamp = $('#lnCamp'), lnCampAmt = $('#lnCampAmt');
    var lnFee = $('#lnFee'), lnFeeAmt = $('#lnFeeAmt'), totalEl = $('#total'), totalLive = $('#totalLive');
    var CAMP = 55, FEE = 0.08, shown = 0, tweenRaf = 0;
    function qty() { return +qtyOut.value || 1; }
    function currentTier() {
      var t = tierIns.filter(function (i) { return i.checked; })[0] || tierIns[0];
      return t;
    }
    function tween(to) {
      var from = shown;
      shown = to;
      if (reduce) { totalEl.textContent = money.format(to); return; }
      cancelAnimationFrame(tweenRaf);
      var t0 = performance.now(), D = 420;
      var step = function (now) {
        var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
        totalEl.textContent = money.format(from + (to - from) * e);
        if (k < 1) tweenRaf = requestAnimationFrame(step);
      };
      tweenRaf = requestAnimationFrame(step);
    }
    function calc() {
      var t = currentTier(), price = +t.getAttribute('data-price'), q = qty();
      var camp = campIn.checked;
      var ticketsAmt = price * q;
      var campAmt = camp ? CAMP * q : 0;
      var sub = ticketsAmt + campAmt;
      var fee = Math.round(sub * FEE * 100) / 100;
      var total = Math.round((sub + fee) * 100) / 100;
      lnTier.textContent = t.getAttribute('data-name') + ' × ' + q;
      lnTierAmt.textContent = money.format(ticketsAmt);
      lnCamp.hidden = !camp;
      lnCampAmt.textContent = money.format(campAmt);
      lnFeeAmt.textContent = money.format(fee);
      lnFee.hidden = sub === 0;
      totalLive.textContent = money.format(total);
      tween(total);
      totalEl.classList.remove('bump');
      void totalEl.offsetWidth;
      totalEl.classList.add('bump');
      qMinus.disabled = q <= 1;
      qPlus.disabled = q >= 8;
    }
    qMinus.addEventListener('click', function () { qtyOut.value = Math.max(1, qty() - 1); calc(); });
    qPlus.addEventListener('click', function () { qtyOut.value = Math.min(8, qty() + 1); calc(); });
    tierIns.forEach(function (i) { i.addEventListener('change', calc); });
    campIn.addEventListener('change', calc);
    shown = 0;
    calc();
    shown = (function () { return +totalLive.textContent.replace(/[^0-9.]/g, '') || 0; })();
  }

  /* ---------- accordions ---------- */
  $$('.acc__btn').forEach(function (b) {
    var panel = document.getElementById(b.getAttribute('aria-controls'));
    if (!panel) return;
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
  });

  /* ---------- info: festival map and zone details ---------- */
  var zoneInfo = $('#zoneInfo');
  if (zoneInfo) {
    var zoneBtns = $$('.zone-btn');
    var zoneSvg = $$('g.zone');
    var selectZone = function (id) {
      var found = null;
      zoneBtns.forEach(function (b) {
        var on = b.getAttribute('data-zone') === id;
        b.setAttribute('aria-pressed', String(on));
        if (on) found = b;
      });
      zoneSvg.forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-zone') === id); });
      if (found) {
        $('h3', zoneInfo).textContent = found.getAttribute('data-title');
        $('p', zoneInfo).textContent = found.getAttribute('data-desc');
      }
    };
    zoneBtns.forEach(function (b) {
      b.addEventListener('click', function () { selectZone(b.getAttribute('data-zone')); });
    });
    zoneSvg.forEach(function (g) {
      g.addEventListener('click', function () { selectZone(g.getAttribute('data-zone')); });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectZone(g.getAttribute('data-zone')); }
      });
    });
    selectZone('main');
  }
})();
