// Анимация первого экрана: три слайда с 3D-моделями (three.js с CDN, см. importmap в index.html).
// Модели — assets/3d/*.glb (Sketchfab, CC BY 4.0, авторы указаны в подвале сайта); логотипы с текстур убраны,
// текстуры и геометрия сжаты. Пока модели грузятся — и если 3D не запустилось — видна обычная картинка hero.webp.
// Проверка конкретного кадра: index.html?hero=2,3.5 — слайд 2, секунда 3.5, без анимации.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const box = document.querySelector('.hero-img');
const img = box && box.querySelector('img');
const BASE = new URL('3d/', import.meta.url);
const PI = Math.PI;
const deg = (d) => d * PI / 180;

// ---------- плавность ----------
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const easeBack = (x) => { const c = 1.3; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.redraw = (...a) => { g.clearRect(0, 0, w, h); draw(g, w, h, ...a); tex.needsUpdate = true; };
  tex.redraw();
  return tex;
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// мягкая тень-пятно под предметом
let shadowTex;
function blobShadow() {
  shadowTex ??= canvasTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(0.5, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.55 }));
  m.rotation.x = -PI / 2;
  return m;
}

// ---------- iPhone 15 Pro: модель в мм, экран смотрит на +z, задняя крышка на z = −7.35 мм ----------
const PH = { w: 6.98, h: 14.59, back: -0.735, screenW: 6.62, screenH: 14.26, screenR: 0.86 };
// изображение на экране — своя картинка поверх модели (обои Apple с модели убраны)
function phoneScreen(tex) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(PH.screenW, PH.screenH),
    new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, toneMapped: false }));   // не transparent: так экран всегда рисуется раньше стекла
  m.position.z = 0.012;
  return m;
}
function screenBase(g, w, h) {
  // скруглённый экран и «Dynamic Island»
  g.save(); rrect(g, 0, 0, w, h, w * 0.13); g.clip();
}
function islandAndEnd(g, w) {
  g.fillStyle = '#000'; rrect(g, w * 0.36, w * 0.035, w * 0.28, w * 0.082, w * 0.041); g.fill();
  g.restore();
}
// обои: светлый градиент с цветными размытыми пятнами и стеклянным треугольником — как логотип PRISMA
function lockScreen() {
  const now = new Date();
  const date = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  const time = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return canvasTexture(512, 1104, (g, w, h) => {
    screenBase(g, w, h);
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#efe4ff'); bg.addColorStop(0.5, '#ffe3d1'); bg.addColorStop(1, '#fff1e4');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.save(); g.filter = 'blur(46px)';
    [['#ff7a1a', 0.22, 0.74, 170], ['#8e6bff', 0.84, 0.5, 190], ['#2fc6ff', 0.66, 0.9, 150], ['#ff4f8b', 0.3, 0.42, 120]].forEach(([c, x, y, r]) => {
      g.fillStyle = c; g.globalAlpha = 0.75; g.beginPath(); g.arc(w * x, h * y, r, 0, 2 * PI); g.fill();
    });
    g.restore();
    // стеклянный треугольник
    const cx = w * 0.5, cy = h * 0.66, r = 150;
    const A = [cx, cy - r * 1.05], B = [cx - r * 1.1, cy + r * 0.85], C = [cx + r * 1.1, cy + r * 0.85];
    g.save(); g.lineJoin = 'round'; g.lineWidth = 26;
    g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.closePath();
    const fill = g.createLinearGradient(B[0], A[1], C[0], C[1]); fill.addColorStop(0, 'rgba(255,255,255,.55)'); fill.addColorStop(1, 'rgba(255,255,255,.12)');
    g.strokeStyle = fill; g.fillStyle = fill; g.stroke(); g.fill();
    g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke();
    g.restore();
    g.fillStyle = '#1c1b2b'; g.textAlign = 'center';
    g.font = '500 30px Onest, system-ui, Arial'; g.fillText(date, w / 2, 200);
    g.font = '600 150px Onest, system-ui, Arial'; g.fillText(time, w / 2, 345);
    islandAndEnd(g, w);
  });
}
function chargeScreen() {
  return canvasTexture(512, 1104, (g, w, h, p = 23) => {
    screenBase(g, w, h);
    g.fillStyle = '#050506'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.45, r = 150;
    g.lineCap = 'round'; g.lineWidth = 20;
    g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(cx, cy, r, 0, 2 * PI); g.stroke();
    const col = p >= 100 ? '#34c759' : '#ff7a1a';
    g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 24;
    g.beginPath(); g.arc(cx, cy, r, -PI / 2, -PI / 2 + 2 * PI * p / 100); g.stroke();
    g.shadowBlur = 0;
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 96px Onest, system-ui, Arial'; g.fillText(p + '%', cx, cy + 4);
    g.font = '500 34px Onest, system-ui, Arial'; g.fillStyle = 'rgba(255,255,255,.7)';
    g.fillText(p >= 100 ? 'Заряжено' : '⚡ Заряжается', cx, cy + r + 80);
    islandAndEnd(g, w);
  });
}
function phoneModel(src) {
  const p = src.clone(true);
  p.scale.setScalar(0.1);              // мм → см
  const g = new THREE.Group(); g.add(p);
  return g;
}

