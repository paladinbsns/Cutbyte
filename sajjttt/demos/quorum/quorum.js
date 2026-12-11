(function () {
  "use strict";
  var d = document, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }

  /* Blue blob chases the cursor in the hero */
  var hero = $(".hero");
  if (hero && !reduce) {
    var tx = innerWidth * .7, ty = innerHeight * .3, x = tx, y = ty;
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
    });
    (function loop() {
      x += (tx - x) * .07; y += (ty - y) * .07;
      hero.style.setProperty("--bx", x.toFixed(1) + "px");
      hero.style.setProperty("--by", y.toFixed(1) + "px");
      requestAnimationFrame(loop);
    })();
  }

  /* Service rows: tap to open on touch screens */
  $$(".row").forEach(function (r) {
    r.addEventListener("click", function () { if (matchMedia("(hover: none)").matches) r.classList.toggle("open"); });
  });

  /* Work page: filters + hover preview that follows the cursor */
  var list = $("#list");
  if (list) {
    var rows = $$(".proj", list), chips = $$(".chip");
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        chips.forEach(function (o) { o.setAttribute("aria-pressed", String(o === c)); });
        var f = c.dataset.f;
        rows.forEach(function (r) {
          var show = f === "all" || r.dataset.t === f;
          r.hidden = !show;
          if (show) { r.style.animation = "none"; void r.offsetWidth; r.style.animation = ""; }
        });
      });
    });
    var pv = $(".preview"), px = 0, py = 0, cx = 0, cy = 0, hovering = false;
    rows.forEach(function (r) {
      r.addEventListener("pointerenter", function () {
        pv.style.setProperty("--pc", r.dataset.c); pv.textContent = r.querySelector("h3").textContent;
        pv.classList.add("on"); hovering = true;
      });
      r.addEventListener("pointerleave", function () { pv.classList.remove("on"); hovering = false; });
    });
    d.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; });
    (function loop() {
      cx += (px - cx) * .14; cy += (py - cy) * .14;
      pv.style.left = (cx - 140) + "px"; pv.style.top = (cy - 170) + "px";
      requestAnimationFrame(loop);
    })();
  }
})();
