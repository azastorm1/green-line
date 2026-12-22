// 3D-модели товаров, собранные из простых форм. Единицы — примерно сантиметры.
// Каждая функция возвращает THREE.Group; студия сама ставит модель на пол и подбирает камеру.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const v2 = (x, y) => new THREE.Vector2(x, y);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const deg = (d) => d * PI / 180;

// ---------- общие помощники ----------
function grp(...children) { const g = new THREE.Group(); children.flat().forEach((c) => c && g.add(c)); return g; }
function put(obj, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); return obj; }
function mesh(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return put(new THREE.Mesh(geo, mat), x, y, z, rx, ry, rz); }
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k);
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

// ---------- текстуры ----------
const TEX = {};
function canvasTex(key, w, h, draw, { srgb = true, repeat } = {}) {
  if (key && TEX[key]) return TEX[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  if (key) TEX[key] = t;
  return t;
}
// рельеф трикотажа / ткани динамика
function knitTex(rx, ry) {
  return canvasTex(`knit-${rx}-${ry}`, 256, 256, (g, w, h) => {
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h);
    const n = 32, s = w / n;
    for (let j = 0; j < n; j++) for (let i = -1; i <= n; i++) {
      const x = i * s + (j % 2 ? s / 2 : 0), y = j * s;
      const grd = g.createRadialGradient(x + s / 2, y + s / 2, 0, x + s / 2, y + s / 2, s * 0.62);
      const b = 190 + Math.random() * 50 | 0;
      grd.addColorStop(0, `rgb(${b},${b},${b})`); grd.addColorStop(1, 'rgb(60,60,60)');
      g.fillStyle = grd; g.fillRect(x, y, s, s);
    }
  }, { srgb: false, repeat: [rx, ry] });
}
// перфорация (решётка динамика, сетка микрофона)
function holesTex(rx, ry) {
  return canvasTex(`holes-${rx}-${ry}`, 128, 128, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#000000';
    const n = 8, s = w / n;
    for (let j = 0; j < n; j++) for (let i = -1; i <= n; i++) {
      g.beginPath(); g.arc(i * s + (j % 2 ? s / 2 : 0) + s / 2, j * s + s / 2, s * 0.28, 0, 2 * PI); g.fill();
    }
  }, { srgb: false, repeat: [rx, ry] });
}
function rainbowTex() {
  return canvasTex('rainbow', 512, 8, (g, w) => {
    const grd = g.createLinearGradient(0, 0, w, 0);
    ['#ff3b5c', '#ff9f1c', '#ffe14d', '#3ddc84', '#2fb5ff', '#7a5cff', '#ff3bd4', '#ff3b5c'].forEach((c, i, a) => grd.addColorStop(i / (a.length - 1), c));
    g.fillStyle = grd; g.fillRect(0, 0, w, 8);
  });
}

// ---------- циферблаты и экраны ----------
function faceDigital(accent = '#ff9f0a', key = 'fd') {
  return canvasTex(`${key}-${accent}`, 440, 520, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const ring = (cx, cy, r, col, frac) => {
      g.lineWidth = 16; g.lineCap = 'round';
      g.strokeStyle = col + '44'; g.beginPath(); g.arc(cx, cy, r, 0, 2 * PI); g.stroke();
      g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, r, -PI / 2, -PI / 2 + 2 * PI * frac); g.stroke();
    };
    g.fillStyle = accent; g.font = '600 34px "Segoe UI", Arial'; g.textAlign = 'left';
    g.fillText('ПТ 14', 46, 88);
    g.fillStyle = '#fff'; g.font = '600 150px "Segoe UI", Arial'; g.textAlign = 'center';
    g.fillText('10:09', w / 2, 270);
    ring(120, 395, 52, '#ff375f', 0.72); ring(120, 395, 32, '#a6ff00', 0.55);
    ring(320, 395, 52, '#30d0ff', 0.4);
    g.fillStyle = '#fff'; g.font = '600 30px "Segoe UI", Arial'; g.fillText('72', 320, 405);
  });
}
function faceAnalog(accent = '#ff6a00', key = 'fa', rugged = false) {
  return canvasTex(`${key}-${accent}-${rugged}`, 512, 512, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#000'; g.fillRect(0, 0, w, w);
    const grd = g.createRadialGradient(c, c, 20, c, c, c);
    grd.addColorStop(0, '#1c1f24'); grd.addColorStop(1, '#050505');
    g.fillStyle = grd; g.beginPath(); g.arc(c, c, c, 0, 2 * PI); g.fill();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * 2 * PI, big = i % 5 === 0;
      g.strokeStyle = big ? '#fff' : '#777'; g.lineWidth = big ? 8 : 3;
      g.beginPath(); g.moveTo(c + Math.sin(a) * (c - 18), c - Math.cos(a) * (c - 18));
      g.lineTo(c + Math.sin(a) * (c - (big ? 58 : 36)), c - Math.cos(a) * (c - (big ? 58 : 36))); g.stroke();
    }
    if (rugged) {
      g.fillStyle = accent; g.font = '700 54px "Segoe UI", Arial'; g.textAlign = 'center';
      g.fillText('20:08', c, c + 112);
      g.fillStyle = '#9aa'; g.font = '600 28px "Segoe UI", Arial'; g.fillText('♥ 72   ⚡ 86%', c, c - 92);
    } else {
      g.fillStyle = '#ddd'; g.font = '600 30px "Segoe UI", Arial'; g.textAlign = 'center';
      g.fillText('ПТ 14', c, c + 120);
    }
    const hand = (a, len, wid, col) => { g.strokeStyle = col; g.lineWidth = wid; g.lineCap = 'round'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.sin(a) * len, c - Math.cos(a) * len); g.stroke(); };
    hand(deg(305), c * 0.48, 16, '#fff'); hand(deg(54), c * 0.72, 11, '#fff'); hand(deg(190), c * 0.8, 4, accent);
    g.fillStyle = accent; g.beginPath(); g.arc(c, c, 12, 0, 2 * PI); g.fill();
  });
}
function faceKids(bg1, bg2, key) {
  return canvasTex(`fk-${key}`, 440, 520, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, bg1); grd.addColorStop(1, bg2);
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.font = '700 120px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillText('09:28', w / 2, 190);
    g.font = '600 32px "Segoe UI", Arial'; g.fillText('ПТ 14 · 4G', w / 2, 240);
    const cols = ['#ffd166', '#06d6a0', '#ef476f', '#118ab2'];
    cols.forEach((col, i) => { const x = 70 + i * 100; g.fillStyle = col; g.beginPath(); g.arc(x, 380, 36, 0, 2 * PI); g.fill(); g.fillStyle = '#ffffffcc'; g.beginPath(); g.arc(x, 380, 14, 0, 2 * PI); g.fill(); });
  });
}
function dotDigits(text, key, color = '#ffffff') {
  return canvasTex(`dd-${key}`, 512, 160, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = color; g.font = '700 128px "Consolas", "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 6);
    // точечная матрица: оставляем только точки сетки
    const img = g.getImageData(0, 0, w, h); const d = img.data; const step = 8;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; const dx = (x % step) - step / 2, dy = (y % step) - step / 2;
      if (dx * dx + dy * dy > 7) d[i + 3] = 0;
    }
    g.putImageData(img, 0, 0);
  });
}
function tabletScreen(key, c1, c2) {
  return canvasTex(`ts-${key}`, 1024, 640, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, c1); grd.addColorStop(1, c2);
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffffdd'; g.font = '600 64px "Segoe UI", Arial'; g.fillText('10:09', 60, 110);
    const cols = ['#ff6b6b', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5', '#f15bb5', '#00bbf9', '#fee440', '#ff9f1c', '#2ec4b6', '#e71d36', '#8338ec'];
    for (let i = 0; i < 12; i++) {
      const x = 90 + (i % 6) * 150, y = 220 + Math.floor(i / 6) * 170;
      g.fillStyle = cols[i]; roundRect2d(g, x, y, 100, 100, 26); g.fill();
      g.fillStyle = '#ffffff99'; g.beginPath(); g.arc(x + 50, y + 50, 22, 0, 2 * PI); g.fill();
    }
  });
}
function phoneScreen() {
  return canvasTex('phone', 360, 760, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#1b2a4a'); grd.addColorStop(0.55, '#3b2a5a'); grd.addColorStop(1, '#0d0f14');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffffe0'; g.font = '300 120px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillText('9:41', w / 2, 230);
  });
}
function roundRect2d(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ---------- материалы ----------
export const MAT = {
  plastic: (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.4, clearcoat: 0.25, clearcoatRoughness: 0.35, ...o }),
  matte: (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.7, ...o }),
  soft: (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.78, sheen: 0.35, sheenRoughness: 0.7, sheenColor: 0xffffff, ...o }),
  gloss: (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, ...o }),
  metal: (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, metalness: 1, ...o }),
  satin: (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 1, ...o }),
  fabric: (c, r = [6, 6], o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, bumpMap: knitTex(r[0], r[1]), bumpScale: 3, ...o }),
  holes: (c, r = [10, 10], o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.4, bumpMap: holesTex(r[0], r[1]), bumpScale: 4, ...o }),
  glass: (o = {}) => new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transmission: 1, thickness: 0.3, ior: 1.5, ...o }),
  screen: (tex, o = {}) => new THREE.MeshPhysicalMaterial({ color: 0x030303, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.95, ...o }),
  glow: (c, i = 1.6) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i }),
  basic: (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o }),
  port: () => new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.6 }),
};