// ================= Слайд 1: AirPods Pro =================
async function slideBuds(loader) {
  const gltf = await loader.loadAsync(new URL('airpods.glb', BASE).href);
  const scene = gltf.scene;
  scene.updateMatrixWorld(true);
  const [lid, budR, budL] = await Promise.all([54, 4, 15].map((i) => gltf.parser.getDependency('node', i)));
  scene.attach(budR); scene.attach(budL);   // наушники — прямо в корень сцены, чтобы двигать их в метрах сцены
  // крышка на петле (ось найдена по геометрии модели: y = 3.4 мм, z = −8.4 мм, закрыта при повороте на 111°)
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.0034, -0.0084);
  scene.add(hinge); hinge.updateMatrixWorld(true);
  hinge.attach(lid);
  // положение наушников в закрытом кейсе подобрано по геометрии: поворот на 30° вокруг вертикали
  // относительно центра наушника, сдвиг вниз на 30 мм и назад на 8 мм — так они целиком внутри кейса
  const buds = [budR, budL].map((b, i) => {
    const s = i ? -1 : 1;
    const out = { p: b.position.clone(), q: b.quaternion.clone() };
    const c = new THREE.Vector3(s * 0.0146, 0.0286, 0.0072);
    const rq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s * deg(-30));
    const inside = { p: out.p.clone().sub(c).applyQuaternion(rq).add(c).add(new THREE.Vector3(s * 0.002, -0.030, -0.008)), q: out.q.clone().premultiply(rq) };
    const lifted = { p: inside.p.clone().add(new THREE.Vector3(0, 0.032, 0)), q: inside.q };   // сначала строго вверх из гнезда
    const fly = { p: out.p.clone().add(new THREE.Vector3(s * 0.007, 0.012, 0.004)),
      q: out.q.clone().premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s * -0.35, s * -0.12))) };
    return { b, inside, lifted, fly, phase: i * 1.9 };
  });
  const model = new THREE.Group();
  scene.scale.setScalar(100);          // м → см
  model.add(scene);
  const root = new THREE.Group(); root.add(model);
  const qa = new THREE.Quaternion(), wob = new THREE.Quaternion(), e = new THREE.Euler();
  return {
    name: 'Беспроводные наушники', cat: 'Наушники', root, dur: 7.5,
    update(t) {
      model.rotation.set(0.12, -0.5 + 0.28 * Math.sin(t * 0.5), 0);
      model.position.y = 0.18 * Math.sin(t * 1.2);
      hinge.rotation.x = deg(111) * (1 - easeBack(seg(t, 0.5, 1.6)));
      buds.forEach(({ b, inside, lifted, fly, phase }, i) => {
        const u = easeInOut(seg(t, 1.3 + i * 0.12, 2.2 + i * 0.12));   // второй наушник выходит чуть позже
        const k = easeInOut(seg(t, 2.25 + i * 0.12, 3.35 + i * 0.12));
        if (k <= 0) { b.position.lerpVectors(inside.p, lifted.p, u); b.quaternion.copy(inside.q); }
        else { b.position.lerpVectors(lifted.p, fly.p, k); qa.slerpQuaternions(lifted.q, fly.q, k); b.quaternion.copy(qa); }
        b.position.y += k * 0.0016 * Math.sin(t * 1.5 + phase);
        qa.copy(b.quaternion);
        wob.setFromEuler(e.set(0, k * 0.25 * Math.sin(t * 0.8 + phase), k * 0.06 * Math.sin(t * 1.1 + phase)));
        b.quaternion.copy(qa).premultiply(wob);
      });
    },
  };
}

