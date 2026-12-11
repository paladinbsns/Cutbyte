// Page controller: loader, header, scroll-driven sections, forms, dialogs and the three 3D scenes.
import { PROJECTS } from './projects.js';
import { webgl2OK, reduced, setReduced, coarse, clamp } from './fx.js';
import { createPillar } from './scene-pillar.js';
import { createReel } from './scene-reel.js';
import { createFirst } from './scene-first.js';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
// everything from js/config.js is inserted as text, never as markup; only plain http(s) links and real YouTube ids are accepted
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '')) ? String(u) : '');
const ytId = (id) => (/^[\w-]{6,20}$/.test(String(id || '')) ? String(id) : '');
const S = (typeof SITE !== 'undefined' ? SITE : window.SITE) || {};   // js/config.js declares `const SITE`
const root = document.documentElement;
const FD = S.firstDollar || { steps: [], includes: [], tracks: [], levels: [], honest: '' };
const gl = webgl2OK();
if (!gl) root.classList.add('no-gl');
// "static" = no WebGL at all. A reduced-motion setting does not switch the 3D off: the scenes already calm themselves
// (no idle spin, parallax, shake or bursts) and only move while the visitor scrolls.
if (!gl) root.classList.add('static');

/* ---------- content from config ---------- */
$$('[data-brand]').forEach((el) => { el.textContent = S.brand || 'Cutbyte'; });
document.title = (S.brand || 'Cutbyte') + ' | Websites, AI bots, video editing and how to earn your first $';
const mail = $('#mail'); if (mail) { mail.href = 'mailto:' + (S.email || ''); mail.textContent = S.email || 'Email'; }
const tel = $('#tel'); if (tel) { const num = String(S.phone || '').replace(/[^\d+]/g, ''); if (num) { tel.href = 'tel:' + num; tel.textContent = S.phone; } else tel.remove(); }
const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
if (safeUrl(S.bookingUrl)) { $('#booking-link').href = safeUrl(S.bookingUrl); $('#booking-actions').hidden = false; }
if (S.tools && S.tools.length) { $('#tools-list').innerHTML = S.tools.map((t) => '<li>' + esc(t) + '</li>').join(''); $('#tools').hidden = false; }
$('#includes').innerHTML = (FD.includes || []).map((t) => '<li class="rv">' + esc(t) + '</li>').join('');
$('#honest').textContent = FD.honest || '';
const fill = (id, arr) => { const el = $(id); (arr || []).forEach((o) => { const op = document.createElement('option'); op.textContent = o; el.appendChild(op); }); };
fill('#f-track', FD.tracks); fill('#f-level', FD.levels);

/* ---------- the 23 sites as plain links (keyboard access + the no-WebGL grid) ---------- */
const list = $('#work-list');
list.innerHTML = PROJECTS.map((p, i) => '<li><a href="' + esc(p.demo) + '" data-i="' + i + '"><img src="' + esc(p.thumb) + '" alt="" loading="lazy" width="1024" height="640"><span>' + esc(p.n) + '<em>' + esc(p.t) + '</em></span></a></li>').join('');

/* ---------- header, launcher, themes ---------- */
const top = $('#top');
const appsBtn = $('.apps-btn'), appsPanel = $('#apps-panel');
function closeApps() { appsBtn.setAttribute('aria-expanded', 'false'); appsPanel.hidden = true; }
appsBtn.addEventListener('click', (e) => { e.stopPropagation(); const open = appsBtn.getAttribute('aria-expanded') === 'true'; appsBtn.setAttribute('aria-expanded', String(!open)); appsPanel.hidden = open; });
document.addEventListener('click', (e) => { if (!appsPanel.hidden && !appsPanel.contains(e.target)) closeApps(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeApps(); });
appsPanel.addEventListener('click', closeApps);

const themeIO = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) document.body.dataset.theme = e.target.dataset.theme; }); }, { rootMargin: '-45% 0px -45% 0px' });
$$('[data-theme]').forEach((el) => { if (el !== document.body) themeIO.observe(el); });

const revIO = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach((el) => { if (el.dataset.d) el.style.setProperty('--d', el.dataset.d); revIO.observe(el); });