// ---------- геометрия ----------
function rrPath(p, w, h, r, cx = 0, cy = 0) {
  const rr = Array.isArray(r) ? r : [r, r, r, r];        // [низ-лево, низ-право, верх-право, верх-лево]
  const lim = Math.min(w, h) / 2 - 1e-4;
  const [bl, br, tr, tl] = rr.map((x) => Math.max(1e-4, Math.min(x, lim)));
  const x = cx - w / 2, y = cy - h / 2;
  p.moveTo(x + bl, y);
  p.lineTo(x + w - br, y); p.absarc(x + w - br, y + br, br, -PI / 2, 0, false);
  p.lineTo(x + w, y + h - tr); p.absarc(x + w - tr, y + h - tr, tr, 0, PI / 2, false);
  p.lineTo(x + tl, y + h); p.absarc(x + tl, y + h - tl, tl, PI / 2, PI, false);
  p.lineTo(x, y + bl); p.absarc(x + bl, y + bl, bl, PI, 1.5 * PI, false);
  return p;
}
const rrShape = (w, h, r, cx, cy) => rrPath(new THREE.Shape(), w, h, r, cx, cy);
const rrHole = (w, h, r, cx, cy) => rrPath(new THREE.Path(), w, h, r, cx, cy);
function smooth(g) {
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const m = mergeVertices(g, 1e-4); m.computeVertexNormals();
  return m;
}
// плитка со скруглёнными углами и рёбрами: w × h в плоскости XY, толщина d по Z
function slab(w, h, d, r, b, { holes = [], keepUV = false } = {}) {
  b = Math.min(b ?? Math.min(d * 0.35, (Array.isArray(r) ? Math.min(...r) : r) * 0.6 + 0.02), d / 2 - 1e-3);
  const rs = (Array.isArray(r) ? r : [r, r, r, r]).map((x) => Math.max(x - b, 0.002));
  const shape = rrShape(w - 2 * b, h - 2 * b, rs);
  holes.forEach((hh) => shape.holes.push(rrHole(hh.w + 2 * b, hh.h + 2 * b, (hh.r ?? 0.2) + b, hh.x ?? 0, hh.y ?? 0)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(d - 2 * b, 0.001), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 7, curveSegments: 28, steps: 1 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return keepUV ? g : smooth(g);
}
// рамка (кольцо из скруглённых прямоугольников)
function frame(w, h, r, wall, d, b = Math.min(wall * 0.45, d * 0.3)) {
  const shape = rrShape(w - 2 * b, h - 2 * b, Math.max(r - b, 0.01));
  shape.holes.push(rrHole(w - 2 * wall + 2 * b, h - 2 * wall + 2 * b, Math.max(r - wall + b, 0.01)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(d - 2 * b, 0.001), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 28 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return smooth(g);
}
// профиль вращения из ломаной со скруглёнными углами: [[x, y, r], ...]
function filleted(pts, n = 10) {
  const out = [];
  pts.forEach(([x, y, r = 0], i) => {
    if (!r || i === 0 || i === pts.length - 1) { out.push(v2(x, y)); return; }
    const p = v2(x, y), a = v2(pts[i - 1][0], pts[i - 1][1]).sub(p), b = v2(pts[i + 1][0], pts[i + 1][1]).sub(p);
    const rr = Math.min(r, a.length() / 2, b.length() / 2);
    const p0 = p.clone().addScaledVector(a.normalize(), rr), p2 = p.clone().addScaledVector(b.normalize(), rr);
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      out.push(v2(u * u * p0.x + 2 * u * t * p.x + t * t * p2.x, u * u * p0.y + 2 * u * t * p.y + t * t * p2.y));
    }
  });
  return out;
}
const lathe = (pts, seg = 96) => new THREE.LatheGeometry(filleted(pts), seg);
function circleProfile(r, n = 16) { const out = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; out.push(v2(Math.cos(a) * r, Math.sin(a) * r)); } return out; }
function rectProfile(u, v, r, n = 5) {   // u — толщина (в плоскости изгиба), v — ширина (вдоль up)
  const pts = []; const s = rrShape(u, v, r);
  s.getSpacedPoints(4 * (n + 4)).slice(0, -1).forEach((p) => pts.push(v2(p.x, p.y)));
  return pts;
}
// протяжка профиля вдоль кривой; up — направление «ширины» профиля
function sweep(points, profile, { closed = false, up = v3(0, 0, 1), segments = 200, caps = true } = {}) {
  const curve = points instanceof THREE.Curve ? points : new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  const P = curve.getSpacedPoints(segments);
  const n = profile.length, rings = closed ? segments : segments + 1;
  const pos = [], uv = [], idx = [];
  const frames = [];
  for (let i = 0; i < rings; i++) {
    const T = curve.getTangentAt(Math.min(i / segments, 1)).normalize();
    const B = up.clone().addScaledVector(T, -up.dot(T)).normalize();
    const N = new THREE.Vector3().crossVectors(B, T).normalize();
    frames.push([P[i], N, B]);
    profile.forEach((q, j) => {
      pos.push(P[i].x + N.x * q.x + B.x * q.y, P[i].y + N.y * q.x + B.y * q.y, P[i].z + N.z * q.x + B.z * q.y);
      uv.push(i / segments, j / n);
    });
  }
  for (let i = 0; i < (closed ? rings : rings - 1); i++) {
    const a = i * n, b = ((i + 1) % rings) * n;
    for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; idx.push(a + j, a + j2, b + j, a + j2, b + j2, b + j); }
  }
  if (!closed && caps) {
    [[0, -1], [rings - 1, 1]].forEach(([ri, sgn]) => {
      const [p, N, B] = frames[ri]; const base = pos.length / 3;
      pos.push(p.x, p.y, p.z); uv.push(0.5, 0.5);
      profile.forEach((q) => { pos.push(p.x + N.x * q.x + B.x * q.y, p.y + N.y * q.x + B.y * q.y, p.z + N.z * q.x + B.z * q.y); uv.push(0.5, 0.5); });
      for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; if (sgn > 0) idx.push(base, base + 1 + j, base + 1 + j2); else idx.push(base, base + 1 + j2, base + 1 + j); }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const tube = (points, r, opts = {}) => sweep(points, circleProfile(r, opts.radial ?? 14), opts);
function arcPts(cx, cy, rx, ry, a0, a1, n = 40, plane = 'xy', k = 0) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    out.push(plane === 'xy' ? v3(x, y, k) : v3(k, y, x));
  }
  return out;
}
function ellipseLoop(ry, rz, cz = 0, cy = 0, n = 64) { const out = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; out.push(v3(0, cy + Math.sin(a) * ry, cz + Math.cos(a) * rz)); } return out; }

// ---------- разъёмы и провода ----------
function connector(type, bodyMat) {
  const metal = MAT.metal(0xd8d8d8, { roughness: 0.22 });
  const g = grp();
  if (type === 'hdmi') {
    // широкий корпус, металлическая трапеция с позолоченными контактами
    g.add(mesh(slab(2.1, 1.05, 2.7, 0.32), bodyMat, 0, 0, -0.45));
    g.add(mesh(slab(1.5, 0.52, 1.2, 0.1, 0.03), MAT.metal(0xd6aa48, { roughness: 0.25 }), 0, 0, 1.45));
    g.add(mesh(new THREE.BoxGeometry(1.2, 0.26, 1.1), MAT.matte(0x111111), 0, 0, 1.52));
    g.add(mesh(new THREE.BoxGeometry(0.95, 0.05, 0.9), MAT.metal(0xd6aa48, { roughness: 0.3 }), 0, 0.02, 1.56));
    g.add(mesh(new THREE.CylinderGeometry(0.34, 0.48, 1.1, 24), bodyMat, 0, 0, -2.3, PI / 2));
    return g;
  }
  if (type === 'usbA') {
    g.add(mesh(slab(1.6, 0.8, 2.1, 0.22), bodyMat, 0, 0, -0.3));
    g.add(mesh(new THREE.BoxGeometry(1.22, 0.46, 1.3), metal, 0, 0, 1.35));
    g.add(mesh(new THREE.BoxGeometry(1.0, 0.1, 1.2), MAT.matte(0x111111), 0, 0.06, 1.42));
  } else if (type === 'usbC' || type === 'lightning' || type === 'micro') {
    g.add(mesh(slab(1.0, 0.56, 1.9, 0.26), bodyMat, 0, 0, -0.3));
    if (type === 'usbC') g.add(mesh(slab(0.84, 0.28, 0.7, 0.13, 0.03), metal, 0, 0, 0.95));
    else if (type === 'lightning') {
      // плоская пластина со скруглённым концом и золотыми контактами — так Lightning не путается с USB-C
      const blade = slab(0.74, 0.86, 0.15, 0.3, 0.035);
      blade.rotateX(PI / 2);
      g.add(mesh(blade, metal, 0, 0, 0.98));
      const gold = MAT.metal(0xd6aa48, { roughness: 0.3 });
      for (let i = 0; i < 8; i++) for (const s of [1, -1]) {
        g.add(mesh(new THREE.BoxGeometry(0.05, 0.014, 0.24), gold, -0.2625 + i * 0.075, s * 0.076, 1.14));
      }
    }
    else g.add(mesh(new THREE.BoxGeometry(0.72, 0.2, 0.62), metal, 0, 0, 0.92));
  }
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.8, 20), bodyMat, 0, 0, -1.55, PI / 2));
  return g;
}
// провод, свёрнутый кольцами, с разъёмами на концах
export function coiledCable({ color = 0xf2f2f0, a = 'usbC', b = 'usbC', loops = 3, R = 3.4, r = 0.17, cx = 0, cz = 0, braided = false, plug } = {}) {
  const mat = braided ? MAT.fabric(color, [60, 2]) : MAT.soft(color, { roughness: 0.55 });
  const body = MAT.plastic(plug ?? color);
  // оба конца выходят вперёд, разъёмы лежат перед мотком — кадр получается почти квадратным
  const pts = [v3(cx - 1.9, r, cz + R + 2.4), v3(cx - 0.9, r, cz + R + 0.9)];
  const N = loops * 36;
  for (let i = 0; i <= N; i++) {
    const t = PI / 2 + i / 36 * 2 * PI;
    const rr = R * (1 + 0.05 * Math.sin(3.1 * t)) - i / N * 0.45;
    pts.push(v3(cx + Math.cos(t) * rr + (i / N - 0.5) * 0.5, r + 0.05 + 0.18 * (i / N) + 0.07 * Math.sin(t * 1.7), cz + Math.sin(t) * rr * 0.86));
  }
  pts.push(v3(cx + 0.9, r, cz + R + 0.9), v3(cx + 2.0, r, cz + R + 2.5));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const g = grp(mesh(tube(curve, r, { segments: 600 }), mat));
  const end = (u, type) => {
    const p = curve.getPointAt(u), tdir = curve.getTangentAt(u).multiplyScalar(u < 0.5 ? -1 : 1);
    const c = connector(type, body);
    c.position.copy(p).addScaledVector(tdir, 1.9);
    c.lookAt(c.position.clone().add(tdir));
    c.position.y = Math.max(c.position.y, 0.3);
    return c;
  };
  g.add(end(0, a), end(1, b));
  return g;
}

// ================= НАУШНИКИ =================
function earbud({ color, tip = 0x9a9a9a, stem = false, finish = 'matte' }) {
  const m = finish === 'gloss' ? MAT.gloss(color) : MAT.plastic(color, { roughness: 0.42, clearcoat: 0.4 });
  const g = grp();
  // корпус-капля
  const head = mesh(new THREE.SphereGeometry(1, 64, 48), m); head.scale.set(1.0, 0.8, 0.7); g.add(head);
  // звуковод под углом и силиконовая насадка-«грибок»
  const ang = PI / 2.6;
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.55, 32), m, 0.28, -0.38, 0.95, ang));
  const tipG = lathe([[0, 0], [0.18, 0], [0.5, 0.08, 0.12], [0.58, 0.3, 0.18], [0.42, 0.55, 0.2], [0.2, 0.62, 0.08], [0, 0.63]]);
  g.add(mesh(tipG, MAT.soft(tip, { roughness: 0.55, sheen: 0.2 }), 0.34, -0.46, 1.12, ang - PI / 2 + PI, 0, 0));
  if (stem) g.add(mesh(new THREE.CapsuleGeometry(0.28, 2.1, 8, 24), m, -0.15, -1.5, -0.1, 0.2, 0, 0.12));
  // глянцевая сенсорная площадка, ободок и отверстие микрофона снаружи
  const pad = mesh(new THREE.CircleGeometry(0.52, 48), MAT.gloss(shade(color, 0.75), { clearcoat: 1 }), -0.02, 0.06, -0.615, 0, PI, 0); pad.scale.set(1, 0.78, 1); g.add(pad);
  const rim = mesh(new THREE.RingGeometry(0.52, 0.56, 48), MAT.metal(0x9a9ca0, { roughness: 0.3 }), -0.02, 0.06, -0.614, 0, PI, 0); rim.scale.set(1, 0.78, 1); g.add(rim);
  g.add(mesh(new THREE.CircleGeometry(0.045, 12), MAT.matte(0x050505), 0.62, 0.38, -0.47, 0, PI - 0.6, 0));
  return g;
}
export function tws({ color = 0x1c1c1e, w = 6.2, h = 4.6, d = 2.8, r = 1.9, finish = 'matte', stem = false, display = false, led = 0xffffff, tip } = {}) {
  const m = finish === 'gloss' ? MAT.gloss(color) : MAT.plastic(color, { roughness: 0.52 });
  const g = grp();
  const split = h * 0.6, gap = 0.035;
  // корпус-«галька» одним куском: края скруглены и в толщину; линия крышки — тонкий тёмный шов
  const bv = d * 0.42;
  g.add(mesh(slab(w, h, d, r, bv), m, 0, h / 2, 0));
  g.add(mesh(frame(w + 0.012, d + 0.012, bv + 0.006, 0.04, gap), MAT.matte(0x050505), 0, split + gap / 2, 0, PI / 2, 0, 0));
  g.add(mesh(new THREE.CircleGeometry(0.09, 20), MAT.glow(led, 2.2), 0, split * 0.62, d / 2 + 0.005));
  if (display) {
    g.add(mesh(slab(2.0, 0.8, 0.06, 0.25), MAT.gloss(0x050505), 0, split * 0.42, d / 2 - 0.01));
    g.add(mesh(new THREE.PlaneGeometry(1.6, 0.5), MAT.basic({ map: dotDigits('100', 'tws100', '#7fe0ff'), transparent: true }), 0, split * 0.42, d / 2 + 0.03));
  }
  const tipC = tip ?? (new THREE.Color(color).getHSL({}).l > 0.5 ? 0xe9e9e9 : 0x3a3a3c);
  const b1 = earbud({ color, tip: tipC, stem, finish }); put(b1, -2.1, 0.86, d / 2 + 2.1, 0.3, -0.7, 0.4);
  const b2 = earbud({ color, tip: tipC, stem, finish }); put(b2, 1.9, 0.86, d / 2 + 2.6, -0.2, 2.4, -0.3);
  g.add(b1, b2);
  return g;
}
// открытые наушники-клипсы
export function clipBuds({ color = 0xf0b8c4, accent = 0xd9d9d9 } = {}) {
  const m = MAT.soft(color, { roughness: 0.45 });
  const g = grp();
  const split = 2.1;
  g.add(mesh(slab(6.0, split, 3.4, [1.5, 1.5, 0.1, 0.1]), m, 0, split / 2, 0));
  g.add(mesh(slab(6.0, 1.5, 3.4, [0.1, 0.1, 1.5, 1.5]), m, 0, split + 0.04 + 0.75, 0));
  g.add(mesh(new THREE.BoxGeometry(5.2, 0.05, 3.0), MAT.matte(0x111111), 0, split + 0.02, 0));
  g.add(mesh(new THREE.CircleGeometry(0.08, 16), MAT.glow(0xffffff, 2), 0, 1.2, 1.705));
  const bud = () => {
    const b = grp();
    b.add(mesh(new THREE.TorusGeometry(1.0, 0.17, 16, 64, PI * 1.45), MAT.soft(color, { roughness: 0.4 }), 0, 0, 0, 0, 0, -0.2));
    b.add(mesh(new THREE.SphereGeometry(0.62, 32, 24), MAT.gloss(color), Math.cos(-0.2) * 1.0, Math.sin(-0.2) * 1.0, 0));
    b.add(mesh(new THREE.CircleGeometry(0.3, 24), MAT.metal(accent), Math.cos(-0.2) * 1.0, Math.sin(-0.2) * 1.0, 0.6));
    const a2 = -0.2 + PI * 1.45;
    b.add(mesh(new THREE.CapsuleGeometry(0.38, 0.9, 8, 20), MAT.gloss(color), Math.cos(a2) * 1.0, Math.sin(a2) * 1.0, 0, 0, 0, a2));
    return b;
  };
  g.add(put(bud(), -1.7, 0.62, 3.4, -PI / 2 + 0.15, 0, 0.5), put(bud(), 1.6, 0.62, 3.9, -PI / 2 - 0.1, 0, 2.6));
  return g;
}
// полноразмерные наушники: style 'round' (обычные) или 'max' (прямоугольные чашки, сетчатое оголовье)
export function overEar({ style = 'round', color = 0x2a2a2c, cushion, band, accent, gaming = false, rgb = null, mic = false, oval = 1, trim = null, glossy = false } = {}) {
  const g = grp();
  const X = style === 'max' ? 5.4 : 5.9, Y = 4.2;
  const shell = style === 'max' ? MAT.satin(color, { roughness: 0.38 }) : MAT.plastic(color, { roughness: 0.5 });
  const cushionMat = style === 'max' ? MAT.fabric(cushion ?? shade(color, 1.05), [10, 10]) : MAT.soft(cushion ?? 0x1e1e1e, { roughness: 0.55, sheen: 0.2 });
  let topY;
  [-1, 1].forEach((s) => {
    if (style === 'max') {
      const cup = mesh(slab(4.0, 4.7, 2.0, 1.75), shell, s * X, Y, 0, 0, PI / 2, 0); g.add(cup);
      g.add(mesh(slab(3.8, 4.5, 1.3, 1.6), cushionMat, s * (X - 1.55), Y, 0, 0, PI / 2, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.2, 16), MAT.metal(0xd5d5d8), s * X, Y + 2.35 + 1.0, 0));
      topY = Y + 2.35 + 2.1;
    } else {
      const R = gaming ? 3.5 : 3.1, D = gaming ? 2.3 : 1.8;
      // чашка: основание профиля — снаружи (x = X + D/2), край у амбушюры — внутри
      const cup = mesh(lathe([[0, 0], [R - 0.3, 0, 0.25], [R, D * 0.45, 0.6], [R - 0.25, D, 0.4], [0, D]]), glossy ? MAT.gloss(color) : shell, s * (X + D / 2), Y, 0, 0, 0, s * PI / 2);
      cup.scale.x = oval; g.add(cup);
      const cush = mesh(new THREE.TorusGeometry(R - 0.85, gaming ? 0.95 : 0.78, 24, 64), cushionMat, s * (X - 0.55), Y, 0, 0, PI / 2, 0);
      cush.scale.y = oval; g.add(cush);
      const outer = s * (X + D / 2);
      if (rgb) {
        const ring = mesh(new THREE.TorusGeometry(R * 0.62, 0.13, 12, 96), rgb === 'rainbow' ? MAT.basic({ map: rainbowTex() }) : MAT.glow(rgb, 2.2), outer + s * 0.03, Y, 0, 0, PI / 2, 0);
        ring.scale.y = oval; g.add(ring);
        const logo = mesh(new THREE.CircleGeometry(R * 0.5, 48), MAT.gloss(shade(color, 0.7)), outer + s * 0.04, Y, 0, 0, s * PI / 2, 0);
        logo.scale.y = oval; g.add(logo);
      }
      if (trim) {
        const t = mesh(new THREE.TorusGeometry(R - 0.32, 0.07, 10, 96), MAT.metal(trim, { roughness: 0.25 }), outer + s * 0.02, Y, 0, 0, PI / 2, 0);
        t.scale.y = oval; g.add(t);
      }
      const yoke = mesh(new THREE.TorusGeometry(R + 0.45, gaming ? 0.28 : 0.2, 12, 64, PI), MAT.plastic(accent ?? color, { roughness: 0.4 }), s * (X + D / 2), Y, 0, 0, PI / 2, 0);
      yoke.scale.y = oval; g.add(yoke);
      topY = Y + (R + 0.45) * oval;
    }
  });
  // оголовье
  const top = style === 'max' ? 12.6 : 12.2 + (gaming ? 0.6 : 0);
  const bx = style === 'max' ? X : X + (gaming ? 1.15 : 0.9);
  const outer = arcPts(0, topY, bx, top - topY, PI, 0, 60);
  if (style === 'max') {
    g.add(mesh(sweep(outer, rectProfile(0.24, 2.5, 0.1), { up: v3(0, 0, 1) }), MAT.metal(0xd5d5d8, { roughness: 0.25 })));
    const inner = arcPts(0, topY - 0.15, bx - 0.15, top - topY - 0.95, PI + 0.05, -0.05, 60);
    g.add(mesh(sweep(inner, rectProfile(0.2, 3.0, 0.1), { up: v3(0, 0, 1) }), MAT.fabric(band ?? shade(color, 0.95), [40, 2])));
  } else {
    g.add(mesh(sweep(outer, rectProfile(0.55, gaming ? 3.2 : 2.6, 0.25), { up: v3(0, 0, 1) }), MAT.plastic(band ?? color, { roughness: 0.45 })));
    const inner = arcPts(0, topY, bx - 0.4, top - topY - 0.55, PI * 0.82, PI * 0.18, 40);
    g.add(mesh(sweep(inner, rectProfile(0.6, gaming ? 2.8 : 2.2, 0.28), { up: v3(0, 0, 1) }), MAT.soft(0x1a1a1a, { roughness: 0.55 })));
  }
  if (mic) {
    const pts = [v3(-X - 1.6, Y - 1.6, 1.4), v3(-X - 1.4, Y - 2.6, 3.2), v3(-X + 0.2, Y - 3.0, 5.4), v3(-X + 2.2, Y - 2.6, 6.4)];
    g.add(mesh(tube(pts, 0.17, { segments: 80 }), MAT.plastic(0x1a1a1a)));
    g.add(mesh(new THREE.CapsuleGeometry(0.36, 0.7, 8, 16), MAT.fabric(0x141414, [3, 3]), -X + 2.5, Y - 2.5, 6.5, 0, 0, PI / 2.3));
  }
  return g;
}

