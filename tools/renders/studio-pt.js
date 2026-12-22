// Студия с трассировкой путей (WebGPU, three-gpu-pathtracer): свет настоящей фотостудии из HDR-карты Poly Haven,
// честные отражения, переотражённый свет и мягкие тени. Сцены — те же, что у studio.js (scenes.js), кадр строится так же.
// Картинка на прозрачном фоне; тень на полу собирается из трёх проходов:
//   C — предмет: пол «матовый» (камера его не видит, но свет от него падает на предмет и отражается в нём);
//   A — пол с тенью: «матовый» уже предмет; B — пустой пол. Тень = 1 − A / B.
import * as THREE from 'three/webgpu';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { WebGPUPathTracer, OIDNDenoiser } from 'three-gpu-pathtracer/webgpu';
import { initUNetFromURL } from 'oidn-webgpu';
import { texture as texNode } from 'three/tsl';
import { SCENES } from './scenes.js';

const BASE = 900;   // сторона готовой квадратной картинки, px

const renderer = new THREE.WebGPURenderer({ antialias: false, alpha: true, trackTimestamp: true });
await renderer.init();
renderer.setPixelRatio(1);
renderer.setSize(BASE, BASE);
renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);
const device = renderer.backend.device;

const tracer = new WebGPUPathTracer(renderer);
tracer.renderToCanvas = false;          // только копим сэмплы, картинку забираем сами
tracer.synchronizeRenderSize = false;
tracer.dynamicLowRes = false;
tracer.renderDelay = 0;
tracer.minSamples = 0;
tracer.adaptiveFrameBudget = false;
tracer.maxBounces = 10;

// шумоподавление Open Image Denoise (нейросеть Intel, веса Apache 2.0 в oidn/): по цвету, альбедо и нормалям
const denoiser = new OIDNDenoiser({ initUNetFromURL, auxWeightsUrl: './oidn/rt_hdr_alb_nrm.tza' });
denoiser.addEventListener('error', (e) => console.error('OIDN', e.error?.message || e.error));
const blitMat = new THREE.MeshBasicNodeMaterial();
blitMat.blending = THREE.NoBlending; blitMat.toneMapped = false;
const blitQuad = new THREE.QuadMesh(blitMat);
let blitTex = null;

const hdrCache = {};
const loadHdr = (name) => (hdrCache[name] ??= new HDRLoader().loadAsync(`./hdri/${name}.hdr`).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; return t; }));

function worldPoints(root, max = 30000) {
  const pts = [];
  root.updateMatrixWorld(true);
  let total = 0;
  root.traverse((o) => { if (o.isMesh && o.visible) total += o.geometry.attributes.position.count; });
  const step = Math.max(1, Math.ceil(total / max));
  root.traverse((o) => {
    if (!o.isMesh || !o.visible || o.userData.noFit) return;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i += step) pts.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
  });
  return pts;
}

// камера — как в studio.js: направление из углов, расстояние и центр подбираются по проекции модели
function frame(spec, model, holder, sphere, W, H) {
  const R = sphere.radius;
  const cam = new THREE.PerspectiveCamera(spec.fov ?? 24, W / H, R * 0.05, R * 60);
  const az = THREE.MathUtils.degToRad(spec.az ?? 0), el = THREE.MathUtils.degToRad(spec.el ?? 18);
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const target = sphere.center.clone();
  let dist = R / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2));
  let pts = [];
  model.traverse((o) => { if (o.userData.focus) for (const p of worldPoints(o)) pts.push(p); });
  if (!pts.length) pts = worldPoints(holder);
  const want = spec.fit ?? 0.78;
  const v = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
  for (let i = 0; i < 6; i++) {
    cam.position.copy(target).addScaledVector(dir, dist);
    cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { v.copy(p).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const k = Math.max((x1 - x0) / 2 / want, (y1 - y0) / 2 / want);
    right.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1);
    const halfH = dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    target.addScaledVector(right, (x0 + x1) / 2 * halfH * cam.aspect).addScaledVector(up, ((y0 + y1) / 2 + (spec.lift ?? 0)) * halfH);
    dist *= k;
  }
  cam.position.copy(target).addScaledVector(dir, dist);
  cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  return cam;
}

