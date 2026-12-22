// Настоящие 3D-модели (glTF) для рендеров каталога: загрузка с кэшем, перекраска, экраны, провода.
// Модели — в glb/ (только для рендеров) и в assets/3d/ сайта (адрес /site3d/…); откуда каждая — README.md.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = {};

// копия модели: геометрия общая, материалы свои (чтобы перекраска не задевала другие картинки)
export async function glb(url) {
  const g = await (cache[url] ??= loader.loadAsync(url));
  const s = g.scene.clone(true);
  s.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); });
  return s;
}

// перекраска: rules = { 'имя материала' или 'имя узла': цвет | { свойства материала } | false (спрятать) }
// '*' — всем остальным; узел ищется по имени меша и его родителей
export function paint(root, rules) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    let r = rules[o.material.name];
    for (let p = o; r === undefined && p; p = p.parent) r = rules[p.name];
    if (r === undefined) r = rules['*'];
    if (r === undefined) return;
    if (r === false) { o.visible = false; return; }
    setMat(o.material, typeof r === 'object' ? r : { color: r });
  });
  return root;
}
export function setMat(m, p) {
  for (const [k, v] of Object.entries(p)) {
    if (m[k] && m[k].isColor) m[k].set(v);
    else m[k] = v;
  }
  m.needsUpdate = true;
  return m;
}
// матовый пластик / софт-тач / глянец — частые наборы свойств
export const matte = (color, rough = 0.6) => ({ color, map: null, metalness: 0, roughness: rough });
export const gloss = (color) => ({ color, map: null, metalness: 0, roughness: 0.18 });
export const metal = (color, rough = 0.3) => ({ color, map: null, metalness: 1, roughness: rough });

// экран: на материале светится картинка с холста (у моделей Sketchfab UV перевёрнуты — flipY холста это компенсирует)
export function screen(root, matName, tex, glow = 1.1) {
  root.traverse((o) => {
    if (o.isMesh && o.material.name === matName) setMat(o.material, { map: null, color: 0x000000, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: glow, metalness: 0, roughness: 0.12 });
  });
  return root;
}

// провод: трубка по точкам (в единицах модели), чуть провисает
export function cable(points, { r = 0.02, color = 0x1a1a1c, rough = 0.5 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.4);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 220, r, 14), new THREE.MeshStandardMaterial({ color, roughness: rough }));
  return m;
}

// колёсико мыши своего цвета поверх «родного» (у модели оно слито с корпусом в одну сетку):
// диск радиуса r с центром (x, y, z) и скруглёнными краями, ось вдоль X; размеры — в единицах модели
export function wheel({ x = 0, y, z, r, w }, color, rough = 0.5) {
  const h = w / 2, e = Math.min(0.35, h * 0.35);
  const prof = [[0, -h], [r - e, -h], [r - e * 0.35, -h + e * 0.1], [r - e * 0.08, -h + e * 0.45], [r, -h + e], [r, h - e], [r - e * 0.08, h - e * 0.45], [r - e * 0.35, h - e * 0.1], [r - e, h], [0, h]];
  const m = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 64), new THREE.MeshStandardMaterial({ color, roughness: rough }));
  m.rotation.z = Math.PI / 2; m.position.set(x, y, z);
  return m;
}

// размеры модели (в её единицах) — чтобы ставить провода и мелочи рядом
export function bounds(o) { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o, true); }

// собрать несколько вещей в одну картинку: [объект, x, z, поворот°]
export function group(items) {
  const g = new THREE.Group();
  for (const [o, x = 0, z = 0, ry = 0, y = 0] of items) { o.position.set(x, y, z); o.rotation.y = THREE.MathUtils.degToRad(ry); g.add(o); }
  return g;
}