// ================= КОЛОНКИ =================
export function capsuleSpeaker({ color = 0x2f6b4a, trim, strap = true } = {}) {
  const g = grp();
  const body = mesh(new THREE.CapsuleGeometry(3.0, 5.4, 24, 64), MAT.fabric(color, [14, 10]), 0, 5.7, 0);
  body.scale.set(1, 1, 0.74); g.add(body);
  const tr = trim ?? shade(color, 0.75);
  g.add(mesh(slab(1.35, 6.2, 0.5, 0.65), MAT.soft(tr, { roughness: 0.5 }), 0, 5.7, 2.06));
  [-1.7, 0, 1.7].forEach((y) => g.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 24), MAT.soft(shade(tr, 1.6)), 0, 5.7 + y, 2.33, PI / 2)));
  if (strap) g.add(mesh(new THREE.TorusGeometry(0.85, 0.2, 12, 40), MAT.soft(tr), 0, 11.8, 0));
  return g;
}
export function pillSpeaker({ color = 0x1d1d1f, trim } = {}) {
  const g = grp();
  const tr = trim ?? shade(color, 0.7);
  const body = mesh(new THREE.CapsuleGeometry(2.6, 8.2, 24, 64), MAT.fabric(color, [18, 8]), 0, 2.6, 0, 0, 0, PI / 2); body.scale.set(1, 1, 0.92); g.add(body);
  [-1, 1].forEach((s) => g.add(mesh(new THREE.SphereGeometry(2.62, 48, 32, 0, PI * 2, 0, PI / 2), MAT.soft(tr, { roughness: 0.55 }), s * 4.1, 2.6, 0, 0, 0, -s * PI / 2)));
  g.add(mesh(slab(4.6, 0.6, 1.3, 0.3), MAT.soft(tr), 0, 5.1, 0, PI / 2, 0, 0));
  [-1.2, 0, 1.2].forEach((x) => g.add(mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 20), MAT.soft(shade(tr, 1.8)), x, 5.42, 0)));
  const strapPts = arcPts(0, 2.6, 6.9, 2.75, PI * 0.7, PI * 0.3, 30, 'xy', -1.6).map((p) => v3(p.x, p.y - 0.2, -1.6));
  g.add(mesh(sweep(strapPts, rectProfile(0.18, 1.4, 0.08), { up: v3(0, 0, 1) }), MAT.fabric(tr, [30, 2])));
  return g;
}
export function cylSpeaker({ color = 0x2b2b2e, r = 2.8, h = 4.2, cap = 0x1a1a1a, ring = null, ringPos = 'bottom', handle = false } = {}) {
  const g = grp();
  const fabricH = h - 1.0;
  g.add(mesh(lathe([[0, 0], [r - 0.2, 0, 0.15], [r, 0.25, 0.1], [r, 0.5]]), MAT.soft(cap, { roughness: 0.6 })));
  g.add(mesh(new THREE.CylinderGeometry(r, r, fabricH, 96, 1, true), MAT.fabric(color, [16, 6]), 0, 0.5 + fabricH / 2, 0));
  let y = 0.5 + fabricH;
  if (ring) {
    const rh = ringPos === 'top' ? 1.1 : 0.45;
    const rm = ring === 'rainbow' ? MAT.basic({ map: rainbowTex() }) : MAT.glow(ring, 2.0);
    const ringMesh = mesh(new THREE.CylinderGeometry(r - 0.02, r - 0.02, rh, 96, 1, true), rm, 0, ringPos === 'top' ? y + rh / 2 : 0.5 + rh / 2, 0);
    g.add(ringMesh);
    if (ringPos === 'top') y += rh;
  }
  g.add(mesh(lathe([[r, 0], [r, 0.2, 0.15], [r - 0.3, 0.5, 0.3], [0, 0.5]]), MAT.soft(cap, { roughness: 0.55 }), 0, y, 0));
  [[-0.8, 0], [0, 0], [0.8, 0]].forEach(([x, z]) => g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20), MAT.soft(shade(cap, 2.5)), x, y + 0.52, z)));
  if (handle) g.add(mesh(new THREE.TorusGeometry(1.1, 0.22, 12, 40, PI), MAT.soft(cap), 0, y + 0.45, 0));
  return g;
}
export function karaokeSpeaker({ color = 0x1a1a1a, grille = 0x2a2a2a, accent = 0xc9c9c9 } = {}) {
  const g = grp();
  g.add(mesh(new RoundedBoxGeometry(11, 8.4, 5.6, 6, 0.9), MAT.plastic(color, { roughness: 0.5 }), 0, 4.2, 0));
  g.add(mesh(slab(9.0, 5.4, 0.3, 0.6), MAT.fabric(grille, [14, 8]), 0, 3.9, 2.72));
  g.add(mesh(slab(9.3, 5.7, 0.2, 0.7), MAT.metal(accent, { roughness: 0.35 }), 0, 3.9, 2.66));
  [-2.4, -0.8].forEach((x) => g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.45, 32), MAT.metal(accent), x + 5.2 - 2.0, 7.6, 1.6, 0, 0, 0)));
  const hp = arcPts(0, 8.3, 3.6, 2.2, PI, 0, 40).map((p) => v3(p.x, p.y, -0.6));
  g.add(mesh(sweep(hp, rectProfile(0.45, 1.5, 0.2), { up: v3(0, 0, 1) }), MAT.soft(0x222222)));
  // микрофон
  const mic = grp();
  mic.add(mesh(lathe([[0, 0], [0.55, 0, 0.1], [0.62, 4.5], [0.95, 5.6, 0.2], [0, 5.6]]), MAT.plastic(color, { roughness: 0.35 })));
  mic.add(mesh(new THREE.SphereGeometry(1.25, 48, 32), MAT.holes(0x3a3a3a, [16, 8]), 0, 6.5, 0));
  g.add(put(mic, 3.8, 1.25, 5.8, 0, 0.3, PI / 2 - 0.05));
  return g;
}
export function pcSpeakers({ color = 0x151515, rgb = 'rainbow' } = {}) {
  const g = grp();
  const unit = () => {
    const u = grp();
    u.add(mesh(new RoundedBoxGeometry(5.4, 7.8, 5.8, 6, 0.5), MAT.matte(color), 0, 3.9, 0));
    u.add(mesh(lathe([[0, 0.5], [1.9, 0.2, 0.2], [2.1, 0.0]]), MAT.soft(0x0c0c0c, { roughness: 0.5 }), 0, 3.4, 2.9, -PI / 2));
    u.add(mesh(new THREE.SphereGeometry(0.6, 32, 16, 0, 2 * PI, 0, PI / 2), MAT.gloss(0x222222), 0, 3.4, 2.62, -PI / 2));
    u.add(mesh(new THREE.TorusGeometry(2.25, 0.1, 10, 96), rgb === 'rainbow' ? MAT.basic({ map: rainbowTex() }) : MAT.glow(rgb, 2), 0, 3.4, 2.92));
    u.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 24), MAT.soft(0x2a2a2a), 0, 6.6, 2.92, PI / 2));
    return u;
  };
  g.add(put(unit(), -4.4, 0, 0, 0, 0.28, 0), put(unit(), 4.4, 0, 0, 0, -0.28, 0));
  g.add(mesh(tube([v3(-4.0, 0.2, -2.6), v3(-1.5, 0.2, -3.6), v3(1.5, 0.2, -3.4), v3(4.0, 0.2, -2.6)], 0.12), MAT.soft(0x111111)));
  return g;
}
// умная колонка-шайба с часами
export function puckSpeaker({ color = 0x45484d, top = 0x121212, clock = '12:35' } = {}) {
  const g = grp();
  const R = 4.7, H = 3.4;
  g.add(mesh(lathe([[0, 0], [R - 0.5, 0, 0.4], [R, 0.5, 0.45], [R, H - 0.4, 0.3], [R - 0.3, H, 0.2], [0, H]], 128), MAT.fabric(color, [24, 4])));
  g.add(mesh(new THREE.CylinderGeometry(R - 0.32, R - 0.32, 0.06, 96), MAT.gloss(top), 0, H + 0.01, 0));
  g.add(mesh(new THREE.TorusGeometry(R - 0.9, 0.04, 8, 128), MAT.glow(0x8a6cff, 1.4), 0, H + 0.05, 0, PI / 2));
  [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([x, z]) => g.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), MAT.soft(0x2d2d2d), x * 1.1, H + 0.05, z * 0.6)));
  if (clock) {
    const t = dotDigits(clock, 'puck-' + clock);
    g.add(mesh(new THREE.CylinderGeometry(R + 0.03, R + 0.03, 1.15, 64, 1, true, -0.5, 1.0), MAT.basic({ map: t, transparent: true, depthWrite: false }), 0, H * 0.5, 0));
  }
  return g;
}
export function cubeSpeaker({ color = 0x8a8d91, clock = '12:35', top = 0x1a1a1a } = {}) {
  const g = grp();
  g.add(mesh(new RoundedBoxGeometry(7.8, 7.2, 7.4, 10, 2.6), MAT.fabric(color, [10, 10]), 0, 3.6, 0));
  g.add(mesh(slab(2.5, 2.5, 0.1, 0.9, 0.04), MAT.gloss(top), 0, 7.2, 0, -PI / 2));
  [-0.55, 0.55].forEach((x) => g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), MAT.soft(0x444444), x, 7.27, 0)));
  if (clock) g.add(mesh(new THREE.PlaneGeometry(4.2, 1.3), MAT.basic({ map: dotDigits(clock, 'cube-' + clock), transparent: true, depthWrite: false }), 0, 3.8, 3.71));
  return g;
}

