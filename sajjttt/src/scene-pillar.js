// Hero scene: the 23 concept sites as glass screens spiralling around an obsidian monolith.
// Drag to spin, hover to pull a screen out and play its preview, click (or tap twice on touch) to open the demo.
import { THREE, Stage, makeEnv, GLSL_NOISE, reduced, coarse, clamp, lerp, damp, easeOut, easeInOut, wrapPi } from './fx.js';

const TAU = Math.PI * 2;
const R = 4.4, CW = 3.0, CH = 1.875, PITCH = TAU / 8.5, RISE = 0.25, Y0 = 1.45; // spiral layout
const MH = 8.4, MR = 1.3;                                                    // monolith height / radius
const INTRO = 3.2, PULL = 1.2;
const cy = (i) => Y0 + i * RISE;
const WHITE = new THREE.Color(1, 1, 1);

const CARD_VS = /* glsl */ `
uniform float uR;
varying vec2 vUv; varying vec3 vW;
void main(){
  float th = position.x / uR;
  vec3 p = vec3(uR * sin(th), position.y, uR * cos(th) - uR);
  vUv = uv;
  vec4 w = modelMatrix * vec4(p, 1.);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const CARD_FS = /* glsl */ `
uniform sampler2D uThumb, uVideo;
uniform float uVideoMix, uHover, uDim, uTime, uIntro, uMirror;
uniform vec3 uAccent;
uniform vec2 uSize;
varying vec2 vUv; varying vec3 vW;
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  float e = uIntro * 1.25 - vUv.x;
  if (e < 0.) discard;
  vec2 p = (vUv - .5) * uSize;
  float d = sdBox(p, uSize * .5, .085);
  float aa = fwidth(d) * 1.1 + 1e-4;
  float cover = clamp(.5 - d / aa, 0., 1.);
  if (cover <= 0.) discard;
  float rim = exp(-abs(d + .012) * 42.);
  vec3 col;
  if (gl_FrontFacing) {
    vec3 th = texture2D(uThumb, vUv).rgb;
    vec3 vd = texture2D(uVideo, vUv).rgb;
    col = mix(th, vd, uVideoMix);
    col *= (.8 + .1 * uHover) * (1. - uDim);
    col *= 1. - (1. - uHover) * .045 * (.5 + .5 * sin(vUv.y * uSize.y * 80.));
    float sw = 1. - smoothstep(.0, .14, abs(vUv.x + vUv.y * .35 - (fract(uTime * .2 + uHover * .3) * 1.7 - .2)));
    col += uAccent * sw * .1 * uHover;
    // slow glass sheen that sweeps the screen face
    float band = fract(vUv.x * .55 - vUv.y * .35 - uTime * .055);
    float sheen = smoothstep(.0, .10, band) * (1. - smoothstep(.10, .28, band));
    col += vec3(.82, .90, 1.) * sheen * (.035 + .10 * uHover);
    // soft glass falloff at the borders
    float vg = length((vUv - .5) * vec2(1., .82));
    col *= 1. - vg * vg * .30;
    // inner edge light while hovered
    col += uAccent * uHover * uHover * exp(-abs(d) * 20.) * .55;
    col += uAccent * rim * (.3 + 1.05 * uHover) * (1. - uDim * .8);
  } else {
    vec3 ghost = texture2D(uThumb, vec2(1. - vUv.x, vUv.y)).rgb;
    col = vec3(.014, .018, .03) + ghost * .1 + uAccent * (rim * .45 + .015);
  }
  if (uMirror > .5) col *= exp(vW.y * .5) * .8;
  col += uAccent * 2.6 * exp(-e * 16.) * (1. - step(.999, uIntro));
  gl_FragColor = vec4(col, cover);
}`;

const EDGE_VS = /* glsl */ `varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`;
const EDGE_FS = /* glsl */ `
uniform float uTime, uPhase, uMir; uniform vec3 uAccent, uAccent2; varying float vY;
void main(){
  float f = fract(vY * .07 - uTime * .12 + uPhase);
  float pulse = pow(f, 10.);
  vec3 base = mix(uAccent, uAccent2, clamp(abs(vY) / 11., 0., 1.));
  vec3 col = base * (1.15 + pulse * 6.);
  if (uMir > .5) col *= exp(vY * .5) * .4;
  gl_FragColor = vec4(col, 1.);
}`;

const SKIN_VS = /* glsl */ `varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const SKIN_FS = GLSL_NOISE + /* glsl */ `
uniform float uTime; uniform vec3 uAccent; varying vec3 vW; varying vec3 vN;
void main(){
  float a = atan(vW.x, vW.z) / 6.28318 + .5;
  float cols = 48.;
  float rnd = hash11(floor(a * cols) + 3.7);
  float f = fract(vW.y * (.045 + rnd * .05) - uTime * (.05 + rnd * .11) + rnd * 9.);
  float streak = pow(f, 14.);
  float line = 1. - smoothstep(0., .1, abs(fract(a * cols) - .5));
  float fres = pow(clamp(1. - abs(dot(normalize(vN), normalize(cameraPosition - vW))), 0., 1.), 2.2);
  float hf = smoothstep(.0, 1.8, vW.y) * (1. - smoothstep(${(MH - 1.5).toFixed(1)}, ${MH.toFixed(1)}, vW.y));
  vec3 col = uAccent * (streak * line * 2.4 * step(.35, rnd) + fres * .28) * hf;
  gl_FragColor = vec4(col, 1.);
}`;

