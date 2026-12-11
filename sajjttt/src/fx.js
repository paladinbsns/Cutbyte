// Shared 3D plumbing for the three scenes: renderer + post-processing (Stage), helpers, studio environment.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export { THREE };
export let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The "Pause animations" button (main.js) calls this: scenes then behave as under the system setting "reduce motion".
export function setReduced(v) { reduced = !!v; }
export const coarse = matchMedia('(pointer: coarse)').matches;
const qs = new URLSearchParams(location.search);
export const forcedTier = qs.has('q') ? Math.max(0, Math.min(3, +qs.get('q') || 0)) : -1; // ?q=0 locks best quality (tests)
export const forceNoGL = qs.has('nogl');                                                    // ?nogl=1 tests the fallback
// Per-tier limits on the drawing-buffer size. Three full-screen scenes live on one page, so a 4K or hi-dpi screen must not
// get a multi-sampled half-float buffer at native resolution (that exhausts GPU memory and the browser drops contexts).
const DPR_CAP = [2, 1.6, 1, 0.75], PIXEL_BUDGET = [3.2e6, 2.2e6, 1.3e6, 0.75e6];
// Best tier renders at least this many pixels per CSS pixel (a 1x screen gets supersampled edges instead of multi-sampling, see buildComposer).
const DPR_MIN = [1.5, 1, 1, 1];
// ?msaa=1 brings back the old multi-sampled half-float target (only to compare on a machine that shows problems).
const MSAA = qs.get('msaa') === '1';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const wrapPi = (a) => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };

export function webgl2OK() {
  if (forceNoGL) return false;
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch (e) { return false; }
}

// GLSL helpers shared by custom shaders
export const GLSL_NOISE = /* glsl */ `
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash21(i), hash21(i + vec2(1., 0.)), f.x), mix(hash21(i + vec2(0., 1.)), hash21(i + vec2(1., 1.)), f.x), f.y); }
`;

