// Анимация первого экрана: три слайда с 3D-моделями товаров (three.js подключается с CDN, см. importmap в index.html).
// Модели — те же, что для картинок каталога: tools/renders/models.js.
// Если 3D не запустилось (нет WebGL, не загрузился CDN, ошибка) — остаётся обычная картинка hero.webp.
// Проверка конкретного кадра: index.html?hero=2,3.5 — слайд 2, секунда 3.5, без анимации.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { tws, screenGlass, magPowerbank, phoneBody, PHONE } from '../tools/renders/models.js';

const box = document.querySelector('.hero-img');
const img = box && box.querySelector('img');
const PI = Math.PI;

// ---------- плавность ----------
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const easeBack = (x) => { const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
function setPose(obj, from, to, k) {
  obj.position.set(lerp(from.p[0], to.p[0], k), lerp(from.p[1], to.p[1], k), lerp(from.p[2], to.p[2], k));
  obj.rotation.set(lerp(from.r[0], to.r[0], k), lerp(from.r[1], to.r[1], k), lerp(from.r[2], to.r[2], k));
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.redraw = (...a) => { g.clearRect(0, 0, w, h); draw(g, w, h, ...a); tex.needsUpdate = true; };
  tex.redraw();
  return tex;
}
// блик: светлая диагональная полоса на прозрачном фоне, двигается сдвигом текстуры
function glintTexture() {
  const tex = canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, w, 0);
    gr.addColorStop(0.36, 'rgba(255,255,255,0)');
    gr.addColorStop(0.47, 'rgba(255,255,255,.55)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.95)');
    gr.addColorStop(0.53, 'rgba(255,255,255,.55)');
    gr.addColorStop(0.64, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}
// мягкая тень-пятно под предметом
const shadowTex = canvasTexture(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.45, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
function blobShadow() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -PI / 2;
  return m;
}

// ================= Слайд 1: наушники =================
function slideBuds() {
  const root = new THREE.Group();
  const model = tws({ color: 0xf4f4f2, finish: 'gloss' });
  const [, lid, , , b1, b2] = model.children;
  const w = 6.2, h = 4.6, d = 2.8, split = h * 0.6, gap = 0.035;
  // крышка на петле у задней кромки
  const hinge = new THREE.Group();
  hinge.position.set(0, split + gap, -d / 2);
  model.remove(lid); hinge.add(lid);
  lid.position.y -= split + gap; lid.position.z += d / 2;
  model.add(hinge);
  model.remove(b1, b2);
  root.add(model, b1, b2);
  model.position.x = 0;
  const poses = [
    { in: { p: [-1.3, split - 0.9, 0], r: [0, 0, 0] }, out: { p: [-4.4, 7.6, 2.6], r: [0.35, -0.8, 0.45] }, phase: 0 },
    { in: { p: [1.3, split - 0.9, 0], r: [0, PI, 0] }, out: { p: [4.4, 8.3, 1.8], r: [-0.25, 2.5, -0.35] }, phase: 1.7 },
  ];
  return {
    name: 'Беспроводные наушники', cat: 'Наушники', root, dur: 7.5,
    update(t) {
      root.rotation.y = -0.45 + 0.22 * Math.sin(t * 0.55);
      root.position.y = 0.25 * Math.sin(t * 1.3);
      hinge.rotation.x = -1.95 * easeBack(seg(t, 0.5, 1.5));
      const k = easeOut(seg(t, 1.2, 2.8));
      [b1, b2].forEach((b, i) => {
        const P = poses[i];
        setPose(b, P.in, P.out, k);
        b.position.y += k * 0.3 * Math.sin(t * 1.6 + P.phase);
        b.rotation.y += k * 0.35 * Math.sin(t * 0.7 + P.phase);
        b.visible = k > 0.02;   // пока закрыт кейс — наушники внутри
      });
    },
  };
}

// ================= Слайд 2: защитное стекло ложится на экран =================
function slideGlass() {
  const root = new THREE.Group();
  const set = screenGlass({});
  const [ph, glass] = set.children;
  ph.position.set(0, 0, 0); ph.rotation.set(0, 0, 0);
  glass.position.set(0, 0, 0); glass.rotation.set(0, 0, 0);
  const phone = new THREE.Group();
  phone.add(ph, glass);
  root.add(phone);
  const restZ = PHONE.d / 2 + 0.1;
  const tex = glintTexture();
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(PHONE.w - 0.7, PHONE.h - 0.7),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glint.position.z = restZ + 0.06;
  phone.add(glint);
  const far = { p: [4.5, 5.5, 9], r: [0.55, -0.75, 0.4] };
  const hover = { p: [0, 0, restZ + 1.4], r: [0, 0, 0] };
  const rest = { p: [0, 0, restZ], r: [0, 0, 0] };
  return {
    name: 'Защитные стёкла', cat: 'Чехлы и стёкла', root, dur: 7,
    update(t) {
      phone.rotation.set(-0.18 + 0.05 * Math.sin(t * 0.6), -0.38 + 0.12 * Math.sin(t * 0.45), -0.38);
      root.position.y = 0.2 * Math.sin(t * 1.2);
      // подлетает и разворачивается параллельно экрану…
      const a = easeOut(seg(t, 0.3, 2.0));
      // …и мягко ложится
      const b = easeInOut(seg(t, 2.0, 2.7));
      if (b > 0) setPose(glass, hover, rest, b); else setPose(glass, far, hover, a);
      // лёгкая «отдача» телефона в момент касания
      const touch = seg(t, 2.7, 3.1);
      phone.position.z = -0.25 * Math.sin(touch * PI);
      // блик пробегает по стеклу
      const g = seg(t, 2.85, 3.9);
      tex.offset.set(lerp(-0.75, 0.75, easeInOut(g)), 0);
      glint.material.opacity = Math.sin(g * PI) * 0.9;
    },
  };
}

// ================= Слайд 3: магнитный повербанк и зарядка =================
function slidePower() {
  const root = new THREE.Group();
  const phone = new THREE.Group();
  const body = phoneBody(0x3a3d4a);                       // задняя сторона с камерами — к +z
  // лицевая сторона: экран, рамка и «чёлка» из модели телефона со стеклом, развёрнутые на −z
  const [ph] = screenGlass({}).children;
  const [, bezel, screen, island] = ph.children;
  const front = new THREE.Group();
  front.add(bezel, screen, island);
  front.rotation.y = PI;
  let pct = -1;
  const charge = canvasTexture(360, 760, (g, w, h, p = 23) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#15161c'); grd.addColorStop(1, '#07080b');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.46, r = 118;
    g.lineCap = 'round'; g.lineWidth = 16;
    g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(cx, cy, r, 0, 2 * PI); g.stroke();
    g.strokeStyle = p >= 100 ? '#34c759' : '#ff7a1a';
    g.beginPath(); g.arc(cx, cy, r, -PI / 2, -PI / 2 + 2 * PI * p / 100); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 76px Onest, system-ui, Arial'; g.fillText(p + '%', cx, cy + 4);
    g.font = '500 30px Onest, system-ui, Arial'; g.fillStyle = 'rgba(255,255,255,.7)';
    g.fillText(p >= 100 ? 'Заряжено' : '⚡ Заряжается', cx, cy + r + 70);
  });
  screen.material = screen.material.clone();
  screen.material.emissiveMap = charge;
  screen.material.emissiveIntensity = 0.85;
  phone.add(body, front);
  root.add(phone);

  // повербанк: магнитное кольцо смотрит на заднюю крышку телефона
  const pb = magPowerbank({ color: 0xf0e4d2 });
  pb.rotation.set(0, 0, 0);
  pb.children[0].position.y = -3.4;
  const pbw = new THREE.Group();
  pbw.add(pb);
  phone.add(pbw);
  const ringY = -1.3, restZ = PHONE.d / 2 + 0.68;
  const start = { p: [7, -7, 10], r: [0.7, PI + 1.0, -0.6] };
  const rest = { p: [0, ringY, restZ], r: [0, PI, 0] };
  // вспышка магнитного кольца
  const flash = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.09, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  flash.position.set(0, ringY + 0.2, PHONE.d / 2 + 0.02);
  phone.add(flash);
  return {
    name: 'Магнитные повербанки', cat: 'Повербанки', root, dur: 8,
    update(t) {
      root.position.y = 0.2 * Math.sin(t * 1.1);
      // повербанк разгоняется к телефону и примагничивается
      const a = seg(t, 0.3, 1.5);
      setPose(pbw, start, rest, easeIn(a));
      pbw.rotation.set(lerp(start.r[0], rest.r[0], easeOut(a)), lerp(start.r[1], rest.r[1], easeOut(a)), lerp(start.r[2], rest.r[2], easeOut(a)));
      const f = seg(t, 1.5, 2.4);
      flash.material.opacity = f > 0 && f < 1 ? (1 - f) * 1.2 : 0;
      flash.scale.setScalar(1 + easeOut(f) * 0.9);
      const jolt = Math.sin(seg(t, 1.5, 1.8) * PI);
      // телефон разворачивается экраном к нам
      const turn = easeInOut(seg(t, 2.5, 3.8));
      phone.rotation.set(-0.1 + 0.04 * jolt, 0.42 + turn * (PI - 0.84) + 0.08 * Math.sin(t * 0.5), 0.14);
      phone.position.z = -0.3 * jolt;
      const p = Math.round(lerp(23, 100, easeInOut(seg(t, 3.9, 6.9))));
      if (p !== pct) { pct = p; charge.redraw(p); }
    },
  };
}

