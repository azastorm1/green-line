// GREEN LINE — 3D-витрина первого экрана (модуль; three.js 0.187 — importmap в new/index.html).
// Вещи на витрине — реалистичные модели:
//  • iPhone, AirPods и магнитный повербанк — assets/3d/*.glb (Sketchfab, CC BY 4.0, авторы указаны в подвале);
//  • наушники, Станция, зарядка, часы и мышь — модели товаров из tools/renders/models.js,
//    по ним же сделаны фото в каталоге.
// Остальной сайт (каталог, корзина, тексты) — assets/gl.js; он отдаёт нужное через window.GL.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as M from '../tools/renders/models.js';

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
const PROC = {
  over: () => M.overEar({ style: 'max', color: 0x55575c, cushion: 0x3c3d41, band: 0x3c3d41 }),
  speaker: () => M.puckSpeaker({ color: 0x4a4d52 }),
  charger: () => M.chargerKit({ color: 0xf4f4f2, ports: ['a'], cube: true, cable: { a: 'usbA', b: 'usbC' } }),
  mouse: () => M.mouse({ color: 0x18181a, wheel: 0x3a3a3c }),
  watch: () => M.squareWatch({ caseColor: 0x2a2a2d, bandColor: 0x1d1d1f, face: M.FACES.faceDigital('#22e09a', 'gl') }),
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
    u.top = d.h + s.y * 0.5; u.item = it; u.appear = S.rm ? 1 : 0; it.scale.setScalar(0.001);
    u.turn.add(it);
  }
  HERO_OBJ.forEach((d, i) => { if (PROC[d.key]) place(i, PROC[d.key]()); });
  const loader = new GLTFLoader();
  const load = (f) => loader.loadAsync(new URL(f, GLB).href);
  const idx = (k) => HERO_OBJ.findIndex((d) => d.key === k);
  load('iphone.glb').then((g) => place(idx('phone'), buildPhone(g.scene))).catch((e) => console.warn('iphone', e));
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
    off.copy(tp).sub(tt).multiplyScalar(zoom);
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

// ================= ЗАПУСК =================
try {
  initHero();
} catch (e) {
  console.error('GREEN LINE 3D:', e);
  G.heroFallback();
}