// ================= ЧАСЫ =================
function band(width, color, { kind = 'sport', ry = 4.4, rz = 2.5 } = {}) {
  const prof = rectProfile(kind === 'loop' ? 0.42 : 0.34, width, 0.16);
  const mat = kind === 'loop' ? MAT.fabric(color, [90, 3]) : MAT.soft(color, { roughness: 0.62, sheen: 0.1, sheenColor: mix(color, 0xffffff, 0.4) });
  return mesh(sweep(ellipseLoop(ry, rz, -rz + 0.05, 0), prof, { closed: true, up: v3(1, 0, 0), segments: 220 }), mat);
}
export function squareWatch({ caseColor = 0xc8cacd, bandColor = 0xb9bcc2, face = faceDigital(), w = 4.0, h = 4.7, d = 1.12, bandKind = 'sport', crown = true, kids = false } = {}) {
  const g = grp();
  const caseMat = kids ? MAT.plastic(caseColor, { roughness: 0.45 }) : MAT.satin(caseColor, { roughness: 0.32 });
  const cz = 0.38;
  g.add(mesh(slab(w, h, d, Math.min(w, h) * 0.26, 0.38), caseMat, 0, 0, cz));
  g.add(mesh(slab(w - 0.22, h - 0.22, 0.14, Math.min(w, h) * 0.23, 0.06), MAT.gloss(0x050505), 0, 0, cz + d / 2 - 0.02));
  g.add(mesh(new THREE.PlaneGeometry(w - 0.7, h - 0.7), MAT.screen(face), 0, 0, cz + d / 2 + 0.06));
  if (crown) {
    g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.36, 32), MAT.metal(shade(caseColor, 0.95)), w / 2 + 0.1, h * 0.17, cz, 0, 0, PI / 2));
    g.add(mesh(slab(0.3, 1.0, 0.24, 0.12), MAT.metal(shade(caseColor, 0.95)), w / 2 + 0.02, -h * 0.12, cz, 0, PI / 2, 0));
  }
  if (kids) g.add(mesh(new THREE.CircleGeometry(0.2, 24), MAT.gloss(0x0a0a0a), 0, h / 2 - 0.25, cz + d / 2 + 0.02));
  g.add(band(w * 0.62, bandColor, { kind: bandKind, ry: h * 0.95, rz: 2.5 }));
  return g;
}
export function roundWatch({ caseColor = 0x2b2b2e, bandColor = 0x1f1f21, face = faceAnalog(), r = 2.3, d = 1.15, rugged = false, bezel } = {}) {
  const g = grp();
  const caseMat = MAT.satin(caseColor, { roughness: rugged ? 0.5 : 0.3 });
  const body = lathe([[0, 0], [r - 0.3, 0, 0.3], [r, d * 0.45, 0.4], [r - 0.15, d, 0.15], [0, d]], 96);
  g.add(mesh(body, caseMat, 0, 0, 0.0, PI / 2));
  const bz = bezel ?? shade(caseColor, rugged ? 0.9 : 1.1);
  g.add(mesh(new THREE.TorusGeometry(r - 0.28, rugged ? 0.26 : 0.12, 16, 96), MAT.satin(bz, { roughness: 0.4 }), 0, 0, d + (rugged ? 0.02 : -0.04)));
  g.add(mesh(new THREE.CircleGeometry(r - (rugged ? 0.52 : 0.38), 96), MAT.screen(face), 0, 0, d + 0.03));
  const btn = (a) => g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 24), MAT.satin(caseColor), Math.cos(a) * (r + 0.12), Math.sin(a) * (r + 0.12), d * 0.5, 0, 0, a + PI / 2));
  (rugged ? [0.55, -0.55, PI - 0.55, PI + 0.55, PI] : [0.5, -0.5]).forEach(btn);
  if (rugged) [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4].forEach((a) => g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 12), MAT.metal(0x8a8a8a), Math.cos(a) * (r - 0.28), Math.sin(a) * (r - 0.28), d + 0.28, PI / 2)));
  const bnd = band(rugged ? 2.4 : 2.1, bandColor, { ry: r * 2.0, rz: 2.5 }); bnd.position.z = 0.2; g.add(bnd);
  return g;
}
export function fitnessBand({ color = 0x1b1b1d } = {}) {
  const g = grp();
  g.add(mesh(slab(2.7, 3.6, 0.95, 0.9, 0.35), MAT.matte(0x202022, { roughness: 0.5 }), 0, 0, 0.5));
  g.add(mesh(slab(2.2, 3.0, 0.1, 0.7, 0.04), MAT.gloss(0x0e0e0e), 0, 0, 0.98));
  g.add(band(2.5, color, { kind: 'loop', ry: 3.6, rz: 2.4 }));
  return g;
}

// ================= ПИТАНИЕ =================
export function magPowerbank({ color = 0xd8c2a0, metallic = 0.3 } = {}) {
  const g = grp();
  const m = MAT.plastic(color, { metalness: metallic, roughness: 0.42 });
  g.add(mesh(slab(6.6, 6.8, 1.3, 1.6), m, 0, 3.4, 0));
  g.add(mesh(new THREE.TorusGeometry(2.25, 0.025, 8, 128), MAT.plastic(shade(color, 0.85), { metalness: metallic }), 0, 3.6, 0.655));
  g.add(mesh(slab(0.9, 0.32, 0.4, 0.15, 0.05), MAT.port(), 1.6, 0.14, 0, PI / 2));
  g.add(mesh(new THREE.CircleGeometry(0.06, 16), MAT.glow(0xffffff, 1.6), -1.8, 0.9, 0.656));
  return put(grp(g), 0, 0, 0, -0.12);
}
export function slabPowerbank({ color = 0xe8e8e6, w = 7.2, h = 15, d = 1.7, r = 1.3, leds = 4, display = null, finish = 'matte' } = {}) {
  const g = grp();
  const m = finish === 'gloss' ? MAT.gloss(color) : MAT.plastic(color, { roughness: 0.55 });
  g.add(mesh(slab(w, h, d, r), m, 0, h / 2, 0));
  for (let i = 0; i < leds; i++) g.add(mesh(new THREE.CircleGeometry(0.07, 16), MAT.glow(0x8fd3ff, 2), w * 0.33 - i * 0.32, h - 1.3, d / 2 + 0.005));
  if (display) {
    g.add(mesh(slab(2.6, 1.3, 0.08, 0.3, 0.03), MAT.gloss(0x050505), 0, h - 2.2, d / 2 - 0.02));
    g.add(mesh(new THREE.PlaneGeometry(2.2, 0.7), MAT.basic({ map: dotDigits(display, 'pb-' + display, '#4ff2d8'), transparent: true }), 0, h - 2.2, d / 2 + 0.035));
  }
  // разъёмы сверху
  g.add(mesh(new THREE.BoxGeometry(1.25, 0.12, 0.5), MAT.port(), -1.3, h + 0.0, 0));
  g.add(mesh(slab(0.9, 0.32, 0.12, 0.15, 0.04), MAT.port(), 0.9, h, 0, PI / 2));
  return put(grp(g), 0, 0, 0, -0.1);
}
export function cablePowerbank({ color = 0xeeeeec } = {}) {
  const g = grp();
  const w = 7.0, h = 13.6, d = 2.7;
  const m = MAT.plastic(color, { roughness: 0.6 });
  g.add(mesh(slab(w, h, d, 1.5), m, 0, h / 2, 0));
  g.add(mesh(slab(w - 0.8, 0.12, d + 0.02, 0.05, 0.01), MAT.matte(shade(color, 0.8)), 0, h - 2.0, 0));
  const pts = [v3(w / 2 - 0.4, 1.4, 0), v3(w / 2 + 0.55, 2.4, 0), v3(w / 2 + 0.6, h * 0.5, 0), v3(w / 2 + 0.45, h - 1.0, 0), v3(w / 2 - 0.3, h + 0.6, 0)];
  g.add(mesh(tube(pts, 0.24), MAT.soft(color, { roughness: 0.5 })));
  const c = connector('usbC', m); c.position.set(w / 2 - 1.1, h + 1.0, 0); c.lookAt(v3(-5, h + 1.4, 0)); g.add(c);
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CircleGeometry(0.07, 16), MAT.glow(0xffffff, 2), -0.6 + i * 0.4, 1.1, d / 2 + 0.005));
  return put(grp(g), 0, 0, 0, -0.1);
}
export function wallCharger({ color = 0xf4f4f2, ports = ['c'], cube = false } = {}) {
  const g = grp();
  const m = MAT.gloss(color, { roughness: 0.25, clearcoat: 0.6 });
  const w = cube ? 4.4 : 4.2, h = cube ? 4.4 : 5.4, d = cube ? 3.0 : 3.3;
  g.add(mesh(new RoundedBoxGeometry(w, h, d, 8, cube ? 0.9 : 0.6), m, 0, h / 2, 0));
  ports.forEach((p, i) => {
    const y = h / 2 + (ports.length > 1 ? (ports.length - 1) / 2 * 1.1 - i * 1.1 : 0) * (cube ? 0 : 1);
    if (p === 'c') g.add(mesh(slab(0.95, 0.36, 0.3, 0.18, 0.05), MAT.port(), 0, y, d / 2 - 0.05));
    else g.add(mesh(new THREE.BoxGeometry(1.35, 0.55, 0.3), MAT.port(), 0, y, d / 2 - 0.05));
  });
  g.add(mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.45, 64), m, 0, h / 2, -d / 2 - 0.2, PI / 2));
  [-0.95, 0.95].forEach((x) => g.add(mesh(new THREE.CapsuleGeometry(0.24, 1.6, 8, 16), MAT.metal(0xcfcfcf), x, h / 2, -d / 2 - 1.3, PI / 2)));
  return g;
}
export function carCharger({ color = 0x9a9ca0, metal = true, ports = ['a', 'c'], transparent = false, cable = null } = {}) {
  const g = grp();
  const body = transparent
    ? MAT.glass({ color: 0x3a3a3c, transmission: 0.55, roughness: 0.2, thickness: 1.2 })
    : metal ? MAT.satin(color, { roughness: 0.3 }) : MAT.plastic(color);
  const L = 5.4;
  const prof = lathe([[0, 0], [0.55, 0, 0.1], [0.55, 0.8], [1.05, 1.0, 0.3], [1.15, L - 1.0], [1.55, L - 0.55, 0.35], [1.55, L, 0.25], [0, L]], 96);
  const c = grp(mesh(prof, body));
  if (transparent) c.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, L - 1.4, 32), MAT.matte(0x1a1a1a), 0, (L - 1.4) / 2 + 0.9, 0));
  c.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 20), MAT.metal(0xd0d0d0), 0, -0.05, 0));
  [-1, 1].forEach((s) => c.add(mesh(new THREE.BoxGeometry(0.12, 0.7, 0.35), MAT.metal(0xd0d0d0), s * 0.6, 0.55, 0)));
  ports.forEach((p, i) => {
    const x = ports.length > 1 ? (i - (ports.length - 1) / 2) * 1.35 : 0;
    if (p === 'c') c.add(mesh(slab(0.95, 0.36, 0.2, 0.18, 0.04), MAT.port(), x, L + 0.02, 0, PI / 2, 0, PI / 2));
    else c.add(mesh(new THREE.BoxGeometry(0.55, 0.2, 1.35), MAT.port(), x, L + 0.02, 0));
  });
  c.add(mesh(new THREE.TorusGeometry(1.45, 0.03, 8, 96), MAT.glow(0x4fc3ff, 1.6), 0, L - 0.1, 0, PI / 2));
  put(c, 0, 1.56, 0, PI / 2 + 0.25, 0, 0);
  g.add(c);
  if (cable) g.add(coiledCable({ color: cable.color ?? 0x1c1c1c, a: cable.a ?? 'usbC', b: cable.b ?? 'usbC', loops: 2, R: 2.6, r: 0.15, cx: 5.4, cz: -2.2, braided: cable.braided }));
  return g;
}
export function cableOnly(opts) { return coiledCable(opts); }