/* ---------- dialogs ---------- */
const projectDlg = $('#project-dialog'), videoDlg = $('#video-dialog');
$$('[data-open="project"]').forEach((b) => b.addEventListener('click', () => {
  // a button can pre-select the service in the form (data-service must match one of the options exactly)
  const want = b.dataset.service, pick = want && $('select[name="service"]', projectDlg);
  if (pick && Array.from(pick.options).some((o) => o.value === want)) pick.value = want;
  if (projectDlg.showModal) projectDlg.showModal(); else projectDlg.setAttribute('open', '');
}));
$$('dialog').forEach((d) => {
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  $$('[data-close]', d).forEach((b) => b.addEventListener('click', () => d.close()));
});
videoDlg.addEventListener('close', () => { $('.player', videoDlg).innerHTML = ''; });

/* ---------- pause animations (WCAG 2.2.2) ---------- */
if (!reduced) {
  const mt = document.createElement('button'), bar = $('.top-right');
  const ico = (off) => off ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.500-6.500z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.500v13M15 5.500v13"/></svg>';
  mt.type = 'button'; mt.className = 'motion-toggle'; mt.setAttribute('aria-pressed', 'false'); mt.setAttribute('aria-label', 'Pause animations'); mt.title = 'Pause animations'; mt.innerHTML = ico(false);
  mt.addEventListener('click', () => {
    const off = mt.getAttribute('aria-pressed') !== 'true';
    mt.setAttribute('aria-pressed', String(off)); mt.innerHTML = ico(off); mt.title = off ? 'Play animations' : 'Pause animations';
    setReduced(off); document.documentElement.classList.toggle('motion-off', off);
  });
  if (bar) bar.insertBefore(mt, bar.firstChild);
}

/* ---------- recent edits (videoProjects in config.js) ---------- */
function videoCard(v) {
  const vertical = v.format === 'Short-form';
  const yt = ytId(v.youtubeId);
  const el = document.createElement(yt || v.src ? 'button' : 'div');
  el.className = 'vcard rv ' + (vertical ? 'v' : 'h') + (yt || v.src ? '' : ' empty');
  const poster = v.poster || '';   // never a YouTube thumbnail: that would contact YouTube before the visitor has chosen to watch
  el.innerHTML = (poster ? '<img src="' + esc(poster) + '" alt="" width="640" height="360" loading="lazy">' : '<div class="ph"><span class="play"><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg></span></div>') +
    '<div class="meta"><b>' + esc(v.title) + '</b><span>' + (yt || v.src ? esc(v.format) : 'Sample coming soon') + '</span></div>';
  if (yt || v.src) el.addEventListener('click', () => {
    const pl = $('.player', videoDlg); pl.className = 'player' + (vertical ? ' v' : '');
    if (yt) {
      // click-to-load: nothing is requested from YouTube until the visitor presses the button
      pl.innerHTML = '<div class="yt-gate"><p><b>' + esc(v.title) + '</b></p><p>This video is hosted on YouTube. When you press the button, the player loads from youtube-nocookie.com: YouTube (Google) then receives your IP address and may store data on your device.</p><button class="btn" type="button">Play video</button></div>';
      $('button', pl).addEventListener('click', () => {
        pl.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="' + esc(v.title) + '"></iframe>';
      });
    } else {
      pl.innerHTML = '<video src="' + esc(v.src) + '" controls autoplay playsinline' + (v.poster ? ' poster="' + esc(v.poster) + '"' : '') + ' aria-label="' + esc(v.title) + '"></video>';
    }
    videoDlg.showModal();
    const first = $('button, video', pl); if (first) first.focus();
  });
  revIO.observe(el);
  return el;
}
const CLIPS = (S.videoProjects || []).filter((v) => v && (v.title || v.src || v.youtubeId));
CLIPS.forEach((v) => { ($(v.format === 'Short-form' ? '#shorts-grid' : '#longs-grid')).appendChild(videoCard(v)); });
// Nothing published yet: hide the empty "Recent edits" block, and the whole section when there are no reviews either.
if (!CLIPS.length) { const w = $('.work'); if (w) w.hidden = true; }
if (!CLIPS.length && !(S.reviews && S.reviews.length)) { const ed = $('#edits'); if (ed) ed.hidden = true; }
if (S.reviews && S.reviews.length) {
  $('#reviews-grid').innerHTML = S.reviews.map((r) => '<blockquote class="glass rv">“' + esc(r.quote) + '”<cite>' + esc(r.name) + (r.role ? ', ' + esc(r.role) : '') + '</cite></blockquote>').join('');
  $('#reviews').hidden = false; $$('#reviews .rv').forEach((el) => revIO.observe(el));
}