// ================= сцена, камера, переходы =================
function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const canvas = renderer.domElement;
  canvas.className = 'hero-3d';
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(-1, 3.4, 1.6);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5); fill.position.set(2.2, 0.9, 1.4);
  const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(0.5, 1.6, -2.2);
  scene.add(key, fill, rim);

  const slides = [slideBuds(), slideGlass(), slidePower()];
  // кадр подбирается по конечной позе каждого слайда
  slides.forEach((s) => {
    s.update(99);
    s.root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(s.root, true);
    s.center = b.getCenter(new THREE.Vector3());
    s.radius = b.getBoundingSphere(new THREE.Sphere()).radius;
    s.shadow = blobShadow();
    s.shadow.position.set(s.center.x, b.min.y - s.radius * 0.12, s.center.z);
    s.shadow.scale.set(s.radius * 1.5, s.radius * 0.55, 1);
    s.shadow.material.opacity = 0.5;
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
  function caption() {
    $num.textContent = '0' + (cur + 1) + ' / 0' + slides.length;
    $name.textContent = slides[cur].name;
  }
  function show(i) {
    slides.forEach((s, k) => { s.group.visible = k === i; });
    cur = i; t = reduce ? 99 : 0; caption();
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
    // расстояние, при котором шар вокруг модели помещается в кадр по высоте и ширине
    const vf = THREE.MathUtils.degToRad(camera.fov / 2);
    const hf = Math.atan(Math.tan(vf) * camera.aspect);
    const dist = s.radius / Math.sin(Math.min(vf, hf)) * 0.95 * zoom;
    camera.position.copy(s.center).addScaledVector(dir, dist);
    camera.lookAt(s.center);
    renderer.render(scene, camera);
  }

  resize();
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

try {
  if (box && img) start();
} catch (e) {
  // что-то пошло не так — оставляем обычную картинку
  box && box.classList.remove('is-3d');
  box && box.querySelectorAll('.hero-3d, .hero-ui').forEach((el) => el.remove());
  console.warn('PRISMA hero 3D:', e);
}