// ================= ЗАЩИТА =================
const PHONE = { w: 7.2, h: 15.0, d: 0.83, r: 1.2 };
// вырез под камеры в чехле: 'ip' — квадратный блок (iPhone 11–16), 'ip17' — плато во всю ширину (iPhone 17 Pro / 18 Pro)
function camHole(layout, W, H) {
  if (layout === 'ip17') return { w: W - 0.56, h: 4.5, r: 1.0, x: 0, y: H / 2 - 0.28 - 2.25 };
  if (layout === 'air') return { w: W - 0.56, h: 3.0, r: 1.0, x: 0, y: H / 2 - 0.28 - 1.5 };   // iPhone Air: узкое плато сверху
  const w = 3.45, h = 3.6;
  return { w, h, r: 0.85, x: -W / 2 + 0.3 + w / 2, y: H / 2 - 0.3 - h / 2 };
}
function phoneCase({ color, clear = false, silicone = false, layout = 'ip' }) {
  const g = grp();
  const W = PHONE.w + 0.36, H = PHONE.h + 0.36, R = PHONE.r + 0.18;
  const mat = silicone ? MAT.soft(color, { roughness: 0.72, sheen: 0.5 })
    : clear ? MAT.glass({ color, roughness: 0.42, transmission: 0.92, thickness: 0.25 })
      : MAT.plastic(color, { roughness: 0.55, transmission: 0.12, thickness: 0.2 });
  const c = camHole(layout, W, H);
  g.add(mesh(slab(W, H, 0.17, R, 0.06, { holes: [c] }), mat, 0, 0, 0.6));
  g.add(mesh(frame(W, H, R, silicone ? 0.24 : 0.16, 1.2), mat, 0, 0, 0.05));
  g.add(mesh(frame(c.w + 0.3, c.h + 0.3, c.r + 0.15, 0.16, 0.22), mat, c.x, c.y, 0.78));
  if (!silicone) g.add(mesh(new THREE.TorusGeometry(1.9, 0.035, 8, 96), MAT.plastic(shade(color, clear ? 0.8 : 0.86), { roughness: 0.4 }), 0, layout === 'ip17' ? -1.2 : -0.6, 0.69));
  return g;
}
// объектив: металлическая оправа, чёрное стекло, синеватый блик линзы
function camLens(g, color, x, y, z, r = 0.66) {
  g.add(mesh(new THREE.CylinderGeometry(r, r + 0.02, 0.42, 48), MAT.metal(shade(color, 1.15)), x, y, z, PI / 2));
  g.add(mesh(new THREE.CylinderGeometry(r - 0.16, r - 0.16, 0.44, 48), MAT.gloss(0x05060a), x, y, z + 0.01, PI / 2));
  g.add(mesh(new THREE.CircleGeometry(r * 0.3, 24), MAT.gloss(0x1b2a4a), x, y, z + 0.24));
}
// телефон без логотипов — чтобы чехол был «надет» и в вырезе были видны камеры
const LENS_IP = [[-0.72, 0.78], [-0.72, -0.78], [0.78, 0]];        // объективы iPhone от центра блока камер
const camBlockIP = () => ({ x: -(PHONE.w + 0.36) / 2 + 0.3 + 3.45 / 2, y: (PHONE.h + 0.36) / 2 - 0.3 - 3.6 / 2 });
// iPhone 17 Pro / 18 Pro: алюминиевое плато во всю ширину, три объектива треугольником слева, вспышка и LiDAR справа
const IP17 = { pw: PHONE.w - 0.4, ph: 4.3, pd: 0.24, y: PHONE.h / 2 - 0.12 - 2.15, lx: -1.55, lr: 0.8 };
// у 17 Pro объективы крупнее, чем у 15–16 Pro
const lens17 = () => LENS_IP.map(([x, y]) => [IP17.lx + x * 1.2, IP17.y + y * 1.2]);
function phoneBody(color = 0x3b3b3f, layout = 'ip') {
  const g = grp(mesh(slab(PHONE.w, PHONE.h, PHONE.d, PHONE.r - 0.05, 0.3), MAT.satin(color, { roughness: 0.35 })));
  if (layout === 'ip17') {
    const top = PHONE.d / 2 + IP17.pd;
    g.add(mesh(slab(IP17.pw, IP17.ph, IP17.pd * 2, 1.0, 0.1), MAT.satin(shade(color, 1.04), { roughness: 0.3 }), 0, IP17.y, PHONE.d / 2));
    lens17().forEach(([x, y]) => camLens(g, color, x, y, top + 0.12, IP17.lr));
    g.add(mesh(new THREE.CircleGeometry(0.3, 24), MAT.matte(0xfff3d6), 1.9, IP17.y + 0.85, top + 0.005));
    g.add(mesh(new THREE.CircleGeometry(0.28, 24), MAT.gloss(0x0c0c0e), 1.9, IP17.y - 0.85, top + 0.005));
    g.add(mesh(new THREE.CircleGeometry(0.07, 12), MAT.gloss(0x0c0c0e), 1.0, IP17.y + 1.55, top + 0.005));
    return g;
  }
  if (layout === 'air') {
    // iPhone Air: плато во всю ширину сверху, один объектив слева, вспышка правее
    const y = PHONE.h / 2 - 0.12 - 1.4, top = PHONE.d / 2 + IP17.pd;
    g.add(mesh(slab(IP17.pw, 2.8, IP17.pd * 2, 1.0, 0.1), MAT.satin(shade(color, 1.04), { roughness: 0.3 }), 0, y, PHONE.d / 2));
    camLens(g, color, -1.85, y, top + 0.12, 0.85);
    g.add(mesh(new THREE.CircleGeometry(0.28, 24), MAT.matte(0xfff3d6), 0.2, y, top + 0.005));
    g.add(mesh(new THREE.CircleGeometry(0.07, 12), MAT.gloss(0x0c0c0e), 1.0, y, top + 0.005));
    return g;
  }
  const { x: camX, y: camY } = camBlockIP();
  g.add(mesh(slab(3.15, 3.3, 0.2, 0.8, 0.06), MAT.gloss(shade(color, 0.9)), camX, camY, PHONE.d / 2 + 0.06));
  LENS_IP.forEach(([x, y]) => camLens(g, color, camX + x, camY + y, PHONE.d / 2 + 0.3, 0.68));
  g.add(mesh(new THREE.CircleGeometry(0.22, 20), MAT.matte(0xfff3d6), camX + 0.78, camY + 1.2, PHONE.d / 2 + 0.17));
  return g;
}
export function caseSingle({ color = 0x9cb8d8, clear = false, layout = 'ip', phone = 0x3b3b3f } = {}) {
  const c = phoneCase({ color, clear, layout });
  c.add(put(phoneBody(phone, layout), 0, 0, 0.1));
  return grp(put(c, 0, PHONE.h / 2 + 0.6, 0, -0.16, 0, 0));
}
// несколько чехлов веером: стоят параллельно со сдвигом, правый ближе к камере — не пересекаются,
// в каждом телефон, поэтому в вырезе видны камеры, а не соседний чехол
function fan(items, make, { phone = 0x3b3b3f, layout = 'ip' } = {}) {
  const g = grp();
  items.forEach((it, i) => {
    const k = i - (items.length - 1) / 2;
    const c = make(it, i);
    c.add(put(phoneBody(phone, layout), 0, 0, 0.1));
    g.add(put(c, k * 5.0, PHONE.h / 2 + 0.6, i * 1.5, -0.16, 0.22, 0));
  });
  return g;
}
export function caseFan({ colors = [0xf2c3c8, 0xbba9dd, 0x2f3a4f], layout = 'ip', phone } = {}) {
  return fan(colors, (c) => phoneCase({ color: c, silicone: true, layout }), { layout, phone });
}
// punch — телефон с камерой-«точкой» в экране (Xiaomi, Redmi) вместо «пилюли» iPhone
export function screenGlass({ privacy = false, border = false, phone = 0x3a3a3e, punch = false } = {}) {
  const g = grp();
  const ph = grp();
  ph.add(mesh(slab(PHONE.w, PHONE.h, PHONE.d, PHONE.r, 0.3), MAT.satin(phone, { roughness: 0.35 })));
  ph.add(mesh(slab(PHONE.w - 0.3, PHONE.h - 0.3, 0.05, PHONE.r - 0.15, 0.02), MAT.gloss(0x050505), 0, 0, PHONE.d / 2));
  ph.add(mesh(new THREE.PlaneGeometry(PHONE.w - 0.6, PHONE.h - 0.6), MAT.screen(phoneScreen(), { emissiveIntensity: 0.6 }), 0, 0, PHONE.d / 2 + 0.03));
  if (punch) ph.add(mesh(new THREE.CircleGeometry(0.22, 24), MAT.gloss(0x000000), 0, PHONE.h / 2 - 0.75, PHONE.d / 2 + 0.05));
  else ph.add(mesh(slab(1.6, 0.48, 0.02, 0.24, 0.005), MAT.gloss(0x000000), 0, PHONE.h / 2 - 0.85, PHONE.d / 2 + 0.05));
  g.add(put(ph, 0, PHONE.d / 2, 0, -PI / 2, 0, 0));
  const gl = privacy
    ? MAT.glass({ color: 0x9a9a9a, transmission: 0.75, roughness: 0.05, thickness: 0.4, attenuationColor: new THREE.Color(0x222222), attenuationDistance: 0.6 })
    : MAT.glass({ color: 0xffffff, transmission: 1, roughness: 0.02, thickness: 0.35, attenuationColor: new THREE.Color(0xd8f0ec), attenuationDistance: 2 });
  const glass = mesh(slab(PHONE.w - 0.15, PHONE.h - 0.15, 0.08, PHONE.r - 0.05, 0.03), gl);
  // стекло с чёрной рамкой по краю (полная проклейка)
  if (border) glass.add(mesh(frame(PHONE.w - 0.15, PHONE.h - 0.15, PHONE.r - 0.05, 0.32, 0.084, 0.02), MAT.gloss(0x050505)));
  g.add(put(glass, 1.2, PHONE.d + 2.2, 1.0, -PI / 2 + 0.16, 0, 0.08));
  glass.userData.noShadow = false;
  return g;
}