/* ---------- "How to earn your first $": DOM side ---------- */
const pathEl = $('#path'), card = $('#step-card');
pathEl.innerHTML = (FD.steps || []).map((s, i) => '<li data-i="' + i + '"><b>0' + (i + 1) + '</b>' + esc(s.t) + '</li>').join('');
let stepNow = -1;
function setStep(i) {
  if (i === stepNow) return; stepNow = i;
  $$('li', pathEl).forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); });
  const s = FD.steps[i]; if (!s) return;
  card.classList.add('swap');
  setTimeout(() => { $('#sc-n').textContent = 'Step 0' + (i + 1) + ' of 0' + FD.steps.length; $('#sc-t').textContent = s.t; $('#sc-d').textContent = s.d; $('#sc-i').innerHTML = s.items.map((t) => '<li>' + esc(t) + '</li>').join(''); card.classList.remove('swap'); }, 220);
}
setStep(0);
// plain version of all five steps, shown instead of the scroll-driven card when the 3D scene is off (see .steps-static in the CSS)
const stepsList = document.createElement('ol'); stepsList.className = 'steps-static';
stepsList.innerHTML = (FD.steps || []).map((s, i) => '<li class="glass"><b>Step 0' + (i + 1) + '</b><h3>' + esc(s.t) + '</h3><p>' + esc(s.d) + '</p><ul>' + (s.items || []).map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></li>').join('');
card.parentNode.insertBefore(stepsList, card.nextSibling);
// A step starts exactly when the coin lands on its platform (see HOP in src/scene-first.js), so the card never runs ahead of the 3D.
const stepFor = (p) => Math.min(FD.steps.length - 1, Math.max(0, Math.floor((p - 0.06) / 0.18)));

/* ---------- loader ---------- */
const loader = $('#loader'), ldN = $('#ld-n'), ldBar = $('#ld-bar');
let shown = 0, target = 0, loaderGone = false;
(function tickLoader() { if (loaderGone) return; shown += (target - shown) * 0.12; const v = Math.round(shown); ldN.textContent = v; ldBar.style.width = v + '%'; requestAnimationFrame(tickLoader); })();
function hideLoader() { if (loaderGone) return; loaderGone = true; target = 100; ldN.textContent = '100'; ldBar.style.width = '100%'; setTimeout(() => loader.classList.add('out'), 250); }

/* ---------- scenes ---------- */
const hero = $('#web'), pv = $('#pv'), pvName = $('.pv-name', pv), pvType = $('.pv-type', pv), pv3 = $('.pv-3d', pv), pvBtn = $('#pv-btn'), hint = $('#hint');
if (coarse) $('#hint-text').textContent = 'Swipe to spin · Tap a screen · Tap again to open';
let pillar = null, pvIdx = -1;

function showPv(info) {
  if (!info) { pv.classList.remove('on'); return; }
  if (pvIdx !== info.i) { const p = info.p; pvName.textContent = p.n; pvType.textContent = p.t; pv3.hidden = !p.d3; pvBtn.href = p.demo; pv.style.setProperty('--pv', p.accent); pvIdx = info.i; hint.classList.add('done'); }
  const W = hero.clientWidth, H = hero.clientHeight, w = pv.offsetWidth || 280;
  const x = clamp(info.cx, w / 2 + 12, W - w / 2 - 12), y = Math.min(info.by - 6, H - 66);
  pv.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,0)';
  pv.classList.add('on');
}

async function startPillar() {
  const canvas = $('#pillar');
  try {
    pillar = createPillar({ canvas, projects: PROJECTS, onHover: showPv, onOpen: (i) => { location.href = PROJECTS[i].demo; }, onProgress: (f) => { target = Math.max(target, f * 92); } });
    if (/[?&]q=/.test(location.search)) window.__cb = { pillar };
    await pillar.ready;
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
    hideLoader();
    setTimeout(() => pillar.intro(), 450);
    setTimeout(startScenes, 900);   // the other two scenes are built once the hero is up, not while it is still loading
    pv.addEventListener('pointerenter', () => pillar.hold(true));
    pv.addEventListener('pointerleave', () => pillar.hold(false));
    pvBtn.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); pillar.open(pvIdx); });
    canvas.addEventListener('pointerdown', () => hint.classList.add('done'), { once: true });
    $$('a', list).forEach((a) => {
      a.addEventListener('focus', () => pillar.focusCard(+a.dataset.i));
      a.addEventListener('blur', () => pillar.clear());
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) pillar.resetOpen(); });
  } catch (err) {
    console.warn('3D pillar unavailable, showing the plain grid.', err);
    root.classList.add('no-gl', 'static'); hideLoader();
  }
}
if (gl) startPillar(); else { target = 100; setTimeout(hideLoader, 300); }
setTimeout(hideLoader, 15000);
setTimeout(() => { if (gl) startScenes(); }, 15500);   // safety net if the hero was slow