// трассировщик понимает только Standard/Physical: «плоские» материалы превращаем в светящиеся, служебные рамки прячем
function prepMaterials(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.noShadow) o.visibleToShadowRays = false;
    const m = o.material;
    if (Array.isArray(m)) return;
    if (m.colorWrite === false || (m.transparent && m.opacity === 0)) { o.visible = false; return; }
    if (m.isMeshBasicMaterial) {
      const s = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: m.color, emissiveMap: m.map, emissiveIntensity: 1, roughness: 1, transparent: m.transparent,
        map: m.transparent ? m.map : null,   // прозрачный фон у светящихся цифр берётся из альфы картинки (цвет остаётся чёрным)
        opacity: m.opacity, alphaMap: m.alphaMap, side: m.side });
      s.name = m.name; o.material = s; m.dispose();
    } else if (!m.isMeshStandardMaterial) {
      const s = new THREE.MeshStandardMaterial({ color: m.color ?? 0x808080, map: m.map ?? null, roughness: 0.6 });
      s.name = m.name; o.material = s; m.dispose();
    }
    // three.js сам ограничивает ior до 2.333, трассировщик — нет: ior=1000 из модели зарядки делал корпус зеркалом
    if (o.material.ior > 2.333) o.material.ior = 2.333;
  });
}

// копим сэмплы, пока каждый пиксель не наберёт spp; видеокарте даём доделать работу между вызовами
async function accumulate(spp, budget, label) {
  tracer.maxSamples = spp;
  tracer.frameBudget = budget;
  tracer.reset();
  const t0 = performance.now();
  for (;;) {
    tracer.renderSample();
    await device.queue.onSubmittedWorkDone();
    if (tracer.complete) break;
    if (performance.now() - t0 > 15 * 60e3) throw new Error('трассировка не сошлась за 15 минут');
  }
  const c = await tracer.getSampleCountsAsync();
  stats[label] = { ms: Math.round(performance.now() - t0), msps: +(c.samplesPerSecond / 1e6).toFixed(1), avg: Math.round(c.avg) };
  return performance.now() - t0;
}

let stats = {};
const rtCache = {};
async function readAccumulated(W, H) {
  const key = W + 'x' + H;
  const rt = (rtCache[key] ??= new THREE.RenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false }));
  tracer.renderTo(rt, { output: 'accumulated', resize: false });
  return new Float32Array(await renderer.readRenderTargetPixelsAsync(rt, 0, 0, W, H));
}
// результат шумоподавления лежит в текстуре видеокарты — копируем её в свою цель без смешивания и читаем
async function readDenoised(W, H) {
  const key = 'd' + W + 'x' + H;
  const rt = (rtCache[key] ??= new THREE.RenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false }));
  if (blitTex !== denoiser.texture) { blitTex = denoiser.texture; blitMat.colorNode = texNode(blitTex); blitMat.needsUpdate = true; }
  renderer.setRenderTarget(rt); blitQuad.render(renderer); renderer.setRenderTarget(null);
  return new Float32Array(await renderer.readRenderTargetPixelsAsync(rt, 0, 0, W, H));
}

// тональная компрессия Khronos PBR Neutral (как THREE.NeutralToneMapping) и перевод в sRGB
function neutral(c) {
  const sc = 0.8 - 0.04, de = 0.15;
  const x = Math.min(c[0], c[1], c[2]);
  const off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  c[0] -= off; c[1] -= off; c[2] -= off;
  const peak = Math.max(c[0], c[1], c[2]);
  if (peak < sc) return c;
  const d = 1 - sc, np = 1 - (d * d) / (peak + d - sc);
  const k = np / peak; c[0] *= k; c[1] *= k; c[2] *= k;
  const g = 1 - 1 / (de * (peak - np) + 1);
  for (let i = 0; i < 3; i++) c[i] = c[i] * (1 - g) + np * g;
  return c;
}
const srgb = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

// размытие с весами: тень сглаживается, но пиксели, где пол закрыт предметом, в неё не подмешиваются
function weightedBlur(val, wt, W, H, r) {
  const a = new Float32Array(W * H), b = new Float32Array(W * H), wa = new Float32Array(W * H), wb = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) { a[i] = val[i] * wt[i]; wa[i] = wt[i]; }
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < H; y++) {       // по строкам
      let s = 0, sw = 0;
      for (let x = -r; x < W + r; x++) {
        const xi = x + r; if (xi < W) { s += a[y * W + xi]; sw += wa[y * W + xi]; }
        const xo = x - r - 1; if (xo >= 0) { s -= a[y * W + xo]; sw -= wa[y * W + xo]; }
        if (x >= 0 && x < W) { b[y * W + x] = s; wb[y * W + x] = sw; }
      }
    }
    for (let x = 0; x < W; x++) {       // по столбцам
      let s = 0, sw = 0;
      for (let y = -r; y < H + r; y++) {
        const yi = y + r; if (yi < H) { s += b[yi * W + x]; sw += wb[yi * W + x]; }
        const yo = y - r - 1; if (yo >= 0) { s -= b[yo * W + x]; sw -= wb[yo * W + x]; }
        if (y >= 0 && y < H) { a[y * W + x] = s; wa[y * W + x] = sw; }
      }
    }
  }
  const out = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) out[i] = wa[i] > 1e-6 ? a[i] / wa[i] : 0;
  return out;
}

