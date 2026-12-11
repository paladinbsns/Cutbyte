(function () {
  "use strict";
  var d = document, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }

  /* Nav turns solid after the first scroll */
  var nav = $(".nav");
  function navState() { nav.classList.toggle("solid", window.scrollY > 40); }
  addEventListener("scroll", navState, { passive: true }); navState();

  /* Embers: canvas particles drifting up from the fire */
  var cv = $("#embers");
  if (cv && !reduce) {
    var ctx = cv.getContext("2d"), W, H, parts = [], dpr = Math.min(devicePixelRatio || 1, 2), running = true;
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(initial) {
      return { x: Math.random() * W, y: initial ? Math.random() * H : H + 10, r: 0.6 + Math.random() * 2.2, vy: 0.25 + Math.random() * 1.1, ph: Math.random() * 6.28, a: 0.4 + Math.random() * 0.6 };
    }
    size(); for (var i = 0; i < 110; i++) parts.push(spawn(true));
    addEventListener("resize", size);
    d.addEventListener("visibilitychange", function () { running = !d.hidden; if (running) loop(); });
    (function loop() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter";
      parts.forEach(function (p, i) {
        p.y -= p.vy; p.ph += 0.02; p.x += Math.sin(p.ph) * 0.5; p.a -= 0.0016;
        if (p.y < -10 || p.a <= 0) parts[i] = spawn(false);
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, "rgba(255,170,90," + p.a + ")"); g.addColorStop(1, "rgba(255,90,20,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.283); ctx.fill();
      });
      requestAnimationFrame(loop);
    })();
  }

  /* Story paragraph: words light up as it scrolls through the screen */
  var story = $(".story p");
  if (story) {
    var words = story.textContent.trim().split(/\s+/);
    story.innerHTML = words.map(function (w) { return '<span class="w">' + w + "</span>"; }).join(" ");
    var spans = $$(".w", story);
    function lit() {
      var r = story.getBoundingClientRect(), vh = innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var n = Math.round(p * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle("lit", i < n); });
    }
    addEventListener("scroll", lit, { passive: true }); lit();
  }

  /* Dish cards: glow follows the pointer */
  $$(".dish").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* Open now? (fictional hours: closed Monday, open 17:30 to 23:00) */
  var badge = $("#open");
  if (badge) {
    var n = new Date(), day = n.getDay(), mins = n.getHours() * 60 + n.getMinutes();
    var isOpen = day !== 1 && mins >= 17 * 60 + 30 && mins < 23 * 60;
    badge.classList.toggle("on", isOpen);
    badge.querySelector("b").textContent = isOpen ? "Open now" : "Closed right now";
  }

  /* Menu tabs */
  var tabs = $$(".tab");
  if (tabs.length) {
    var cats = $$(".cat");
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (o) { o.setAttribute("aria-selected", String(o === t)); });
        cats.forEach(function (c) { c.hidden = c.id !== t.dataset.c; });
      });
    });
  }

  /* Reservation form: live summary */
  var form = $("#res");
  if (form) {
    var guests = 2, gOut = $("#guests"), sG = $("#s-guests"), sD = $("#s-date"), sT = $("#s-time"), dt = $("#date");
    function put(el, txt) { if (el.textContent !== txt) { el.textContent = txt; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } }
    function gText() { return guests + (guests === 1 ? " guest" : " guests"); }
    function sync() { gOut.textContent = gText(); put(sG, gText()); }
    $("#minus").addEventListener("click", function () { guests = Math.max(1, guests - 1); sync(); });
    $("#plus").addEventListener("click", function () { guests = Math.min(10, guests + 1); sync(); });
    var today = new Date(); today.setDate(today.getDate() + 1);
    dt.min = today.toISOString().slice(0, 10); dt.value = dt.min;
    function dText() { return dt.value ? new Date(dt.value + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "Choose a date"; }
    dt.addEventListener("change", function () { put(sD, dText()); });
    $$("input[name=time]").forEach(function (r) { r.addEventListener("change", function () { put(sT, r.value); }); });
    sync(); sD.textContent = dText();
  }
})();
