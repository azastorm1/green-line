// GREEN LINE — 3D: витрина первого экрана и комната «Станция с Алисой» (модуль; three.js 0.187 — importmap в new/index.html).
// Всё на сцене — реалистичные модели:
//  • iPhone, AirPods, повербанк, наушники, колонка, зарядка, часы и мышь — assets/3d/*.glb
//    (Sketchfab, CC BY 4.0, авторы указаны в подвале; сжаты, у часов и колонки свои «живые» экраны);
//  • мебель, растения, паркет, штукатурка и ткани комнаты — assets/3d/room/ (Poly Haven, CC0).
// Остальной сайт (каталог, корзина, тексты) — assets/gl.js; он отдаёт нужное через window.GL.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

THREE.Cache.enabled = true;   // iPhone, колонка и наушники нужны и витрине, и комнате — скачиваются один раз

const G = window.GL;
const { $, $$, S, t, isMob } = G;
const PI = Math.PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const deg = (d) => d * PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (x, a, b) => clamp01((x - a) / (b - a));
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const easeBack = (x) => { const c = 1.3; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const GLB = new URL('3d/', import.meta.url);
const darkQ = matchMedia('(prefers-color-scheme: dark)');

// ---------- общее ----------
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.redraw = (...a) => { g.clearRect(0, 0, w, h); draw(g, w, h, ...a); tex.needsUpdate = true; };
  tex.redraw();
  return tex;
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function shadows(o, cast = true) { o.traverse((m) => { if (m.isMesh) { m.castShadow = cast && !m.material.transparent; m.receiveShadow = true; } }); return o; }

// мягкое пятно тени — там, где вещь касается подиума
let blobTex;
function blob(op = 0.55) {
  blobTex ??= canvasTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(0,0,0,.65)'); gr.addColorStop(0.45, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: op, toneMapped: false }));
  m.rotation.x = -PI / 2; m.renderOrder = 1;
  return m;
}

// вписать модель: наибольшая сторона = size, низ — на y = 0, центр — на вертикальной оси
function fit(obj, size) {
  const holder = new THREE.Group(); holder.add(obj);
  obj.updateMatrixWorld(true);
  const s = new THREE.Box3().setFromObject(obj, true).getSize(V());
  obj.scale.multiplyScalar(size / Math.max(s.x, s.y, s.z));
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj, true), c = b.getCenter(V());
  obj.position.x -= c.x; obj.position.z -= c.z; obj.position.y -= b.min.y;
  return holder;
}

function mkRenderer(cv) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, isMob ? 1.6 : 2));
  r.setClearColor(0x000000, 0);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  return r;
}
const studioEnv = new WeakMap();
function envFor(r) {
  if (!studioEnv.has(r)) { const pm = new THREE.PMREMGenerator(r); studioEnv.set(r, pm.fromScene(new RoomEnvironment(), 0.04).texture); pm.dispose(); }
  return studioEnv.get(r);
}

// жесты: перетаскивание, щипок, тап, колесо
function Gest(el, o) {
  const pts = new Map(); let sx = 0, sy = 0, st = 0, moved = false, pinch = 0; const all = () => [...pts.values()];
  el.addEventListener('pointerdown', (e) => { if (el.setPointerCapture) el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { sx = e.clientX; sy = e.clientY; st = performance.now(); moved = false; o.down && o.down(e); } else if (pts.size === 2) { const [a, b] = all(); pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  el.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) { o.hover && o.hover(e); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { const [a, b] = all(); const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) o.zoom && o.zoom(pinch / d); pinch = d; moved = true; return; }
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) moved = true; o.drag && o.drag(dx, dy, e);
  });
  const up = (e) => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size === 0) { if (!moved && performance.now() - st < 450 && e.type === 'pointerup') o.tap && o.tap(e); o.up && o.up(e); } pinch = 0; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  if (o.wheel) el.addEventListener('wheel', (e) => { if (o.wheel(e)) e.preventDefault(); }, { passive: false });
}
function ndc(e, el) { const r = el.getBoundingClientRect(); return new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); }
function pickRoot(hit, list) { let o = hit; while (o && !list.includes(o)) o = o.parent; return o; }
// анимация идёт, только пока сцена видна на экране и вкладка открыта
function visLoop(el, fn) {
  let on = false, raf = 0, last = performance.now();
  const io = new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { rootMargin: '100px' }); io.observe(el);
  function tick(now) { if (!on || document.hidden) { raf = 0; return; } const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, now / 1000); raf = requestAnimationFrame(tick); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } });
}

// ================= ВЕЩИ ДЛЯ ВИТРИНЫ =================
// --- iPhone 15 Pro (модель в мм, экран смотрит на +z, передняя плоскость — z ≈ 0) ---
const PH = { screenW: 6.62, screenH: 14.26 };
function lockScreen() {
  const now = new Date();
  const time = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  return canvasTexture(512, 1104, (g, w, h) => {
    g.save(); rrect(g, 0, 0, w, h, w * 0.13); g.clip();
    const bg = g.createLinearGradient(0, 0, w * 0.4, h);
    bg.addColorStop(0, '#0d2a21'); bg.addColorStop(0.55, '#0b6b4a'); bg.addColorStop(1, '#0a1512');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.save(); g.filter = 'blur(60px)';
    [['#22e09a', 0.25, 0.78, 190, 0.55], ['#0f8a5f', 0.85, 0.45, 210, 0.7], ['#b7ffd9', 0.62, 0.95, 140, 0.35]].forEach(([c, x, y, r, a]) => {
      g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(w * x, h * y, r, 0, 2 * PI); g.fill();
    });
    g.restore();
    // фирменная «волна» GREEN LINE
    g.save(); g.translate(w / 2, h * 0.66); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 22; g.shadowColor = 'rgba(34,224,154,.8)'; g.shadowBlur = 30;
    g.beginPath(); g.moveTo(-170, 60); g.bezierCurveTo(-60, 60, -50, -70, 40, -70); g.bezierCurveTo(110, -70, 120, 10, 170, -20); g.stroke();
    g.restore();
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = '500 30px Manrope, system-ui, Arial'; g.globalAlpha = 0.85; g.fillText(date, w / 2, 200); g.globalAlpha = 1;
    g.font = '600 150px Manrope, system-ui, Arial'; g.fillText(time, w / 2, 345);
    g.font = '700 40px Unbounded, Manrope, system-ui, Arial'; g.fillText(G.SHOP.name, w / 2, h * 0.84);
    g.fillStyle = '#000'; rrect(g, w * 0.36, w * 0.035, w * 0.28, w * 0.082, w * 0.041); g.fill();
    g.restore();
  });
}
function buildPhone(src) {
  const ph = new THREE.Group();
  const p = src.clone(true); p.scale.setScalar(0.1); ph.add(p);   // мм → см
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(PH.screenW, PH.screenH), new THREE.MeshBasicMaterial({ map: lockScreen(), alphaTest: 0.5, toneMapped: false }));
  scr.position.z = 0.012; ph.add(scr);
  // прозрачная акриловая подставка: телефон откинут назад на 14° и опирается на заднюю пластину
  const acr = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.06, transparent: true, opacity: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2, depthWrite: false });
  const tilt = new THREE.Group(); tilt.position.set(0, 0.8, 2.35); tilt.rotation.x = deg(-14);
  ph.position.set(0, 7.3, 0); tilt.add(ph);
  const back = new THREE.Mesh(new THREE.BoxGeometry(6.4, 9.5, 0.45), acr); back.position.set(0, 4.75, -0.97); tilt.add(back);
  const base = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.5, 4.4), acr); base.position.set(0, 0.25, 0.6);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.9, 0.4), acr); lip.position.set(0, 0.7, 2.6);
  const g = new THREE.Group(); g.add(tilt, base, lip);
  return g;
}