// the two scroll-driven scenes are created when they come close to the viewport
const pins = [
  { el: $('#video'), canvas: $('#reel'), make: createReel, ctl: null, on: (p) => reelUI(p) },
  { el: $('#coaching'), canvas: $('#first'), make: createFirst, ctl: null, on: (p) => firstUI(p) }
];
const stagesEl = $$('#reel-stages .stage'), tc = $('#tc'), tcBar = $('#tc-bar'), reelNote = $('#reel-note'), firstNote = $('#first-note');
function reelUI(p) {
  const i = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
  stagesEl.forEach((s, k) => s.classList.toggle('on', k === i));
  const sec = p * 24, f = Math.floor((sec % 1) * 30);
  tc.textContent = '00:00:' + String(Math.floor(sec)).padStart(2, '0') + ':' + String(f).padStart(2, '0');
  tcBar.style.width = (p * 100).toFixed(1) + '%';
  reelNote.classList.toggle('off', p > 0.04);
}
function firstUI(p) { setStep(stepFor(p)); firstNote.classList.toggle('off', p > 0.03); }
function makeScenes() {
  if (!gl || root.classList.contains('static')) return;
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      const pin = pins.find((x) => x.el === e.target);
      if (!e.isIntersecting || pin.ctl) return;
      // a scene that cannot start falls back to its own plain version; the other scenes keep running
      try { pin.ctl = pin.make({ canvas: pin.canvas }); } catch (err) { console.warn('3D section unavailable, showing the plain version.', err); pin.el.classList.add('pin-static'); }
      io.unobserve(e.target); onScroll();
    });
  }, { rootMargin: '120% 0px 120% 0px' });
  pins.forEach((p) => io.observe(p.el));
}
let scenesStarted = false;
function startScenes() { if (scenesStarted) return; scenesStarted = true; makeScenes(); }
if (/[?&]q=/.test(location.search)) Object.assign(window.__cb = window.__cb || {}, { pins });

/* ---------- scroll: header, scene progress, spin boost ---------- */
let ticking = false, lastY = scrollY;
function onScroll() {
  ticking = false;
  const y = scrollY; top.classList.toggle('solid', y > 24);
  if (pillar && y < innerHeight * 1.2) pillar.nudge((y - lastY) * 0.5);
  lastY = y;
  pins.forEach((p) => {
    const r = p.el.getBoundingClientRect(), total = p.el.offsetHeight - innerHeight;
    const pr = clamp(-r.top / Math.max(1, total));
    if (root.classList.contains('static') || p.el.classList.contains('pin-static')) return;
    if (r.bottom > -50 && r.top < innerHeight + 50) { if (p.ctl) p.ctl.setProgress(pr); p.on(pr); }
  });
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------- coaching: the coin ---------- */
// The page scrolls normally here. The coin scene eases toward the scroll position itself
// (see damp() in src/scene-first.js), so it still climbs in small steps instead of jumping.

/* ---------- #debug: a small panel with what each 3D scene is doing (add #debug to the address, then screenshot it) ---------- */
if (location.hash === '#debug') {
  const box = document.createElement('pre'); box.id = 'dbg'; document.body.appendChild(box);
  const errs = []; const note = (m) => { errs.push(String(m).slice(0, 110)); };
  addEventListener('error', (e) => note(e.message)); addEventListener('unhandledrejection', (e) => note(e.reason && e.reason.message || e.reason));
  const warn = console.warn.bind(console); console.warn = (...a) => { note(a.join(' ')); warn(...a); };
  setInterval(() => { [pillar && pillar.stage, ...pins.map((p) => p.ctl && p.ctl.stage)].forEach((s) => s && s.probe()); }, 2500);
  setInterval(() => {
    const L = ['page: ' + root.className + ' · reduced-motion ' + reduced + ' · webgl2 ' + !!gl + ' · ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio + ' · ' + (navigator.hardwareConcurrency || '?') + ' cores',
      'hero:  ' + (pillar ? pillar.stage.info() : 'not created')];
    pins.forEach((p, i) => L.push((i ? 'first$: ' : 'reel:  ') + (p.ctl ? p.ctl.stage.info() : p.el.classList.contains('pin-static') ? 'FAILED to start, plain version shown' : 'not created yet')));
    if (errs.length) L.push('log: ' + errs.slice(-3).join(' | '));
    box.textContent = L.join('\n');
  }, 500);
}
