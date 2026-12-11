(function () {
  "use strict";
  var d = document, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }

  /* Hero invoice: status cycles Draft > Sent > Viewed > Paid, with confetti */
  var inv = $("#inv");
  if (inv) {
    var st = $(".state", inv), states = [["Draft", "draft"], ["Sent", "sent"], ["Viewed", "viewed"], ["Paid", "paid"]], i = 0;
    var cols = ["#6a4bff", "#ff7a59", "#12a265", "#ffc83d", "#4aa8ff"];
    for (var k = 0; k < 14; k++) {
      var c = d.createElement("i"), a = (k / 14) * Math.PI * 2;
      c.className = "cf"; c.style.setProperty("--c", cols[k % 5]);
      c.style.setProperty("--x", Math.round(Math.cos(a) * (90 + (k % 3) * 30)) + "px");
      c.style.setProperty("--y", Math.round(Math.sin(a) * (70 + (k % 4) * 20)) + "px");
      inv.appendChild(c);
    }
    function show() {
      var s = states[i % 4];
      st.textContent = s[0]; st.dataset.s = s[1];
      inv.classList.remove("paid");
      if (s[1] === "paid") { void inv.offsetWidth; inv.classList.add("paid"); }
      i++;
    }
    show();
    if (!reduce) setInterval(show, 2300); else { i = 3; show(); }
  }

  /* Steps line fills as the section scrolls into view */
  var steps = $(".steps");
  if (steps) {
    function fill() {
      var r = steps.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
      steps.style.setProperty("--pp", reduce ? 1 : p.toFixed(3));
    }
    addEventListener("scroll", fill, { passive: true }); fill();
  }

  /* Pricing: monthly / yearly switch with number roll */
  var sw = $(".switch");
  if (sw) {
    var btns = $$("button", sw), prices = $$("[data-m]");
    function roll(el, to) {
      var from = +el.textContent || 0, t0 = null;
      if (reduce || from === to) { el.textContent = to; return; }
      requestAnimationFrame(function step(ts) {
        if (!t0) t0 = ts; var k = Math.min((ts - t0) / 500, 1);
        el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var yearly = b.dataset.p === "y";
        sw.classList.toggle("y", yearly);
        btns.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        prices.forEach(function (p) { roll(p, +(yearly ? p.dataset.y : p.dataset.m)); });
        $$(".per").forEach(function (p) { p.textContent = yearly ? "/month, billed yearly" : "/month"; });
      });
    });
  }
})();