// --- AirPods Pro: кейс закрыт; когда вещь выбрана — крышка открывается и наушники выходят ---
function buildBuds(gltf) {
  const scene = gltf.scene;
  scene.updateMatrixWorld(true);
  const dep = (i) => gltf.parser.getDependency('node', i);
  return Promise.all([54, 4, 15].map(dep)).then(([lid, budR, budL]) => {
    scene.attach(budR); scene.attach(budL);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.0034, -0.0084); scene.add(hinge); hinge.updateMatrixWorld(true); hinge.attach(lid);
    const buds = [budR, budL].map((b, i) => {
      const s = i ? -1 : 1;
      const out = { p: b.position.clone(), q: b.quaternion.clone() };
      const c = V(s * 0.0146, 0.0286, 0.0072);
      const rq = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), s * deg(-30));
      const inside = { p: out.p.clone().sub(c).applyQuaternion(rq).add(c).add(V(s * 0.002, -0.030, -0.008)), q: out.q.clone().premultiply(rq) };
      const lifted = { p: inside.p.clone().add(V(0, 0.032, 0)), q: inside.q };
      const fly = { p: out.p.clone().add(V(s * 0.007, 0.012, 0.004)), q: out.q.clone().premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * -0.35, s * -0.12))) };
      return { b, inside, lifted, fly };
    });
    const qa = new THREE.Quaternion();
    const pose = (k) => {
      hinge.rotation.x = deg(111) * (1 - easeBack(seg(k, 0, 0.45)));
      buds.forEach(({ b, inside, lifted, fly }, i) => {
        const u = ease(seg(k, 0.35 + i * 0.05, 0.65 + i * 0.05)), f = ease(seg(k, 0.65 + i * 0.05, 1));
        if (f <= 0) { b.position.lerpVectors(inside.p, lifted.p, u); b.quaternion.copy(inside.q); }
        else { b.position.lerpVectors(lifted.p, fly.p, f); qa.slerpQuaternions(lifted.q, fly.q, f); b.quaternion.copy(qa); }
      });
    };
    pose(0);
    const g = new THREE.Group(); g.add(scene); g.userData.pose = pose;
    return g;
  });
}

// витрина: первые четыре вещи — «остановки» при прокрутке (сцены 1–4 с текстом, категории — GL.HERO_CATS)
// at — место подиума, h/r — высота и радиус подиума, size — размер вещи, ry — разворот
const HERO_OBJ = [
  { key: 'phone', cat: 'Чехлы и стёкла', at: [-0.3, 0.9], h: 0.75, r: 0.78, size: 1.75, ry: -0.3 },
  { key: 'over', cat: 'Наушники', at: [2.7, -1.1], h: 1.35, r: 0.98, size: 1.75, ry: -0.35 },
  { key: 'speaker', cat: 'Колонки', at: [-3.2, -1.0], h: 1.05, r: 0.85, size: 1.3, ry: 0.3 },
  { key: 'charger', cat: 'Зарядки и кабели', at: [4.2, 1.4], h: 0.5, r: 0.85, size: 1.45, ry: -0.5 },
  { key: 'buds', cat: 'Наушники', at: [1.45, 2.5], h: 0.3, r: 0.58, size: 0.78, ry: -0.45 },
  { key: 'mouse', cat: 'Мыши и клавиатуры', at: [-2.0, 2.3], h: 0.26, r: 0.66, size: 1.05, ry: 0.7 },
  { key: 'watch', cat: 'Часы и браслеты', at: [-4.9, 1.3], h: 0.62, r: 0.64, size: 1.0, ry: 0.55 },
  { key: 'power', cat: 'Повербанки', at: [6.0, -1.5], h: 0.85, r: 0.62, size: 1.05, ry: -0.6 },
];
// --- «живые» экраны: время на часах и на колонке настоящее, обновляется раз в минуту ---
// (холсты рисуются как обычно: у этих моделей UV перевёрнуты, и flipY = true по умолчанию это компенсирует)
const live = []; let liveMin = -1;
function liveTex(w, h, draw) { const tx = canvasTexture(w, h, draw); live.push(tx); return tx; }
setInterval(() => { const m = new Date().getMinutes(); if (m !== liveMin) { liveMin = m; live.forEach((tx) => tx.redraw()); } }, 5000);
const hhmm = () => new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
// циферблат смарт-часов (пропорции экрана ≈ 0.83)
function watchFace() {
  return liveTex(416, 500, (g, w) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, 500);
    g.fillStyle = '#22e09a'; g.font = '600 34px Manrope, system-ui, Arial'; g.textAlign = 'left';
    g.fillText(new Date().toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric' }).toUpperCase(), 44, 84);
    g.fillStyle = '#fff'; g.font = '600 138px Manrope, system-ui, Arial'; g.textAlign = 'center'; g.fillText(hhmm(), w / 2, 252);
    const ring = (cx, cy, r, col, frac) => {
      g.lineWidth = 15; g.lineCap = 'round';
      g.strokeStyle = col + '40'; g.beginPath(); g.arc(cx, cy, r, 0, 2 * PI); g.stroke();
      g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, r, -PI / 2, -PI / 2 + 2 * PI * frac); g.stroke();
    };
    ring(112, 372, 52, '#ff375f', 0.72); ring(112, 372, 32, '#a6ff00', 0.55);
    g.textAlign = 'left'; g.fillStyle = '#ff375f'; g.font = '600 32px Manrope, system-ui, Arial'; g.fillText('♥ 72', 202, 362);
    g.fillStyle = '#8fa39b'; g.font = '700 21px Unbounded, Manrope, system-ui, Arial'; g.fillText(G.SHOP.name, 202, 400);
  });
}
// цифры часов сквозь ткань колонки — семисегментные, как у настоящего светодиодного табло
const SEG7 = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
let spkClock;
function speakerClock() {
  return spkClock ??= liveTex(1024, 1024, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = '#eef3ff'; g.shadowColor = 'rgba(190,210,255,.9)'; g.shadowBlur = 10;
    const dw = 36, dh = 96, th = 9, gap = 11, colon = 20, y = 494 - dh / 2;   // место цифр на развёртке ткани — спереди
    let x = 520 - (dw * 4 + gap * 2 + colon) / 2;
    [...hhmm().replace(':', '')].forEach((ch, i) => {
      const on = SEG7[+ch] || '', hh = dh / 2;
      const hz = (yy) => g.fillRect(x + th * 0.7, yy - th / 2, dw - th * 1.4, th);
      const vt = (xx, yy) => g.fillRect(xx - th / 2, yy + th * 0.7, th, hh - th * 1.4);
      if (on.includes('a')) hz(y); if (on.includes('g')) hz(y + hh); if (on.includes('d')) hz(y + dh);
      if (on.includes('f')) vt(x, y); if (on.includes('b')) vt(x + dw, y); if (on.includes('e')) vt(x, y + hh); if (on.includes('c')) vt(x + dw, y + hh);
      x += dw + gap;
      if (i === 1) { const cx = x - gap / 2 + colon / 2; g.beginPath(); g.arc(cx, y + dh * 0.32, 5.5, 0, 2 * PI); g.arc(cx, y + dh * 0.68, 5.5, 0, 2 * PI); g.fill(); x += colon; }
    });
  });
}
// колонка: часы на ткани, кольцо подсветки — фиолетовое, как у Алисы
function prepSpeaker(scene) {
  scene.traverse((m) => {
    if (!m.isMesh) return; const mt = m.material;
    if (mt.name === 'cloth') { mt.emissiveMap = speakerClock(); mt.emissive.set(0xffffff); mt.emissiveIntensity = 0.9; mt.needsUpdate = true; }
    if (mt.name === 'ring') { mt.map = null; mt.emissiveMap = null; mt.color.set(0x8f73ff); mt.emissive.set(0x8f73ff); mt.emissiveIntensity = 1.4; mt.needsUpdate = true; scene.userData.ring = mt; }
  });
  return scene;
}
// часы: на чёрном стекле светится наш циферблат
function prepWatch(scene) {
  scene.traverse((m) => {
    if (m.isMesh && m.material.name === 'screen') { const mt = m.material; mt.map = null; mt.color.set(0x000000); mt.emissiveMap = watchFace(); mt.emissive.set(0xffffff); mt.emissiveIntensity = 1.25; mt.needsUpdate = true; }
  });
  return scene;
}
// зарядка лежит на боку штырями вбок (на штырях она бы не устояла); мышь — графитовая, чтобы не терялась на тёмном подиуме
const prepCharger = (scene) => { scene.rotation.z = PI / 2; return scene; };
const prepMouse = (scene) => { scene.traverse((m) => { if (m.isMesh) { m.material.color.set(0x2c2e31); m.material.roughness = 0.42; } }); return scene; };
// файлы моделей (assets/3d) и подготовка; iPhone, AirPods и повербанк грузятся отдельно — у них своя сборка
const ITEMS = {
  over: ['headphones.glb'],
  speaker: ['speaker.glb', prepSpeaker],
  charger: ['charger.glb', prepCharger],
  mouse: ['mouse.glb', prepMouse],
  watch: ['watch.glb', prepWatch],
};

