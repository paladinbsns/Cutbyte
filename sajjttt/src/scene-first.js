// "The climb": a gold coin hops up five floating platforms as you scroll (one per coaching step).
// On the last platform it lifts into a light well and bursts into a shower of coins.
import { THREE, Stage, GLSL_NOISE, makeEnv, reduced, clamp, lerp, damp, smooth, easeInOut } from './fx.js';

const TAU = Math.PI * 2;
const GOLD = new THREE.Color(0xffc94d);
const R = 0.7, T = 0.17;                  // coin radius and thickness
const SLAB = 3.0, SH = 0.3, N = 5;        // platform size, height, count
// Hops happen around the moments main.js switches the step card: step i starts at p = 0.03 + 0.18 i.
const HOP = [0.21, 0.39, 0.57, 0.75], HW = 0.03, FIN0 = 0.8, FIN1 = 0.94;
const LABELS = ['Skill', 'Proof', 'Client', 'The job', 'Paid'];
const rnd = Math.random;

/* ---------- textures ---------- */
function heightToNormal(src, dst, k) {
  const S = src.width, d = src.getContext('2d').getImageData(0, 0, S, S).data, g = dst.getContext('2d'), img = g.createImageData(S, S), o = img.data;
  const H = (x, y) => d[(Math.min(S - 1, Math.max(0, y)) * S + Math.min(S - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const nx = -(H(x + 1, y) - H(x - 1, y)) * k, ny = (H(x, y + 1) - H(x, y - 1)) * k, l = Math.hypot(nx, ny, 1), i = (y * S + x) * 4;
    o[i] = (nx / l * 0.5 + 0.5) * 255; o[i + 1] = (ny / l * 0.5 + 0.5) * 255; o[i + 2] = (1 / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}
function coinMaps() {
  const S = 512, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const A = mk(), H = mk(), Nm = mk();
  const map = new THREE.CanvasTexture(A), normalMap = new THREE.CanvasTexture(Nm);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = normalMap.anisotropy = 8;
  const paint = () => {
    const a = A.getContext('2d'), h = H.getContext('2d');
    const q = a.createRadialGradient(S * 0.36, S * 0.32, 8, S / 2, S / 2, S * 0.56);
    q.addColorStop(0, '#fff0b0'); q.addColorStop(0.5, '#f5bd45'); q.addColorStop(1, '#b8791c');
    a.fillStyle = q; a.fillRect(0, 0, S, S); h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
    const ring = (g, r0, r1, col) => { g.strokeStyle = col; g.lineWidth = r1 - r0; g.beginPath(); g.arc(S / 2, S / 2, (r0 + r1) / 2, 0, TAU); g.stroke(); };
    ring(h, S * 0.445, S * 0.5, '#fff'); ring(h, S * 0.39, S * 0.408, '#9a9a9a');
    ring(a, S * 0.445, S * 0.5, 'rgba(255,248,210,.5)'); ring(a, S * 0.39, S * 0.408, 'rgba(120,70,10,.55)');
    const font = '800 ' + S * 0.6 + 'px "Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif';
    for (const g of [a, h]) {
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (g === a) { g.lineWidth = 8; g.strokeStyle = '#8a5410'; g.strokeText('$', S / 2, S * 0.53); g.fillStyle = '#fff3c4'; }
      else { g.shadowColor = '#fff'; g.shadowBlur = 9; g.fillStyle = '#fff'; }
      g.fillText('$', S / 2, S * 0.53); g.shadowBlur = 0;
    }
    heightToNormal(H, Nm, 2.4); map.needsUpdate = normalMap.needsUpdate = true;
  };
  paint();
  if (document.fonts && document.fonts.load) document.fonts.load('800 60px "Bricolage Grotesque"').then(paint).catch(() => {});
  return { map, normalMap };
}
function labelTex(i) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const track = (g, s, cx, y, sp) => { let w = -sp; for (const ch of s) w += g.measureText(ch).width + sp; let x = cx - w / 2; g.textAlign = 'left'; for (const ch of s) { g.fillText(ch, x, y); x += g.measureText(ch).width + sp; } };
  const paint = () => {
    const g = c.getContext('2d'); g.clearRect(0, 0, 512, 160);
    g.font = '500 28px "DM Mono", ui-monospace, monospace'; g.fillStyle = '#ffcf5a'; track(g, 'STEP 0' + (i + 1), 256, 40, 7);
    g.font = '800 70px "Bricolage Grotesque", system-ui, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(LABELS[i], 256, 122);
    tex.needsUpdate = true;
  };
  paint();
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 40px "Bricolage Grotesque"'), document.fonts.load('500 20px "DM Mono"')]).then(paint).catch(() => {});
  return tex;
}
// flat disc with a slight dome, planar UVs (so the "$" texture maps cleanly)
function disc(r, K, J, dome) {
  const pos = [0, 0, dome], uv = [0.5, 0.5], idx = [];
  for (let j = 1; j <= J; j++) { const rr = j / J; for (let k = 0; k < K; k++) { const a = k / K * TAU; pos.push(Math.cos(a) * r * rr, Math.sin(a) * r * rr, dome * (1 - rr * rr)); uv.push(0.5 + Math.cos(a) * rr * 0.5, 0.5 + Math.sin(a) * rr * 0.5); } }
  for (let k = 0; k < K; k++) idx.push(0, 1 + k, 1 + (k + 1) % K);
  for (let j = 1; j < J; j++) for (let k = 0; k < K; k++) { const a = 1 + (j - 1) * K + k, b = 1 + (j - 1) * K + (k + 1) % K, c = 1 + j * K + k, d = 1 + j * K + (k + 1) % K; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---------- shaders ---------- */
const UV_VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const PAD_FS = /* glsl */ `
uniform float uLit, uAct, uPulse; uniform vec3 uGold; varying vec2 vUv;
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  vec2 p = (vUv - .5) * 2.;
  float d = sdBox(p, vec2(.9), .12);
  float b1 = exp(-abs(d) * 52.), b2 = exp(-abs(d + .2) * 64.);
  float lit = .16 + uLit * .5 + uAct * .9;
  float glow = exp(-dot(p, p) * 2.4) * (uLit * .2 + uAct * .55);
  float rq = (length(p) - uPulse * 1.8) * 6.;
  float ring = exp(-rq * rq) * (1. - uPulse) * 1.8;
  vec3 c = uGold * (b1 * lit * 1.5 + b2 * lit * .4 + glow + ring);
  gl_FragColor = vec4(c, 1.);
}`;
const SHAFT_FS = /* glsl */ `uniform float uLit; uniform vec3 uGold; varying vec2 vUv; void main(){ gl_FragColor = vec4(uGold * pow(max(vUv.y, 0.), 2.4) * (.03 + uLit * .17), 1.); }`;
const BEAM_FS = GLSL_NOISE + /* glsl */ `
uniform float uI, uTime; uniform vec3 uGold; varying vec2 vUv;
void main(){
  float y = vUv.y;
  float fade = pow(max(y, 0.), 1.5) * (1. - smoothstep(.5, .97, y));
  float st = vnoise(vec2(vUv.x * 34., uTime * .35 + y * 2.)) * .6 + .4;
  gl_FragColor = vec4(uGold * fade * st * uI * 1.1, 1.);
}`;
const BG_VS = /* glsl */ `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }`;
const BG_FS = GLSL_NOISE + /* glsl */ `
uniform vec3 uGold; varying vec3 vD;
void main(){
  float h = vD.y;
  vec3 c = mix(vec3(.026, .018, .030), vec3(.010, .008, .018), smoothstep(-.1, .7, h));
  c = mix(c, vec3(.004, .003, .008), (1. - smoothstep(-.6, -.1, h)));
  c += uGold * .045 * exp(-abs(h + .05) * 4.5) * smoothstep(-.6, .5, vD.x);
  c += (hash21(gl_FragCoord.xy) - .5) / 200.;
  gl_FragColor = vec4(c, 1.);
}`;
const SPARK_VS = /* glsl */ `attribute float aA; uniform float uPR; varying float vA; void main(){ vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = max(1., aA * 7. * uPR * (14. / max(-mv.z, .05))); }`;
const SPARK_FS = /* glsl */ `uniform vec3 uGold; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = 1. - smoothstep(0., .5, d); gl_FragColor = vec4(mix(uGold, vec3(1.), .55) * a * a * vA * 2.2, 1.); }`;
const TRAIL_VS = /* glsl */ `attribute float aU; uniform float uU, uPR; varying float vL; void main(){ vL = smoothstep(aU - .06, aU, uU); vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = (3.2 + vL * 3.2) * uPR * (14. / max(-mv.z, .05)); }`;
const TRAIL_FS = /* glsl */ `uniform vec3 uGold; varying float vL; void main(){ float d = length(gl_PointCoord - .5); float a = 1. - smoothstep(.1, .5, d); gl_FragColor = vec4(uGold * a * (.16 + vL * 1.7), 1.); }`;

export function createFirst({ canvas }) {
  const stage = new Stage(canvas, { fov: 34, bloom: 0.8, radius: 0.6, threshold: 0.85, vig: 0.5, grain: 0.05, chroma: 0.0022 });
  const { scene, camera, renderer } = stage;
  const env = makeEnv(renderer, [[7, 16, -10, 4, 3, 0xffe0a0, 3.6], [7, 16, 10, 3, -3, 0xffa94d, 3], [16, 3, 0, 11, 1, 0xffffff, 2.6], [12, 4, 0, 1, -11, 0xff8a3a, 2], [4, 12, 5, 2, 9, 0xfff2d0, 2]]);
  const U = { uTime: { value: 0 }, uU: { value: 0 }, uPR: { value: stage.dpr }, uGold: { value: GOLD.clone() }, uI: { value: 0 } };
  const additive = (o) => Object.assign({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }, o);

  // backdrop
  scene.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.ShaderMaterial({ uniforms: { uGold: U.uGold }, vertexShader: BG_VS, fragmentShader: BG_FS, side: THREE.BackSide, depthWrite: false, depthTest: false })), { renderOrder: -10, frustumCulled: false }));
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(40, 28), new THREE.ShaderMaterial(additive({ uniforms: { uGold: U.uGold, uI: U.uI }, vertexShader: UV_VS,
    fragmentShader: 'uniform vec3 uGold; uniform float uI; varying vec2 vUv; void main(){ float d = length((vUv - .5) * vec2(1.4, 1.)); gl_FragColor = vec4(uGold * exp(-d * d * 8.) * (.05 + uI * .14), 1.); }' })));
  scene.add(aura);

  // platforms
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x07080d, metalness: 0.8, roughness: 0.38, envMap: env, envMapIntensity: 0.6 });
  const plats = [], PL = Array.from({ length: N }, () => new THREE.Vector3());
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(SLAB, SH, SLAB), slabMat); body.position.y = -SH / 2;
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: 0xffffff, toneMapped: false })); edge.position.y = -SH / 2;
    const pu = { uLit: { value: 0 }, uAct: { value: 0 }, uPulse: { value: 1 }, uGold: U.uGold };
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(SLAB, SLAB), new THREE.ShaderMaterial(additive({ uniforms: pu, vertexShader: UV_VS, fragmentShader: PAD_FS })));
    pad.rotation.x = -Math.PI / 2; pad.position.y = 0.006; pad.renderOrder = 2;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.1, 5.5, 24, 1, true), new THREE.ShaderMaterial(additive({ uniforms: { uLit: pu.uLit, uGold: U.uGold }, vertexShader: UV_VS, fragmentShader: SHAFT_FS, side: THREE.DoubleSide })));
    shaft.position.y = -SH - 2.75;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(i), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.4 }));
    label.scale.set(3.4, 1.06, 1); label.position.y = 2.35; label.renderOrder = 3;
    g.add(body, edge, pad, shaft, label); scene.add(g);
    plats.push({ g, edge, pu, label, pulse: 1 });
  }
  const last = plats[N - 1];

  // the vault on the last platform: coin stacks + a light well
  const stackGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.08, 28);
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffcc55, metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 1.1 });
  const STACKS = [[-1.0, -0.62, 6], [1.05, -0.4, 8], [0.1, -1.12, 5]];
  const stacks = new THREE.InstancedMesh(stackGeo, goldMat, STACKS.reduce((s, a) => s + a[2], 0)); stacks.frustumCulled = false; last.g.add(stacks);
  const stackInfo = []; STACKS.forEach((s) => { for (let k = 0; k < s[2]; k++) stackInfo.push({ x: s[0] + (rnd() - 0.5) * 0.03, z: s[1] + (rnd() - 0.5) * 0.03, y: 0.045 + k * 0.085, k }); });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.1, 26, 40, 1, true), new THREE.ShaderMaterial(additive({ uniforms: { uI: U.uI, uTime: U.uTime, uGold: U.uGold }, vertexShader: UV_VS, fragmentShader: BEAM_FS, side: THREE.DoubleSide })));
  beam.position.y = 13; beam.renderOrder = 4; last.g.add(beam);

  // the coin
  const cm = coinMaps();
  const faceMat = new THREE.MeshStandardMaterial({ map: cm.map, normalMap: cm.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), metalness: 1, roughness: 0.28, envMap: env, envMapIntensity: 1.1 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xffd36b, metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 1.1 });
  const discGeo = disc(R, 64, 14, 0.05);
  const coin = new THREE.Group(); coin.rotation.order = 'YXZ';
  const face = new THREE.Mesh(discGeo, faceMat); face.position.z = T / 2;
  const back = new THREE.Mesh(discGeo, faceMat); back.position.z = -T / 2; back.rotation.y = Math.PI;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(R, R, T, 72, 1, true), rimMat); rim.rotation.x = Math.PI / 2;
  coin.add(face, back, rim);
  const coinRoot = new THREE.Group(); coinRoot.add(coin); scene.add(coinRoot);
  const coinLight = new THREE.PointLight(0xffc27a, 12, 12, 2); scene.add(coinLight);

  // dotted trail along the hops
  const M = 11, TRL = (N - 1) * M, tPos = new Float32Array(TRL * 3), tU = new Float32Array(TRL);
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) tU[i * M + j] = i + (j + 1) / (M + 1);
  const tGeo = new THREE.BufferGeometry(); tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3)); tGeo.setAttribute('aU', new THREE.BufferAttribute(tU, 1));
  const trail = new THREE.Points(tGeo, new THREE.ShaderMaterial(additive({ uniforms: { uU: U.uU, uPR: U.uPR, uGold: U.uGold }, vertexShader: TRAIL_VS, fragmentShader: TRAIL_FS })));
  trail.frustumCulled = false; trail.renderOrder = 5; scene.add(trail);

  // sparks, mini coins and drifting dust
  const SP = 240, spPos = new Float32Array(SP * 3), spVel = new Float32Array(SP * 3), spLife = new Float32Array(SP), spA = new Float32Array(SP);
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute('aA', new THREE.BufferAttribute(spA, 1));
  const sparks = new THREE.Points(spGeo, new THREE.ShaderMaterial(additive({ uniforms: { uGold: U.uGold, uPR: U.uPR }, vertexShader: SPARK_VS, fragmentShader: SPARK_FS })));
  sparks.frustumCulled = false; sparks.renderOrder = 7; scene.add(sparks); let si = 0;
  const spark = (pos, n, up) => { for (let k = 0; k < n; k++) { const i = si = (si + 1) % SP, a = rnd() * TAU, s = 0.8 + rnd() * 3; spLife[i] = 0.6 + rnd() * 0.9;
    spPos[i * 3] = pos.x + Math.cos(a) * rnd() * 0.9; spPos[i * 3 + 1] = pos.y + 0.05; spPos[i * 3 + 2] = pos.z + Math.sin(a) * rnd() * 0.9;
    spVel[i * 3] = Math.cos(a) * s; spVel[i * 3 + 1] = 1.5 + rnd() * up; spVel[i * 3 + 2] = Math.sin(a) * s; } };
  const MC = 90, mc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.036, 20), goldMat, MC); mc.frustumCulled = false; scene.add(mc);
  const mcL = new Float32Array(MC), mcP = new Float32Array(MC * 3), mcV = new Float32Array(MC * 3), mcAx = new Float32Array(MC * 3), mcAn = new Float32Array(MC), mcSp = new Float32Array(MC); let mi = 0;
  const dummy = new THREE.Object3D(), axis = new THREE.Vector3();
  const coinShot = (pos, n, rain) => { for (let k = 0; k < n; k++) { const i = mi = (mi + 1) % MC, a = rnd() * TAU, s = rain ? rnd() * 1.2 : 1.5 + rnd() * 3.4;
    mcL[i] = 2.4 + rnd() * 1.4; mcP[i * 3] = pos.x + (rain ? (rnd() - 0.5) * 7 : 0); mcP[i * 3 + 1] = pos.y + (rain ? 7 + rnd() * 3 : 0.2); mcP[i * 3 + 2] = pos.z + (rain ? (rnd() - 0.5) * 3 : 0);
    mcV[i * 3] = Math.cos(a) * s; mcV[i * 3 + 1] = rain ? -rnd() * 1.5 : 5 + rnd() * 5.5; mcV[i * 3 + 2] = Math.sin(a) * s;
    axis.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); mcAx[i * 3] = axis.x; mcAx[i * 3 + 1] = axis.y; mcAx[i * 3 + 2] = axis.z; mcAn[i] = rnd() * TAU; mcSp[i] = 4 + rnd() * 9; } };
  for (let i = 0; i < MC; i++) { dummy.scale.setScalar(0); dummy.updateMatrix(); mc.setMatrixAt(i, dummy.matrix); }
  const DUST = [440, 340, 220, 130][stage.tier], dPos = new Float32Array(DUST * 3), dA = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) { dPos[i * 3] = (rnd() - 0.5) * 44; dPos[i * 3 + 1] = (rnd() - 0.5) * 24; dPos[i * 3 + 2] = -14 + rnd() * 24; dA[i] = 0.25 + rnd() * 0.5; }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('aA', new THREE.BufferAttribute(dA, 1));
  const dust = new THREE.Points(dGeo, new THREE.ShaderMaterial(additive({ uniforms: { uGold: U.uGold, uPR: U.uPR }, vertexShader: SPARK_VS, fragmentShader: SPARK_FS })));
  dust.frustumCulled = false; scene.add(dust);

  // layout: the staircase is steeper and narrower on tall (phone) screens
  const lay = { ks: 1 };
  function layout(k) {
    const kx = lerp(3.9, 2.5, k), ky = lerp(1.75, 2.4, k); lay.ks = lerp(1, 0.74, k);
    for (let i = 0; i < N; i++) {
      PL[i].set(kx * i, ky * i, -1.1 * i + Math.sin(1.2 * i) * 0.9 * (1 - k * 0.5));
      plats[i].g.position.copy(PL[i]); const s = lay.ks * (i === N - 1 ? 1.25 : 1); plats[i].g.scale.set(s, 1, s);
    }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const f = (j + 1) / (M + 1), o = (i * M + j) * 3;
      tPos[o] = lerp(PL[i].x, PL[i + 1].x, f); tPos[o + 1] = lerp(PL[i].y, PL[i + 1].y, f) + R + 0.02 + Math.sin(Math.PI * f) * 1.8; tPos[o + 2] = lerp(PL[i].z, PL[i + 1].z, f); }
    tGeo.attributes.position.needsUpdate = true;
  }

  // state + camera
  const cam = { yaw: 0.38, pitch: 0.3, dist: 17, sx: 0.58, sy: 0.4 };
  const st = { target: 0, p: 0, seen: false, px: 0, py: 0, land: 0, lastArr: -1, burst: false };
  const camT = new THREE.Vector3(), stand = new THREE.Vector3(), tgt = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3();
  const onMove = (e) => { st.px = (e.clientX / innerWidth) * 2 - 1; st.py = -((e.clientY / innerHeight) * 2 - 1); };
  if (!reduced) addEventListener('pointermove', onMove, { passive: true });
  function fit(w, h, a) {
    const k = clamp((1.55 - a) / 0.95);
    camera.fov = lerp(34, 38, k); camera.updateProjectionMatrix();
    const nar = clamp((1250 - w) / 450);                                  // on narrower windows the text takes more room: move the coin right
    cam.dist = lerp(15.5, 27, k); cam.sx = lerp(lerp(0.58, 0.7, nar), 0.5, k); cam.sy = lerp(0.4, 0.46, k);
    layout(k); U.uPR.value = stage.dpr;
    beam.scale.set(lerp(1, 0.5, k), 1, lerp(1, 0.5, k)); aura.scale.setScalar(lerp(1, 0.55, k));    // keep the finale glow from flooding a narrow screen
  }
  stage.onResize = fit; stage.onTier = () => { U.uPR.value = stage.dpr; };
  fit(stage.w, stage.h, stage.w / stage.h);
  const uOf = (p) => { let u = 0; for (let i = 0; i < N - 1; i++) u += easeInOut((p - (HOP[i] - HW)) / (2 * HW)); return u; };

  stage.update = (dt, t) => {
    U.uTime.value = t;
    st.p = damp(st.p, st.target, 5.5, dt);
    const p = st.p, u = uOf(p), L = easeInOut((p - FIN0) / (FIN1 - FIN0)), fin = smooth(0.74, 0.98, p);
    U.uU.value = u;

    // where the coin stands / flies
    const i0 = Math.min(N - 2, Math.floor(u)), f = u - i0;
    stand.copy(PL[i0]).lerp(PL[i0 + 1], f); stand.y += R + 0.02;
    const flight = Math.sin(Math.PI * f);
    tgt.copy(stand); tgt.y += flight * 1.8 + L * 2.7;
    coinRoot.position.copy(tgt);
    const sway = reduced ? 0 : Math.sin(t * 0.9) * 0.3 * (1 - L);
    coin.rotation.set(-0.28 * flight + (reduced ? 0 : Math.sin(t * 1.3) * 0.04), -cam.yaw + TAU * u + sway + L * (reduced ? 0 : t * 4.2), 0.12 * flight * (i0 % 2 ? -1 : 1));
    st.land = damp(st.land, 0, 5, dt);
    const bob = reduced ? 0 : Math.sin(t * 2.1) * 0.035 * (1 - flight) * (1 - L) + Math.sin(t * 1.7) * 0.1 * L;
    coinRoot.position.y += bob;
    coinRoot.scale.set(1 + st.land * 0.14 - flight * 0.04, 1 - st.land * 0.2 + flight * 0.08, 1 + st.land * 0.14 - flight * 0.04);
    coinLight.position.set(tgt.x - 0.4, tgt.y + 0.9, tgt.z + 1.4); coinLight.intensity = 10 + 6 * fin;

    // landing events
    const idx = Math.round(u);
    if (Math.abs(u - idx) < 0.02 && idx !== st.lastArr) {
      if (st.lastArr !== -1 || st.seen === 2) { plats[idx].pulse = 0; st.land = 1; spark(PL[idx], 34, 3.4); }
      st.lastArr = idx;
    } else if (st.lastArr !== -1 && Math.abs(u - st.lastArr) > 0.4) st.lastArr = -1;
    if (st.seen === 1) st.seen = 2;

    // platforms
    for (let i = 0; i < N; i++) {
      const pl = plats[i], reached = Math.max(smooth(i - 0.55, i - 0.05, u), i === N - 1 ? fin : 0), act = Math.max(0, 1 - Math.abs(u - i) * 1.5) * (i === N - 1 ? 1 - L * 0.4 : 1);
      pl.pulse = Math.min(1, pl.pulse + dt * 0.85);
      pl.pu.uLit.value = reached; pl.pu.uAct.value = act; pl.pu.uPulse.value = pl.pulse;
      pl.edge.material.color.copy(GOLD).multiplyScalar(0.16 + reached * 0.9 + act * 1.5);
      // labels float over the current and the coming platforms only (the ones behind would sit on top of the page text)
      pl.label.material.opacity = (1 - smooth(i - 0.05, i + 0.35, u)) * (0.4 + 0.5 * act) * (i === N - 1 ? 1 - L : 1);
      // ...and they fade out before they slide under the nav bar instead of being cut by it
      tmp.set(0, 2.35, 0).applyMatrix4(pl.g.matrixWorld).project(camera);
      pl.label.material.opacity *= 1 - smooth(0.6, 0.78, tmp.y);
    }
    // coin stacks pop up as the vault opens
    for (let k = 0; k < stackInfo.length; k++) { const s = stackInfo[k], pop = clamp(fin * 2.2 - 0.9 - s.k * 0.06);
      dummy.position.set(s.x, s.y * pop, s.z); dummy.rotation.set(0, k, 0); dummy.scale.set(1, Math.max(0.0001, pop), 1); dummy.updateMatrix(); stacks.setMatrixAt(k, dummy.matrix); }
    stacks.instanceMatrix.needsUpdate = true;
    U.uI.value = fin * (0.55 + (reduced ? 0 : 0.12 * Math.sin(t * 1.4)));

    // the burst
    if (L > 0.4 && !st.burst) { st.burst = true; coinShot(tgt, 60, false); spark(tgt, 60, 5); }
    else if (L < 0.12) st.burst = false;
    if (L > 0.85 && !reduced && rnd() < dt * 7) coinShot(tgt, 1, true);
    if (!reduced && fin > 0.5 && rnd() < dt * 22) spark(PL[N - 1], 1, 4);

    // particles
    for (let i = 0; i < SP; i++) { if (spLife[i] > 0) { spLife[i] -= dt; spVel[i * 3 + 1] -= 5.5 * dt; spPos[i * 3] += spVel[i * 3] * dt; spPos[i * 3 + 1] += spVel[i * 3 + 1] * dt; spPos[i * 3 + 2] += spVel[i * 3 + 2] * dt; spA[i] = Math.max(0, spLife[i]); } else spA[i] = 0; }
    spGeo.attributes.position.needsUpdate = true; spGeo.attributes.aA.needsUpdate = true;
    for (let i = 0; i < MC; i++) {
      if (mcL[i] > 0) { mcL[i] -= dt; mcV[i * 3 + 1] -= 9.5 * dt; mcP[i * 3] += mcV[i * 3] * dt; mcP[i * 3 + 1] += mcV[i * 3 + 1] * dt; mcP[i * 3 + 2] += mcV[i * 3 + 2] * dt; mcAn[i] += mcSp[i] * dt;
        dummy.position.set(mcP[i * 3], mcP[i * 3 + 1], mcP[i * 3 + 2]); dummy.quaternion.setFromAxisAngle(axis.set(mcAx[i * 3], mcAx[i * 3 + 1], mcAx[i * 3 + 2]), mcAn[i]); dummy.scale.setScalar(Math.min(1, mcL[i] * 3)); }
      else { dummy.scale.setScalar(0); }
      dummy.updateMatrix(); mc.setMatrixAt(i, dummy.matrix);
    }
    mc.instanceMatrix.needsUpdate = true;

    // camera: follows the coin (with lag), keeps it at a fixed spot on screen, pushes in for the finale
    tmp.copy(stand); tmp.y += flight * 1.8 * 0.6 + L * 2.7 * 0.45;
    if (st.seen === 1 || !st.camInit) { camT.copy(tmp); st.camInit = true; } else { camT.x = damp(camT.x, tmp.x, 3.4, dt); camT.y = damp(camT.y, tmp.y, 3.4, dt); camT.z = damp(camT.z, tmp.z, 3.4, dt); }
    const push = smooth(0.8, 1, p), yaw = cam.yaw + st.px * 0.06, pitch = cam.pitch + st.py * 0.035 + 0.09 * push, dist = cam.dist - 3.4 * push + (reduced ? 0 : Math.sin(t * 0.3) * 0.15);
    const hh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), aspect = camera.aspect;
    fwd.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    right.set(Math.cos(yaw), 0, Math.sin(yaw)); up.crossVectors(right, fwd);
    look.copy(camT).addScaledVector(right, -(2 * cam.sx - 1) * aspect * hh / 2).addScaledVector(up, -(1 - 2 * (cam.sy + 0.03 * (1 - smooth(0.77, 0.86, p)))) * hh / 2);   // a little more headroom for the captions until the finale
    camera.position.copy(look).addScaledVector(fwd, -dist); camera.lookAt(look);
    aura.position.set(PL[N - 1].x - 1.5, PL[N - 1].y + 1.5, PL[N - 1].z - 7);
    dust.position.set(camT.x * 0.7, camT.y * 0.7, camT.z * 0.7);
  };

  stage.render();   // compile the shaders and upload the textures now, while this section is still off screen

  return {
    stage,
    setProgress(p) { st.target = clamp(p); if (!st.seen) { st.p = st.target; st.seen = 1; } },
    snap() { st.p = st.target; st.seen = 1; },
    dispose() { removeEventListener('pointermove', onMove); stage.dispose(); }
  };
}
