// "A film strip being cut": raw footage flows through a glowing playhead and comes out graded. Scroll drives the strip.
import { THREE, Stage, GLSL_NOISE, reduced, clamp, lerp, damp, smooth, easeInOut } from './fx.js';

const FW = 3.2, FH = 1.8, BW = 3.6, BH = 2.64, FP = BW;      // picture, film base, pitch (frames touch)
const N = 15, BLADE = 2.2, TRAVEL = 36;                      // the strip is an endless loop: frames wrap around, scroll moves it TRAVEL units
const ACC = new THREE.Color(0xff5fd0);
const mod = (a, n) => ((a % n) + n) % n;
function rngf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const curve = (u) => ({ y: -0.1 * u + 0.38 * Math.sin(u * 0.33), z: -0.03 * u * u, dy: -0.1 + 0.38 * 0.33 * Math.cos(u * 0.33), dz: -0.06 * u });

/* ---------- procedural footage ---------- */
const grad = (g, w, h, a, b, c) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); if (c) q.addColorStop(0.6, c); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h); };
const glow = (g, x, y, r, col) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
const hills = (g, w, h, y0, amp, col, r, f) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); const p1 = r() * 9, p2 = r() * 9; for (let x = 0; x <= w; x += 6) g.lineTo(x, y0 + Math.sin(x * f + p1) * amp + Math.sin(x * f * 2.3 + p2) * amp * 0.5); g.lineTo(w, h); g.closePath(); g.fill(); };
const dot = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const SCENES = [
  (g, w, h, r) => { grad(g, w, h, '#26325c', '#f08a52', '#c4607a'); glow(g, w * 0.62, h * 0.5, 170, 'rgba(255,214,150,.9)'); dot(g, w * 0.62, h * 0.5, 22, '#ffe3b3');
    hills(g, w, h, h * 0.52, 22, '#7a4a72', r, 0.012); hills(g, w, h, h * 0.62, 26, '#4a2f5c', r, 0.016); hills(g, w, h, h * 0.74, 18, '#2a2040', r, 0.02); hills(g, w, h, h * 0.87, 10, '#14101f', r, 0.03); },
  (g, w, h, r) => { grad(g, w, h, '#080422', '#ff2e93', '#3a0f5c');
    for (let x = 0; x < w;) { const bw = 18 + r() * 34, bh = 60 + r() * 130; g.fillStyle = '#0b0618'; g.fillRect(x, h * 0.78 - bh, bw, bh + h);
      for (let wy = h * 0.78 - bh + 8; wy < h * 0.78; wy += 11) for (let wx = x + 4; wx < x + bw - 4; wx += 8) if (r() < 0.28) { g.fillStyle = r() < 0.5 ? '#ffd27a' : '#7ae8ff'; g.fillRect(wx, wy, 3, 4); } x += bw + 2; }
    glow(g, w * 0.25, h * 0.52, 60, 'rgba(255,46,147,.9)'); g.fillStyle = '#ff7ac0'; g.fillRect(w * 0.2, h * 0.5, 56, 7); glow(g, w * 0.74, h * 0.45, 56, 'rgba(60,220,255,.9)'); g.fillStyle = '#9af2ff'; g.fillRect(w * 0.7, h * 0.43, 44, 6);
    const q = g.createLinearGradient(0, h * 0.78, 0, h); q.addColorStop(0, '#1a0a2a'); q.addColorStop(1, '#050208'); g.fillStyle = q; g.fillRect(0, h * 0.78, w, h);
    for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,46,147,.35)' : 'rgba(60,220,255,.3)'; g.fillRect(r() * w, h * 0.8, 2 + r() * 3, h * 0.2); } },
  (g, w, h, r) => { grad(g, w, h, '#2b2f66', '#f6a04d', '#d6637a'); glow(g, w * 0.5, h * 0.56, 150, 'rgba(255,220,150,.85)'); dot(g, w * 0.5, h * 0.56, 20, '#fff0c8');
    g.fillStyle = '#10223f'; g.fillRect(0, h * 0.56, w, h); for (let i = 0; i < 34; i++) { const y = h * 0.57 + i * 5.4, s = 1 + i * 0.05; g.fillStyle = 'rgba(255,200,130,' + (0.5 - i * 0.012) + ')'; g.fillRect(w * 0.5 - 40 * s - r() * 16, y, 80 * s, 1.6); }
    g.fillStyle = '#0a0f1e'; g.beginPath(); g.moveTo(w * 0.15, h * 0.58); g.lineTo(w * 0.22, h * 0.58); g.lineTo(w * 0.185, h * 0.47); g.closePath(); g.fill(); g.fillRect(w * 0.183, h * 0.47, 1.6, h * 0.11); },
  (g, w, h, r) => { grad(g, w, h, '#07261d', '#0a1410', '#14452f'); glow(g, w * 0.7, 0, 300, 'rgba(210,255,160,.55)');
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(220,255,170,' + (0.06 + r() * 0.07) + ')'; const x = w * 0.45 + i * 38; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 24, 0); g.lineTo(x - 130 + i * 8, h); g.lineTo(x - 190 + i * 8, h); g.closePath(); g.fill(); }
    for (let i = 0; i < 12; i++) { const x = r() * w, tw = 8 + r() * 22; g.fillStyle = 'rgba(5,16,10,' + (0.5 + r() * 0.5) + ')'; g.fillRect(x, 0, tw, h); }
    glow(g, w * 0.5, h * 0.95, 260, 'rgba(120,200,120,.28)'); },
  (g, w, h, r) => { grad(g, w, h, '#e9a15a', '#ffe2a6', '#f3c07b'); glow(g, w * 0.3, h * 0.28, 120, 'rgba(255,250,220,.95)'); dot(g, w * 0.3, h * 0.28, 24, '#fffbe8');
    hills(g, w, h, h * 0.55, 20, '#d98a49', r, 0.01); hills(g, w, h, h * 0.68, 26, '#b86a3a', r, 0.014); hills(g, w, h, h * 0.82, 18, '#7b3f2a', r, 0.02); },
  (g, w, h, r) => { grad(g, w, h, '#02081a', '#04101e', '#06223a'); for (let i = 0; i < 90; i++) dot(g, r() * w, r() * h * 0.7, r() * 1.3, 'rgba(255,255,255,' + (0.3 + r() * 0.7) + ')');
    for (let b = 0; b < 3; b++) { const y0 = h * (0.24 + b * 0.1); const q = g.createLinearGradient(0, y0 - 60, 0, y0 + 70); q.addColorStop(0, 'rgba(44,255,176,0)'); q.addColorStop(0.5, b === 1 ? 'rgba(120,120,255,.55)' : 'rgba(44,255,176,.6)'); q.addColorStop(1, 'rgba(44,255,176,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, y0 + 70); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * 0.02 + b * 2) * 26 + Math.sin(x * 0.05 + b) * 10); g.lineTo(w, y0 + 100); g.lineTo(0, y0 + 100); g.closePath(); g.fill(); }
    hills(g, w, h, h * 0.8, 12, '#0a1626', r, 0.015); hills(g, w, h, h * 0.9, 8, '#050b14', r, 0.025); },
  (g, w, h, r) => { grad(g, w, h, '#2a1840', '#ffb07a', '#c0577a'); hills(g, w, h, h * 0.55, 16, '#3b2350', r, 0.014); g.fillStyle = '#0c0a14'; g.fillRect(0, h * 0.62, w, h);
    g.fillStyle = '#17141f'; g.beginPath(); g.moveTo(w * 0.47, h * 0.62); g.lineTo(w * 0.53, h * 0.62); g.lineTo(w * 0.92, h); g.lineTo(w * 0.08, h); g.closePath(); g.fill();
    for (let i = 0; i < 7; i++) { const t = i / 7, y = h * 0.62 + (h * 0.38) * t * t, ww = 2 + t * 10; g.fillStyle = '#ffd89a'; g.fillRect(w * 0.5 - ww / 2, y, ww, 4 + t * 18); }
    for (let i = 0; i < 4; i++) { const x = w * 0.1 + i * w * 0.08; g.fillStyle = '#0a0810'; g.fillRect(x, h * 0.4 + i * 4, 3, h * 0.22); g.fillRect(x - 12, h * 0.42 + i * 4, 26, 3); } },
  (g, w, h, r) => { grad(g, w, h, '#0a0b12', '#16131f', '#12111a'); glow(g, w * 0.5, h * 0.4, 230, 'rgba(255,170,120,.5)'); g.fillStyle = 'rgba(255,230,200,.13)'; rr(g, w * 0.14, h * 0.08, w * 0.72, h * 0.62, 10); g.fill();
    g.fillStyle = '#08070c'; g.beginPath(); g.arc(w * 0.5, h * 0.4, 44, 0, 7); g.fill(); g.beginPath(); g.moveTo(w * 0.22, h); g.quadraticCurveTo(w * 0.24, h * 0.62, w * 0.5, h * 0.6); g.quadraticCurveTo(w * 0.76, h * 0.62, w * 0.78, h); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,190,140,.8)'; g.lineWidth = 2.4; g.beginPath(); g.arc(w * 0.5, h * 0.4, 44, -2.5, -0.65); g.stroke(); for (let i = 0; i < 40; i++) dot(g, r() * w, r() * h, 0.6 + r(), 'rgba(255,220,190,.5)'); }
];
function paintAtlas(g) { for (let k = 0; k < 8; k++) { g.save(); g.translate((k % 4) * 512, ((k / 4) | 0) * 288); g.beginPath(); g.rect(0, 0, 512, 288); g.clip(); SCENES[k](g, 512, 288, rngf(k * 977 + 5)); g.restore(); } }
const CAPS = [['WAIT FOR', 'IT'], ['3 TIPS', 'THAT WORK'], ['NO', 'WAY'], ['WATCH', 'THIS'], ['STEP BY', 'STEP'], ['THE', 'TRICK'], ['BEFORE', '/ AFTER'], ['PART', '2']];
function paintCaps(g) {
  g.clearRect(0, 0, 2048, 576);
  for (let k = 0; k < 8; k++) {
    g.save(); g.translate((k % 4) * 512, ((k / 4) | 0) * 288);
    g.font = '800 50px "Bricolage Grotesque", system-ui, sans-serif'; g.textBaseline = 'alphabetic';
    const a = CAPS[k][0] + ' ', b = CAPS[k][1], wa = g.measureText(a).width, tw = wa + g.measureText(b).width, x0 = (512 - tw) / 2, y = 212;
    g.fillStyle = 'rgba(5,5,12,.6)'; rr(g, x0 - 22, y - 50, tw + 44, 72, 22); g.fill();
    g.fillStyle = '#fff'; g.fillText(a, x0, y); g.fillStyle = '#ff5fd0'; g.fillText(b, x0 + wa, y);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(24, 266, 464, 5); g.fillStyle = '#fff'; g.fillRect(24, 266, 464 * (0.25 + k * 0.09), 5);
    g.font = '500 20px "DM Mono", monospace'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText('@cutbyte', 24, 40);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.2; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(482, 112 + j * 44, 13, 0, 7); g.stroke(); }
    g.restore();
  }
}
function paintRaw(g) {
  g.clearRect(0, 0, 512, 288); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2;
  for (const [x, y, sx, sy] of [[22, 22, 1, 1], [490, 22, -1, 1], [22, 266, 1, -1], [490, 266, -1, -1]]) { g.beginPath(); g.moveTo(x, y + 26 * sy); g.lineTo(x, y); g.lineTo(x + 26 * sx, y); g.stroke(); }
  g.beginPath(); g.moveTo(240, 144); g.lineTo(272, 144); g.moveTo(256, 128); g.lineTo(256, 160); g.stroke();
  g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(52, 48, 7, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.92)'; g.font = '500 22px "DM Mono", monospace'; g.fillText('REC', 66, 56); g.font = '500 17px "DM Mono", monospace'; g.fillText('ISO 3200  24p', 366, 54);
  g.fillText('CLIP_0412', 40, 252); g.fillText('00:12:08:14', 380, 252);
}
function makeTextures() {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const A = mk(2048, 576), C = mk(2048, 576), R = mk(512, 288);
  const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const T = { atlas: tex(A), cap: tex(C), raw: tex(R) };
  const paint = () => { paintAtlas(A.getContext('2d')); paintCaps(C.getContext('2d')); paintRaw(R.getContext('2d')); T.atlas.needsUpdate = T.cap.needsUpdate = T.raw.needsUpdate = true; };
  paint();
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 40px "Bricolage Grotesque"'), document.fonts.load('500 20px "DM Mono"')]).then(paint).catch(() => {});
  return T;
}

/* ---------- shaders ---------- */
const FRAME_VS = /* glsl */ `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAME_FS = GLSL_NOISE + /* glsl */ `
uniform sampler2D uAtlas, uCap, uRaw; uniform vec2 uCell; uniform vec3 uAccent; uniform float uBlade, uTime, uPulse, uSeed;
varying vec2 vUv; varying vec3 vW;
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec2 cellUV(vec2 uv, vec2 c){ return vec2((c.x + uv.x) / 4., 1. - (c.y + 1.) / 2. + uv.y * .5); }
void main(){
  vec2 fs = vec2(${FW.toFixed(2)}, ${FH.toFixed(2)});
  float d = sdBox((vUv - .5) * fs, fs * .5, .07);
  float aa = fwidth(d) * 1.1 + 1e-4;
  float cover = clamp(.5 - d / aa, 0., 1.);
  if (cover <= 0.) discard;
  float k = smoothstep(uBlade - .02, uBlade + .02, vW.x);
  vec2 ruv = vUv + (1. - k) * vec2(sin(uTime * 7. + uSeed) * .002, cos(uTime * 9. + uSeed * 2.) * .002);
  vec3 src = texture2D(uAtlas, cellUV(ruv, uCell)).rgb;
  float l = dot(src, vec3(.299, .587, .114));
  vec3 raw = mix(vec3(l), src, .3) * .74 + .07;
  raw += (hash21(floor(vUv * vec2(420., 240.)) + floor(uTime * 24.) * 17.3 + uSeed) - .5) * .17;
  vec4 ro = texture2D(uRaw, vUv); raw = mix(raw, ro.rgb, ro.a);
  vec3 g = pow(max(src, vec3(0.)), vec3(1.12));
  float gl = dot(g, vec3(.299, .587, .114));
  g = mix(vec3(gl), g, 1.55);
  g = mix(g * vec3(.82, 1., 1.1), g * vec3(1.14, 1., .84), smoothstep(.22, .7, gl));
  g *= 1.12; g *= 1. - 1.1 * dot(vUv - .5, vUv - .5);
  vec4 cp = texture2D(uCap, cellUV(vUv, uCell)); g = mix(g, cp.rgb, cp.a);
  vec3 col = mix(raw, g, k);
  col += uAccent * exp(-abs(vW.x - uBlade) * 8.) * (.1 + uPulse * .6);
  col += uAccent * exp(-abs(d + .01) * 60.) * (.2 + k * .55);
  gl_FragColor = vec4(col, cover);
}`;
const BASE_FS = /* glsl */ `
uniform vec3 uAccent; uniform float uBlade, uPulse; varying vec2 vUv; varying vec3 vW;
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  vec2 s = vec2(${BW.toFixed(2)}, ${BH.toFixed(2)}); vec2 p = (vUv - .5) * s;
  float d = sdBox(p, s * .5, .05);
  float aa = fwidth(d) * 1.1 + 1e-4; float cover = clamp(.5 - d / aa, 0., 1.);
  vec2 hp = vec2((fract(vUv.x * 6.) - .5) * ${(BW / 6).toFixed(3)}, abs(p.y) - (s.y * .5 - .22));
  float hd = sdBox(hp, vec2(.1, .07), .035);
  cover *= smoothstep(-.012, .012, hd);
  if (cover <= 0.) discard;
  vec3 col = vec3(.032, .028, .038);
  col += vec3(.1) * exp(-abs(hd) * 110.);
  float k = smoothstep(uBlade - .02, uBlade + .02, vW.x);
  col += uAccent * (exp(-abs(vW.x - uBlade) * 6.) * (.14 + uPulse * .5) + k * .04);
  col += uAccent * exp(-abs(d + .008) * 80.) * (.12 + k * .3);
  gl_FragColor = vec4(col, cover);
}`;
const SHEET_VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const SHEET_FS = /* glsl */ `
uniform float uTime, uPulse; uniform vec3 uAccent; varying vec2 vUv;
void main(){
  float x = abs(vUv.x - .5) * 2.;
  float core = exp(-x * x * 170.), halo = exp(-x * x * 10.) * .07;
  float v = smoothstep(0., .1, vUv.y) * (1. - smoothstep(.9, 1., vUv.y));
  float sq = (vUv.y - fract(uTime * .11)) * 16.;
  float scan = exp(-sq * sq);
  vec3 col = uAccent * (core * .9 + halo + scan * core * 1.5) + vec3(1.) * core * .4;
  col *= (1. + uPulse * 1.5) * v;
  gl_FragColor = vec4(col, 1.);
}`;
const BG_FS = GLSL_NOISE + /* glsl */ `
uniform vec3 uAccent; varying vec3 vD;
void main(){
  float h = vD.y;
  vec3 c = mix(vec3(.022, .010, .040), vec3(.010, .007, .022), smoothstep(-.1, .6, h));
  c = mix(c, vec3(.004, .003, .010), (1. - smoothstep(-.5, -.1, h)));
  c += uAccent * .03 * exp(-abs(h) * 5.) * smoothstep(-.2, .6, vD.x);
  c += (hash21(gl_FragCoord.xy) - .5) / 200.;
  gl_FragColor = vec4(c, 1.);
}`;
const BG_VS = /* glsl */ `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }`;
const SPARK_VS = /* glsl */ `attribute float aA; uniform float uPR; varying float vA; void main(){ vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = max(1., aA * 7. * uPR * (14. / -mv.z)); }`;
const SPARK_FS = /* glsl */ `uniform vec3 uAccent; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = 1. - smoothstep(0., .5, d); gl_FragColor = vec4(mix(uAccent, vec3(1.), .6) * a * a * vA * 2.4, 1.); }`;

export function createReel({ canvas }) {
  const stage = new Stage(canvas, { fov: 36, bloom: 0.55, radius: 0.5, threshold: 0.9, vig: 0.5, grain: 0.05, chroma: 0.0022 });
  const { scene, camera } = stage;
  const T = makeTextures();
  const U = { uTime: { value: 0 }, uPulse: { value: 0 }, uBlade: { value: BLADE }, uAccent: { value: ACC.clone() }, uPR: { value: 1 } };

  scene.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.ShaderMaterial({ uniforms: { uAccent: U.uAccent }, vertexShader: BG_VS, fragmentShader: BG_FS, side: THREE.BackSide, depthWrite: false, depthTest: false })), { renderOrder: -10, frustumCulled: false }));
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(34, 22), new THREE.ShaderMaterial({ uniforms: { uAccent: U.uAccent }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: SHEET_VS, fragmentShader: 'uniform vec3 uAccent; varying vec2 vUv; void main(){ float d = length((vUv - .5) * vec2(1.4, 1.)); gl_FragColor = vec4(uAccent * exp(-d * d * 9.) * .03, 1.); }' }));
  aura.position.set(BLADE, 0, -7); scene.add(aura);

  // frames
  const frames = [];
  const baseGeo = new THREE.PlaneGeometry(BW, BH), picGeo = new THREE.PlaneGeometry(FW, FH);
  for (let i = 0; i < N; i++) {
    const cell = (i * 3 + 1) % 8, g = new THREE.Group();
    const pu = { uAtlas: { value: T.atlas }, uCap: { value: T.cap }, uRaw: { value: T.raw }, uCell: { value: new THREE.Vector2(cell % 4, (cell / 4) | 0) }, uSeed: { value: i * 1.7 + 0.3 }, uAccent: U.uAccent, uBlade: U.uBlade, uTime: U.uTime, uPulse: U.uPulse };
    const pic = new THREE.Mesh(picGeo, new THREE.ShaderMaterial({ uniforms: pu, vertexShader: FRAME_VS, fragmentShader: FRAME_FS, alphaToCoverage: true, side: THREE.DoubleSide }));
    const base = new THREE.Mesh(baseGeo, new THREE.ShaderMaterial({ uniforms: { uAccent: U.uAccent, uBlade: U.uBlade, uPulse: U.uPulse }, vertexShader: FRAME_VS, fragmentShader: BASE_FS, alphaToCoverage: true, side: THREE.DoubleSide }));
    base.position.z = -0.012; pic.frustumCulled = base.frustumCulled = false; g.add(base, pic); g.visible = false; scene.add(g);
    frames.push({ g, pbx: 0 });
  }

  // playhead
  const head = new THREE.Group(); head.position.set(BLADE, 0, 0.05); scene.add(head);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 9.6), new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uPulse: U.uPulse, uAccent: U.uAccent }, vertexShader: SHEET_VS, fragmentShader: SHEET_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sheet.position.y = -0.2; sheet.renderOrder = 6; head.add(sheet);
  const tri = new THREE.Shape(); tri.moveTo(-0.26, 0.34); tri.lineTo(0.26, 0.34); tri.lineTo(0, 0); tri.closePath();
  const triMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); const triM = new THREE.Mesh(new THREE.ShapeGeometry(tri), triMat); triM.position.y = 4.35; head.add(triM);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); const lineM = new THREE.Mesh(new THREE.BoxGeometry(0.03, 9.2, 0.03), lineMat); lineM.position.y = -0.25; head.add(lineM);

  // timeline lanes
  function lane(y, n, h, base, seed) {
    const r = rngf(seed), mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, h, 0.12), new THREE.MeshBasicMaterial({ toneMapped: false }), n), items = []; let x = 0;
    for (let i = 0; i < n; i++) { const len = 1.1 + r() * 3; items.push({ x: x + len / 2, len, v: 0.6 + r() * 0.4 }); x += len + 0.09; }
    mesh.frustumCulled = false; mesh.position.set(0, y, -0.4); scene.add(mesh);
    const c = new THREE.Color(base); mesh.setColorAt(0, c);
    return { mesh, items, total: x, base: c };
  }
  const lanes = [lane(-4.0, 22, 0.34, 0xff5fd0, 11), lane(-4.62, 18, 0.24, 0x7aa8ff, 23)];
  const BARS = 120, bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1, 0.1), new THREE.MeshBasicMaterial({ toneMapped: false }), BARS);
  bars.frustumCulled = false; bars.position.set(0, -5.2, -0.4); bars.setColorAt(0, new THREE.Color()); scene.add(bars);
  const dummy = new THREE.Object3D(), tmpC = new THREE.Color(), nz = rngf(99), barH = Array.from({ length: BARS }, () => 0.15 + nz() * 0.85);

  // sparks + dust
  const SP = 260, spPos = new Float32Array(SP * 3), spVel = new Float32Array(SP * 3), spLife = new Float32Array(SP), spA = new Float32Array(SP);
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute('aA', new THREE.BufferAttribute(spA, 1));
  const sparks = new THREE.Points(spGeo, new THREE.ShaderMaterial({ uniforms: { uAccent: U.uAccent, uPR: U.uPR }, vertexShader: SPARK_VS, fragmentShader: SPARK_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sparks.frustumCulled = false; sparks.renderOrder = 7; scene.add(sparks); let si = 0;
  function spawn(n, yMid) {
    for (let k = 0; k < n; k++) { const i = si = (si + 1) % SP; spLife[i] = 0.5 + Math.random() * 0.9;
      spPos[i * 3] = BLADE + (Math.random() - 0.5) * 0.1; spPos[i * 3 + 1] = yMid + (Math.random() - 0.5) * FH; spPos[i * 3 + 2] = 0.1;
      spVel[i * 3] = 0.8 + Math.random() * 3.6; spVel[i * 3 + 1] = (Math.random() - 0.35) * 3.4; spVel[i * 3 + 2] = (Math.random() - 0.5) * 1.6; }
  }
  const DUST = [500, 380, 240, 150][stage.tier], dPos = new Float32Array(DUST * 3), dA = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) { dPos[i * 3] = (Math.random() - 0.5) * 40; dPos[i * 3 + 1] = (Math.random() - 0.5) * 18; dPos[i * 3 + 2] = -6 + Math.random() * 10; dA[i] = 0.25 + Math.random() * 0.5; }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('aA', new THREE.BufferAttribute(dA, 1));
  const dust = new THREE.Points(dGeo, new THREE.ShaderMaterial({ uniforms: { uAccent: U.uAccent, uPR: U.uPR }, vertexShader: SPARK_VS, fragmentShader: SPARK_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false; dust.material.uniforms.uPR = U.uPR; dust.scale.setScalar(1); scene.add(dust);

  // state + camera
  const st = { target: 0, p: 0, off: 0, shake: 0, px: 0, py: 0, visW: 15, bx0: 0.68, bx1: 0.34, dist: 12.5, pulse: 0 };
  const onMove = (e) => { st.px = (e.clientX / innerWidth) * 2 - 1; st.py = -((e.clientY / innerHeight) * 2 - 1); };
  if (!reduced) addEventListener('pointermove', onMove, { passive: true });
  function fit(w, h, a) {
    const k = clamp((1.5 - a) / 0.9); camera.fov = lerp(36, 42, k); camera.updateProjectionMatrix();
    st.dist = lerp(12.5, 19, k); st.visW = 2 * st.dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a;
    st.bx0 = lerp(0.68, 0.6, k); st.bx1 = lerp(0.34, 0.42, k);      // where the playhead sits on screen at the start and at the end
    sheet.scale.x = lerp(1, 0.5, k);                                  // thinner playhead glow on phones
    U.uPR.value = stage.dpr;
  }
  stage.onResize = fit; fit(stage.w, stage.h, stage.w / stage.h);
  stage.onTier = () => { U.uPR.value = stage.dpr; };
  const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  let lastOff = 0;

  stage.update = (dt, t) => {
    U.uTime.value = t;
    st.p = damp(st.p, st.target, 6, dt);
    const off = ease(st.p) * TRAVEL + (reduced ? 0 : t * 0.25), speed = Math.abs(off - lastOff) / Math.max(dt, 0.001); lastOff = off;
    st.pulse = damp(st.pulse, 0, 5, dt); U.uPulse.value = st.pulse; st.shake = damp(st.shake, 0, 7, dt);

    // frames ride the static curve
    let yMid = 0;
    for (let i = 0; i < N; i++) {
      const f = frames[i], u = mod(off - FW * 0.5 - i * FP + 37, N * FP) - 37, x = BLADE + u;
      f.g.visible = u < 17 && u > -22;
      if (!f.g.visible) continue;
      const c = curve(u); if (Math.abs(u) < 2) yMid = c.y;
      f.g.position.set(x, c.y, c.z); f.g.rotation.set(0.16 * Math.sin(u * 0.28), -Math.atan(c.dz), Math.atan(c.dy));
      const bx = x - BW / 2; if (f.pbx !== 0 && Math.abs(bx - f.pbx) < 2 && (f.pbx - BLADE) * (bx - BLADE) < 0 && !reduced) { st.pulse = 1; st.shake = 1; spawn(34, c.y); } f.pbx = bx;
    }
    if (!reduced && Math.random() < dt * (10 + Math.min(speed, 12) * 7)) spawn(1 + ((speed > 1) | 0), yMid);

    // lanes
    for (const L of lanes) {
      L.items.forEach((it, i) => { const wx = mod(it.x + off * 0.85, L.total) - L.total * 0.35, lit = smooth(BLADE - 0.2, BLADE + 0.2, wx);
        dummy.position.set(wx, 0, 0); dummy.scale.set(it.len, 1, 1); dummy.updateMatrix(); L.mesh.setMatrixAt(i, dummy.matrix);
        L.mesh.setColorAt(i, tmpC.copy(L.base).multiplyScalar((0.16 + 1.4 * lit) * it.v)); });
      L.mesh.instanceMatrix.needsUpdate = true; L.mesh.instanceColor.needsUpdate = true;
    }
    for (let i = 0; i < BARS; i++) { const wx = mod(i * 0.2 + off * 0.9, BARS * 0.2) - 8, lit = smooth(BLADE - 0.1, BLADE + 0.1, wx), hh = barH[i] * (0.4 + 0.6 * lit) * (lit > 0.5 && !reduced ? 0.75 + 0.25 * Math.sin(t * 9 + i * 0.7) : 1);
      dummy.position.set(wx, hh * 0.3, 0); dummy.scale.set(1, hh * 0.9, 1); dummy.updateMatrix(); bars.setMatrixAt(i, dummy.matrix);
      bars.setColorAt(i, tmpC.setRGB(0.5, 0.65, 1.0).multiplyScalar(0.12 + 1.5 * lit)); }
    bars.instanceMatrix.needsUpdate = true; bars.instanceColor.needsUpdate = true;

    // sparks
    for (let i = 0; i < SP; i++) { if (spLife[i] > 0) { spLife[i] -= dt; spVel[i * 3 + 1] -= 5 * dt; spPos[i * 3] += spVel[i * 3] * dt; spPos[i * 3 + 1] += spVel[i * 3 + 1] * dt; spPos[i * 3 + 2] += spVel[i * 3 + 2] * dt; spA[i] = Math.max(0, spLife[i]); } else spA[i] = 0; }
    spGeo.attributes.position.needsUpdate = true; spGeo.attributes.aA.needsUpdate = true;
    if (!reduced) dust.position.x = Math.sin(t * 0.05) * 0.8;

    // playhead glow follows the accent; camera
    triMat.color.copy(U.uAccent.value).multiplyScalar(2); lineMat.color.set(0xffffff).lerp(U.uAccent.value, 0.4).multiplyScalar(1.5);
    const sh = st.shake * 0.05 * (reduced ? 0 : 1), bx = lerp(st.bx0, st.bx1, smooth(0, 1, st.p)), lookX = BLADE - (bx - 0.5) * st.visW;
    camera.position.set(lookX + Math.sin(st.p * 1.6 - 0.8) * 1.0 + st.px * 0.6 + (Math.random() - 0.5) * sh, -1.2 + st.py * 0.35 + (Math.random() - 0.5) * sh, st.dist - smooth(0, 1, st.p) * 1.6);
    camera.lookAt(lookX, -1.65, 0);
  };

  stage.render();   // compile the shaders and upload the textures now, while this section is still off screen

  return { stage, setProgress(p) { st.target = clamp(p); }, snap() { st.p = st.target; }, dispose() { removeEventListener('pointermove', onMove); stage.dispose(); } };
}