// подиум: цилиндр со скруглённой кромкой и чуть утопленной площадкой сверху
function stoneTex() {
  return canvasTexture(256, 256, (g, w, h) => {
    const d = g.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) { const v = 118 + Math.random() * 20 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
  });
}
const POD = {};
function podMats() {
  if (!POD.side) {
    const bump = stoneTex(); bump.colorSpace = THREE.NoColorSpace; bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(6, 2);
    POD.side = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, bumpMap: bump, bumpScale: 0.4 });
    POD.top = new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    POD.ring = new THREE.MeshPhysicalMaterial({ color: 0x5d6663, metalness: 1, roughness: 0.55 });
  }
  const dark = darkQ.matches;
  POD.side.color.set(dark ? 0x232d2a : 0xd5dbd8);
  POD.top.color.set(dark ? 0x121916 : 0xcfd6d2);
  return POD;
}
function podium(r, h) {
  const m = podMats(), b = Math.min(0.06, h * 0.25), pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r, 0)];
  for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; pts.push(new THREE.Vector2(r - b + b * Math.cos(a), h - b + b * Math.sin(a))); }
  pts.push(new THREE.Vector2(0, h));
  const g = new THREE.Group();
  const side = new THREE.Mesh(new THREE.LatheGeometry(pts, 120), m.side); side.castShadow = side.receiveShadow = true; g.add(side);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r - b - 0.03, r - b - 0.03, 0.006, 96), m.top); top.position.y = h + 0.001; top.receiveShadow = true; g.add(top);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r - b - 0.03, 0.006, 8, 160), m.ring); ring.rotation.x = PI / 2; ring.position.y = h + 0.004; g.add(ring);
  return g;
}