window.SCENES = SCENES;
// opts: hdri, rot (поворот карты, °), env (яркость карты), exposure, spp (предмет), sppA/sppB (пол), shadow (сила тени), budget
window.renderScene = async (name, preview = false, opts = {}) => {
  const spec = SCENES[name];
  if (!spec) throw new Error('нет сцены ' + name);
  const o = { hdri: 'photo_studio_01', rot: 270, env: 0.55, exposure: 1.3, key: 6, keySize: 2.6, keyPos: [-1.1, 4, 1.5], fill: 2.5, fillSize: 2.2, fillPos: [3.2, 1.4, 1.8], spp: 512, sppA: 256, sppB: 96, shadow: 0.9, budget: 3e6, blur: 3, denoise: true, ...spec.pt, ...opts };
  const aspect = spec.aspect ?? 1;
  let W = Math.round(BASE * (aspect >= 1 ? aspect : 1)), H = Math.round(BASE / (aspect >= 1 ? 1 : aspect));
  if (preview) { W = Math.round(W / 2); H = Math.round(H / 2); }
  renderer.setSize(W, H);
  tracer.setSize(W, H);
  const times = {}; stats = {};

  const scene = new THREE.Scene();
  scene.environment = await loadHdr(o.hdri);
  scene.environmentIntensity = o.env * (spec.env ?? 0.9) / 0.9;
  scene.environmentRotation.y = THREE.MathUtils.degToRad(o.rot);
  scene.background = null;

  let t = performance.now();
  const model = await spec.build();
  const holder = new THREE.Group();
  holder.add(model);
  holder.rotation.y = THREE.MathUtils.degToRad(spec.rotY ?? 0);
  scene.add(holder);
  holder.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(holder, true);
  const c0 = box.getCenter(new THREE.Vector3());
  holder.position.set(-c0.x, -box.min.y, -c0.z);
  holder.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(holder, true);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const R = sphere.radius;
  const cam = frame(spec, model, holder, sphere, W, H);
  prepMaterials(model);

  // софтбокс: большой прямоугольный источник сверху спереди-слева — мягкая тень прямо под предметом, как в предметной съёмке
  // и заполняющий справа — подсвечивает теневую сторону
  for (const [i, size, pos] of [[o.key, o.keySize, o.keyPos], [o.fill, o.fillSize, o.fillPos]]) {
    if (!(i > 0)) continue;
    const kl = new THREE.RectAreaLight(0xffffff, i, R * size, R * size);
    kl.position.set(sphere.center.x + pos[0] * R, sphere.center.y + pos[1] * R, sphere.center.z + pos[2] * R);
    kl.lookAt(sphere.center);
    kl.visibleToCameraRays = false;
    scene.add(kl);
  }

  // пол: белый матовый; в проходе C камера его не видит
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R * 60, R * 60), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -R * 0.001;
  scene.add(floor);
  scene.updateMatrixWorld(true);

  const mats = [];
  model.traverse((m) => { if (m.isMesh && m.visible) mats.push(m.material); });

  // C — предмет
  floorMat.matte = true; mats.forEach((m) => { m.matte = false; });
  tracer.setDenoiser(o.denoise ? denoiser : null);
  await tracer.setScene(scene, cam);
  times.setup = performance.now() - t;
  times.C = await accumulate(o.spp, o.budget, 'C');
  const C = await readAccumulated(W, H);
  const Cd = o.denoise ? await readDenoised(W, H) : null;
  if (o.debug) window.__dbg = { C, Cd, W, H };
  tracer.setDenoiser(null);
  // A — пол с тенью
  floorMat.matte = false; mats.forEach((m) => { m.matte = true; });
  tracer.updateMaterials();
  times.A = await accumulate(o.sppA, o.budget, 'A');
  const A = await readAccumulated(W, H);
  // B — пустой пол
  holder.removeFromParent();
  await tracer.setScene(scene, cam);
  times.B = await accumulate(o.sppB, o.budget, 'B');
  const B = await readAccumulated(W, H);
  scene.add(holder);

  // сборка: предмет поверх чёрной тени с прозрачностью s. Яркость пола в A и B сначала сглаживается,
  // потом делится — так шум не превращается в серую дымку по всему полу
  const N = W * H, la = new Float32Array(N), wa = new Float32Array(N), lb = new Float32Array(N), wb = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const aA = A[i * 4 + 3], aB = B[i * 4 + 3];
    if (aA > 0.02) { la[i] = lum(A[i * 4], A[i * 4 + 1], A[i * 4 + 2]); wa[i] = aA; }   // цвет в буфере «прямой», не умножен на альфу
    if (aB > 0.02) { lb[i] = lum(B[i * 4], B[i * 4 + 1], B[i * 4 + 2]); wb[i] = aB; }
  }
  const sc = preview ? 0.5 : 1;
  // два масштаба: у предмета тень плотная и чёткая — сглаживаем чуть-чуть; вдали слабая и шумная — сильно
  const LA = weightedBlur(la, wa, W, H, Math.max(1, Math.round(o.blur * sc)));
  const LAw = weightedBlur(la, wa, W, H, Math.max(2, Math.round(o.blur * 5 * sc)));
  const LB = weightedBlur(lb, wb, W, H, Math.max(2, Math.round(12 * sc)));   // пустой пол гладкий
  const shadow = new Float32Array(N), floor0 = 0.012;
  for (let i = 0; i < N; i++) {
    if (!(wa[i] > 0 && LB[i] > 1e-6)) continue;
    const sn = 1 - LA[i] / LB[i], sw = 1 - LAw[i] / LB[i];
    const t = Math.min(1, Math.max(0, (sw - 0.06) / 0.14)), k = t * t * (3 - 2 * t);
    const v = sw * (1 - k) + sn * k;
    shadow[i] = Math.min(1, Math.max(0, (v - floor0) / (1 - floor0)));
  }

  // белые и светлые предметы: при общей экспозиции их освещённые грани упираются в 1 и сливаются в плоское белое.
  // Берём «типичный» пиксель предмета (перцентиль aeQ по яркости) и, если он ярче aeMax,
  // убавляем экспозицию только для этой картинки (не ниже aeFloor от обычной). Тёмные и цветные предметы не меняются
  let expo = o.exposure;
  if (o.autoExposure !== false) {
    const P0 = Cd || C, pk = [];
    for (let i = 0; i < N; i++) if (C[i * 4 + 3] > 0.9) pk.push(lum(P0[i * 4], P0[i * 4 + 1], P0[i * 4 + 2]));
    if (pk.length > 100) {
      pk.sort((a, b) => a - b);
      const q = pk[Math.floor(pk.length * (o.aeQ ?? 0.7))] * expo, lim = o.aeMax ?? 0.8;
      if (q > lim) expo = Math.max(expo * (o.aeFloor ?? 0.55), expo * lim / q);
    }
  }

  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const g = out.getContext('2d');
  const img = g.createImageData(W, H);
  const d = img.data, col = [0, 0, 0], P = Cd || C;   // цвет — после шумоподавления, прозрачность — накопленная
  const fade = (u) => Math.min(1, u / 0.07, (1 - u) / 0.07);   // тень мягко гаснет к краям кадра
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x, ca = Math.min(1, C[i * 4 + 3]);
      const sa = Math.max(0, shadow[i] * o.shadow * Math.max(0, fade(x / W)) * Math.max(0, fade(y / H)));
      const a = ca + (1 - ca) * sa;
      if (a <= 0.002) continue;
      if (ca > 1e-4) {
        col[0] = P[i * 4] * expo; col[1] = P[i * 4 + 1] * expo; col[2] = P[i * 4 + 2] * expo;
        neutral(col);
      } else { col[0] = col[1] = col[2] = 0; }
      // предмет (доля ca) поверх чёрной тени: итоговый цвет = цвет предмета · ca / a
      const k = ca / a;
      d[i * 4] = Math.round(255 * srgb(Math.min(1, Math.max(0, col[0]))) * k);
      d[i * 4 + 1] = Math.round(255 * srgb(Math.min(1, Math.max(0, col[1]))) * k);
      d[i * 4 + 2] = Math.round(255 * srgb(Math.min(1, Math.max(0, col[2]))) * k);
      d[i * 4 + 3] = Math.round(255 * a);
    }
  }
  g.putImageData(img, 0, 0);
  const url = out.toDataURL('image/webp', spec.quality ?? 0.9);

  scene.traverse((m) => {
    if (m.geometry) m.geometry.dispose();
    if (m.material) [].concat(m.material).forEach((x) => x.dispose());
  });
  console.log(name, W + 'x' + H, 'setup ' + Math.round(times.setup), 'exposure ' + expo.toFixed(2), JSON.stringify(stats));
  return url;
};
window.studioReady = true;
