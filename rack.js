/* rack.js — escenas 3D de la "sala de control": rack interactivo (inicio) y datacenter (infraestructura).
   three.js + bloom. Todo procedural, sin modelos externos. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const C = { mag: 0xc26fd4, vio: 0x7d6bc9, cy: 0x5fc4b0, amb: 0xd4a762, bg: 0x06040b, panel: 0x150c24 };
const hex = n => '#' + n.toString(16).padStart(6, '0');

/* ---------- renderer + bloom ---------- */
export function makeRenderer(canvas, { bloom = true, strength = .85, dpr = 2 } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !bloom, powerPreference: 'high-performance' }); } catch (e) { return null; }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.setClearColor(C.bg, 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), .04).texture;
  const api = { renderer, env, composer: null, bloomPass: null };
  api.setup = (scene, cam) => {
    if (!bloom) return;
    const comp = new EffectComposer(renderer);
    comp.addPass(new RenderPass(scene, cam));
    api.bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), strength, .7, .12);
    comp.addPass(api.bloomPass); comp.addPass(new OutputPass());
    api.composer = comp;
  };
  api.resize = (w, h) => {
    const d = Math.min(devicePixelRatio || 1, dpr);
    renderer.setPixelRatio(d); renderer.setSize(w, h, false);
    api.composer && (api.composer.setPixelRatio(d), api.composer.setSize(w, h));
  };
  api.render = (scene, cam) => api.composer ? api.composer.render() : renderer.render(scene, cam);
  return api;
}

/* ---------- materiales / texturas ---------- */
function frontTexture(label, sub, idx, tone, hot) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 224; const x = c.getContext('2d');
  const base = hot ? hex(C.mag) : '#a99bd0';
  x.fillStyle = hot ? '#2a0f3f' : '#150c24'; x.fillRect(0, 0, 1024, 224);
  const g = x.createLinearGradient(0, 0, 0, 224); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 224);
  x.strokeStyle = hot ? hex(C.mag) : '#3a2760'; x.lineWidth = 6; x.strokeRect(5, 5, 1014, 214);
  // ranuras de ventilación
  x.fillStyle = hot ? 'rgba(255,255,255,.28)' : 'rgba(125,107,201,.16)';
  for (let i = 0; i < 22; i++) x.fillRect(560 + i * 17, 40, 6, 62);
  // tornillos
  x.fillStyle = '#4a3578'; [[24, 24], [1000, 24], [24, 200], [1000, 200]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); });
  x.font = '500 28px "JetBrains Mono", monospace'; x.fillStyle = hot ? '#fff' : base; x.globalAlpha = .9; x.fillText('U' + String(idx + 1).padStart(2, '0'), 44, 62); x.globalAlpha = 1;
  x.font = '700 62px Archivo, "JetBrains Mono", sans-serif'; x.fillStyle = hot ? '#ffffff' : '#f3ecff';
  x.save(); x.scale(.78, 1); x.fillText(label.toUpperCase(), 44 / .78, 140); x.restore();
  x.font = '400 24px "JetBrains Mono", monospace'; x.fillStyle = hot ? '#ffd7fb' : '#9d8fb8'; x.fillText(sub, 46, 190);
  // barra de actividad
  x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(560, 150, 380, 14); x.fillStyle = hot ? hex(C.mag) : '#6d5f8a'; x.fillRect(560, 150, 70 + (idx * 53) % 260, 14);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const glowMat = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false });

const gridMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { c: { value: new THREE.Color(0x5b3fb0) }, t: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 v; uniform vec3 c; uniform float t;
    float line(float x){ float w = fwidth(x); return 1.0 - smoothstep(0.0, w*1.5, abs(fract(x - .5) - .5)); }
    void main(){ vec2 p = v * .5; float g = max(line(p.x), line(p.y)); float d = length(v) / 9.0; float f = smoothstep(1.0, .05, d);
      float pulse = .55 + .45 * sin(length(v) * 1.2 - t * 1.4);
      gl_FragColor = vec4(c * (g * f * (.55 + .5 * pulse) * 1.1), 1.0); }`
});

function neonEdges(geo, col, op = .7) { return new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), transparent: true, opacity: op, toneMapped: false })); }

function cable(points, col, rad = .014) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', .5);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, rad, 8, false), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(.55), toneMapped: false }));
  return { curve, mesh };
}

function dust(n = 220, spread = [8, 6, 6]) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * spread[0]; p[i * 3 + 1] = (Math.random() - .3) * spread[1]; p[i * 3 + 2] = (Math.random() - .5) * spread[2]; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ size: .02, color: new THREE.Color(0xaa9bdc), transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  return new THREE.Points(g, m);
}

/* ============================================================
   RACK (inicio)
   ============================================================ */
export function createRack(canvas, { units, bloom = true, onHover, onPick, mobile = false }) {
  const R = makeRenderer(canvas, { bloom, strength: mobile ? .35 : .5 });
  if (!R) return null;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(C.bg); scene.environment = R.env; scene.environmentIntensity = .14;
  scene.fog = new THREE.FogExp2(C.bg, .045);
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 60); cam.position.set(0, .3, 11);
  R.setup(scene, cam);

  scene.add(new THREE.AmbientLight(0x6b4cc2, .5));
  const l1 = new THREE.PointLight(0xc9bbea, 20, 14, 1.6); l1.position.set(-3, 2.6, 3.4); scene.add(l1);
  const l2 = new THREE.PointLight(C.vio, 16, 14, 1.6); l2.position.set(3.4, -1.4, 3); scene.add(l2);
  const l3 = new THREE.PointLight(0xffffff, 6, 10, 1.8); l3.position.set(0, 3.4, -1.5); scene.add(l3);

  const n = units.length, W = 2.1, D = 1.3, uH = .44, pad = .2, H = n * uH + pad * 2;
  const rack = new THREE.Group(); scene.add(rack);
  const metal = new THREE.MeshStandardMaterial({ color: 0x1a0f2e, roughness: .45, metalness: .75 });
  // marco
  const box = (w, h, d, x, y, z, m = metal) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); rack.add(b); return b; };
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => box(.1, H, .1, sx * (W / 2 + .05), 0, sz * (D / 2)));
  box(W + .3, .12, D + .2, 0, H / 2 + .06, 0); box(W + .3, .12, D + .2, 0, -H / 2 - .06, 0);
  box(.04, H, D, -(W / 2 + .05), 0, 0); box(.04, H, D, (W / 2 + .05), 0, 0); box(W + .1, H, .04, 0, 0, -D / 2);
  const outline = neonEdges(new THREE.BoxGeometry(W + .3, H + .24, D + .2), C.vio, .45); rack.add(outline);
  // red: switch -> tronco -> usuarios
  const SW = { x: 1.75, y: -H / 2 - .5, z: .78 }, GL = new THREE.Vector3(2.9, 1.15, -.2);
  const sw = new THREE.Group(); sw.position.set(SW.x, SW.y, SW.z); rack.add(sw);
  sw.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, .16, .5), new THREE.MeshStandardMaterial({ color: 0x1a0f2e, roughness: .4, metalness: .7 })));
  sw.add(neonEdges(new THREE.BoxGeometry(1.2, .16, .5), C.vio, .8));
  const swLeds = []; for (let k = 0; k < 8; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, .03), glowMat(C.cy, 1.6)); l.position.set(-.5 + k * .095, .09, .12); sw.add(l); swLeds.push(l); }
  const trunk = cable([new THREE.Vector3(SW.x + .6, SW.y, SW.z), new THREE.Vector3(2.85, SW.y + .1, SW.z - .1), new THREE.Vector3(3.2, -1.2, .4), new THREE.Vector3(3.3, .0, .1), new THREE.Vector3(3.05, .75, -.15), GL.clone().add(new THREE.Vector3(0, -.38, 0))], 0x7d6bc9, .03);
  rack.add(trunk.mesh);
  const globe = new THREE.Group(); globe.position.copy(GL); rack.add(globe);
  const gcore = new THREE.Mesh(new THREE.SphereGeometry(.34, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x1a0f2e), toneMapped: false })); globe.add(gcore);
  const gwire = new THREE.Mesh(new THREE.SphereGeometry(.36, 18, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.vio).multiplyScalar(1.3), wireframe: true, toneMapped: false, transparent: true, opacity: .8 })); globe.add(gwire);
  const gring = new THREE.Mesh(new THREE.TorusGeometry(.6, .012, 6, 64), glowMat(C.mag, 1.3)); gring.rotation.x = 1.25; globe.add(gring);
  const gring2 = new THREE.Mesh(new THREE.TorusGeometry(.5, .01, 6, 64), glowMat(C.vio, 1.2)); gring2.rotation.set(.5, 0, .8); globe.add(gring2);
  const sats = []; for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), glowMat(C.cy, 1.6)); globe.add(m); sats.push(m); }
  const wave = new THREE.Mesh(new THREE.RingGeometry(.4, .42, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.mag).multiplyScalar(1.4), transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide })); globe.add(wave);
  // unidades
  const items = [];
  units.forEach((u, i) => {
    const y = -H / 2 + pad + uH * (n - 1 - i) + uH / 2;
    const tex = frontTexture(u.label, u.sub, i, u.tone || C.mag, false), texHot = frontTexture(u.label, u.sub, i, u.tone || C.mag, true);
    const fm = new THREE.MeshStandardMaterial({ color: 0x2a1c44, roughness: .4, metalness: .6, map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .55 });
    const mats = [metal, metal, metal, metal, fm, metal];
    const m = new THREE.Mesh(new THREE.BoxGeometry(W - .18, uH - .05, D - .25), mats); m.position.set(0, y, 0); m.userData.i = i; rack.add(m);
    const leds = [C.cy, 0x6d5f8a, 0x6d5f8a].map((col, k) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.045, .045, .012), glowMat(col, 2)); l.position.set(W / 2 - .3 + k * .075 - .1, y + .1, (D - .25) / 2 + .008); rack.add(l); return { m: l, base: new THREE.Color(col), ph: Math.random() * 6, f: 1.5 + Math.random() * 4 }; });
    const port = new THREE.Mesh(new THREE.BoxGeometry(.06, .05, .03), glowMat(0x6d5f8a, .8)); port.position.set(W / 2 - .2, y - .08, (D - .25) / 2 + .02); rack.add(port);
    const px = W / 2 - .2, pz = (D - .25) / 2 + .03;
    const side = i % 2 ? 1 : 1;
    const { curve, mesh } = cable([new THREE.Vector3(px, y - .08, pz), new THREE.Vector3(px + .22, y - .1, pz + .3), new THREE.Vector3(px + .6 + (i % 3) * .08, y - .5, pz + .55), new THREE.Vector3(1.42 + i * .095, -H / 2 - .12, .78), new THREE.Vector3(1.42 + i * .095, SW.y + .09, SW.z)], 0x5b4a8a);
    rack.add(mesh);
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), glowMat(0xb9a8e6, 1.0)); rack.add(pulse);
    items.push({ mesh: m, fm, tex, texHot, leds, curve, pulse, off: Math.random(), speed: .12 + Math.random() * .1, y, hot: 0, tgtHot: 0, baseY: y });
  });
  // suelo, haz, polvo
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), gridMat()); floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - .32; scene.add(floor);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 8, 40, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(C.vio) } }, vertexShader: 'varying float y; void main(){ y = uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying float y; uniform vec3 c; void main(){ float f = pow(sin(y * 3.14159), 1.6); gl_FragColor = vec4(c * f * .09, 1.0); }' }));
  beam.position.set(0, H / 2 + 3.9, 0); scene.add(beam);
  const motes = dust(); scene.add(motes);

  // estado
  const api = { R, scene, cam, rack, items, H, hover: -1, px: 0, py: 0, yaw0: -.42, ready: false };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9);
  let hoverCb = onHover, active = true;
  api.setPointer = (x, y) => { api.px = x; api.py = y; };
  api.pointerMove = (cx, cy, rect) => { ndc.set((cx - rect.left) / rect.width * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1); api.pointer = [cx - rect.left, cy - rect.top]; };
  api.pointerLeave = () => { ndc.set(9, 9); };
  api.hitAt = () => { if (ndc.x > 5) return -1; ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(items.map(i => i.mesh), false); return h.length ? h[0].object.userData.i : -1; };
  api.setActive = v => { active = v; };
  api.resize = (w, h) => {
    R.resize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    const narrow = w / h < .9;
    api.narrow = narrow;
    cam.position.z = narrow ? 15.8 : 12.2;
    // desplazamiento del rack a la derecha en escritorio
    rack.userData.cx = narrow ? -.75 : 1.7; rack.userData.cy = narrow ? .15 : .6;
    rack.userData.s = narrow ? .9 : .92;
  };
  api.intro = (gsap) => {
    rack.userData.tilt = 1;
    items.forEach((it, i) => {
      const dir = i % 2 ? 1 : -1;
      it.mesh.position.x = dir * 6; it.mesh.rotation.y = dir * .8; it.mesh.visible = true;
      gsap.to(it.mesh.position, { x: 0, duration: 1.1, ease: 'power4.out', delay: .25 + i * .09 });
      gsap.to(it.mesh.rotation, { y: 0, duration: 1.3, ease: 'back.out(1.4)', delay: .25 + i * .09 });
      it.leds.forEach(l => { l.k = 0; gsap.to(l, { k: 1, duration: .4, delay: 1 + i * .09 }); });
    });
    gsap.from(outline.material, { opacity: 0, duration: 1.6, delay: .3 });
    gsap.from(cam.position, { z: cam.position.z + 5, duration: 2.2, ease: 'power3.out' });
    api.ready = true;
  };
  items.forEach(it => it.leds.forEach(l => l.k = 1));
  api.render = (t, dt) => {
    if (!active) return;
    // paralaje
    const ty = api.yaw0 + api.px * .55, tx = api.py * .14;
    rack.rotation.y += (ty - rack.rotation.y) * .06; rack.rotation.x += (tx - rack.rotation.x) * .06;
    rack.position.x += ((rack.userData.cx || 0) - rack.position.x) * .1; rack.position.y += ((rack.userData.cy || 0) + (api.sp || 0) * 1.4 - rack.position.y) * .1; rack.rotation.y += (api.sp || 0) * .02;
    const s = rack.userData.s || 1; rack.scale.setScalar(rack.scale.x + (s - rack.scale.x) * .1);
    floor.material.uniforms.t.value = t; floor.position.x = rack.position.x; beam.position.x = rack.position.x;
    motes.rotation.y = t * .02; motes.position.y = Math.sin(t * .3) * .1;
    // hover por raycast
    ray.setFromCamera(ndc, cam);
    const hit = ndc.x > 5 ? [] : ray.intersectObjects(items.map(i => i.mesh), false);
    const hi = hit.length ? hit[0].object.userData.i : -1;
    if (hi !== api.hover) { api.hover = hi; hoverCb && hoverCb(hi, api.pointer); canvas.style.cursor = hi >= 0 ? 'pointer' : ''; }
    items.forEach((it, i) => {
      it.tgtHot = i === api.hover ? 1 : 0; it.hot += (it.tgtHot - it.hot) * .14;
      const hot = it.hot > .5;
      if (it.fm.map !== (hot ? it.texHot : it.tex)) { it.fm.map = it.fm.emissiveMap = hot ? it.texHot : it.tex; it.fm.needsUpdate = true; }
      it.fm.emissiveIntensity = .42 + it.hot * .9;
      it.mesh.position.z = it.hot * .22;
      it.leds.forEach(l => { const k = (l.k ?? 1) * (.7 + .3 * Math.sin(t * l.f + l.ph)) * (1 + it.hot * 1.5); l.m.material.color.copy(l.base).multiplyScalar(k * (l.base.getHex() === C.cy ? 1.5 : .9) * (1 + it.hot * 1.2)); });
      const f = (t * it.speed * .8 + it.off) % 1; const seg = f < .55 ? it.curve.getPoint(f / .55) : trunk.curve.getPoint((f - .55) / .45);
      it.pulse.position.copy(seg); it.pulse.visible = api.ready; it.pulse.scale.setScalar(.5 + Math.sin(f * Math.PI) * .6 + (it.hot * .6));
      if (f > .985 && !it.arrived) { it.arrived = true; api.arrive = Math.min(.5, (api.arrive || 0) + .22); } if (f < .5) it.arrived = false;
    });
    globe.rotation.y = t * .5; gring.rotation.z = t * .6; gring2.rotation.y = t * -.7; api.arrive = Math.max(0, (api.arrive || 0) - .006);
    gwire.material.color.set(C.vio).lerp(new THREE.Color(C.mag), Math.min(1, api.arrive * 1.6)).multiplyScalar(1.15 + api.arrive * .5);
    wave.scale.setScalar(1 + (.5 - api.arrive) * .8); wave.material.opacity = api.arrive * .35; wave.rotation.x = Math.PI / 2 - .3;
    sats.forEach((m, k) => { const a = t * (.9 + k * .3) + k * 2.1; m.position.set(Math.cos(a) * .62, Math.sin(a * 1.3) * .25, Math.sin(a) * .62); });
    swLeds.forEach((l, k) => l.material.color.copy(new THREE.Color(C.cy)).multiplyScalar(.55 + .35 * Math.sin(t * 1.3 + k * 1.1)));
    l1.intensity = 20 + Math.sin(t * .9) * 2;
    R.render(scene, cam);
  };
  const v = new THREE.Vector3();
  api.projectNode = (id, w, h) => { const o = id === 'sw' ? sw : globe; o.getWorldPosition(v); v.project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
  // proyecta el centro de una unidad a píxeles
  api.project = (i, w, h) => { items[i].mesh.getWorldPosition(v); v.project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
  return api;
}

/* ============================================================
   DATACENTER (infraestructura): del commit al datacenter
   ============================================================ */
function codeTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d');
  x.fillStyle = '#0b0714'; x.fillRect(0, 0, 512, 320);
  const cols = ['#c26fd4', '#7d6bc9', '#5fc4b0', '#f3ecff', '#d4a762']; let y = 26;
  for (let i = 0; i < 12; i++) { let xx = 24 + (i % 3) * 26; const parts = 2 + (i * 7) % 4; for (let p = 0; p < parts; p++) { const w = 30 + ((i * 37 + p * 53) % 90); x.fillStyle = cols[(i + p * 2) % 5]; x.globalAlpha = .85; x.fillRect(xx, y, w, 9); xx += w + 10; } y += 24; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createDatacenter(canvas, { bloom = true, mobile = false } = {}) {
  const R = makeRenderer(canvas, { bloom, strength: mobile ? .35 : .5 });
  if (!R) return null;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(C.bg); scene.environment = R.env; scene.environmentIntensity = .12; scene.fog = new THREE.FogExp2(C.bg, .035);
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 80); R.setup(scene, cam);
  scene.add(new THREE.AmbientLight(0x6b4cc2, .6));
  const lA = new THREE.PointLight(0xc9bbea, 22, 18, 1.5); lA.position.set(-2, 3, 5); scene.add(lA);
  const lB = new THREE.PointLight(C.vio, 18, 18, 1.5); lB.position.set(4, 2, 4); scene.add(lB);
  const metal = new THREE.MeshStandardMaterial({ color: 0x1a0f2e, roughness: .45, metalness: .75 });
  const nodes = {};
  const reg = (id, obj, x, y, z = 0) => { obj.position.set(x, y, z); scene.add(obj); nodes[id] = { obj, x, y, z, on: 0, tgt: 0, glows: [] }; return obj; };
  const glowBox = (w, h, d, col, op = .8) => neonEdges(new THREE.BoxGeometry(w, h, d), col, op);

  // código (monitor)
  const dev = new THREE.Group();
  const scr = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, .08), [metal, metal, metal, metal, new THREE.MeshBasicMaterial({ map: codeTexture(), toneMapped: false }), metal]); dev.add(scr);
  dev.add(glowBox(2.3, 1.5, .12, C.vio, .9));
  const stand = new THREE.Mesh(new THREE.BoxGeometry(.18, .5, .1), metal); stand.position.y = -.95; dev.add(stand);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1, .06, .5), metal); base.position.y = -1.2; dev.add(base);
  reg('dev', dev, -9, .25, 0); nodes.dev.glows = [dev.children[1]];
  // GitHub: anillo + núcleo
  const git = new THREE.Group();
  git.add(new THREE.Mesh(new THREE.TorusGeometry(.55, .1, 16, 48), new THREE.MeshStandardMaterial({ color: 0x1a0f2e, metalness: .8, roughness: .3, emissive: C.vio, emissiveIntensity: .5 })));
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(.28), glowMat(C.vio, 2)); git.add(core); git.userData.core = core;
  reg('git', git, -6.2, .25, 0); nodes.git.glows = [core];
  // Docker: contenedores apilados
  const dk = new THREE.Group();
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.42, .3, .5), new THREE.MeshStandardMaterial({ color: 0x1a0f2e, metalness: .6, roughness: .4, emissive: C.vio, emissiveIntensity: .3 })); b.position.set(-.45 + (i % 3) * .46, -.17 + Math.floor(i / 3) * .36, 0); dk.add(b); const e = neonEdges(new THREE.BoxGeometry(.42, .3, .5), C.vio, .9); e.position.copy(b.position); dk.add(e); nodes.__dk = nodes.__dk || []; nodes.__dk.push(e); }
  reg('img', dk, -3.4, .25, 0); nodes.img.glows = nodes.__dk;
  // Rack vCenter: 3 hosts ESXi + VM
  const rk = new THREE.Group();
  const hostMats = [];
  [['esxi-01', 1], ['esxi-02', 0], ['esxi-03', 1]].forEach(([nm, dim], i) => {
    const tex = frontTexture(nm, i === 1 ? 'app-vm · ubuntu 22.04' : 'vm · vm · vm', i, i === 1 ? C.mag : C.vio, i === 1);
    const fm = new THREE.MeshStandardMaterial({ color: 0x2a1c44, roughness: .4, metalness: .6, map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .5 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.3, .62, 1.2), [metal, metal, metal, metal, fm, metal]); m.position.y = (1 - i) * .72; rk.add(m); hostMats.push(fm);
    [C.cy, 0x6d5f8a].forEach((col, k) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, .02), glowMat(col, 1.3)); l.position.set(.9 + k * .12, m.position.y + .18, .61); rk.add(l); });
  });
  rk.add(glowBox(2.6, 2.6, 1.4, C.vio, .85));
  reg('rack', rk, 0, .1, 0); nodes.rack.glows = [rk.children[rk.children.length - 1]]; nodes.rack.hostMats = hostMats;
  // usuarios (globo wire)
  const us = new THREE.Group();
  us.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.7, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.vio).multiplyScalar(1.3), wireframe: true, toneMapped: false })));
  us.add(new THREE.Mesh(new THREE.SphereGeometry(.18, 16, 12), glowMat(C.mag, 1.8)));
  reg('users', us, 6.4, 1.5, 0); nodes.users.glows = [us.children[0]];
  // Veeam: tambor
  const vm = new THREE.Group();
  vm.add(new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .8, 32), new THREE.MeshStandardMaterial({ color: 0x1a0f2e, metalness: .7, roughness: .35, emissive: C.vio, emissiveIntensity: .25 })));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.61, .025, 8, 64), glowMat(C.vio, 1.8)); ring.rotation.x = Math.PI / 2; ring.position.y = .2; vm.add(ring); const ring2 = ring.clone(); ring2.position.y = -.2; vm.add(ring2);
  reg('veeam', vm, 6.4, -.2, 0); nodes.veeam.glows = [ring, ring2];
  // réplica local
  const rp = new THREE.Group();
  rp.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, .6, .8), metal)); rp.add(glowBox(1.15, .65, .85, C.vio, .9));
  reg('rep', rp, 6.4, -1.8, 0); nodes.rep.glows = [rp.children[1]];

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), gridMat()); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2.6, 0); scene.add(floor);
  const motes = dust(300, [30, 7, 8]); scene.add(motes);

  // enlaces
  const L = [
    ['dev', 'git', [-7.8, .25, 0], [-6.9, .25, 0], 'vio'], ['git', 'img', [-5.6, .25, 0], [-4.4, .25, 0], 'vio'],
    ['img', 'rack', [-2.7, .4, 0], [-1.35, .1, .3], 'vio'], ['rack', 'users', [1.35, 1.0, .2], [5.6, 1.5, 0], 'vio'],
    ['rack', 'veeam', [1.35, .1, .4], [5.7, -.2, 0], 'vio'], ['veeam', 'rep', [6.4, -.7, 0], [6.4, -1.4, 0], 'vio']
  ].map(([a, b, p0, p1, col], i) => {
    const A = new THREE.Vector3(...p0), B = new THREE.Vector3(...p1), mid = A.clone().lerp(B, .5); mid.z += .9; mid.y += (i === 3 ? .8 : i === 4 ? -.1 : .3);
    const { curve, mesh } = cable([A, mid, B], C[col], .022); scene.add(mesh);
    const pk = [0, 1, 2].map(() => { const p = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), glowMat(C.mag, 2.2)); scene.add(p); return p; });
    return { curve, mesh, pk, on: 0, tgt: 0, col: C[col] };
  });

  const api = { R, scene, cam, nodes, links: L, camX: -7.4, tgtX: -7.4, tgtY: .5, tgtZ: 12, camZ: 12, px: 0, py: 0, step: 0 };
  const ACT = [
    { n: ['dev'], l: [], x: -8, z: 8.6, y: .3 }, { n: ['dev', 'git', 'img'], l: [0, 1], x: -6.2, z: 11, y: .4 }, { n: ['img', 'rack'], l: [2], x: -2.3, z: 10, y: .4 },
    { n: ['rack'], l: [], x: 0, z: 8, y: .3 }, { n: ['rack', 'users'], l: [3], x: 3.4, z: 10.5, y: .8 }, { n: ['rack', 'veeam'], l: [4], x: 3.6, z: 10.5, y: .3 }, { n: ['veeam', 'rep'], l: [5], x: 6.3, z: 9, y: -.6 }
  ];
  api.setStep = i => {
    api.step = i; const a = ACT[i]; api.tgtX = a.x; api.tgtZ = a.z; api.tgtY = a.y;
    Object.entries(nodes).forEach(([id, n]) => { if (id.startsWith('__')) return; n.tgt = a.n.includes(id) ? 1 : 0; });
    L.forEach((l, k) => l.tgt = a.l.includes(k) ? 1 : 0);
    nodes.rack.hostMats.forEach((m, k) => { m.emissiveIntensity = (i === 2 || i === 3 || i === 4 || i === 5) && k === 1 ? 1.3 : .5; });
  };
  api.setPointer = (x, y) => { api.px = x; api.py = y; };
  api.resize = (w, h) => { R.resize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); api.narrow = w / h < .95; };
  const v = new THREE.Vector3();
  api.project = (id, w, h, dy = 0) => { const n = nodes[id]; v.set(n.x, n.y + dy, n.z).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, v.z]; };
  let vis = true; api.setActive = a => vis = a;
  api.render = (t) => {
    if (!vis) return;
    const k = api.narrow ? 1.4 : 1.08;
    api.camX += (api.tgtX - api.camX) * .045; api.camZ += (api.tgtZ * k - api.camZ) * .045;
    cam.position.set(api.camX + api.px * .8, api.tgtY + .6 + api.py * -.4, api.camZ); cam.lookAt(api.camX + api.px * .3, api.tgtY - .1, 0);
    Object.entries(nodes).forEach(([id, n]) => {
      if (id.startsWith('__')) return;
      n.on += (n.tgt - n.on) * .1;
      n.glows.forEach(g => { const m = g.material; if (m.opacity !== undefined && m.isLineBasicMaterial) m.opacity = .25 + n.on * .75; else if (m.color) m.color.setScalar(.35 + n.on * 1); });
      n.obj.scale.setScalar(.92 + n.on * .08);
    });
    nodes.git.obj.rotation.y = t * .8; nodes.git.obj.userData.core && (nodes.git.obj.userData.core.rotation.x = t);
    nodes.users.obj.rotation.y = t * .3; nodes.veeam.obj.rotation.y = t * .4;
    L.forEach(l => {
      l.on += (l.tgt - l.on) * .08;
      l.mesh.material.color.set(l.on > .5 ? C.mag : l.col).multiplyScalar(.22 + l.on * 1.1);
      l.pk.forEach((p, j) => { const f = (t * .55 + j / 3) % 1; p.position.copy(l.curve.getPoint(f)); p.visible = l.on > .05; p.scale.setScalar(Math.sin(f * Math.PI) * l.on * 1.3 + .001); });
    });
    floor.material.uniforms.t.value = t; floor.position.x = cam.position.x;
    motes.position.x = cam.position.x;
    R.render(scene, cam);
  };
  api.setStep(0);
  return api;
}