// ================= ПЕРВЫЙ ЭКРАН =================
const FLOOR = -1.35;
function initHero() {
  const cv = $('#heroCv'), R = mkRenderer(cv), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  sc.environment = envFor(R); sc.environmentIntensity = 1;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 9, 6);
  key.castShadow = true; key.shadow.mapSize.set(isMob ? 2048 : 4096, isMob ? 2048 : 4096);
  Object.assign(key.shadow.camera, { left: -8.5, right: 8.5, top: 8.5, bottom: -8.5, near: 1, far: 30 });
  key.shadow.bias = -0.0003; key.shadow.normalBias = 0.015; key.shadow.radius = 3;
  const rim = new THREE.DirectionalLight(0xd9fff0, 0.9); rim.position.set(-6, 4, -7);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(-4, 2, 6);
  sc.add(key, rim, fill);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.2 })); floor.rotation.x = -PI / 2; floor.position.y = FLOOR; floor.receiveShadow = true; sc.add(floor);
  const ring = new THREE.Mesh(new THREE.RingGeometry(6.4, 6.43, 160), new THREE.MeshBasicMaterial({ color: 0x0b8a5e, transparent: true, opacity: 0.35 })); ring.rotation.x = -PI / 2; ring.position.y = FLOOR + 0.002; sc.add(ring);

  // подиумы ставим сразу, вещи появляются по мере загрузки
  const objs = HERO_OBJ.map((d, i) => {
    const h = new THREE.Group(); h.position.set(d.at[0], FLOOR, d.at[1]);
    h.add(podium(d.r, d.h));
    const turn = new THREE.Group(); turn.position.y = d.h; turn.rotation.y = d.ry; h.add(turn);
    const sh = blob(); sh.position.y = d.h + 0.006; h.add(sh);
    h.userData = { d, turn, sh, item: null, lift: 0, spin: 0, open: 0, manual: false, appear: 0, ph: i * 1.3 };
    sc.add(h); return h;
  });
  function place(i, obj) {
    const u = objs[i].userData, d = u.d;
    const it = fit(shadows(obj), d.size);
    const b = new THREE.Box3().setFromObject(it, true), s = b.getSize(V());
    u.sh.scale.set(Math.max(s.x, s.z) * 1.25, Math.max(s.x, s.z) * 1.25, 1);
    u.top = d.h + s.y * 0.5; u.item = it; u.appear = S.rm ? 1 : 0; it.scale.setScalar(S.rm ? 1 : 0.001);   // без анимации — сразу в полный размер
    u.turn.add(it);
  }
  const loader = new GLTFLoader();
  const load = (f) => loader.loadAsync(new URL(f, GLB).href);
  const idx = (k) => HERO_OBJ.findIndex((d) => d.key === k);
  load('iphone.glb').then((g) => place(idx('phone'), buildPhone(g.scene))).catch((e) => console.warn('iphone', e));
  Object.entries(ITEMS).forEach(([k, [f, prep]]) => load(f).then((g) => place(idx(k), prep ? prep(g.scene) : g.scene)).catch((e) => console.warn(k, e)));
  load('airpods.glb').then(buildBuds).then((g) => place(idx('buds'), g)).catch((e) => console.warn('airpods', e));
  load('powerbank.glb').then((g) => { const pb = g.scene; pb.rotation.y = PI; place(idx('power'), pb); }).catch((e) => console.warn('powerbank', e));

  // ключевые кадры камеры: общий план → 4 вещи → общий план сверху
  const K = [{ p: V(0.6, 2.1, 13), t: V(0.6, -0.4, 0) }];
  [0, 1, 2, 3].forEach((i) => {
    const d = HERO_OBJ[i], c = V(d.at[0], FLOOR + d.h + d.size * 0.45, d.at[1]), k = d.size / 1.6;
    K.push({ p: c.clone().add(V(1.1 * k, 0.9 * k, 5.4 * k)), t: c, focus: i });
  });
  K.push({ p: V(-1, 5, 11.5), t: V(0, -0.9, 0) });

  let yaw = 0, pitch = 0, zoom = 1, mx = 0, my = 0, drag = null, sel = null, prog = 0, stage = -1;
  const ray = new THREE.Raycaster();
  const hitObj = (e) => { ray.setFromCamera(ndc(e, cv), cam); const h = ray.intersectObjects(objs, true)[0]; return h ? pickRoot(h.object, objs) : null; };
  Gest(cv, {
    down: (e) => { drag = hitObj(e); },
    drag: (dx, dy) => { if (drag) drag.userData.turn.rotation.y += dx * 0.012; else { yaw += dx * 0.004; pitch = Math.max(-0.25, Math.min(0.35, pitch + dy * 0.002)); } },
    up: () => { drag = null; }, tap: (e) => select(hitObj(e)), zoom: (k) => { zoom = Math.max(0.55, Math.min(1.5, zoom * k)); },
    wheel: (e) => { if (!e.ctrlKey) return false; zoom = Math.max(0.55, Math.min(1.5, zoom * (1 + e.deltaY * 0.002))); return true; },
    hover: (e) => { cv.style.cursor = hitObj(e) ? 'pointer' : 'grab'; },
  });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; } }, { passive: true });
  $('#zIn').onclick = () => { zoom = Math.max(0.55, zoom * 0.85); }; $('#zOut').onclick = () => { zoom = Math.min(1.5, zoom * 1.18); };
  $('#selEx').hidden = true;   // «разобрать» было у игрушечных моделей; у настоящих — открывается кейс AirPods
  function select(o) { sel = o; const pn = $('#selPanel'); if (!o) { pn.classList.add('out'); return; } o.userData.spin = 1; renderSel(); pn.classList.remove('out'); }
  function renderSel() { if (!sel) return; const c = sel.userData.d.cat; $('#selName').textContent = G.catName(c); $('#selCount').textContent = G.itemsTxt(G.countIn(c)); $('#selGo').dataset.cat = c; }
  G.HERO.select = select; G.HERO.renderSel = renderSel;
  $('#selX').onclick = () => select(null);
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(cv); size();
  darkQ.addEventListener('change', () => { podMats(); floor.material.opacity = darkQ.matches ? 0.32 : 0.2; });
  floor.material.opacity = darkQ.matches ? 0.32 : 0.2;
  const hero = $('#hero'), stEls = $$('#stages .stage'), dots = $$('#prog i');
  function scrollProg() { const r = hero.getBoundingClientRect(), span = r.height - innerHeight; prog = Math.max(0, Math.min(1, -r.top / Math.max(1, span))); }
  addEventListener('scroll', scrollProg, { passive: true }); scrollProg();
  const cp = V(), ct = V(), tp = V(), tt = V(), shift = V(), off = V(), right = V(), UP = V(0, 1, 0); let first = true;
  visLoop(cv, (dt, time) => {
    const n = K.length - 1, f = prog * n, i = Math.min(n - 1, Math.floor(f)), lt = f - i;
    const hold = (x) => { const a = 0.22; return x < a ? 0 : x > 1 - a ? 1 : ease((x - a) / (1 - 2 * a)); }; const k = hold(lt);
    tp.copy(K[i].p).lerp(K[i + 1].p, k); tt.copy(K[i].t).lerp(K[i + 1].t, k);
    const port = cv.clientWidth < 760, wide = cv.clientWidth > 1000, s = Math.round(f);
    shift.set(0, 0, 0); if (port) shift.y = -0.75; else if (wide && s > 0 && s < n) shift.x = -1.0; else if (s === 0) shift.x = wide ? -2.6 : -1.8;
    if (port && s === 0) { tp.z += 5; shift.y = -1.3; }
    tt.add(shift);
    off.copy(tp).sub(tt).multiplyScalar(zoom * (port && s > 0 && s < n ? 1.25 : 1));
    off.applyAxisAngle(UP, yaw + (S.rm ? 0 : mx * 0.18));
    right.set(off.z, 0, -off.x).normalize(); off.applyAxisAngle(right, pitch + (S.rm ? 0 : my * 0.08)); tp.copy(tt).add(off);
    if (first) { cp.copy(tp); ct.copy(tt); first = false; }
    const a = S.rm ? 1 : Math.min(1, dt * 4); cp.lerp(tp, a); ct.lerp(tt, a); cam.position.copy(cp); cam.lookAt(ct);
    if (!drag) yaw *= Math.pow(0.2, dt);
    if (s !== stage) { stage = s; stEls.forEach((el, j) => el.classList.toggle('out', j !== s)); dots.forEach((d, j) => d.classList.toggle('on', j === s)); }
    objs.forEach((o, j) => {
      const u = o.userData, it = u.item; if (!it) return;
      if (u.appear < 1) { u.appear = Math.min(1, u.appear + dt * 1.6); it.scale.setScalar(Math.max(0.001, easeBack(u.appear))); }
      // выбранная или «в фокусе» вещь чуть приподнимается; кейс AirPods открывается
      const onStop = !!(K[s] && K[s].focus === j && Math.abs(f - s) < 0.3), focus = o === sel || onStop;
      u.lift += ((focus ? 1 : 0) - u.lift) * Math.min(1, dt * 4);
      it.position.y = u.lift * 0.12 + (S.rm ? 0 : Math.sin(time * 1.1 + u.ph) * 0.012 * u.lift);
      u.sh.material.opacity = 0.55 * (1 - u.lift * 0.45);
      const pose = it.children[0].userData.pose;
      if (pose) { u.open += ((focus ? 1 : 0) - u.open) * Math.min(1, dt * (S.rm ? 20 : 1.4)); pose(u.open); }
      if (drag === o) u.manual = true; else if (!onStop) u.manual = false;
      if (u.spin > 0) { u.turn.rotation.y += dt * 6 * u.spin; u.spin = Math.max(0, u.spin - dt * 1.2); }
      else if (onStop && !u.manual && drag !== o) {
        // на «остановке» вещь разворачивается к зрителю лицом и чуть покачивается
        const want = u.d.ry + (S.rm ? 0 : Math.sin(time * 0.6) * 0.22);
        const dif = ((want - u.turn.rotation.y + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
        u.turn.rotation.y += dif * Math.min(1, dt * 2.5);
      } else if (!S.rm && drag !== o) u.turn.rotation.y += dt * 0.15;
    });
    ring.rotation.z += dt * 0.05;
    R.render(sc, cam);
  });
  cv.classList.add('ready');
}

// ================= 3D-КОМНАТА «СТАНЦИЯ С АЛИСОЙ» =================
// Гостиная в метрах: x −3…3, задняя стена z = −2.5, потолок 2.8; передней стены нет — смотрим «в разрезе».
// Нажатие: Станция — Алиса отвечает и открывается карточка товара; лампы — режимы света; ТВ и розетки — включить/выключить ТВ.
const ROOM_DIR = new URL('3d/room/', import.meta.url);
const RW = 3, RD = 2.5, RH = 2.8;
// hemi — общий свет [небо, пол, сила]; sun — солнце из окна; lamp — лампы (кандела); env — сила отражений; tv — яркость экрана; sky — окно; bg — фон
const MODES = {
  day: { hemi: ['#ffffff', '#b9a58a', 1.15], sun: ['#fff1dc', 2.4], lamp: ['#ffd9a8', 0], env: 0.5, tv: 0.55, sky: ['#9fd3ff', '#eaf6ff'], bg: '#1b2420' },
  eve: { hemi: ['#ffcf9e', '#6a4a30', 0.3], sun: ['#ff9150', 0.45], lamp: ['#ffb35c', 6], env: 0.18, tv: 0.6, sky: ['#ff9a5c', '#4a3a6a'], bg: '#17130f' },
  cinema: { hemi: ['#5b6cff', '#101020', 0.08], sun: ['#3040a0', 0.05], lamp: ['#4a5bff', 0.7], env: 0.05, tv: 1.6, sky: ['#0c1430', '#1a2450'], bg: '#07080f' },
  em: { hemi: ['#7dffc9', '#0b3d2e', 0.28], sun: ['#0f8a5f', 0.3], lamp: ['#22e09a', 5], env: 0.16, tv: 0.7, sky: ['#0b3d2e', '#22e09a'], bg: '#08140f' },
  off: { hemi: ['#8fa0c8', '#101018', 0.04], sun: ['#203050', 0.04], lamp: ['#ffb35c', 0], env: 0.03, tv: 0.08, sky: ['#0b1020', '#1b2440'], bg: '#050607' },
};
const texL = new THREE.TextureLoader();
function roomTex(name, rep, srgb) {
  const tx = texL.load(new URL('tex/' + name + '.webp', ROOM_DIR).href);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); tx.anisotropy = 8;
  if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}