// ---------- телефоны в цвете: для колец на камеру и прозрачных чехлов ----------
const S26 = { w: 7.6, h: 16.0, d: 0.86, r: 0.55 };                   // Galaxy Ultra: углы почти прямые
const LENS_S26 = [[-2.45, 6.45, 0.62], [-2.45, 4.95, 0.62], [-2.45, 3.45, 0.62], [-1.0, 5.7, 0.5]];   // x, y, радиус
function phoneS26(color = 0x2a2b2e) {
  const g = grp(mesh(slab(S26.w, S26.h, S26.d, S26.r, 0.22), MAT.satin(color, { roughness: 0.35 })));
  LENS_S26.forEach(([x, y, r]) => {
    g.add(mesh(new THREE.CylinderGeometry(r, r + 0.02, 0.3, 48), MAT.metal(shade(color, 1.25)), x, y, S26.d / 2 + 0.12, PI / 2));
    g.add(mesh(new THREE.CylinderGeometry(r - 0.14, r - 0.14, 0.32, 48), MAT.gloss(0x05060a), x, y, S26.d / 2 + 0.13, PI / 2));
    g.add(mesh(new THREE.CircleGeometry((r - 0.14) * 0.4, 24), MAT.gloss(0x1b2a4a), x, y, S26.d / 2 + 0.295));
  });
  g.add(mesh(new THREE.CircleGeometry(0.2, 20), MAT.matte(0xfff3d6), -1.0, 6.75, S26.d / 2 + 0.005));
  g.add(mesh(new THREE.CircleGeometry(0.15, 20), MAT.gloss(0x111111), -1.0, 4.55, S26.d / 2 + 0.005));
  return g;
}
// кольцо-рамка с линзой: надевается на объектив
function lensRing(r, color) {
  const R = r + 0.08, h = 0.34;
  const g = grp();
  g.add(mesh(lathe([[r - 0.06, 0], [R, 0, 0.03], [R, h, 0.08], [r - 0.06, h, 0.03], [r - 0.06, 0.002]], 72), MAT.satin(color, { roughness: 0.26 }), 0, 0, 0, PI / 2));
  g.add(mesh(new THREE.CylinderGeometry(r - 0.03, r - 0.03, 0.05, 48), MAT.glass({ roughness: 0.02, thickness: 0.05 }), 0, 0, h - 0.035, PI / 2));
  return g;
}
// невидимая рамка кадра для крупного плана (см. userData.focus в studio.js)
function focusBox(w, h, d, x, y, z) {
  const m = mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), x, y, z);
  m.userData.focus = true; m.userData.noShadow = true;
  return m;
}
// кольца на камеру: крупный план блока камер, как на коробке
export function lensSet({ phone = 0x2e3a5c, ring = 0x3b4f8f, layout = 'iphone' } = {}) {
  const s26 = layout === 's26';
  const ph = s26 ? phoneS26(phone) : phoneBody(phone, layout);
  let lenses, z;
  if (layout === 'ip17') {
    lenses = lens17().map(([x, y]) => [x, y, IP17.lr - 0.02]); z = PHONE.d / 2 + IP17.pd + 0.14;
    ph.add(focusBox(5.6, 5.0, 0.8, IP17.lx + 0.5, IP17.y - 0.1, PHONE.d / 2 + 0.4));
  } else if (s26) {
    lenses = LENS_S26; z = S26.d / 2 - 0.01;
    ph.add(focusBox(4.6, 5.6, 0.8, -1.75, 4.95, S26.d / 2 + 0.2));
  } else {
    const c = camBlockIP(); lenses = LENS_IP.map(([x, y]) => [c.x + x, c.y + y, 0.68]); z = PHONE.d / 2 + 0.2;
    ph.add(focusBox(4.9, 4.9, 0.8, c.x + 0.15, c.y - 0.1, PHONE.d / 2 + 0.3));
  }
  lenses.forEach(([x, y, r]) => ph.add(put(lensRing(r, ring), x, y, z)));
  const H = s26 ? S26.h : PHONE.h;
  return grp(put(ph, 0, H / 2 * Math.cos(0.5) + 0.3, 0, -0.5, 0, 0));
}
// прозрачный чехол (с MagSafe-кольцом или без) на телефоне
export function clearCase({ phone = 0xd8d9dc, magsafe = false, layout = 'iphone' } = {}) {
  const s26 = layout === 's26';
  const P = s26 ? S26 : PHONE;
  const W = P.w + 0.36, H = P.h + 0.36, R = P.r + 0.18;
  const mat = MAT.glass({ color: 0xf4f6f8, roughness: 0.07, transmission: 0.95, thickness: 0.25, iridescence: 0.55, iridescenceIOR: 1.35 });
  const back = 0.1 + P.d / 2 + 0.085;
  const c = grp();
  if (s26) {
    const holes = LENS_S26.map(([x, y, r]) => ({ w: 2 * r + 0.24, h: 2 * r + 0.24, r: r + 0.12, x, y }));
    c.add(mesh(slab(W, H, 0.17, R, 0.06, { holes }), mat, 0, 0, back));
    holes.forEach((hh) => c.add(mesh(new THREE.TorusGeometry(hh.w / 2 + 0.04, 0.05, 10, 64), mat, hh.x, hh.y, back + 0.09)));
  } else {
    const h = camHole(layout, W, H);
    c.add(mesh(slab(W, H, 0.17, R, 0.06, { holes: [h] }), mat, 0, 0, back));
    c.add(mesh(frame(h.w + 0.3, h.h + 0.3, h.r + 0.15, 0.16, 0.22), mat, h.x, h.y, back + 0.18));
  }
  c.add(mesh(frame(W, H, R, 0.16, 1.2), mat, 0, 0, 0.05));
  if (magsafe) {
    const ms = MAT.matte(0xf3f3f1, { roughness: 0.5 }), my = layout === 'ip17' ? -1.2 : -0.6;
    c.add(mesh(new THREE.RingGeometry(1.7, 2.05, 96), ms, 0, my, back + 0.087));
    c.add(mesh(slab(0.34, 1.0, 0.01, 0.17, 0.004), ms, 0, my - 2.7, back + 0.088));
  }
  // телефон чуть отодвинут от задней стенки чехла: без зазора трассировщик лучей «проскакивает» сквозь спинку
  c.add(put(s26 ? phoneS26(phone) : phoneBody(phone, layout), 0, 0, 0.06));
  return grp(put(c, 0, H / 2 + 0.6, 0, -0.16, 0, 0));
}
// трикотажный чехол: полосы с переходом цвета, чёрные борта, металлическая рамка камеры
// карта трикотажа: ряды петель «ёлочкой», цвет плавно переходит сверху вниз, местами светлые и тёмные полосы
function knitMap(key, top, bottom, W, H) {
  const t = canvasTex('knitc-' + key, 320, 640, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const c0 = new THREE.Color(top), c1 = new THREE.Color(bottom);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sx = 9, sy = 8;
    let streak = 0;
    for (let y = 0; y < h; y += sy) {
      const c = c0.clone().lerp(c1, y / h);
      streak = rnd() < 0.2 ? (rnd() - 0.45) * 0.7 : streak * 0.55;
      for (let x = -sx; x < w + sx; x += sx) {
        const cc = c.clone().multiplyScalar(Math.max(0.25, 1 + streak + (rnd() - 0.5) * 0.14));
        for (const s of [-1, 1]) {
          g.save(); g.translate(x + sx / 2 + s * sx * 0.22, y + sy / 2); g.rotate(s * 0.55);
          const grd = g.createRadialGradient(0, 0, 0, 0, 0, sy * 0.62);
          grd.addColorStop(0, '#' + cc.getHexString()); grd.addColorStop(1, '#' + cc.clone().multiplyScalar(0.4).getHexString());
          g.fillStyle = grd; g.beginPath(); g.ellipse(0, 0, sx * 0.26, sy * 0.64, 0, 0, 2 * PI); g.fill(); g.restore();
        }
      }
    }
  });
  t.repeat.set(1 / W, 1 / H); t.offset.set(0.5, 0.5);
  return t;
}
function knitShell(top, bottom, key, layout = 'ip17') {
  const W = PHONE.w + 0.36, H = PHONE.h + 0.36, R = PHONE.r + 0.18;
  const h = camHole(layout, W, H);
  const map = knitMap(key, top, bottom, W, H);
  const fab = new THREE.MeshStandardMaterial({ map, roughness: 0.92, bumpMap: map, bumpScale: 1.6 });
  const g = grp();
  g.add(mesh(slab(W, H, 0.17, R, 0.05, { holes: [h], keepUV: true }), fab, 0, 0, 0.6));
  g.add(mesh(frame(W, H, R, 0.17, 1.2), MAT.matte(0x161617, { roughness: 0.6 }), 0, 0, 0.05));
  g.add(mesh(frame(h.w + 0.3, h.h + 0.3, h.r + 0.15, 0.16, 0.24), MAT.satin(0x3a3b3f, { roughness: 0.3 }), h.x, h.y, 0.8));
  // MagSafe: магнитное кольцо под тканью чуть проступает
  g.add(mesh(new THREE.TorusGeometry(1.9, 0.04, 8, 96), MAT.matte(0x111112, { roughness: 0.7, transparent: true, opacity: 0.35 }), 0, -1.2, 0.69));
  return g;
}
export function knitFan({ sets = [['#3a2c6e', '#7b2a42'], ['#1d4f9e', '#3a78c9'], ['#1b1b1d', '#6c6c71'], ['#b4b5b9', '#e1e1e4']], layout = 'ip17', phone = 0x3b3b3f } = {}) {
  return fan(sets, ([a, b], i) => knitShell(a, b, 'k' + i, layout), { layout, phone });
}

// ================= ФОТО И ВИДЕО =================
function micCase({ color = 0x1a1a1c, w = 7.6, h = 2.5, d = 5.2 } = {}) {
  const g = grp();
  const m = MAT.matte(color, { roughness: 0.55 });
  g.add(mesh(new RoundedBoxGeometry(w, h * 0.6, d, 8, 0.7), m, 0, h * 0.3, 0));
  g.add(mesh(new RoundedBoxGeometry(w, h * 0.38, d, 8, 0.6), m, 0, h * 0.6 + 0.04 + h * 0.19, 0));
  g.add(mesh(new THREE.BoxGeometry(w - 0.6, 0.05, d - 0.6), MAT.matte(0x050505), 0, h * 0.6 + 0.02, 0));
  [-0.5, 0, 0.5].forEach((x) => g.add(mesh(new THREE.CircleGeometry(0.06, 12), MAT.glow(0xffffff, 2), x, h * 0.3, d / 2 + 0.005)));
  return g;
}
export function larkSet({ color = 0x1a1a1c, tx = 'button', plug = 'usbC' } = {}) {
  const g = grp(put(micCase({ color }), 0, 0, -2.4));
  const m = MAT.matte(color, { roughness: 0.45 });
  const txUnit = () => {
    const u = grp();
    if (tx === 'button') {
      u.add(mesh(lathe([[0, 0], [0.95, 0, 0.3], [1.0, 0.4, 0.2], [0.8, 0.62, 0.2], [0, 0.62]]), m));
      u.add(mesh(new THREE.CircleGeometry(0.55, 32), MAT.holes(0x2c2c2e, [3, 3]), 0, 0.63, 0, -PI / 2));
    } else {
      u.add(mesh(slab(2.0, 2.6, 0.8, 0.55), m, 0, 0.4, 0, -PI / 2));
      u.add(mesh(slab(1.5, 0.9, 0.06, 0.3, 0.02), MAT.holes(0x2c2c2e, [6, 3]), 0, 0.81, -0.6, -PI / 2));
    }
    u.add(mesh(new THREE.CircleGeometry(0.06, 12), MAT.glow(0x5bff8a, 2), 0, tx === 'button' ? 0.64 : 0.82, 0.6, -PI / 2));
    return u;
  };
  g.add(put(txUnit(), -2.6, 0, 2.2, 0, 0.3, 0), put(txUnit(), 0.2, 0, 2.9, 0, -0.2, 0));
  const rx = grp(mesh(slab(1.9, 0.75, 2.4, 0.3), m, 0, 0, 0));
  const conn = connector(plug, m); conn.scale.setScalar(0.9); put(conn, 0, 0, 1.3); rx.add(conn);
  g.add(put(rx, 3.2, 0.38, 2.6, 0, -0.6, 0));
  return g;
}
export function auraSet({ color = 0x232326, compact = false } = {}) {
  const g = grp(put(micCase({ color, w: compact ? 6.4 : 7.6, h: compact ? 2.3 : 2.6, d: compact ? 4.4 : 5.0 }), 0, 0, -2.2));
  const m = MAT.matte(color, { roughness: 0.45 });
  const tx = () => grp(mesh(slab(1.9, 3.0, 1.0, 0.6), m, 0, 0.5, 0, -PI / 2), mesh(slab(1.6, 1.1, 0.08, 0.35, 0.03), MAT.holes(0x3a3a3e, [6, 3]), 0, 1.02, -0.8, -PI / 2));
  g.add(put(tx(), -1.6, 0, 2.4, 0, 0.35, 0), put(tx(), 1.3, 0, 2.9, 0, -0.25, 0));
  return g;
}
function phoneClamp(color, w = 6.0) {
  const m = MAT.matte(color, { roughness: 0.5 });
  const g = grp(mesh(slab(w, 0.8, 1.0, 0.35), m));
  [-1, 1].forEach((s) => g.add(mesh(slab(0.45, 1.6, 1.0, 0.2), m, s * (w / 2 - 0.2), 0.5, 0)));
  [-1, 1].forEach((s) => g.add(mesh(slab(0.12, 1.2, 0.8, 0.06, 0.03), MAT.soft(0x222222), s * (w / 2 - 0.47), 0.55, 0)));
  return g;
}
export function tripod({ color = 0x1c1c1e, H = 15 } = {}) {
  const g = grp();
  const alu = MAT.satin(color, { roughness: 0.45 }), pl = MAT.matte(0x151515);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * 2 * PI + 0.5;
    const foot = v3(Math.cos(a) * 6.2, 0.25, Math.sin(a) * 6.2);
    const top = v3(Math.cos(a) * 0.75, H - 0.2, Math.sin(a) * 0.75);
    const mid = top.clone().lerp(foot, 0.5);
    g.add(mesh(tube([top, mid], 0.34, { segments: 4 }), alu));
    g.add(mesh(tube([mid, foot], 0.26, { segments: 4 }), alu));
    const lock = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.9, 20), pl); lock.position.copy(mid); lock.lookAt(foot); lock.rotateX(PI / 2); g.add(lock);
    const f = mesh(new THREE.SphereGeometry(0.4, 20, 12), MAT.soft(0x111111)); f.position.copy(foot); g.add(f);
  }
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.9, 32), pl, 0, H, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.38, 0.38, 3.2, 20), alu, 0, H + 2.0, 0));
  g.add(mesh(new THREE.SphereGeometry(0.62, 24, 16), pl, 0, H + 3.8, 0));
  g.add(put(phoneClamp(0x151515), 0, H + 4.8, 0));
  return g;
}
export function selfieStick({ color = 0x1a1a1c, top = 'clamp', grip } = {}) {
  const g = grp();
  const alu = MAT.satin(color, { roughness: 0.4 }), gm = MAT.matte(grip ?? color, { roughness: 0.6 });
  g.add(mesh(new THREE.CylinderGeometry(0.72, 0.68, 5.2, 32), gm, 0, 3.6, 0));
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * 2 * PI + 0.4;
    g.add(mesh(tube([v3(Math.cos(a) * 0.6, 2.2, Math.sin(a) * 0.6), v3(Math.cos(a) * 3.6, 0.2, Math.sin(a) * 3.6)], 0.2, { segments: 3 }), gm));
  }
  [[6.2, 9.8, 0.46], [9.8, 13.2, 0.4], [13.2, 16.3, 0.34]].forEach(([a, b, r]) => {
    g.add(mesh(new THREE.CylinderGeometry(r, r, b - a, 24), alu, 0, (a + b) / 2, 0));
    g.add(mesh(new THREE.CylinderGeometry(r + 0.06, r + 0.06, 0.25, 24), gm, 0, a + 0.12, 0));
  });
  if (top === 'clamp') g.add(put(phoneClamp(grip ?? color, 5.6), 0, 17.0, 0));
  else {
    g.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.8, 20), gm, 0, 16.7, 0));
    g.add(mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.5, 64), gm, 0, 17.6, 0.25, PI / 2 - 0.15));
    g.add(mesh(new THREE.TorusGeometry(1.7, 0.05, 8, 96), MAT.satin(shade(grip ?? color, 0.85)), 0, 17.6, 0.53, -0.15));
  }
  g.add(mesh(slab(1.3, 2.6, 0.6, 0.55), MAT.matte(grip ?? color), 0, 4.2, 0.95));
  g.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 20), MAT.soft(0x333333), 0, 4.6, 1.27, PI / 2));
  return g;
}