const FLOOR_VS = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FLOOR_FS = /* glsl */ `
uniform float uTime; uniform vec3 uAccent; varying vec3 vW;
void main(){
  float r = length(vW.xz);
  float fade = 1. - smoothstep(9., 32., r);
  float glow = exp(-r * r * .045);
  vec3 col = vec3(.008, .010, .018) + uAccent * glow * .34;
  float rip = fract(r * .09 - uTime * .045);
  float ring = smoothstep(0., .012, rip) * (1. - smoothstep(.012, .05, rip));
  col += uAccent * ring * .12 * exp(-r * .11);
  gl_FragColor = vec4(col, (.62 + .2 * glow) * fade);
}`;

const SKY_VS = /* glsl */ `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }`;
const SKY_FS = GLSL_NOISE + /* glsl */ `
uniform vec3 uAccent; varying vec3 vD;
void main(){
  float h = vD.y;
  vec3 hor = vec3(.016, .018, .04) + uAccent * .03, top = vec3(.006, .008, .022), bot = vec3(.004, .005, .010);
  vec3 c = mix(hor, top, smoothstep(.0, .55, h));
  c = mix(c, bot, (1. - smoothstep(-.3, .0, h)));
  c += uAccent * .03 * exp(-abs(h) * 7.);
  c += (hash21(gl_FragCoord.xy) - .5) / 200.;
  gl_FragColor = vec4(c, 1.);
}`;

const DUST_VS = /* glsl */ `
attribute float aSeed; attribute float aSize; uniform float uTime, uPR; varying float vA;
void main(){
  vec3 p = position;
  p.y = mod(p.y + uTime * (.12 + aSeed * .25), 15.);
  p.x += sin(uTime * .2 + aSeed * 40.) * .3; p.z += cos(uTime * .17 + aSeed * 31.) * .3;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1., aSize * uPR * (16. / -mv.z));
  vA = (.25 + .75 * aSeed) * smoothstep(0., 1.5, p.y) * (1. - smoothstep(10., 15., p.y));
}`;
const DUST_FS = /* glsl */ `uniform vec3 uAccent; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = 1. - smoothstep(0., .5, d); gl_FragColor = vec4(uAccent * a * a * vA * 1.6, 1.); }`;

function loadImage(src) {
  return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}

