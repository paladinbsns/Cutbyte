/* Glassbank concept: pointer tilt for CSS 3D stages, burger, card studio, app screen, pricing. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = document.body.getAttribute("data-page");

  /* ---------- burger ---------- */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("open", open);
    });
  }

  /* ---------- CSS 3D tilt: pointer sets targets, one rAF loop lerps CSS variables ---------- */
  var stages = $$("[data-stage]"), visible = new Set(), running = false;
  var states = new Map();
  stages.forEach(function (el) {
    var s = { tx: 0, ty: 0, cx: 0, cy: 0 };
    states.set(el, s);
    if (reduce) return;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      s.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      s.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    });
    el.addEventListener("pointerleave", function () { s.tx = 0; s.ty = 0; });
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.isIntersecting ? visible.add(en.target) : visible.delete(en.target); });
      if (visible.size) start();
    }, { rootMargin: "120px 0px" });
    stages.forEach(function (el) { io.observe(el); });
  }
  function apply(el, s) {
    var rx = (-s.cy * 9).toFixed(2) + "deg", ry = (s.cx * 14).toFixed(2) + "deg";
    el.style.setProperty("--rx", rx);
    el.style.setProperty("--ry", ry);
    el.style.setProperty("--sx", (50 + s.cx * 34).toFixed(1) + "%");
    el.style.setProperty("--sy", (28 + s.cy * 30).toFixed(1) + "%");
    el.style.setProperty("--hue", (s.cx * 90 + s.cy * 40).toFixed(1) + "deg");
  }
  function tick() {
    running = false;
    if (!visible.size || reduce) return;
    var busy = false;
    visible.forEach(function (el) {
      var s = states.get(el);
      s.cx += (s.tx - s.cx) * 0.085;
      s.cy += (s.ty - s.cy) * 0.085;
      if (Math.abs(s.tx - s.cx) > 0.001 || Math.abs(s.ty - s.cy) > 0.001) busy = true;
      apply(el, s);
    });
    if (busy) start();
  }
  function start() {
    if (running || reduce) return;
    running = true;
    requestAnimationFrame(tick);
  }
  /* idle loop keeps the pointer targets live while a stage is visible */
  if (!reduce) {
    stages.forEach(function (el) { el.addEventListener("pointermove", start); });
  }
  stages.forEach(function (el) { apply(el, states.get(el)); });

  /* ---------- card studio (cards page) ---------- */
  if (page === "cards") {
    var TIERS = {
      basic: { cls: "m-glass", label: "Basic", note: "Frosted glass with a 22 px blur. Light, bright, and the easiest to read through.", w: "14 g", t: "0.8 mm", p: "€0" },
      plus: { cls: "m-anod", label: "Plus", note: "Anodised aluminium, violet into aqua, with a fine satin line. The sheen crosses it as you tilt.", w: "22 g", t: "0.9 mm", p: "€9 / mo" },
      metal: { cls: "m-brush", label: "Metal", note: "Brushed steel with horizontal grain. The heaviest card, and the one that shows light the most.", w: "31 g", t: "1.1 mm", p: "€24 / mo" }
    };
    var card = $("#hero-card"), flip = $("#flip"), name = $("#name");
    var radios = $$("[data-tier-btn]"), flipBtn = $("#flipBtn"), resetBtn = $("#resetBtn");
    var current = "basic";

    function setTier(key, focus) {
      var t = TIERS[key]; if (!t) return;
      current = key;
      card.classList.remove("m-glass", "m-anod", "m-brush");
      card.classList.add(t.cls);
      card.setAttribute("data-tier", key);
      card.classList.remove("m-swap"); void card.offsetWidth; card.classList.add("m-swap");
      radios.forEach(function (b) {
        var on = b.getAttribute("data-tier-btn") === key;
        b.setAttribute("aria-checked", String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      $("[data-tier-label]", card).textContent = t.label;
      $("[data-note]").textContent = t.note;
      $("[data-w]").textContent = t.w;
      $("[data-t]").textContent = t.t;
      $("[data-p]").textContent = t.p;
    }
    radios.forEach(function (b, i) {
      b.addEventListener("click", function () { setTier(b.getAttribute("data-tier-btn")); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight" || k === "ArrowDown") n = (i + 1) % radios.length;
        if (k === "ArrowLeft" || k === "ArrowUp") n = (i - 1 + radios.length) % radios.length;
        if (n !== null) { e.preventDefault(); setTier(radios[n].getAttribute("data-tier-btn"), true); }
      });
    });

    function printName() {
      var v = (name.value || "").trim().toUpperCase().slice(0, 22) || "YOUR NAME";
      $("[data-name]", card).textContent = v;
      $("[data-sign-name]", card).textContent = v;
    }
    name.addEventListener("input", printName);

    function setFlipped(on) {
      card.classList.toggle("flipped", on);
      flipBtn.setAttribute("aria-pressed", String(on));
      flipBtn.textContent = on ? "Show front" : "Flip to back";
    }
    flipBtn.addEventListener("click", function () { setFlipped(!card.classList.contains("flipped")); });
    card.querySelector(".flip").addEventListener("click", function () { setFlipped(!card.classList.contains("flipped")); });
    resetBtn.addEventListener("click", function () { name.value = ""; printName(); name.focus(); });
    setTier("basic");
    printName();
  }

  /* ---------- app screen (app page) ---------- */
  if (page === "app") {
    var CATS = [
      { k: "Dining", v: 437, c: "#ff7ad9" },
      { k: "Travel", v: 282, c: "#4de1ff" },
      { k: "Groceries", v: 231, c: "#7b6cff" },
      { k: "Bills", v: 205, c: "#c9d4ff" },
      { k: "Fun", v: 129, c: "#ffd27a" }
    ];
    var TX = [
      ["Trattoria Lume", "Dining", 42.5, "Today 19:12"],
      ["Lisbon Rail", "Travel", 31.8, "Mon 08:40"],
      ["Harbour Grocers", "Groceries", 68.14, "Mon 18:05"],
      ["Fibre & Co.", "Bills", 39, "Sun 09:00"],
      ["Cinema Atlas", "Fun", 16, "Sun 21:30"],
      ["Nordic Cafe", "Dining", 8.9, "Sat 10:15"],
      ["Taxi Bay 7", "Travel", 22.4, "Sat 23:02"],
      ["Greenline Market", "Groceries", 54.27, "Fri 17:48"],
      ["Water & Power", "Bills", 166, "Fri 07:30"]
    ];
    var TOTAL = CATS.reduce(function (a, c) { return a + c.v; }, 0);
    var svg = $("#donutSvg"), legend = $("#legend"), chips = $("#chips"), list = $("#txList");
    var NS = "http://www.w3.org/2000/svg", R = 48, C = 2 * Math.PI * R, acc = 0, sel = "all";
    var arcs = [];
    /* track */
    var track = document.createElementNS(NS, "circle");
    track.setAttribute("cx", "60"); track.setAttribute("cy", "60"); track.setAttribute("r", String(R));
    track.setAttribute("stroke", "#ffffff14"); track.setAttribute("fill", "none"); track.setAttribute("stroke-width", "16");
    svg.appendChild(track);
    CATS.forEach(function (c) {
      var len = (c.v / TOTAL) * C, gap = 2.5;
      var a = document.createElementNS(NS, "circle");
      a.setAttribute("cx", "60"); a.setAttribute("cy", "60"); a.setAttribute("r", String(R));
      a.setAttribute("stroke", c.c);
      a.setAttribute("stroke-dasharray", (len - gap).toFixed(2) + " " + (C - len + gap).toFixed(2));
      a.setAttribute("stroke-dashoffset", String(-acc));
      a.setAttribute("tabindex", "-1");
      a.setAttribute("data-k", c.k);
      a.setAttribute("aria-hidden", "true");
      a.addEventListener("click", function () { pick(c.k); });
      svg.appendChild(a); arcs.push(a);
      acc += len;
      var lb = document.createElement("button");
      lb.type = "button"; lb.setAttribute("aria-pressed", "false"); lb.setAttribute("data-k", c.k);
      lb.innerHTML = '<i style="background:' + c.c + '"></i>' + c.k + '<em>€' + c.v + '</em>';
      lb.addEventListener("click", function () { pick(c.k); });
      legend.appendChild(lb);
    });
    var all = document.createElement("button");
    all.type = "button"; all.textContent = "All"; all.setAttribute("aria-pressed", "true"); all.setAttribute("data-k", "all");
    all.addEventListener("click", function () { pick("all"); });
    chips.appendChild(all);
    CATS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = c.k; b.setAttribute("aria-pressed", "false"); b.setAttribute("data-k", c.k);
      b.addEventListener("click", function () { pick(c.k); });
      chips.appendChild(b);
    });
    TX.forEach(function (t) {
      var li = document.createElement("li"); li.setAttribute("data-cat", t[1]);
      var col = (CATS.filter(function (c) { return c.k === t[1]; })[0] || {}).c;
      li.innerHTML = '<div><span class="ico2" style="color:' + col + '" aria-hidden="true">' + t[1].charAt(0) + '</span><div><b style="font-weight:500">' + t[0] + '</b><small>' + t[1] + ' · ' + t[3] + '</small></div></div><span class="amt">−€' + t[2].toFixed(2) + '</span>';
      list.appendChild(li);
    });
    function pick(k) {
      sel = (k === sel) ? "all" : k;
      var cat = CATS.filter(function (c) { return c.k === sel; })[0];
      arcs.forEach(function (a) {
        var on = a.getAttribute("data-k") === sel;
        a.classList.toggle("on", on);
        a.classList.toggle("dim", sel !== "all" && !on);
      });
      $$("button", legend).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-k") === sel)); });
      $$("button", chips).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-k") === sel)); });
      var shown = 0;
      $$("li", list).forEach(function (li) {
        var ok = sel === "all" || li.getAttribute("data-cat") === sel;
        li.hidden = !ok; if (ok) shown++;
      });
      $("#count").textContent = shown + (shown === 1 ? " transaction" : " transactions") + (cat ? " in " + cat.k : "");
      $("#dTotal").textContent = cat ? "€" + cat.v.toLocaleString("en-GB") : "€" + TOTAL.toLocaleString("en-GB");
      $("#dLabel").textContent = cat ? Math.round((cat.v / TOTAL) * 100) + "% of spend" : "total spent";
    }
    pick("all"); pick("all");

    var freeze = $("#freezeSw"), mini = $("#mini"), miniState = $("#miniState");
    freeze.addEventListener("click", function () {
      var on = freeze.getAttribute("aria-checked") !== "true";
      freeze.setAttribute("aria-checked", String(on));
      mini.classList.toggle("frozen-m", on);
      miniState.textContent = on ? "Frozen" : "Active";
    });
    var round = $("#roundSw"), roundText = $("#roundText");
    round.addEventListener("click", function () {
      var on = round.getAttribute("aria-checked") !== "true";
      round.setAttribute("aria-checked", String(on));
      roundText.textContent = on ? "Saved €3.40 this month" : "Paused · €3.40 kept";
    });
  }

  /* ---------- home: freeze demo ---------- */
  if (page === "home") {
    var fz = $("[data-freeze]"), on2 = $("[data-online]"), dc = $("[data-demo-card]"), msg = $("[data-freeze-msg]");
    function sync() {
      var frozen = fz.getAttribute("aria-checked") === "true";
      var online = on2.getAttribute("aria-checked") === "true";
      dc.classList.toggle("is-frozen", frozen);
      $("[data-status]", dc).textContent = frozen ? "Frozen" : "Active";
      msg.textContent = frozen ? "Card frozen. New payments and ATM withdrawals are blocked."
        : (online ? "Card is active. Shops and online payments are open." : "Card is active. Shops only, online payments are off.");
    }
    fz.addEventListener("click", function () { fz.setAttribute("aria-checked", String(fz.getAttribute("aria-checked") !== "true")); sync(); });
    on2.addEventListener("click", function () { on2.setAttribute("aria-checked", String(on2.getAttribute("aria-checked") !== "true")); sync(); });
  }

  /* ---------- pricing: monthly / yearly with animated numbers ---------- */
  if (page === "pricing") {
    var PRICES = $$("[data-price]");
    var btns = $$("[data-cycle]");
    var saveNote = $("#saveNote"), cmpNote = $("#cmpNote");
    var MSG = {
      monthly: ["Yearly saves 20 percent on Plus and Metal", "Prices in euros, including VAT. Cancel any time."],
      yearly: ["Yearly bills €86 for Plus and €230 for Metal. You save €22 and €58.", "Yearly billing is charged once a year, in advance."]
    };
    var shown = new Map();
    PRICES.forEach(function (el) { shown.set(el, parseFloat(el.getAttribute("data-price"))); });
    function fmt(v, dec) {
      if (dec) return v.toFixed(2).replace(/\.00$/, "");
      return String(Math.round(v));
    }
    function animateTo(el, target, dec, dur) {
      var from = shown.get(el), t0 = null;
      if (reduce || from === target) { el.textContent = "€" + fmt(target, dec); shown.set(el, target); return; }
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        var v = from + (target - from) * e;
        el.textContent = "€" + fmt(v, dec);
        if (p < 1) requestAnimationFrame(step); else shown.set(el, target);
      }
      requestAnimationFrame(step);
    }
    function setCycle(cycle) {
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cycle") === cycle)); });
      PRICES.forEach(function (el) {
        var dec = el.getAttribute("data-dec") === "1";
        var target = parseFloat(cycle === "yearly" ? el.getAttribute("data-yearly") : el.getAttribute("data-price"));
        animateTo(el, target, dec, 700);
      });
      $$("[data-unit]").forEach(function (u) {
        u.textContent = cycle === "yearly" ? "per month, billed yearly" : "per month";
      });
      saveNote.textContent = MSG[cycle][0];
      cmpNote.textContent = MSG[cycle][1];
      document.body.setAttribute("data-theme", cycle === "yearly" ? "pink" : "aqua");
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () { setCycle(b.getAttribute("data-cycle")); });
    });
  }
})();