// ================= МЫШИ =================
export function mouse({ color = 0x161616, dots = null, wheel = 0x2a2a2a, rgb = false, wired = true, side = null } = {}) {
  const g = grp();
  const geo = new THREE.SphereGeometry(1, 128, 96);
  geo.rotateX(PI / 2);   // полюса сфер спереди и сзади: узор ляжет ровной сеткой по спинке
  const p = geo.attributes.position;
  const vtx = new THREE.Vector3();
  const shape = (x, y, z) => {
    const X = x * 3.2 * (1 + 0.08 * (-z)), Z = z * 6.0;
    let Y = y * 3.3 * (0.7 + 0.3 * (1 - (z + 0.25) * (z + 0.25)));
    if (Y < 0) Y *= 0.1;
    return [X, Y + 0.3, Z];
  };
  for (let i = 0; i < p.count; i++) { vtx.fromBufferAttribute(p, i); const [X, Y, Z] = shape(vtx.x, vtx.y, vtx.z); p.setXYZ(i, X, Y, Z); }
  geo.computeVertexNormals();
  let mat;
  if (dots) {
    const tex = canvasTex(`mouse-${color}-${dots}`, 1024, 512, (gg, w, h) => {
      gg.fillStyle = '#' + new THREE.Color(color).getHexString(); gg.fillRect(0, 0, w, h);
      gg.fillStyle = '#' + new THREE.Color(dots).getHexString();
      // сетка овальных отверстий по спинке (u — вокруг корпуса, v — от носа к хвосту)
      // по u на 1 см корпуса приходится ~64 px, по v — ~34 px, поэтому отверстия рисуются овалами
      for (let j = 0; j < 22; j++) for (let i = 0; i < 16; i++) {
        const u = w * 0.56 + i * 26 + (j % 2) * 13, vv = 70 + j * 16;
        if (u > w * 0.94 || vv > h * 0.86) continue;
        gg.beginPath(); gg.ellipse(u, vv, 8.5, 4.6, 0, 0, 2 * PI); gg.fill();
      }
    });
    mat = MAT.plastic(0xffffff, { map: tex, roughness: 0.45 });
  } else mat = MAT.plastic(color, { roughness: 0.5 });
  g.add(mesh(geo, mat));
  const top = (zn) => { const y = Math.sqrt(Math.max(0, 1 - zn * zn)); return v3(...shape(0, y, zn)); };
  const w = top(0.55);
  g.add(mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.42, 32), MAT.soft(wheel, { roughness: 0.5 }), 0, w.y + 0.05, w.z, 0, 0, PI / 2));
  const seam = []; for (let zn = 0.25; zn <= 0.97; zn += 0.04) { const q = top(zn); seam.push(v3(0, q.y + 0.005, q.z)); }
  g.add(mesh(tube(seam, 0.035, { segments: 60 }), MAT.matte(0x050505)));
  if (rgb || side) {
    const ring = []; for (let i = 0; i < 96; i++) { const a = i / 96 * 2 * PI; ring.push(v3(...shape(Math.cos(a) * 0.995, -0.02, Math.sin(a) * 0.995)).setY(0.55)); }
    g.add(mesh(sweep(ring, circleProfile(0.09, 10), { closed: true, up: v3(0, 1, 0) }), rgb ? MAT.basic({ map: rainbowTex() }) : MAT.matte(side)));
  }
  if (wired) {
    const f = top(1.0);
    g.add(mesh(tube([v3(0, 0.6, f.z - 0.2), v3(0, 0.45, f.z + 1.2), v3(1.2, 0.2, f.z + 3.2), v3(3.8, 0.2, f.z + 4.6), v3(7.0, 0.2, f.z + 5.2)], 0.16, { segments: 80 }), MAT.soft(0x141414)));
  }
  return g;
}

// ================= ПЛАНШЕТЫ =================
export function kidsTablet({ color = 0x5b86d6 } = {}) {
  const g = grp();
  const t = grp();
  t.add(mesh(slab(19, 12.2, 0.9, 0.9), MAT.gloss(0x0c0c0c)));
  t.add(mesh(new THREE.PlaneGeometry(17.2, 10.6), MAT.screen(tabletScreen('kids', '#6ec6ff', '#9b7bff'), { emissiveIntensity: 0.85 }), 0, 0, 0.47));
  t.add(mesh(frame(23.6, 16.6, 3.4, 2.4, 2.4), MAT.matte(color, { roughness: 0.92 })));
  const hs = rrShape(11, 5.2, 2.2); hs.holes.push(rrHole(7.6, 2.4, 1.0, 0, 0.5));
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 5, curveSegments: 24 });
  hg.translate(0, 0, -0.6);
  t.add(mesh(smooth(hg), MAT.matte(color, { roughness: 0.92 }), 0, 9.0, 0));
  g.add(put(t, 0, 8.6, 0, -0.2, 0, 0));
  g.add(mesh(slab(6, 9, 0.6, 1), MAT.matte(color, { roughness: 0.92 }), 0, 4.4, -3.2, 0.45, 0, 0));
  return g;
}
export function tabletBack({ color = 0xd9a3a3 } = {}) {
  const g = grp();
  const t = grp();
  t.add(mesh(slab(16.6, 25, 0.75, 1.4), MAT.satin(color, { roughness: 0.38 })));
  t.add(mesh(slab(4.9, 4.9, 0.3, 1.25, 0.1), MAT.gloss(shade(color, 0.92)), -16.6 / 2 + 3.4, 25 / 2 - 3.4, 0.45));
  [[-1.1, 1.1], [-1.1, -1.1], [1.1, 0]].forEach(([x, y]) => {
    const lx = -16.6 / 2 + 3.4 + x, ly = 25 / 2 - 3.4 + y;
    t.add(mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.35, 48), MAT.metal(shade(color, 1.05)), lx, ly, 0.7, PI / 2));
    t.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.38, 48), MAT.gloss(0x050608), lx, ly, 0.72, PI / 2));
    t.add(mesh(new THREE.CircleGeometry(0.22, 24), MAT.gloss(0x1b2a4a), lx, ly, 0.92));
  });
  t.add(mesh(new THREE.CircleGeometry(0.25, 20), MAT.matte(0xfff3d6), -16.6 / 2 + 5.0, 25 / 2 - 1.4, 0.61));
  g.add(put(t, 0, 12.7, 0, -0.16, 0, 0));
  g.add(mesh(slab(5, 11, 0.5, 1), MAT.matte(0x222222), 0, 5.4, -4.1, -0.5));
  return g;
}

