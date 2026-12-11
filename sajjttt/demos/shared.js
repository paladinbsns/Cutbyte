/* Shared helpers for the concept demo sites.
   reveal on scroll, scroll progress, parallax, counters, theme sections,
   page-to-page transitions, demo-only forms. */
(function () {
  "use strict";
  var d = document, h = d.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  h.classList.add("js");
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }

  /* Pause control (WCAG 2.2.2). The round button (added below) sets html.motion-off:
     concept.css freezes CSS animations and transitions, and the three wrappers here park requestAnimationFrame loops and setInterval
     callbacks of the demo scripts until the visitor presses Play again. shared.js itself keeps using the native functions. */
  var rafNative = window.requestAnimationFrame.bind(window), cafNative = window.cancelAnimationFrame.bind(window), siNative = window.setInterval.bind(window);
  var liveFrames = {}, seq = 1e9;
  function paused() { return h.classList.contains("motion-off"); }
  window.requestAnimationFrame = function (cb) {
    var key = ++seq;
    function run(ts) { if (paused()) { liveFrames[key] = rafNative(run); return; } delete liveFrames[key]; cb(ts); }
    liveFrames[key] = rafNative(run);
    return key;
  };
  window.cancelAnimationFrame = function (key) {
    if (liveFrames[key] !== undefined) { cafNative(liveFrames[key]); delete liveFrames[key]; } else cafNative(key);
  };
  window.setInterval = function (fn) {
    if (typeof fn !== "function") return siNative.apply(window, arguments);
    var rest = [].slice.call(arguments, 2);
    return siNative(function () { if (!paused()) fn.apply(this, rest); }, arguments[1]);
  };

  /* Reveal on scroll: .rv gets .in (optional data-d = delay in ms) */
  var rvIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".rv").forEach(function (el) {
    if (el.dataset.d) el.style.transitionDelay = el.dataset.d + "ms";
    rvIO.observe(el);
  });

  /* Section themes: body[data-theme] follows the section in view */
  var themed = $$("[data-theme]");
  if (themed.length) {
    var thIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) d.body.dataset.theme = e.target.dataset.theme; });
    }, { rootMargin: "-45% 0px -50% 0px" });
    themed.forEach(function (s) { thIO.observe(s); });
    /* Scrolling back above the first themed section restores the theme the page started with */
    var baseTheme = d.body.dataset.theme || "";
    var firstSec = themed.filter(function (s) { return s !== d.body; })[0];
    if (baseTheme && firstSec) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting && e.boundingClientRect.top > 0 && d.body.dataset.theme !== baseTheme) d.body.dataset.theme = baseTheme;
        });
      }, { rootMargin: "0px 0px -50% 0px" }).observe(firstSec);
    }
  }

  /* Scroll progress (--p) and parallax ([data-speed]) */
  var par = $$("[data-speed]");
  var tick = false;
  function frame() {
    var max = h.scrollHeight - window.innerHeight;
    h.style.setProperty("--p", max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    if (!reduce) par.forEach(function (el) {
      el.style.translate = "0 " + (window.scrollY * parseFloat(el.dataset.speed)).toFixed(1) + "px";
    });
    tick = false;
  }
  window.addEventListener("scroll", function () { if (!tick) { tick = true; rafNative(frame); } }, { passive: true });
  frame();

  /* Counters: <span data-count="120" data-suffix="+"> */
  var cIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cIO.unobserve(e.target);
      var el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || "", t0 = null;
      if (reduce || paused()) { el.textContent = (end >= 1000 ? end.toLocaleString("en-US") : end) + suf; return; }
      rafNative(function step(ts) {
        if (!t0) t0 = ts;
        var k = Math.min((ts - t0) / 1400, 1);
        var n = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = (end >= 1000 ? n.toLocaleString("en-US") : n) + suf;
        if (k < 1) rafNative(step);
      });
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach(function (c) { cIO.observe(c); });

  /* Page transitions: adds html.leaving, then follows the link */
  d.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(href)) return;
    if (reduce) return;
    e.preventDefault();
    h.classList.add("leaving");
    setTimeout(function () { window.location.href = a.href; }, 520);
  });
  window.addEventListener("pageshow", function () { h.classList.remove("leaving"); });

  /* Forms that only drive filters or calculators never submit (replaces an inline onsubmit, which the CSP forbids) */
  d.addEventListener("submit", function (e) {
    if (e.target && e.target.matches && e.target.matches("form[data-nosubmit]")) e.preventDefault();
  });

  /* Demo-only forms: nothing is sent. A visible note tells visitors not to type real personal data. */
  $$("form[data-demo]").forEach(function (f) {
    if (!f.querySelector(".demo-note")) {
      var note = d.createElement("p");
      note.className = "demo-note"; note.setAttribute("role", "note");
      note.textContent = "Demo form: nothing is sent or stored. Please do not enter real personal data.";
      f.insertBefore(note, f.firstChild);
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      f.classList.add("sent");
      var b = f.querySelector("[type=submit]");
      if (b) { b.textContent = f.dataset.sent || "Demo only. Nothing was sent."; b.disabled = true; }
    });
  });

  /* Accessibility helpers that every demo page gets (the demos are small concept sites, so this is done once, here) */
  function ready(fn) { if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    /* 1. A "skip to content" link as the first stop of the tab order, pointing at <main> */
    var main = d.querySelector("main, [role=main]"), skip = d.querySelector("a.skip");
    if (main) {
      if (!main.id) main.id = "main";
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      if (!skip) {
        skip = d.createElement("a"); skip.className = "skip"; skip.href = "#" + main.id; skip.textContent = "Skip to content";
        d.body.insertBefore(skip, d.body.firstChild);
      }
    }
    /* 2. The fixed "Concept project" label moves to the end of the page so it is not the first thing a keyboard user lands on */
    var pill = d.querySelector(".concept-pill");
    if (pill) d.body.appendChild(pill);
    /* 3. Input purposes for browsers and assistive tech (WCAG 1.3.5) */
    $$("input[type=email]:not([autocomplete])").forEach(function (i) { i.setAttribute("autocomplete", "email"); });
    $$("input[type=tel]:not([autocomplete])").forEach(function (i) { i.setAttribute("autocomplete", "tel"); });
    $$('input[name="name" i]:not([autocomplete]), input[name="fullname" i]:not([autocomplete]), input[name="full-name" i]:not([autocomplete])').forEach(function (i) { i.setAttribute("autocomplete", "name"); });
    /* 4. Pause / play button for moving content (WCAG 2.2.2) */
    var btn = d.createElement("button");
    var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
    var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z"/></svg>';
    btn.type = "button"; btn.className = "motion-toggle"; btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "Pause animations"); btn.innerHTML = ICON_PAUSE;
    btn.addEventListener("click", function () {
      var off = h.classList.toggle("motion-off");
      btn.setAttribute("aria-pressed", off ? "true" : "false");
      btn.setAttribute("aria-label", off ? "Play animations" : "Pause animations");
      btn.innerHTML = off ? ICON_PLAY : ICON_PAUSE;
      window.dispatchEvent(new CustomEvent("demo-motion", { detail: { off: off } }));
    });
    d.body.appendChild(btn);
  });
})();