// материал из текстур Poly Haven: цвет, рельеф, шероховатость
function pbr(name, rep, o = {}) {
  return new THREE.MeshStandardMaterial({ map: roomTex(name + '_Diffuse', rep, true), normalMap: roomTex(name + '_nor_gl', rep), roughnessMap: roomTex(name + '_Rough', rep), ...o });
}
function rmesh(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
// диван из ткани букле: основание, подлокотники, спинка и подушки со скруглёнными краями (смотрит на +z)
function sofa() {
  // только рельеф и шероховатость букле: цветная текстура Poly Haven — в клетку, а нужен однотонный кремовый диван
  const m = new THREE.MeshPhysicalMaterial({ color: 0xe4ddd0, roughness: 1, sheen: 0.5, sheenRoughness: 0.8, sheenColor: 0xffffff,
    normalMap: roomTex('wool_boucle_nor_gl', [2.5, 2.5]), normalScale: new THREE.Vector2(1.3, 1.3), roughnessMap: roomTex('wool_boucle_Rough', [2.5, 2.5]) });
  const legM = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.5 });
  const g = new THREE.Group();
  const rb = (w, h, d, r, x, y, z) => rmesh(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z, g);
  rb(2.2, 0.26, 0.95, 0.06, 0, 0.2, 0);
  rb(0.22, 0.62, 0.95, 0.09, -0.99, 0.38, 0); rb(0.22, 0.62, 0.95, 0.09, 0.99, 0.38, 0);
  rb(1.76, 0.5, 0.22, 0.09, 0, 0.6, -0.36);
  [-0.44, 0.44].forEach((x) => { rb(0.87, 0.16, 0.7, 0.07, x, 0.41, 0.1); rb(0.85, 0.42, 0.18, 0.08, x, 0.68, -0.2).rotation.x = -0.12; });
  [[-1.0, -0.4], [1.0, -0.4], [-1.0, 0.4], [1.0, 0.4]].forEach(([x, z]) => rmesh(new THREE.CylinderGeometry(0.025, 0.02, 0.07, 12), legM, x, 0.035, z, g));
  return g;
}
// напольный торшер: тканевый абажур, тонкая стойка
function floorLamp() {
  const g = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0x1e1f1f, metalness: 0.8, roughness: 0.35 });
  rmesh(new THREE.CylinderGeometry(0.14, 0.15, 0.025, 40), metal, 0, 0.0125, 0, g);
  rmesh(new THREE.CylinderGeometry(0.011, 0.011, 1.5, 12), metal, 0, 0.77, 0, g);
  const shade = rmesh(new THREE.CylinderGeometry(0.17, 0.22, 0.3, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffd9a0, emissiveIntensity: 0 }), 0, 1.58, 0, g);
  shade.castShadow = false;
  const bulb = rmesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: 0x777777 }), 0, 1.52, 0, g);
  g.userData = { shade, bulb };
  return g;
}
// картина над диваном: абстракция в цветах магазина
function wallArt() {
  const tex = canvasTexture(700, 500, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#e9e4d8'); bg.addColorStop(1, '#d9d2c2'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.save(); g.filter = 'blur(28px)';
    [['#0f8a5f', 0.32, 0.6, 150, 0.85], ['#22e09a', 0.6, 0.38, 110, 0.6], ['#0b3d2e', 0.74, 0.72, 130, 0.8]].forEach(([c, x, y, r, a]) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(w * x, h * y, r, 0, 2 * PI); g.fill(); });
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w * 0.14, h * 0.72); g.bezierCurveTo(w * 0.38, h * 0.72, w * 0.36, h * 0.3, w * 0.58, h * 0.3); g.bezierCurveTo(w * 0.76, h * 0.3, w * 0.78, h * 0.5, w * 0.88, h * 0.42); g.stroke();
  });
  const g = new THREE.Group();
  rmesh(new THREE.BoxGeometry(1.06, 0.76, 0.03), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 }), 0, 0, 0, g);
  const pic = rmesh(new THREE.PlaneGeometry(0.98, 0.68), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), 0, 0, 0.016, g); pic.castShadow = false;
  return g;
}
// «умная» розетка-переходник на стене
function smartPlug() {
  const g = new THREE.Group();
  rmesh(new RoundedBoxGeometry(0.075, 0.075, 0.04, 3, 0.012), new THREE.MeshPhysicalMaterial({ color: 0xf2f2f0, roughness: 0.35, clearcoat: 0.3 }), 0, 0, 0.02, g);
  rmesh(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 24), new THREE.MeshStandardMaterial({ color: 0xe4e6e5, roughness: 0.4 }), 0, 0, 0.041, g).rotation.x = PI / 2;
  const led = rmesh(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: 0x22e09a }), 0.026, 0.026, 0.04, g);
  g.userData.led = led;
  return g;
}
const hitBox = (r) => new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));