// ================= Слайд 2: защитное стекло ложится на экран iPhone =================
function slideGlass(phoneSrc) {
  const root = new THREE.Group();
  const phone = phoneModel(phoneSrc);
  phone.add(phoneScreen(lockScreen()));
  root.add(phone);
  // само стекло: тонкая прозрачная пластина со скруглёнными углами и фаской
  // форма — как у экрана iPhone: скругления по дуге, а не прямые углы
  const W = 6.74, H = 14.38, R = 1.0, T = 0.035;
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2 + R, -H / 2);
  shape.lineTo(W / 2 - R, -H / 2); shape.absarc(W / 2 - R, -H / 2 + R, R, -PI / 2, 0, false);
  shape.lineTo(W / 2, H / 2 - R); shape.absarc(W / 2 - R, H / 2 - R, R, 0, PI / 2, false);
  shape.lineTo(-W / 2 + R, H / 2); shape.absarc(-W / 2 + R, H / 2 - R, R, PI / 2, PI, false);
  shape.lineTo(-W / 2, -H / 2 + R); shape.absarc(-W / 2 + R, -H / 2 + R, R, PI, PI * 1.5, false);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.035, bevelSegments: 4, curveSegments: 24 });
  // без transmission (это отдельный проход рендера на каждый кадр — тормозит на телефонах): полупрозрачное стекло с отражениями
  const glass = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2,
  }));
  const holder = new THREE.Group(); holder.add(glass);
  phone.add(holder);
  // блик, пробегающий по стеклу
  const glintTex = canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, w, 0);
    gr.addColorStop(0.36, 'rgba(255,255,255,0)'); gr.addColorStop(0.48, 'rgba(255,255,255,.5)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.9)'); gr.addColorStop(0.52, 'rgba(255,255,255,.5)'); gr.addColorStop(0.64, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(PH.screenW - 0.5, PH.screenH - 0.5),
    new THREE.MeshBasicMaterial({ map: glintTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glint.position.z = 0.09;
  phone.add(glint);
  const restZ = 0.03;
  const far = { p: [4.5, 6, 10], r: [0.6, -0.8, 0.45] }, hover = { p: [0, 0, restZ + 1.6], r: [0, 0, 0] }, rest = { p: [0, 0, restZ], r: [0, 0, 0] };
  const pose = (a, b, k) => {
    holder.position.set(lerp(a.p[0], b.p[0], k), lerp(a.p[1], b.p[1], k), lerp(a.p[2], b.p[2], k));
    holder.rotation.set(lerp(a.r[0], b.r[0], k), lerp(a.r[1], b.r[1], k), lerp(a.r[2], b.r[2], k));
  };
  return {
    name: 'Защитные стёкла', cat: 'Чехлы и стёкла', root, dur: 7,
    update(t) {
      phone.rotation.set(-0.16 + 0.05 * Math.sin(t * 0.6), -0.42 + 0.12 * Math.sin(t * 0.45), -0.32);
      root.position.y = 0.2 * Math.sin(t * 1.2);
      const a = easeOut(seg(t, 0.3, 2.0)), b = easeInOut(seg(t, 2.0, 2.75));
      if (b > 0) pose(hover, rest, b); else pose(far, hover, a);
      phone.position.z = -0.22 * Math.sin(seg(t, 2.75, 3.15) * PI);
      const g = seg(t, 2.9, 3.9);
      glintTex.offset.set(lerp(-0.75, 0.75, easeInOut(g)), 0);
      glint.material.opacity = Math.sin(g * PI) * 0.85;
    },
  };
}

// ================= Слайд 3: магнитный повербанк и зарядка =================
async function slidePower(loader, phoneSrc) {
  const gltf = await loader.loadAsync(new URL('powerbank.glb', BASE).href);
  const root = new THREE.Group();
  const phone = phoneModel(phoneSrc);
  const charge = chargeScreen();
  phone.add(phoneScreen(charge));
  root.add(phone);
  // повербанк: модель ~4.7 ед. в высоту → 9.65 см; магнитная сторона смотрит на −z, разворачиваем к телефону
  const pb = gltf.scene; pb.scale.setScalar(9.65 / 4.7);
  const pbw = new THREE.Group(); pbw.add(pb);
  phone.add(pbw);
  const ringY = -1.6, restZ = PH.back - 0.26 * 9.65 / 4.7 - 0.02;
  const start = { p: [7, -6, -12], r: [0.7, 1.1, -0.6] }, rest = { p: [0, ringY, restZ], r: [0, PI, 0] };
  const flash = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.08, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  flash.position.set(0, ringY, PH.back - 0.05);
  phone.add(flash);
  let pct = -1;
  return {
    name: 'Магнитные повербанки', cat: 'Повербанки', root, dur: 8,
    update(t) {
      root.position.y = 0.2 * Math.sin(t * 1.1);
      const a = seg(t, 0.3, 1.5), ai = easeIn(a), ao = easeOut(a);
      pbw.position.set(lerp(start.p[0], rest.p[0], ai), lerp(start.p[1], rest.p[1], ai), lerp(start.p[2], rest.p[2], ai));
      pbw.rotation.set(lerp(start.r[0], rest.r[0], ao), lerp(start.r[1], rest.r[1], ao), lerp(start.r[2], rest.r[2], ao));
      const f = seg(t, 1.5, 2.4);
      flash.material.opacity = f > 0 && f < 1 ? (1 - f) * 1.2 : 0;
      flash.scale.setScalar(1 + easeOut(f) * 1.0);
      const jolt = Math.sin(seg(t, 1.5, 1.8) * PI);
      // сначала видна задняя крышка, потом телефон разворачивается экраном
      const turn = easeInOut(seg(t, 2.5, 3.8));
      phone.rotation.set(-0.1 + 0.04 * jolt, lerp(PI - 0.45, 0.4, turn) + 0.08 * Math.sin(t * 0.5), 0.12);
      phone.position.z = 0.25 * jolt * (turn < 0.5 ? -1 : 1);
      const p = Math.round(lerp(23, 100, easeInOut(seg(t, 3.9, 6.9))));
      if (p !== pct) { pct = p; charge.redraw(p); }
    },
  };
}

// ================= сцена, камера, переходы =================
async function start() {
  const loader = new GLTFLoader();
  const phoneSrc = (await loader.loadAsync(new URL('iphone.glb', BASE).href)).scene;
  const slides = await Promise.all([slideBuds(loader), slideGlass(phoneSrc), slidePower(loader, phoneSrc)]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  // на телефонах — меньше пикселей: картинка почти не теряет, а кадров в секунду заметно больше
  const mobile = window.matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.3 : 1.6));
  const canvas = renderer.domElement;
  canvas.className = 'hero-3d';
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 1.0;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-1, 3.4, 1.6);
  const fill = new THREE.DirectionalLight(0xffffff, 0.4); fill.position.set(2.2, 0.9, 1.4);
  const rim = new THREE.DirectionalLight(0xffffff, 1.0); rim.position.set(0.5, 1.6, -2.2);
  scene.add(key, fill, rim);

  slides.forEach((s) => {
    s.update(99);
    s.root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(s.root, true);
    s.center = b.getCenter(new THREE.Vector3());
    s.radius = b.getBoundingSphere(new THREE.Sphere()).radius;
    s.shadow = blobShadow();
    s.shadow.position.set(s.center.x, b.min.y - s.radius * 0.12, s.center.z);
    s.shadow.scale.set(s.radius * 1.5, s.radius * 0.55, 1);
    s.group = new THREE.Group();
    s.group.add(s.root, s.shadow);
    s.group.visible = false;
    scene.add(s.group);
    s.update(0);
  });

  const camera = new THREE.PerspectiveCamera(26, 1.4, 0.5, 400);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const debug = /[?&]hero=(\d)(?:,([\d.]+))?/.exec(location.search);

  // подписи и стрелки
  const ui = document.createElement('div');
  ui.className = 'hero-ui';
  ui.innerHTML = '<p class="hero-cap"><span class="hero-num"></span><span class="hero-name"></span></p>'
    + '<a class="hero-more" href="#catalog">Смотреть</a>'
    + '<div class="hero-nav"><button type="button" data-d="-1" aria-label="Предыдущий слайд"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>'
    + '<button type="button" data-d="1" aria-label="Следующий слайд"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button></div>'
    + '<div class="hero-bar"><i></i></div>';
  const $num = ui.querySelector('.hero-num'), $name = ui.querySelector('.hero-name'), $bar = ui.querySelector('.hero-bar i');
  ui.querySelector('.hero-more').addEventListener('click', () => {
    const chip = document.querySelector('#filters .chip[data-cat="' + slides[cur].cat + '"]');
    if (chip) chip.click();
  });

  let cur = 0, t = 0, mode = 'show', mt = 0, target = 0;
  const OUT = 0.45, IN = 0.75;
  function show(i) {
    slides.forEach((s, k) => { s.group.visible = k === i; });
    cur = i; t = reduce ? 99 : 0;
    $num.textContent = '0' + (cur + 1) + ' / 0' + slides.length;
    $name.textContent = slides[cur].name;
  }
  function go(d) {
    target = (cur + d + slides.length) % slides.length;
    if (reduce) { show(target); frame(0); return; }
    if (mode === 'show') { mode = 'out'; mt = 0; }
  }
  ui.querySelector('.hero-nav').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (b) go(+b.dataset.d);
  });

  // наклон за курсором (на компьютере) и от прокрутки (на телефоне)
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = box.getBoundingClientRect();
    tilt.tx = clamp01((e.clientX - r.left) / r.width) * 2 - 1;
    tilt.ty = clamp01((e.clientY - r.top) / r.height) * 2 - 1;
  });
  hero.addEventListener('pointerleave', () => { tilt.tx = 0; tilt.ty = 0; });
  window.addEventListener('scroll', () => {
    if (window.matchMedia('(hover: hover)').matches) return;
    const r = box.getBoundingClientRect();
    tilt.ty = Math.max(-1, Math.min(1, (r.top + r.height / 2) / window.innerHeight * 2 - 1));
  }, { passive: true });

  function resize() {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => { resize(); if (reduce || debug) frame(0); }).observe(box);

  const dir = new THREE.Vector3();
  function frame(dt) {
    tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 4);
    tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 4);
    let zoom = 1;
    if (mode === 'out') {
      mt += dt; const k = clamp01(mt / OUT);
      zoom = lerp(1, 0.62, easeIn(k)); canvas.style.opacity = String(1 - k);
      if (k >= 1) { show(target); mode = 'in'; mt = 0; }
    } else if (mode === 'in') {
      mt += dt; const k = clamp01(mt / IN);
      zoom = lerp(1.45, 1, easeOut(k)); canvas.style.opacity = String(k);
      if (k >= 1) mode = 'show';
    } else if (!reduce && !debug) {
      t += dt;
      if (t > slides[cur].dur) go(1);
    }
    const s = slides[cur];
    s.update(t);
    $bar.style.transform = 'scaleX(' + (reduce ? 1 : clamp01(t / s.dur)) + ')';
    const az = -0.06 + tilt.x * 0.22, el = 0.2 - tilt.y * 0.1;
    dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const vf = THREE.MathUtils.degToRad(camera.fov / 2);
    const hf = Math.atan(Math.tan(vf) * camera.aspect);
    const dist = s.radius / Math.sin(Math.min(vf, hf)) * 0.95 * zoom;
    camera.position.copy(s.center).addScaledVector(dir, dist);
    camera.lookAt(s.center);
    renderer.render(scene, camera);
  }

  resize();
  // заранее отрисовать каждый слайд: шейдеры и текстуры готовятся сейчас, а не в момент переключения (иначе рывок)
  slides.forEach((s, i) => { show(i); t = 99; frame(0); });
  show(debug ? Math.max(1, Math.min(+debug[1], slides.length)) - 1 : 0);
  if (debug && debug[2] != null) t = +debug[2];
  frame(0);
  box.classList.add('is-3d');
  box.append(canvas, ui);
  if (debug) { document.documentElement.dataset.hero = 'ok'; return; }
  if (reduce) return;

  // анимация идёт, только пока первый экран виден и вкладка открыта
  let visible = true, last = 0, raf = 0;
  const loop = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; frame(dt);
    raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : stop(); }).observe(box);
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : run(); });
  run();
}

function fail(e) {
  // что-то пошло не так — оставляем обычную картинку
  box.classList.remove('is-3d');
  box.querySelectorAll('.hero-3d, .hero-ui').forEach((el) => el.remove());
  console.warn('PRISMA hero 3D:', e);
}
if (box && img) {
  // модели (~3.7 МБ) грузим после основной страницы, чтобы не тормозить каталог
  const go = () => start().catch(fail);
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}