// Guard pass (runs between the scene render and the bloom): every pixel is made finite, non-negative and bounded.
// Why: one NaN/Inf pixel is smeared across the screen by the bloom blur (the whole scene turns into flat grey fog: reproduced here by giving one
// material a NaN colour), and the sRGB conversion of the output pass turns Inf into NaN, which the final pass maps to a flat grey (min/max ignore NaN).
// NaN and absurd values (an overflowed half-float is Inf) become black, which nobody notices on a dark scene, instead of a white glare.
// The NaN test works on the bit pattern, so a compiler cannot optimise it away the way it can with x != x.
// Limits sit well above anything the scenes draw on purpose (about 110 in the brightest sparks), so the look is unchanged.
const GUARD = {
  uniforms: { tDiffuse: { value: null }, uMax: { value: 256 }, uBad: { value: 2048 }, uAlphaMax: { value: 32 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse; uniform float uMax, uBad, uAlphaMax; varying vec2 vUv;
void main(){
  vec4 t = texture2D(tDiffuse, vUv);
  bvec4 nan = greaterThan(floatBitsToUint(t) & uvec4(0x7fffffffu), uvec4(0x7f800000u));
  bvec4 huge = greaterThan(t, vec4(uBad));
  vec4 c = clamp(t, vec4(0.), vec4(uMax, uMax, uMax, uAlphaMax));
  gl_FragColor = vec4((nan.x || huge.x) ? 0. : c.x, (nan.y || huge.y) ? 0. : c.y, (nan.z || huge.z) ? 0. : c.z, (nan.w || huge.w) ? 0. : c.w);
}`
};

const FINAL = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.42 }, uGrain: { value: 0.035 }, uChroma: { value: 0.0016 },
    uFlash: { value: 0 }, uFade: { value: 1 }, uFlashCol: { value: new THREE.Color(1, 1, 1) } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse; uniform float uTime, uVig, uGrain, uChroma, uFlash, uFade; uniform vec3 uFlashCol;
varying vec2 vUv;
float hs(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
void main(){
  vec2 c = vUv - .5; float d = dot(c, c);
  vec2 off = c * d * uChroma * 7.;
  vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
  bvec3 nan = greaterThan(floatBitsToUint(col) & uvec3(0x7fffffffu), uvec3(0x7f800000u));   // NaN, tested on the bit pattern
  bvec3 huge = greaterThan(col, vec3(64.));                                                   // Inf and other garbage
  col = clamp(col, vec3(0.), vec3(8.));
  col = vec3((nan.x || huge.x) ? 0. : col.x, (nan.y || huge.y) ? 0. : col.y, (nan.z || huge.z) ? 0. : col.z);
  vec3 over = max(col - .82, 0.);
  col = min(col, vec3(.82)) + .18 * (1. - exp(-over / .18));
  col *= 1. - uVig * smoothstep(.12, .62, d * 2.);
  col += (hs(vUv * 1000. + fract(uTime) * 61.) - .5) * uGrain;
  col = mix(col, uFlashCol, uFlash);
  gl_FragColor = vec4(col * uFade, 1.);
}`
};

export class Stage {
  constructor(canvas, o) {
    this.canvas = canvas;
    this.o = Object.assign({ fov: 34, near: 0.1, far: 200, bloom: 0.6, radius: 0.55, threshold: 0.8, vig: 0.42, grain: 0.035, chroma: 0.0016, bg: 0x05060a }, o || {});
    this.tier = forcedTier >= 0 ? forcedTier : (coarse || (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 0);
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }));
    r.setClearColor(this.o.bg, 1);
    r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(this.o.fov, 1, this.o.near, this.o.far);
    this.time = 0; this.anim = 0; this.running = false; this.visible = false; this.paused = false; this.lost = false; this.suspended = false;
    this.update = null; this.onResize = null; this.onTier = null;
    this.w = 2; this.h = 2; this.dpr = 1; this._acc = 0; this._n = 0; this._warm = 0; this._sus = 0; this.fps = 0; this.contextLosses = 0;
    this.buildComposer();
    this.resize();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas);
    this.io = new IntersectionObserver((es) => { this.visible = es[es.length - 1].isIntersecting; this.sync(); }, { rootMargin: '80px' });
    this.io.observe(canvas);
    this._vis = () => this.sync(); document.addEventListener('visibilitychange', this._vis);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; this.contextLosses++; this.sync(); });
    canvas.addEventListener('webglcontextrestored', () => {
      this.lost = false;
      // Textures baked on the GPU (the reflection map) do not survive a lost context; one clean reload per tab brings everything back.
      try { if (!sessionStorage.getItem('cb-ctx')) { sessionStorage.setItem('cb-ctx', '1'); location.reload(); return; } } catch (e) { /* storage blocked: carry on */ }
      this.sync();
    });
    this._tick = (now) => this.tick(now);
  }

  buildComposer() {
    if (this.composer) this.composer.dispose();
    const t = this.tier, w = this.w, h = this.h;
    // No multi-sampling: a multi-sampled half-float target (4x, best tier only) is the one thing the phone path never used, and the one thing that went
    // wrong on some desktop GPUs (whole scene replaced by flat grey). Edges are smoothed by rendering above 1x instead (see DPR_MIN in resize()).
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: MSAA && t === 0 ? 4 : 0 });
    const c = (this.composer = new EffectComposer(this.renderer, rt));
    c.renderTarget1.samples = 0;
    c.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = null;
    // the bloom blur is what smears one bad pixel over the whole screen, so the guard sits right in front of it (tiers without bloom keep a bad pixel local, the final pass cleans it)
    if (t < 2 && this.o.bloom > 0) { c.addPass(new ShaderPass(GUARD)); this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), this.o.bloom, this.o.radius, this.o.threshold); c.addPass(this.bloom); }
    c.addPass(new OutputPass());
    this.final = new ShaderPass(FINAL);
    this.final.uniforms.uVig.value = this.o.vig; this.final.uniforms.uGrain.value = this.o.grain; this.final.uniforms.uChroma.value = this.o.chroma;
    c.addPass(this.final);
    c.setPixelRatio(this.dpr); c.setSize(w, h);
  }

  resize() {
    if (this.suspended) return;
    const c = this.canvas, w = Math.max(2, c.clientWidth), h = Math.max(2, c.clientHeight);
    let dpr = Math.min(Math.max(window.devicePixelRatio || 1, DPR_MIN[this.tier]), DPR_CAP[this.tier]);
    dpr = Math.round(Math.max(0.5, Math.min(dpr, Math.sqrt(PIXEL_BUDGET[this.tier] / (w * h)))) * 100) / 100;
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(dpr); this.composer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.onTier) this.onTier(this.tier);   // scenes refresh their point-size uniform from stage.dpr
    if (this.onResize) this.onResize(w, h, w / h);
  }

  sync() {
    const want = this.visible && !document.hidden && !this.lost && !this.paused;
    if (want && !this.running) this.start(); else if (!want && this.running) this.stop();
    clearTimeout(this._sus);
    if (!want) this._sus = setTimeout(() => this.suspendGPU(), 2500);   // off screen for a while: hand the GPU memory back
  }
  start() {
    if (this.running) return;
    this.resumeGPU();
    this.running = true; this.last = performance.now(); this._acc = 0; this._n = 0; this._warm = 0;
    this.raf = requestAnimationFrame(this._tick);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  // Only the scene that is near the viewport keeps its big render targets; the others release them and rebuild on return.
  suspendGPU() {
    if (this.suspended || this.running || this.lost) return;
    this.suspended = true;
    this.composer.dispose();
    if (this._probeRT) { this._probeRT.dispose(); this._probeRT = null; }
    this.renderer.setSize(1, 1, false);
    this.w = this.h = 0; this.dpr = 0;
  }
  resumeGPU() {
    if (!this.suspended) return;
    this.suspended = false;
    this.buildComposer(); this.resize();
  }

  tick(now) {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this._tick);
    const dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000)); this.last = now;
    this.time += dt; this._warm += dt;
    if (!reduced) this.anim += dt;   // animation clock: it stands still while motion is paused or the system asks for reduced motion
    if (dt > 0) this.fps += ((1 / dt) - this.fps) * (this.fps ? 0.04 : 1);
    if (this.update) this.update(dt, this.anim);
    this.render();
    if (forcedTier < 0 && this.tier < 3 && this._warm > 1.5) {   // the first 1.5 s after (re)start are ignored: shader compiles and uploads are not a reason to lower quality
      this._acc += dt; this._n++;
      if (this._n >= 50) {
        const avg = this._acc / this._n; this._acc = 0; this._n = 0;
        if (avg > 0.031) {
          this.tier++; this.dpr = 0; this.buildComposer(); this.resize(); this._warm = 0;
          if (this.onTier) this.onTier(this.tier);
          this.render();   // repaint now: resizing the canvas clears it, and a frame must not be presented empty
        }
      }
    }
  }

  // one line for the #debug panel
  info() {
    let gpu = '';
    try { const gl = this.renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); gpu = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { /* ignore */ }
    return 'tier ' + this.tier + (forcedTier >= 0 ? '(locked)' : '') + ' · ' + (this.running ? 'running' : this.suspended ? 'suspended' : 'idle') + ' · ' + this.w + 'x' + this.h + ' @' + this.dpr +
      ' · ' + Math.round(this.fps) + ' fps' + (MSAA && this.tier === 0 ? ' · MSAA' : '') + (this.lost ? ' · CONTEXT LOST' : '') + (this.contextLosses ? ' · losses ' + this.contextLosses : '') +
      (this.probeRes ? ' · ' + this.probeRes : '') + (gpu ? ' · ' + gpu : '');
  }

  // #debug only: renders the scene once, straight into a small half-float target, and counts NaN / Inf / negative texels, i.e. what the GPU really produces
  // before any post-processing. Tells apart "the scene itself is broken on this GPU" from "the post-processing is".
  probe() {
    if (this.suspended || this.lost || !this.running) return;
    try {
      const rd = this.renderer, W = Math.max(8, Math.round(this.w * this.dpr / 2)), H = Math.max(8, Math.round(this.h * this.dpr / 2));
      if (!this._probeRT || this._probeRT.width !== W || this._probeRT.height !== H) {
        if (this._probeRT) this._probeRT.dispose();
        this._probeRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
      }
      const old = rd.getRenderTarget();
      rd.setRenderTarget(this._probeRT); rd.clear(); rd.render(this.scene, this.camera); rd.setRenderTarget(old);
      const buf = new Uint16Array(W * H * 4); rd.readRenderTargetPixels(this._probeRT, 0, 0, W, H, buf);
      let nan = 0, inf = 0, neg = 0, big = 0, lit = 0;
      for (let i = 0; i < buf.length; i += 4) for (let k = 0; k < 3; k++) {
        const u = buf[i + k], e = (u >> 10) & 31;
        if (u & 0x7fff) lit++;
        if (e === 31) { if (u & 1023) nan++; else inf++; } else if ((u & 0x8000) && (u & 0x7fff)) neg++; else if (e >= 21) big++;   // e >= 21: 64 or more
      }
      this.probeRes = !lit ? 'probe: no data' : nan || inf || neg ? 'RAW SCENE BAD nan ' + nan + ' inf ' + inf + ' neg ' + neg : 'raw scene ok' + (big ? ' (' + big + ' >=64)' : '');
    } catch (e) { this.probeRes = 'probe n/a'; }
  }

  render() { this.final.uniforms.uTime.value = this.anim; this.composer.render(); }

  dispose() {
    this.stop(); this.ro.disconnect(); this.io.disconnect(); document.removeEventListener('visibilitychange', this._vis);
    this.composer.dispose(); this.renderer.dispose();
  }
}

// Soft studio lighting baked to a PMREM map: coloured light strips that give glossy surfaces long reflections.
export function makeEnv(renderer, strips) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x03040a);
  const add = (w, h, x, y, z, color, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  (strips || [[7, 16, -10, 4, 3, 0x6fe7ff, 5], [7, 16, 10, 3, -3, 0xa879ff, 4.5], [16, 3, 0, 11, 1, 0xffffff, 3.5], [12, 4, 0, 1, -11, 0xff5fd0, 3], [4, 12, 5, 2, 9, 0xffffff, 2]])
    .forEach((a) => add(a[0], a[1], a[2], a[3], a[4], a[5], a[6]));
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.03);
  pm.dispose();
  s.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return rt.texture;
}

// Draws text with letter spacing on a canvas (canvas letterSpacing is not available everywhere).
export function spaced(g, text, x, y, spacing) {
  let cx = x; for (const ch of text) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + spacing; }
  return cx - x;
}