const ROOM = G.ROOM;
function initRoom() {
  const cv = $('#roomCv'), R = mkRenderer(cv), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, 0.05, 60);
  R.setClearColor(0x1b2420, 1);
  sc.environment = envFor(R); sc.background = new THREE.Color('#1b2420');
  const hemi = new THREE.HemisphereLight(0xffffff, 0xb9a58a, 1.4); sc.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 3.2); sun.position.set(7, 4.6, -0.4); sun.target.position.set(-1, 0, -0.8); sc.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(isMob ? 1024 : 2048, isMob ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;

  // пол, стены, плинтусы
  // пол тянется на 1.5 м вперёд за срез комнаты — чтобы в вертикальном экране внизу не было пустой полосы
  const floorM = pbr('herringbone_parquet', [3, 3.25], { color: 0xf2e6d8 });
  const floor = rmesh(new THREE.PlaneGeometry(RW * 2, RD * 2 + 1.5), floorM, 0, 0, 0.75, sc); floor.rotation.x = -PI / 2; floor.castShadow = false;
  // крашеные стены: ровный цвет и лёгкий рельеф штукатурки
  const wallM = (rx) => new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.92, normalMap: roomTex('white_plaster_02_nor_gl', [rx, 1.4]), normalScale: new THREE.Vector2(0.35, 0.35) });
  const back = rmesh(new THREE.PlaneGeometry(RW * 2, RH), wallM(3), 0, RH / 2, -RD, sc); back.castShadow = false;
  const left = rmesh(new THREE.PlaneGeometry(RD * 2, RH), wallM(2.5), -RW, RH / 2, 0, sc); left.rotation.y = PI / 2; left.castShadow = false;
  const right = rmesh(new THREE.PlaneGeometry(RD * 2, RH), wallM(2.5), RW, RH / 2, 0, sc); right.rotation.y = -PI / 2; right.castShadow = false;
  const ceil = rmesh(new THREE.PlaneGeometry(RW * 2, RD * 2), new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.95 }), 0, RH, 0, sc); ceil.rotation.x = PI / 2; ceil.castShadow = false;
  const trimM = new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.5 });
  rmesh(new THREE.BoxGeometry(RW * 2, 0.08, 0.015), trimM, 0, 0.04, -RD + 0.0075, sc);
  [-1, 1].forEach((s) => { const b = rmesh(new THREE.BoxGeometry(RD * 2, 0.08, 0.015), trimM, s * (RW - 0.0075), 0.04, 0, sc); b.rotation.y = PI / 2; });
  // окно на правой стене: рама, подоконник и «небо» за стеклом
  const skyTex = canvasTexture(256, 256, (g, w, h, c1 = '#9fd3ff', c2 = '#eaf6ff') => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const win = new THREE.Group(); win.position.set(RW - 0.01, 1.5, -0.7); win.rotation.y = -PI / 2; sc.add(win);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: false })); win.add(sky);
  const frameM = new THREE.MeshStandardMaterial({ color: 0xf6f6f3, roughness: 0.4 });
  [[0, 0.77, 1.5, 0.06], [0, -0.77, 1.5, 0.06], [-0.72, 0, 0.06, 1.6], [0.72, 0, 0.06, 1.6], [0, 0, 0.04, 1.5], [0, 0.1, 1.4, 0.04]].forEach(([x, y, w, h]) => rmesh(new THREE.BoxGeometry(w, h, 0.06), frameM, x, y, 0.03, win));
  rmesh(new THREE.BoxGeometry(1.6, 0.04, 0.2), frameM, 0, -0.8, 0.1, win);
  const rug = rmesh(new THREE.BoxGeometry(2.5, 0.012, 2.9), pbr('poly_wool_herringbone', [2.5, 2.9], { color: 0xd9d2c4 }), -1.05, 0.006, -0.35, sc); rug.castShadow = false;
  const art = wallArt(); art.position.set(-RW + 0.02, 1.62, -0.3); art.rotation.y = PI / 2; sc.add(art);
  const so = sofa(); so.position.set(-RW + 0.5, 0, -0.3); so.rotation.y = PI / 2; sc.add(so);

  // телевизор на стене
  const tvG = new THREE.Group(); tvG.position.set(0, 1.5, -RD + 0.03); sc.add(tvG);
  rmesh(new RoundedBoxGeometry(1.46, 0.85, 0.035, 2, 0.008), new THREE.MeshPhysicalMaterial({ color: 0x0c0d0e, metalness: 0.6, roughness: 0.35 }), 0, 0, 0, tvG);
  const tvC = document.createElement('canvas'); tvC.width = 768; tvC.height = 432; const tvX = tvC.getContext('2d');
  const tvT = new THREE.CanvasTexture(tvC); tvT.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.43, 0.815), new THREE.MeshBasicMaterial({ map: tvT, toneMapped: false })); scr.position.z = 0.0185; tvG.add(scr);
  const gloss = new THREE.Mesh(new THREE.PlaneGeometry(1.43, 0.815), new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.12, depthWrite: false })); gloss.position.z = 0.019; tvG.add(gloss);
  const tvLight = new THREE.PointLight(0x7fd1b0, 0, 0, 2); tvLight.position.set(0, 1.45, -RD + 0.3); sc.add(tvLight);

  const dev = []; const addDev = (obj, kind, hitR, hy = 0) => { obj.userData.dev = { kind }; if (hitR) { const h = hitBox(hitR); h.position.y = hy; obj.add(h); } dev.push(obj); return obj; };
  addDev(tvG, 'tv');
  // умная колонка с часами на тумбе (модель загружается ниже; место для нажатия есть сразу; 17 см — чуть крупнее жизни, чтобы её было видно)
  const st = new THREE.Group(); st.position.set(0.45, 0.68, -RD + 0.26); st.rotation.y = -0.3; sc.add(st); addDev(st, 'speaker', 0.2);
  let ringM = null;
  const stLight = new THREE.PointLight(0x8a6cff, 0, 1.2, 2); stLight.position.set(0.45, 0.82, -RD + 0.32); sc.add(stLight);
  const waves = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.004, 8, 64), new THREE.MeshBasicMaterial({ color: 0x8f73ff, transparent: true, opacity: 0, toneMapped: false })); m.rotation.x = PI / 2; m.position.set(0.45, 0.76, -RD + 0.26); sc.add(m); return m; });
  // торшер у дивана и подвесная лампа над столиком
  const fl = floorLamp(); fl.position.set(-RW + 0.42, 0, -1.9); sc.add(fl); addDev(fl, 'light', 0.3, 1.45);
  const flLight = new THREE.PointLight(0xffd9a8, 0, 0, 2); flLight.position.set(-RW + 0.42, 1.5, -1.9); sc.add(flLight);
  const pend = new THREE.Group(); pend.position.set(-1.2, 0, -0.35); sc.add(pend); addDev(pend, 'light');
  const pendGlow = new THREE.Mesh(new THREE.CircleGeometry(0.12, 32), new THREE.MeshBasicMaterial({ color: 0x555555, toneMapped: false })); pendGlow.rotation.x = PI / 2; pendGlow.position.y = RH - 1.17 + 0.235; pend.add(pendGlow);
  const pendLight = new THREE.PointLight(0xffd9a8, 0, 0, 2); pendLight.position.set(-1.2, RH - 1.17 + 0.16, -0.35); sc.add(pendLight);
  if (!isMob) { pendLight.castShadow = true; pendLight.shadow.mapSize.set(512, 512); pendLight.shadow.bias = -0.002; pendLight.shadow.radius = 4; }
  // розетки на задней стене
  const plugs = [-1.55, 1.55].map((x) => { const p = smartPlug(); p.position.set(x, 0.32, -RD); sc.add(p); addDev(p, 'plug', 0.12); return p; });
  // полка с наушниками и книгами слева от телевизора
  const woodM = new THREE.MeshStandardMaterial({ color: 0x5a3d28, roughness: 0.55 });
  rmesh(new THREE.BoxGeometry(0.8, 0.035, 0.22), woodM, -1.75, 1.5, -RD + 0.11, sc);
  const hp = new THREE.Group(); hp.position.set(-1.95, 1.5175, -RD + 0.12); hp.rotation.y = 0.35; sc.add(hp);
  ['#0f8a5f', '#d6c4a2', '#2b2f31', '#c9ced1', '#7a4b3a'].forEach((c, i) => { const h = 0.2 + (i % 3) * 0.025; rmesh(new THREE.BoxGeometry(0.035, h, 0.16), new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }), -1.55 + i * 0.04, 1.5175 + h / 2, -RD + 0.11, sc); });

  // мебель и растения Poly Haven (размеры — настоящие, в метрах)
  const loader = new GLTFLoader();
  const put = (file, x, y, z, ry = 0, s = 1) => loader.loadAsync(new URL(file + '.glb', ROOM_DIR).href).then((g) => { const o = shadows(g.scene); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); sc.add(o); return o; }).catch((e) => console.warn(file, e));
  put('modern_wooden_cabinet', 0, 0, -RD + 0.27);
  put('modern_coffee_table_01', -1.2, 0, -0.35);
  put('mid_century_lounge_chair', 1.15, 0, 0.55, -1.25);
  put('side_table_01', -RW + 0.42, 0, 1.2, PI / 2);
  put('potted_plant_02', RW - 0.5, 0, -RD + 0.5, 0.6, 1.45);
  put('potted_plant_04', -0.62, 0.68, -RD + 0.24);
  put('ceramic_vase_01', -0.92, 0.68, -RD + 0.25);
  put('ceramic_vase_01', -1.05, 0.39, -0.15, 0, 0.6);
  // колонка и наушники — те же модели, что на витрине (файлы уже в кэше, если витрину успели загрузить)
  const item = (f) => loader.loadAsync(new URL(f, GLB).href);
  item('speaker.glb').then((g) => { st.add(fit(shadows(prepSpeaker(g.scene)), 0.17)); ringM = g.scene.userData.ring; }).catch((e) => console.warn('speaker', e));
  item('headphones.glb').then((g) => { hp.add(fit(shadows(g.scene), 0.2)); }).catch((e) => console.warn('headphones', e));
  const pendMats = [];   // светлые (стеклянные) части плафона — светятся, когда лампа включена
  put('modern_ceiling_lamp_01', 0, RH - 1.17, 0).then((o) => {
    if (!o) return; sc.remove(o); o.position.set(0, RH - 1.17, 0); pend.add(o);
    o.traverse((m) => { if (m.isMesh && /glass|globe/i.test(m.material.name)) { m.material = m.material.clone(); pendMats.push(m.material); } });
  });
  // iPhone на приставном столике, экран светится
  loader.loadAsync(new URL('iphone.glb', GLB).href).then((g) => {
    const ph = new THREE.Group(); const p = g.scene.clone(true); p.scale.setScalar(0.001); ph.add(p);
    const s2 = new THREE.Mesh(new THREE.PlaneGeometry(PH.screenW / 100, PH.screenH / 100), new THREE.MeshBasicMaterial({ map: lockScreen(), alphaTest: 0.5, toneMapped: false })); s2.position.z = 0.00012; ph.add(s2);
    ph.rotation.set(-PI / 2, 0, 0.5); ph.position.set(-RW + 0.42, 0.553 + 0.0074, 1.2); shadows(ph); sc.add(ph);
  }).catch((e) => console.warn('iphone', e));

  Object.assign(ROOM, { mode: ROOM.mode || 'day', tvOn: true });
  let yaw = 0, pitch = 0, zoom = 1, sel = null, pulse = 0, waveT = -1, bubbleT = 0, aliceI = 0;
  const cur = { hemiS: new THREE.Color('#fff'), hemiG: new THREE.Color('#b9a58a'), hi: 1.4, sun: new THREE.Color('#fff1dc'), si: 3.2, lamp: new THREE.Color('#ffd9a8'), li: 0, env: 0.5, tv: 0.55, bg: new THREE.Color('#1b2420') };
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  const ray = new THREE.Raycaster(); const hit = (e) => { ray.setFromCamera(ndc(e, cv), cam); const h = ray.intersectObjects(dev, true)[0]; return h ? pickRoot(h.object, dev) : null; };
  Gest(cv, {
    drag: (dx, dy) => { yaw = Math.max(-0.55, Math.min(0.55, yaw - dx * 0.003)); pitch = Math.max(-0.12, Math.min(0.25, pitch + dy * 0.002)); }, zoom: (k) => { zoom = Math.max(0.6, Math.min(1.25, zoom * k)); },
    wheel: (e) => { if (!e.ctrlKey) return false; zoom = Math.max(0.6, Math.min(1.25, zoom * (1 + e.deltaY * 0.002))); return true; },
    tap: (e) => {
      const o = hit(e); if (!o) { closeR(); return; } const kind = o.userData.dev.kind; sel = o; pulse = 0;
      if (kind === 'light') { const ks = Object.keys(MODES); setMode(ks[(ks.indexOf(ROOM.mode) + 1) % ks.length]); }
      if (kind === 'speaker') { waveT = 0; aliceI = (aliceI + 1) % 4; bubbleT = 4; showBubble(); openR(); }
      if (kind === 'tv' || kind === 'plug') ROOM.tvOn = !ROOM.tvOn;
    },
    hover: (e) => { cv.style.cursor = hit(e) ? 'pointer' : 'grab'; },
  });
  function showBubble() { const b = $('#bubble'); b.innerHTML = '<b></b> <span></span>'; b.querySelector('b').textContent = t('alice_n') + ':'; b.querySelector('span').textContent = t('alice')[aliceI]; b.classList.remove('out'); }
  ROOM.showBubble = () => { if (bubbleT > 0) showBubble(); };
  const STATION = G.STATION;
  function openR() { if (!STATION) return; ROOM.open = true; renderR(); $('#rPanel').classList.remove('out'); }
  function closeR() { sel = null; ROOM.open = false; $('#rPanel').classList.add('out'); }
  $('#rX').onclick = closeR;
  function renderR() {
    if (!ROOM.open || !STATION) return; const p = STATION, v = p.v[G.cur(p)];
    $('#rName').textContent = G.title(p); $('#rDesc').textContent = [p.note, G.catName(p.cat)].filter(Boolean).join(' · ');
    $('#rPrice').textContent = G.priceText(p, v); $('#rView').href = '#product-' + p.id; $('#rAdd').textContent = p.v.length > 1 ? t('choose') : t('add');
  }
  ROOM.renderR = renderR;
  $('#rAdd').onclick = (e) => { if (!STATION) return; if (STATION.v.length > 1) location.hash = 'product-' + STATION.id; else G.addCart(STATION.v[0].code, 1, e.currentTarget); };
  function setMode(m) { ROOM.mode = m; $$('#modes button').forEach((b) => b.classList.toggle('on', b.dataset.m === m)); if (m === 'cinema') ROOM.tvOn = true; const s = MODES[m].sky; skyTex.redraw(s[0], s[1]); }
  ROOM.setMode = setMode;
  $('#modes').onclick = (e) => { const b = e.target.closest('button'); if (b) { setMode(b.dataset.m); sel = pend; pulse = 0; } };
  function drawTV(time) {
    const x = tvX, w = 768, h = 432;
    if (!ROOM.tvOn) { x.fillStyle = '#030404'; x.fillRect(0, 0, w, h); tvT.needsUpdate = true; return; }
    const m = ROOM.mode, g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, m === 'cinema' ? '#1a1f5a' : '#0b3d2e'); g.addColorStop(1, m === 'cinema' ? '#06081c' : '#062018'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(255,255,255,${0.05 + i * 0.02})`; x.beginPath(); x.arc((time * 40 * (i + 1) + i * 180) % (w + 300) - 150, h * 0.6 + Math.sin(time + i) * 45, 60 + i * 20, 0, 7); x.fill(); }
    x.fillStyle = '#fff'; x.font = '600 52px Unbounded, Manrope, sans-serif'; x.fillText(G.SHOP.name, 42, 96);
    x.font = '500 26px Manrope, sans-serif'; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText(m === 'cinema' ? '▶  Cinema' : 'Smart Home', 45, 140);
    tvT.needsUpdate = true;
  }
  drawTV(0);
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(cv); size();
  const look = V(-0.25, 1.0, -0.9), stTop = V(0.45, 0.95, -RD + 0.26), proj = V(); let tvAcc = 0;
  visLoop(cv, (dt, time) => {
    const asp = cam.aspect, port = asp < 1, d = (port ? 7.4 : 5.9) * zoom;
    if (cam.fov !== (port ? 62 : 45)) { cam.fov = port ? 62 : 45; cam.updateProjectionMatrix(); }   // в вертикальном экране — шире угол, чтобы комната помещалась
    cam.position.set(look.x + Math.sin(yaw) * d, 1.75 + pitch * 5 + (port ? 0.3 : 0), look.z + Math.cos(yaw) * d); cam.lookAt(look);
    const M0 = MODES[ROOM.mode], k = S.rm ? 1 : Math.min(1, dt * 2.5);
    cur.hemiS.lerp(c1.set(M0.hemi[0]), k); cur.hemiG.lerp(c2.set(M0.hemi[1]), k); cur.hi += (M0.hemi[2] - cur.hi) * k;
    cur.sun.lerp(c1.set(M0.sun[0]), k); cur.si += (M0.sun[1] - cur.si) * k;
    cur.lamp.lerp(c1.set(M0.lamp[0]), k); cur.li += (M0.lamp[1] - cur.li) * k;
    cur.env += (M0.env - cur.env) * k; cur.tv += ((ROOM.tvOn ? M0.tv : 0) - cur.tv) * k; cur.bg.lerp(c1.set(M0.bg), k);
    hemi.color.copy(cur.hemiS); hemi.groundColor.copy(cur.hemiG); hemi.intensity = cur.hi;
    sun.color.copy(cur.sun); sun.intensity = cur.si; sc.environmentIntensity = cur.env; sc.background.copy(cur.bg); R.setClearColor(cur.bg, 1);
    [pendLight, flLight].forEach((l) => { l.color.copy(cur.lamp); l.intensity = cur.li; });
    const glow = Math.min(1, cur.li / 4);
    pendGlow.material.color.copy(cur.lamp).multiplyScalar(0.25 + glow * 1.6);
    pendMats.forEach((m) => { m.emissive.copy(cur.lamp); m.emissiveIntensity = glow * 0.9; });
    fl.userData.bulb.material.color.copy(cur.lamp).multiplyScalar(0.3 + glow * 1.5);
    fl.userData.shade.material.emissive.copy(cur.lamp); fl.userData.shade.material.emissiveIntensity = glow * 0.8;
    scr.material.color.setScalar(Math.max(0.02, Math.min(1, cur.tv)));
    tvLight.intensity = cur.tv * 1.6; tvLight.color.set(ROOM.mode === 'cinema' ? 0x6f7dff : 0x7fd1b0);
    plugs.forEach((p) => { p.userData.led.material.color.set(ROOM.tvOn ? 0x22e09a : 0x333333); });
    tvAcc += dt; if (tvAcc > 0.1 && !S.rm) { tvAcc = 0; drawTV(time); } else if (S.rm && tvAcc > 1) { tvAcc = 0; drawTV(0); }
    if (waveT >= 0) {
      waveT += dt;
      waves.forEach((w, i) => { const tt = (waveT - i * 0.25) % 1.2; const on = waveT < 3.6 && waveT - i * 0.25 > 0; w.material.opacity = on ? (1 - tt / 1.2) * 0.9 : 0; w.scale.setScalar(1 + tt * 3); });
      if (waveT > 3.8) { waveT = -1; waves.forEach((w) => { w.material.opacity = 0; }); }
    }
    if (ringM) ringM.emissiveIntensity = 1.4 + (waveT >= 0 ? Math.sin(time * 12) * 1.0 : Math.sin(time * 2) * 0.25);
    stLight.intensity = waveT >= 0 ? 0.25 + Math.sin(time * 12) * 0.15 : 0.06;
    if (bubbleT > 0) {
      bubbleT -= dt; proj.copy(stTop).project(cam); const b = $('#bubble');
      b.style.left = ((proj.x + 1) / 2 * cv.clientWidth + 12) + 'px'; b.style.top = ((1 - proj.y) / 2 * cv.clientHeight - 60) + 'px';
      if (bubbleT <= 0) b.classList.add('out');
    }
    dev.forEach((o) => { const on = o === sel; const tgt = on ? 1 + Math.sin(pulse * 6) * 0.03 + 0.03 : 1; const bs = o.userData.bs || (o.userData.bs = o.scale.x); const cs = o.scale.x / bs; o.scale.setScalar(bs * (cs + (tgt - cs) * Math.min(1, dt * 8))); });
    pulse += dt;
    R.render(sc, cam);
  });
  setMode(ROOM.mode);
}

// ================= ЗАПУСК =================
// без WebGL gl.js уже показал страницу без 3D — здесь делать нечего
if (G.webgl) {
  try {
    initHero();
  } catch (e) {
    console.error('GREEN LINE 3D:', e);
    G.heroFallback();
  }
}
// комнату строим, когда до неё докрутили (модели комнаты ~7 МБ — не нужны тем, кто до неё не дошёл)
const roomCv = G.webgl && $('#roomCv');
if (roomCv) {
  const rio = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return;
    rio.disconnect();
    try { initRoom(); } catch (e) { console.error('GREEN LINE room:', e); $('#smart-home').hidden = true; }
  }, { rootMargin: '400px' });
  rio.observe(roomCv);
}