function cardTexture(img, p, idx, size, aniso) {
  const W = size, H = Math.round(size * 0.625);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (img) g.drawImage(img, 0, 0, W, H); else { g.fillStyle = '#10131c'; g.fillRect(0, 0, W, H); }
  const gr = g.createLinearGradient(0, H * 0.66, 0, H);
  gr.addColorStop(0, 'rgba(3,5,10,0)'); gr.addColorStop(0.55, 'rgba(3,5,10,.82)'); gr.addColorStop(1, 'rgba(3,5,10,.97)');
  g.fillStyle = gr; g.fillRect(0, H * 0.6, W, H * 0.4);
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#fff'; g.font = '700 ' + Math.round(W * 0.056) + 'px "Bricolage Grotesque", system-ui, sans-serif';
  g.fillText(p.n, W * 0.05, H * 0.95);
  g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,.72)'; g.font = '500 ' + Math.round(W * 0.026) + 'px "DM Sans", system-ui, sans-serif';
  g.fillText(p.t, W * 0.95, H * 0.95);
  if (p.d3) {
    const bw = W * 0.085, bh = H * 0.075, bx = W * 0.04, by = H * 0.05;
    g.fillStyle = 'rgba(5,8,16,.72)'; g.beginPath(); if (g.roundRect) g.roundRect(bx, by, bw, bh, bh / 2); else g.rect(bx, by, bw, bh); g.fill();
    g.strokeStyle = p.accent; g.lineWidth = Math.max(2, W * 0.003); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 ' + Math.round(W * 0.028) + 'px "DM Mono", monospace';
    g.fillText('3D', bx + bw / 2, by + bh * 0.7);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  return t;
}