// ================= ЧЕХЛЫ С УЗОРОМ, ДЛЯ GALAXY ULTRA, С РЕМЕШКОМ, С ЦВЕТНОЙ РАМКОЙ =================
// узор чехла: pixels — «пиксели», stars — «звёзды», chevron — «ёлочка»/«вязка», waves — «волны», carbon — карбон
function patternMap(key, kind, base, accent, W, H) {
  const t = canvasTex('pat-' + key, 320, 640, (g, w, h) => {
    const cb = new THREE.Color(base), ca = new THREE.Color(accent);
    const hex = (c) => '#' + c.getHexString();
    g.fillStyle = hex(cb); g.fillRect(0, 0, w, h);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    if (kind === 'pixels') {
      for (let y = 4; y < h; y += 12) for (let x = 4; x < w; x += 12) {
        if (rnd() < 0.45) continue;
        g.fillStyle = hex(cb.clone().lerp(ca, 0.35 + rnd() * 0.65)); g.fillRect(x, y, 7, 7);
      }
    } else if (kind === 'stars') {
      for (let i = 0; i < 900; i++) {
        const x = rnd() * w, y = rnd() * h, r = 0.8 + rnd() * 2.2;
        g.fillStyle = hex(cb.clone().lerp(ca, 0.4 + rnd() * 0.6));
        g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill();
      }
    } else if (kind === 'chevron') {
      g.lineWidth = 5;
      for (let i = 0, y = -20; y < h + 20; i++, y += 14) {
        g.strokeStyle = hex(cb.clone().lerp(ca, i % 2 ? 0.45 : 1));
        g.beginPath();
        for (let x = 0, j = 0; x <= w + 20; x += 20, j++) g.lineTo(x, y + (j % 2 ? 9 : 0));
        g.stroke();
      }
    } else if (kind === 'waves') {
      for (let y = -40; y < h + 40; y += 26) {
        g.fillStyle = hex(cb.clone().lerp(ca, 0.25 + rnd() * 0.75));
        g.beginPath(); g.moveTo(0, y);
        for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 38 + y / 50) * 12);
        for (let x = w; x >= 0; x -= 8) g.lineTo(x, y + 10 + Math.sin(x / 38 + y / 50) * 12);
        g.closePath(); g.fill();
      }
    } else if (kind === 'carbon') {
      const s = 10;
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
        const on = ((x / s + y / s) % 4) < 2;
        const c1 = cb.clone().lerp(ca, on ? 0.9 : 0.1), c2 = c1.clone().multiplyScalar(0.8);
        const grd = g.createLinearGradient(x, y, x + s, y + s);
        grd.addColorStop(0, hex(c1)); grd.addColorStop(1, hex(c2));
        g.fillStyle = grd; g.fillRect(x, y, s, s);
      }
    }
  });
  t.repeat.set(1 / W, 1 / H); t.offset.set(0.5, 0.5);
  return t;
}
function patternShell({ kind, base, accent, key, layout = 'ip17', cam = 0xd9dbde }) {
  const W = PHONE.w + 0.36, H = PHONE.h + 0.36, R = PHONE.r + 0.18;
  const h = camHole(layout, W, H);
  const mat = new THREE.MeshPhysicalMaterial({ map: patternMap(key, kind, base, accent, W, H), roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 });
  const g = grp();
  g.add(mesh(slab(W, H, 0.17, R, 0.05, { holes: [h], keepUV: true }), mat, 0, 0, 0.6));
  g.add(mesh(frame(W, H, R, 0.17, 1.2), MAT.matte(shade(base, 0.7), { roughness: 0.55 }), 0, 0, 0.05));
  g.add(mesh(frame(h.w + 0.3, h.h + 0.3, h.r + 0.15, 0.2, 0.26), MAT.satin(cam, { roughness: 0.25 }), h.x, h.y, 0.8));
  return g;
}
// sets: [[узор, основной цвет, цвет узора], ...]
export function patternFan({ sets, layout = 'ip17', phone = 0x3b3b3f } = {}) {
  return fan(sets, ([kind, base, accent], i) => patternShell({ kind, base, accent, key: `pf${i}-${kind}-${base}`, layout }), { layout, phone });
}
export function patternCase({ kind = 'carbon', base = 0x7fa6c9, accent = 0x4d6f93, layout = 'ip17', phone = 0x3b3b3f } = {}) {
  const c = patternShell({ kind, base, accent, key: `ps-${kind}-${base}`, layout });
  c.add(put(phoneBody(phone, layout), 0, 0, 0.1));
  return grp(put(c, 0, PHONE.h / 2 + 0.6, 0, -0.16, 0, 0));
}
// точки шнурка/ремешка, лежащего на полу перед чехлом (чехол стоит с наклоном 0.16 рад, см. fan и caseSingle)
function floorPts(H, pts, r) {
  const cs = Math.cos(0.16), sn = Math.sin(0.16), yb = -H / 2 * cs;
  return pts.map(([x, z]) => v3(x, (yb + r + 0.02 - z * sn) / cs, z));
}
// чехлы с MagSafe и шнурком через плечо: шнурок — только у переднего чехла
export function strapFan({ colors, strap = 0xd8ef4a, layout = 'ip17', phone = 0x3b3b3f } = {}) {
  const W = PHONE.w + 0.36, H = PHONE.h + 0.36;
  return fan(colors, (c, i) => {
    const k = phoneCase({ color: c, layout });
    if (i === colors.length - 1) {
      const pts = floorPts(H, [[-W / 2 + 0.8, 0.5], [-W / 2 + 0.1, 2.3], [-1.8, 5.0], [1.6, 5.6], [W / 2 + 0.2, 3.0], [W / 2 - 0.8, 0.5]], 0.2);
      k.add(mesh(tube(pts, 0.2, { segments: 120 }), MAT.fabric(strap, [40, 1])));
    }
    return k;
  }, { layout, phone });
}
// обычные пластиковые чехлы веером (не силикон)
export function plainFan({ colors, layout = 'ip17', phone } = {}) {
  return fan(colors, (c) => phoneCase({ color: c, layout }), { layout, phone });
}
// кожаный чехол с ремешком на запястье и металлической рамкой камеры
export function leatherCase({ color = 0x1a1a1c, layout = 'ip17', phone = 0x3b3b3f, cam = 0xcfd1d4 } = {}) {
  const W = PHONE.w + 0.36, H = PHONE.h + 0.36, R = PHONE.r + 0.18;
  const h = camHole(layout, W, H);
  const grain = canvasTex('grain', 256, 256, (g, w, hh) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, hh);
    for (let i = 0; i < 2600; i++) { const b = 90 + Math.random() * 90 | 0; g.fillStyle = `rgb(${b},${b},${b})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * hh, 1 + Math.random() * 2, 0, 2 * PI); g.fill(); }
  }, { srgb: false, repeat: [3, 6] });
  const lea = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, sheen: 0.12, sheenRoughness: 0.6, sheenColor: 0xffffff, bumpMap: grain, bumpScale: 0.5 });
  const c = grp();
  c.add(mesh(slab(W, H, 0.19, R, 0.06, { holes: [h] }), lea, 0, 0, 0.6));
  c.add(mesh(frame(W, H, R, 0.18, 1.2), lea, 0, 0, 0.05));
  c.add(mesh(frame(h.w + 0.3, h.h + 0.3, h.r + 0.15, 0.2, 0.26), MAT.satin(cam, { roughness: 0.22 }), h.x, h.y, 0.82));
  const pts = floorPts(H, [[W / 2 - 0.9, 0.5], [W / 2 + 0.7, 2.4], [W / 2 + 0.2, 6.2], [W / 2 - 2.6, 5.4], [W / 2 - 2.2, 2.2], [W / 2 - 1.5, 0.5]], 0.24);
  c.add(mesh(tube(pts, 0.24, { segments: 120 }), lea));
  c.add(put(phoneBody(phone, layout), 0, 0, 0.1));
  return grp(put(c, 0, PHONE.h / 2 + 0.6, 0, -0.16, 0, 0));
}
// чехлы для Galaxy Ultra: отдельные вырезы под объективы, магнитное кольцо
function ultraShell(color) {
  const P = S26, W = P.w + 0.36, H = P.h + 0.36, R = P.r + 0.18;
  const mat = MAT.plastic(color, { roughness: 0.6, clearcoat: 0.1 });
  const back = 0.1 + P.d / 2 + 0.085;
  const holes = LENS_S26.map(([x, y, r]) => ({ w: 2 * r + 0.24, h: 2 * r + 0.24, r: r + 0.12, x, y }));
  const g = grp(mesh(slab(W, H, 0.17, R, 0.06, { holes }), mat, 0, 0, back));
  holes.forEach((hh) => g.add(mesh(new THREE.TorusGeometry(hh.w / 2 + 0.04, 0.06, 10, 64), mat, hh.x, hh.y, back + 0.09)));
  g.add(mesh(frame(W, H, R, 0.16, 1.2), mat, 0, 0, 0.05));
  g.add(mesh(new THREE.TorusGeometry(1.9, 0.035, 8, 96), MAT.plastic(shade(color, 0.85), { roughness: 0.5 }), 0, -0.8, back + 0.09));
  return g;
}
export function ultraFan({ colors, phone = 0x2a2b2e } = {}) {
  const g = grp();
  colors.forEach((c, i) => {
    const k = i - (colors.length - 1) / 2;
    const s = ultraShell(c);
    s.add(put(phoneS26(phone), 0, 0, 0.1));
    g.add(put(s, k * 5.3, S26.h / 2 + 0.6, i * 1.5, -0.16, 0.22, 0));
  });
  return g;
}
// прозрачный чехол с MagSafe и цветной рамкой (бампером)
function bumperShell({ layout = 'ip17', bumper = null }) {
  const W = PHONE.w + 0.36, H = PHONE.h + 0.36, R = PHONE.r + 0.18;
  const mat = MAT.glass({ color: 0xf4f6f8, roughness: 0.07, transmission: 0.95, thickness: 0.25, iridescence: 0.3, iridescenceIOR: 1.35 });
  const bm = bumper == null ? mat : MAT.plastic(bumper, { roughness: 0.45 });
  const back = 0.1 + PHONE.d / 2 + 0.085;
  const h = camHole(layout, W, H);
  const c = grp();
  c.add(mesh(slab(W, H, 0.17, R, 0.06, { holes: [h] }), mat, 0, 0, back));
  c.add(mesh(frame(h.w + 0.3, h.h + 0.3, h.r + 0.15, 0.16, 0.22), bm, h.x, h.y, back + 0.18));
  c.add(mesh(frame(W, H, R, 0.2, 1.2), bm, 0, 0, 0.05));
  const ms = MAT.matte(0xf3f3f1, { roughness: 0.5 }), my = layout === 'ip17' ? -1.2 : -0.6;
  c.add(mesh(new THREE.RingGeometry(1.7, 2.05, 96), ms, 0, my, back + 0.087));
  c.add(mesh(slab(0.34, 1.0, 0.01, 0.17, 0.004), ms, 0, my - 2.7, back + 0.088));
  return c;
}
export function bumperFan({ bumpers, layout = 'ip17', phone = 0xd5d7da } = {}) {
  return fan(bumpers, (b) => bumperShell({ layout, bumper: b }), { layout, phone });
}

// ================= КЛАВИАТУРЫ =================
// раскладки в «юнитах» (1 юнит = обычная клавиша): [ширина, тип]; a — буквы, m — служебные, x — акцентные, g — промежуток
const kbRow = (n, w = 1, t = 'a') => Array.from({ length: n }, () => [w, t]);
function kbKeys(kind) {
  const keys = [];
  const addRow = (r, x0, row) => { let x = x0; row.forEach(([w, t]) => { if (t !== 'g') keys.push({ x, r, w, h: 1, t }); x += w; }); };
  if (kind === '75') {   // компактная 75%: стрелки и правый столбец прижаты к основному блоку, справа от F-ряда — экран
    addRow(0, 0, [[1, 'x'], [0.25, 'g'], ...kbRow(4, 1, 'm'), [0.25, 'g'], ...kbRow(4), [0.25, 'g'], ...kbRow(4, 1, 'm')]);
    addRow(1, 0, [[1, 'm'], ...kbRow(12), [2, 'm'], [1, 'm']]);
    addRow(2, 0, [[1.5, 'm'], ...kbRow(12), [1.5, 'm'], [1, 'm']]);
    addRow(3, 0, [[1.75, 'm'], ...kbRow(11), [2.25, 'x'], [1, 'm']]);
    addRow(4, 0, [[2.25, 'm'], ...kbRow(10), [1.75, 'm'], [1, 'x'], [1, 'm']]);
    addRow(5, 0, [...kbRow(3, 1.25, 'm'), [6.25, 'a'], ...kbRow(3, 1, 'm'), ...kbRow(3, 1, 'x')]);
    return { keys, W: 16, screen: { x: 14, w: 2 } };
  }
  addRow(0, 0, [[1, 'x'], [1, 'g'], ...kbRow(4, 1, 'm'), [0.5, 'g'], ...kbRow(4), [0.5, 'g'], ...kbRow(4, 1, 'm')]);
  addRow(1, 0, [[1, 'm'], ...kbRow(12), [2, 'm']]);
  addRow(2, 0, [[1.5, 'm'], ...kbRow(12), [1.5, 'm']]);
  addRow(3, 0, [[1.75, 'm'], ...kbRow(11), [2.25, 'x']]);
  addRow(4, 0, [[2.25, 'm'], ...kbRow(10), [2.75, 'm']]);
  addRow(5, 0, [...kbRow(3, 1.25, 'm'), [6.25, 'a'], ...kbRow(4, 1.25, 'm')]);
  [0, 1, 2].forEach((r) => addRow(r, 15.25, kbRow(3, 1, 'm')));
  addRow(4, 16.25, [[1, 'm']]);
  addRow(5, 15.25, kbRow(3, 1, 'm'));
  if (kind === 'tkl') return { keys, W: 18.25 };
  addRow(1, 18.5, kbRow(4, 1, 'm'));
  addRow(2, 18.5, kbRow(3)); keys.push({ x: 21.5, r: 2, w: 1, h: 2, t: 'm' });
  addRow(3, 18.5, kbRow(3));
  addRow(4, 18.5, kbRow(3)); keys.push({ x: 21.5, r: 4, w: 1, h: 2, t: 'x' });
  addRow(5, 18.5, [[2, 'a'], [1, 'a']]);
  return { keys, W: 22.5 };
}
// kind: 'full' — полноразмерная, 'tkl' — без цифрового блока (87 клавиш), '75' — компактная (81 клавиша)
// slim — низкие «островные» клавиши; round — круглые клавиши-«таблетки»; screen — маленький экран справа сверху
export function keyboard({ kind = 'full', body = 0x1b1b1d, alpha = 0x2a2a2c, mod, accent, slim = false, round = false, screen = false } = {}) {
  const U = 1.9, gap = slim ? 0.4 : 0.24, kh = slim ? 0.32 : 0.85;
  const { keys, W, screen: scr } = kbKeys(kind);
  const D = 6 * U + 0.35;
  const m = slim ? 0.7 : 1.0;
  const bw = W * U + 2 * m, bd = D + 2 * m, bh = slim ? 1.1 : 2.0;
  const g = grp();
  const plate = slab(bw, bd, bh, slim ? 0.6 : 1.0); plate.rotateX(-PI / 2);
  g.add(mesh(plate, MAT.plastic(body, { roughness: slim ? 0.55 : 0.5 }), 0, bh / 2, 0));
  const col = { a: alpha, m: mod ?? alpha, x: accent ?? mod ?? alpha };
  const groups = {};
  keys.forEach((k) => {
    const w = k.w * U - gap, d = k.h * U - gap;
    const geo = round && k.w === 1 && k.h === 1
      ? new THREE.CylinderGeometry(w / 2, w / 2 * 1.04, kh, 32)
      : new RoundedBoxGeometry(w, kh, d, 3, round ? Math.min(w, d) / 2 - 0.02 : (slim ? 0.12 : 0.22));
    const x = -W * U / 2 + (k.x + k.w / 2) * U;
    const z = -D / 2 + (k.r + k.h / 2) * U + (k.r > 0 ? 0.35 : 0);
    geo.translate(x, bh + kh / 2 - (slim ? 0.05 : 0.1), z);
    (groups[k.t] = groups[k.t] || []).push(geo.index ? geo.toNonIndexed() : geo);
  });
  Object.entries(groups).forEach(([t, list]) => {
    list.forEach((x) => { x.clearGroups(); Object.keys(x.attributes).forEach((a) => { if (!['position', 'normal', 'uv'].includes(a)) x.deleteAttribute(a); }); });
    g.add(mesh(mergeGeometries(list, false), MAT.plastic(col[t], { roughness: slim ? 0.5 : 0.42, clearcoat: 0.15 })));
  });
  if (screen && scr) {
    const x = -W * U / 2 + (scr.x + scr.w / 2) * U, z = -D / 2 + 0.5 * U;
    g.add(mesh(new RoundedBoxGeometry(scr.w * U - gap, 0.3, U - gap, 2, 0.12), MAT.gloss(0x0a0a0c), x, bh + 0.15, z));
    g.add(mesh(new THREE.PlaneGeometry(scr.w * U - 0.9, U - 0.9), MAT.basic({ map: dotDigits('12:35', 'kb1235', '#7fe0ff'), transparent: true }), x, bh + 0.31, z, -PI / 2));
  }
  return grp(put(g, 0, 0, 0, 0.07, 0, 0));   // задний край чуть выше — на ножках
}
// клавиатура и мышь комплектом
export function kbCombo({ kb = {}, ms = {} } = {}) {
  const k = keyboard(kb);
  const box = new THREE.Box3().setFromObject(k);
  return grp(k, put(mouse(ms), box.max.x + 4.6, 0, 1.5, 0, PI - 0.25, 0));
}

// ================= ЗАРЯДКА С КАБЕЛЕМ =================
export function chargerKit({ color = 0xf4f4f2, ports = ['c'], cube = false, big = false, cable = {} } = {}) {
  const ch = wallCharger({ color, ports, cube });
  if (big) ch.scale.setScalar(1.15);
  return grp(put(ch, -2.8, 0, 0, 0, 0.35, 0),
    coiledCable({ color: cable.color ?? color, a: cable.a ?? 'usbC', b: cable.b ?? 'usbC', loops: 2, R: 2.7, r: 0.16, cx: 4.6, cz: -1.8, braided: cable.braided }));
}

// ================= ГЕРОЙ (общий кадр для главной) =================
export function heroSet() {
  const g = grp();
  g.add(put(overEar({ style: 'max', color: 0x55575c, cushion: 0x3c3d41, band: 0x3c3d41 }), 0, 0, -1.2, 0, 0.32, 0));
  g.add(put(roundWatch({ caseColor: 0x2b2b2e, bandColor: 0x1b1b1d, face: faceAnalog('#ff6a00', 'hero') }), 9.6, 0, 2.4, 0, -0.5, 0));
  g.add(put(capsuleSpeaker({ color: 0x2f6a46 }), -9.8, 0, 1.2, 0, 0.45, 0));
  return g;
}

export const FACES = { faceDigital, faceAnalog, faceKids };