export function createPillar({ canvas, projects, onHover, onOpen, onProgress }) {
  const N = projects.length;
  const stage = new Stage(canvas, { fov: 34, bloom: 0.55, radius: 0.5, threshold: 0.95, vig: 0.4 });
  const { scene, camera, renderer } = stage;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const U = { uTime: { value: 0 }, uAccent: { value: new THREE.Color(0x6fe7ff) }, uAccent2: { value: new THREE.Color(0x8f7bff) }, uBase: { value: new THREE.Color(0x6fe7ff) } };
  const AC = [0x6fe7ff, 0x8f7bff, 0xff5fd0, 0x4df0b8].map((h) => new THREE.Color(h));
  const baseA = new THREE.Color(), baseB = new THREE.Color();

  scene.environment = makeEnv(renderer);

  // ---- sky + floor + dust
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ uniforms: { uAccent: U.uBase }, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, depthTest: false }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(46, 72), new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uAccent: U.uBase }, vertexShader: FLOOR_VS, fragmentShader: FLOOR_FS, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = 5; scene.add(floor);

  const dustCount = [900, 600, 350, 200][stage.tier];
  const dustGeo = new THREE.BufferGeometry();
  { const pos = new Float32Array(dustCount * 3), seed = new Float32Array(dustCount), size = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) { const a = Math.random() * TAU, r = 2.2 + Math.pow(Math.random(), 0.7) * 13;
      pos[i * 3] = Math.sin(a) * r; pos[i * 3 + 1] = Math.random() * 15; pos[i * 3 + 2] = Math.cos(a) * r; seed[i] = Math.random(); size[i] = 0.6 + Math.random() * 1.6; }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1)); dustGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); }
  const dustMat = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uAccent: U.uAccent, uPR: { value: 1 } }, vertexShader: DUST_VS, fragmentShader: DUST_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; dust.renderOrder = 9; scene.add(dust);

  // ---- monolith
  const mono = new THREE.Group(); scene.add(mono);
  const hexGeo = new THREE.CylinderGeometry(MR, MR, MH, 6, 1, false).toNonIndexed(); hexGeo.computeVertexNormals(); hexGeo.translate(0, MH / 2, 0);
  const body = new THREE.Mesh(hexGeo, new THREE.MeshPhysicalMaterial({ color: 0x080b14, metalness: 0.9, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 }));
  mono.add(body);
  const skinGeo = new THREE.CylinderGeometry(MR * 1.012, MR * 1.012, MH, 6, 1, true).toNonIndexed(); skinGeo.computeVertexNormals(); skinGeo.translate(0, MH / 2, 0);
  const skin = new THREE.Mesh(skinGeo, new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uAccent: U.uAccent }, vertexShader: SKIN_VS, fragmentShader: SKIN_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide }));
  skin.renderOrder = 8; mono.add(skin);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(MR * 1.55, MR * 1.8, 0.38, 6), new THREE.MeshPhysicalMaterial({ color: 0x090c15, metalness: 0.9, roughness: 0.2, clearcoat: 1, envMapIntensity: 1.2 }));
  plinth.position.y = 0.19; mono.add(plinth);
  const plinthEdge = new THREE.LineSegments(new THREE.EdgesGeometry(plinth.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })); plinthEdge.position.y = 0.19; mono.add(plinthEdge);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(MR * 0.7, MR * 0.7, 0.05, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); plate.position.y = MH + 0.03; mono.add(plate);

  const edgeMats = [], mEdgeMats = [], mirror = new THREE.Group(); mirror.scale.y = -1; scene.add(mirror);
  const edgeGeo = new THREE.BoxGeometry(0.045, MH, 0.045);
  for (let k = 0; k < 6; k++) {
    const th = k * Math.PI / 3;
    for (const isMir of [0, 1]) {
      const m = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uAccent: U.uAccent, uAccent2: U.uAccent2, uPhase: { value: k * 0.17 }, uMir: { value: isMir } }, vertexShader: EDGE_VS, fragmentShader: EDGE_FS });
      const e = new THREE.Mesh(edgeGeo, m); e.position.set(Math.sin(th) * MR, MH / 2, Math.cos(th) * MR); (isMir ? mirror : mono).add(e);
    }
  }

  // crystal + halo + shards above the monolith
  const crystal = new THREE.Group(); crystal.position.y = MH + 1.0; mono.add(crystal);
  const octa = new THREE.OctahedronGeometry(0.6);
  const cMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0e18, metalness: 1, roughness: 0.12, envMapIntensity: 2, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0.22 });
  const cMesh = new THREE.Mesh(octa, cMat); cMesh.scale.set(1, 1.7, 1); crystal.add(cMesh);
  const cEdges = new THREE.LineSegments(new THREE.EdgesGeometry(octa), new THREE.LineBasicMaterial({ color: 0xffffff })); cEdges.scale.set(1.004, 1.71, 1.004); crystal.add(cEdges);
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.013, 6, 180), haloMat); halo.rotation.x = 1.2; crystal.add(halo);
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.009, 6, 200), haloMat); halo2.rotation.set(0.5, 0, 1.0); crystal.add(halo2);
  const shardMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const shards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.09), shardMat, 14); crystal.add(shards);
  const shardP = Array.from({ length: 14 }, (_, i) => ({ r: 1.7 + (i % 5) * 0.28, s: 0.25 + (i % 7) * 0.07, o: i * 1.9, y: ((i * 37) % 11) / 11 * 2.4 - 1.2 }));
  const dummy = new THREE.Object3D();

  const topLight = new THREE.PointLight(0xffffff, 55, 16, 2); topLight.position.set(0, MH + 1, 0); scene.add(topLight);
  const botLight = new THREE.PointLight(0xffffff, 30, 12, 2); botLight.position.set(0, 0.8, 2.4); scene.add(botLight);
  // warm accent light that follows the hovered screen
  const hoverLight = new THREE.PointLight(0xffffff, 0, 11, 2); scene.add(hoverLight);

  // ---- cards
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.colorSpace = THREE.SRGBColorSpace; black.needsUpdate = true;
  const video = document.createElement('video');
  video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto'; video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
  Object.assign(video.style, { position: 'fixed', left: '-9999px', top: '0', width: '2px', height: '2px', opacity: '0', pointerEvents: 'none' });
  document.body.appendChild(video);
  const vtex = new THREE.VideoTexture(video); vtex.colorSpace = THREE.SRGBColorSpace; vtex.generateMipmaps = false; vtex.minFilter = vtex.magFilter = THREE.LinearFilter;
  let vReady = false; video.addEventListener('playing', () => { vReady = true; });

  const cardGeo = new THREE.PlaneGeometry(CW, CH, 32, 1);
  const ring = new THREE.Group(), mRing = new THREE.Group(); mono.add(ring); mirror.add(mRing);
  const cards = projects.map((p, i) => {
    const u = { uThumb: { value: black }, uVideo: { value: vtex }, uVideoMix: { value: 0 }, uHover: { value: 0 }, uDim: { value: 0 }, uIntro: { value: 0 }, uR: { value: R },
      uSize: { value: new THREE.Vector2(CW, CH) }, uAccent: { value: new THREE.Color(p.accent) }, uTime: U.uTime };
    const mk = (isMir) => new THREE.ShaderMaterial({ uniforms: Object.assign({}, u, { uMirror: { value: isMir } }), vertexShader: CARD_VS, fragmentShader: CARD_FS, side: THREE.DoubleSide, alphaToCoverage: true });
    const h = new THREE.Group(), hm = new THREE.Group();
    const m1 = new THREE.Mesh(cardGeo, mk(0)), m2 = new THREE.Mesh(cardGeo, mk(1)); m1.frustumCulled = m2.frustumCulled = false;
    h.add(m1); hm.add(m2); ring.add(h); mRing.add(hm);
    return { i, p, u, h, hm, hv: 0, color: new THREE.Color(p.accent) };
  });

  // ---- state
  const st = { spin: 0.35, vel: 0, auto: 0, dragging: false, down: null, lastX: 0, lastT: 0, hover: -1, last: -1, selected: -1, hold: false, focus: 0, hb: 0,
    introT: reduced ? INTRO : -1, opening: null, owner: -1, px: 0, py: 0, inside: false, ptype: 'mouse', camx: 0, camy: 0, spinTo: null, w: 1, h: 1 };
  const cam = { dist: 21.8, tx: 0, ty: 5.1, h: 1.2 };
  const ndc = new THREE.Vector2(), ray = new THREE.Raycaster(), tmp = new THREE.Vector3();

  function fit(w, h, aspect) {
    const a = clamp((1.5 - aspect) / 1.0);
    camera.fov = lerp(34, 46, a); camera.updateProjectionMatrix();
    cam.dist = lerp(21.8, 25, a); cam.tx = -3.4 * clamp((aspect - 1.0) / 0.6); cam.ty = lerp(5.1, 2.9, a);
    st.w = w; st.h = h; dustMat.uniforms.uPR.value = stage.dpr;
  }
  stage.onResize = fit; fit(stage.w, stage.h, stage.w / stage.h);
  stage.onTier = () => { dustMat.uniforms.uPR.value = stage.dpr; };

  // card rectangle on screen (CSS px relative to the canvas), from its current pose
  function rectOf(c) {
    c.h.updateMatrixWorld(true);
    const uR = c.u.uR.value; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, bx = 0, by = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const x = a * CW / 2, y = b * CH / 2;
      tmp.set(uR * Math.sin(x / uR), y, uR * Math.cos(x / uR) - uR).applyMatrix4(c.h.matrixWorld).project(camera);
      const sx = (tmp.x * 0.5 + 0.5) * st.w, sy = (-tmp.y * 0.5 + 0.5) * st.h;
      x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
      if (a === 0 && b === -1) { bx = sx; by = sy; }
    }
    return { x0, y0, x1, y1, bx, by };
  }

  // analytic pick against the resting spiral (first hit on the near side of the cylinder)
  function pickRest() {
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    const a = d.x * d.x + d.z * d.z, b = 2 * (o.x * d.x + o.z * d.z), c = o.x * o.x + o.z * o.z - R * R;
    const disc = b * b - 4 * a * c; if (disc < 0 || a < 1e-6) return -1;
    const t = (-b - Math.sqrt(disc)) / (2 * a); if (t < 0) return -1;
    const px = o.x + d.x * t, py = o.y + d.y * t, pz = o.z + d.z * t, th = Math.atan2(px, pz);
    for (let i = 0; i < N; i++) if (Math.abs(py - cy(i)) < CH / 2 && Math.abs(wrapPi(th - (i * PITCH + st.spin))) * R < CW / 2) return i;
    return -1;
  }

  // ---- video preview
  function playFor(i) {
    vReady = false; st.owner = i;
    video.src = projects[i].video; video.currentTime = 0;
    const pr = video.play(); if (pr && pr.catch) pr.catch(() => {});
  }

  // ---- update loop
  const bobT = { t: 0 };
  stage.update = (dt, t) => {
    U.uTime.value = t;
    if (st.introT >= 0 && st.introT < INTRO) st.introT += dt;
    const ip = st.introT < 0 ? 0 : clamp(st.introT / INTRO), ipE = easeOut(ip);

    // accent colour: slow cycle, blended with the hovered site's own colour
    const k = (t / 14) % AC.length, i0 = Math.floor(k), f = easeInOut(k - i0);
    baseA.copy(AC[i0]).lerp(AC[(i0 + 1) % AC.length], f); baseB.copy(AC[(i0 + 2) % AC.length]).lerp(AC[(i0 + 3) % AC.length], f);
    U.uBase.value.copy(baseA);
    if (st.hover >= 0) st.last = st.hover;
    st.hb = damp(st.hb, st.hover >= 0 ? 1 : 0, 6, dt);
    U.uAccent.value.copy(baseA); if (st.last >= 0) U.uAccent.value.lerp(cards[st.last].color, st.hb * 0.85);
    U.uAccent2.value.copy(baseB); if (st.last >= 0) U.uAccent2.value.lerp(cards[st.last].color, st.hb * 0.4);

    // spin
    const engaged = st.dragging || st.hover >= 0 || st.hold || st.selected >= 0 || st.opening;
    const idle = !engaged && ip >= 1 && !reduced;
    st.auto = damp(st.auto, idle ? 0.075 : 0, engaged ? 6 : 1.5, dt);
    if (st.spinTo !== null && !st.dragging) { st.spin += wrapPi(st.spinTo - st.spin) * (1 - Math.exp(-dt * 5)); if (Math.abs(wrapPi(st.spinTo - st.spin)) < 0.002) st.spinTo = null; }
    st.spin += (st.vel + st.auto + (1 - ipE) * 2.2) * dt;
    if (!st.dragging) st.vel = damp(st.vel, 0, st.hover >= 0 ? 6 : 2.2, dt);

    // camera
    const px = st.inside || st.ptype === 'mouse' ? ndc.x : 0, py = st.inside || st.ptype === 'mouse' ? ndc.y : 0;
    st.camx = damp(st.camx, reduced ? 0 : px, 3, dt); st.camy = damp(st.camy, reduced ? 0 : py, 3, dt);
    const dolly = (1 - ipE) * 7;
    camera.position.set(cam.tx * 0.5 + st.camx * 0.9, cam.ty + cam.h + st.camy * 0.45 + Math.sin(t * 0.4) * 0.08, cam.dist + dolly);
    camera.lookAt(cam.tx, cam.ty, 0); camera.updateMatrixWorld();

    // monolith intro + motion
    const gy = Math.max(0.001, easeOut(clamp(ip * 1.7)));
    mono.scale.y = gy; mirror.scale.y = -gy;
    const cs = easeOut(clamp(ip * 2 - 0.8)); crystal.scale.setScalar(Math.max(0.001, cs * 0.85));
    crystal.position.y = MH + 1.0 + Math.sin(t * 0.8) * 0.12; cMesh.rotation.y = cEdges.rotation.y = t * 0.6;
    halo.rotation.z = t * 0.5; halo2.rotation.y = -t * 0.35;
    const acc = U.uAccent.value;
    cEdges.material.color.copy(acc).multiplyScalar(4); haloMat.color.copy(acc).multiplyScalar(2.4); shardMat.color.copy(acc).multiplyScalar(4);
    cMat.emissive.copy(acc); plate.material.color.copy(acc).multiplyScalar(2.2); plinthEdge.material.color.copy(acc).multiplyScalar(3);
    topLight.color.copy(acc); botLight.color.copy(U.uAccent2.value);
    for (let s = 0; s < 14; s++) { const q = shardP[s], a = t * q.s + q.o; dummy.position.set(Math.cos(a) * q.r, q.y + Math.sin(a * 1.7) * 0.2, Math.sin(a) * q.r); dummy.rotation.set(a * 2, a * 1.3, 0); dummy.updateMatrix(); shards.setMatrixAt(s, dummy.matrix); }
    shards.instanceMatrix.needsUpdate = true;

    // hover decision
    let hv = -1;
    if (st.opening) hv = st.opening.i;
    else if (ip >= 1 && !st.dragging) {
      if (st.selected >= 0) hv = st.selected;
      else if (st.inside) {
        hv = -1;
        if (st.hover >= 0) { const r = rectOf(cards[st.hover]); if (st.px > r.x0 - 8 && st.px < r.x1 + 8 && st.py > r.y0 - 8 && st.py < r.y1 + 8) hv = st.hover; }
        if (hv < 0) hv = pickRest();
      } else if (st.hold) hv = st.hover;
    }
    st.hover = hv;
    st.focus = damp(st.focus, hv >= 0 ? 1 : 0, 7, dt);
    canvas.style.cursor = hv >= 0 ? 'pointer' : st.dragging ? 'grabbing' : 'grab';

    // video ownership
    if (st.owner !== st.hover) {
      const old = st.owner >= 0 ? cards[st.owner].u.uVideoMix.value : 0;
      if (old < 0.03) { if (st.hover >= 0) playFor(st.hover); else { st.owner = -1; video.pause(); } }
    }

    // cards
    const camPos = camera.position;
    for (let i = 0; i < N; i++) {
      const c = cards[i], isH = i === st.hover;
      c.hv = damp(c.hv, isH ? 1 : 0, 9, dt);
      const ci = clamp(ip * 1.9 - (i / N) * 0.9), ce = easeOut(ci);
      c.u.uIntro.value = ci >= 1 ? 1 : ce;
      c.u.uHover.value = c.hv;
      c.u.uDim.value = st.focus * (1 - c.hv) * 0.5;
      c.u.uVideoMix.value = damp(c.u.uVideoMix.value, isH && i === st.owner && vReady && video.readyState >= 2 ? 1 : 0, 10, dt);
      c.u.uR.value = R * (1 + 3 * c.hv);
      const phi = i * PITCH + st.spin, sx = Math.sin(phi), cz = Math.cos(phi), out = R + PULL * c.hv;
      const bob = Math.sin(t * 0.55 + i * 1.7) * 0.055 * ci;
      const x = sx * out, y = cy(i) - (1 - ce) * 3 + 0.12 * c.hv + bob, z = cz * out;
      const camYaw = Math.atan2(camPos.x - x, camPos.z - z);
      const yaw = phi + wrapPi(camYaw - phi) * 0.74 * c.hv;
      const sc = (0.7 + 0.3 * ce) * (1 + 0.24 * c.hv);
      c.h.position.set(x, y, z); c.h.rotation.set(0, yaw, c.hv * 0.045 * Math.sin(t * 0.9 + i)); c.h.scale.setScalar(sc);
      c.hm.position.copy(c.h.position); c.hm.rotation.copy(c.h.rotation); c.hm.scale.copy(c.h.scale);
      c.h.visible = ci > 0; c.hm.visible = ci > 0;
    }

    // hover light: warms the tower and the floor near the pulled screen
    if (st.hover >= 0) {
      const c = cards[st.hover];
      hoverLight.position.set(c.h.position.x * 0.6, c.h.position.y, c.h.position.z * 0.6);
      hoverLight.color.copy(c.color);
    }
    hoverLight.intensity = damp(hoverLight.intensity, st.hover >= 0 ? 7 : 0, 5, dt);

    // opening zoom
    if (st.opening) {
      const o = st.opening; o.t += dt / (reduced ? 0.01 : 0.62); const e = easeInOut(o.t);
      const c = cards[o.i], vh = 2 * 5 * Math.tan(camera.fov * Math.PI / 360), vw = vh * camera.aspect;
      const s = Math.max(vh * 1.05 / CH, vw * 1.05 / CW);
      tmp.set(0, 0, -5).applyQuaternion(camera.quaternion).add(camera.position);
      if (!o.from) { o.from = c.h.position.clone(); o.fs = c.h.scale.x; }
      c.h.position.lerpVectors(o.from, tmp, e); c.h.scale.setScalar(lerp(o.fs, s, e));
      c.h.quaternion.slerp(camera.quaternion, e); c.u.uR.value = R * (3.2 + 40 * e);
      c.hm.visible = false; c.u.uDim.value = 0;
      stage.final.uniforms.uFlash.value = clamp((e - 0.7) / 0.3) * 0.9;
      stage.final.uniforms.uFlashCol.value.copy(U.uAccent.value).lerp(WHITE, 0.5);
      if (o.t >= 1 && !o.done) { o.done = true; onOpen(o.i); }
    }

    // DOM label under the hovered card
    if (onHover) {
      if (hv >= 0 && !st.opening) { const r = rectOf(cards[hv]); st.shown = true; onHover({ i: hv, p: projects[hv], cx: (r.x0 + r.x1) / 2, bx: r.bx, by: r.y1, top: r.y0, w: r.x1 - r.x0 }); }
      else if (st.shown) { st.shown = false; onHover(null); }
    }
  };

  // ---- pointer input
  const sens = () => 0.0055 * clamp(900 / Math.max(stage.w, 1), 1, 2);
  function setPointer(e) {
    const r = canvas.getBoundingClientRect();
    st.px = e.clientX - r.left; st.py = e.clientY - r.top; st.ptype = e.pointerType;
    ndc.set(st.px / r.width * 2 - 1, -(st.py / r.height * 2 - 1));
  }
  function tap(e) {
    setPointer(e);
    if (st.introT < INTRO) return;
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      const i = pickRest();
      if (i >= 0 && i === st.selected) startOpen(i); else st.selected = i;
    } else if (st.hover >= 0) startOpen(st.hover);
  }
  function startOpen(i) { if (!st.opening) { st.selected = -1; st.opening = { i, t: 0 }; } }
  canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    setPointer(e); st.inside = e.pointerType === 'mouse';
    st.down = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; st.lastX = e.clientX; st.lastT = performance.now();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });
  canvas.addEventListener('pointermove', (e) => {
    setPointer(e); if (e.pointerType === 'mouse') st.inside = true;
    const d = st.down; if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) { d.moved = true; st.dragging = true; st.selected = -1; }
    if (d.moved) {
      const now = performance.now(), dx = e.clientX - st.lastX, dtm = Math.max(8, now - st.lastT) / 1000;
      st.spin += dx * sens(); st.vel = clamp(lerp(st.vel, dx * sens() / dtm, 0.4), -9, 9); st.lastT = now;
    }
    st.lastX = e.clientX;
  });
  const up = (e) => {
    const d = st.down; if (!d) return; st.down = null; st.dragging = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    if (e.type === 'pointercancel') { st.inside = false; return; }
    if (!d.moved) tap(e); else if (performance.now() - st.lastT > 90) st.vel = 0;
    if (e.pointerType !== 'mouse') st.inside = false;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') st.inside = false; });

  // ---- load textures, then report ready
  let ready;
  const readyP = (async () => {
    // crisper screen textures on high-dpi displays (the cards are the main thing on screen)
    const size = stage.tier >= 2 || coarse ? 768 : stage.dpr > 1.5 ? 1280 : 1024;
    try { await Promise.all([document.fonts.load('700 40px "Bricolage Grotesque"'), document.fonts.load('500 20px "DM Mono"'), document.fonts.load('500 20px "DM Sans"')]); } catch (_) {}
    let done = 0;
    const imgs = await Promise.all(projects.map((p) => loadImage(p.thumb).then((im) => { done++; if (onProgress) onProgress(done / N); return im; })));
    imgs.forEach((im, i) => { cards[i].u.uThumb.value = cardTexture(im, projects[i], i, size, aniso); });
    stage.render(); ready = true;
    return true;
  })();

  return {
    stage, ready: readyP,
    intro() { if (st.introT < 0) st.introT = 0; },
    start() { stage.sync(); }, stop() { stage.stop(); },
    nudge(d) { st.vel = clamp(st.vel + d * 0.004, -9, 9); },
    hold(v) { st.hold = !!v; },
    focusCard(i) { st.selected = i; st.spinTo = -i * PITCH + 0.0; },
    clear() { st.selected = -1; },
    open(i) { if (st.introT >= INTRO) startOpen(i); else onOpen(i); },
    resetOpen() { st.opening = null; st.hover = -1; stage.final.uniforms.uFlash.value = 0; cards.forEach((c) => { c.hm.visible = true; }); },
    get isReady() { return !!ready; }, st, cards,
    dispose() { stage.dispose(); video.remove(); }
  };
}
