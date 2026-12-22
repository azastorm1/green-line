// Студия: свет, тени и камера для предметной съёмки 3D-моделей товаров.
// Каждая сцена из scenes.js рендерится на прозрачном фоне с мягкой тенью и сохраняется в WebP.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HorizontalBlurShader } from 'three/addons/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/addons/shaders/VerticalBlurShader.js';
import { SCENES } from './scenes.js';

const SS = 2;            // суперсэмплинг: рендер в 2 раза крупнее, потом уменьшение
const BASE = 900;        // сторона готовой квадратной картинки, px

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
document.body.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// Контактная тень (затемнение там, где предмет касается пола) — по мотивам примера three.js webgl_shadow_contact
function contactShadow(w, d, { height, darkness = 1.5, blur = 3, opacity = 0.85 }) {
  const RES = 512;
  const rt = new THREE.WebGLRenderTarget(RES, RES); rt.texture.generateMipmaps = false;
  const rtBlur = new THREE.WebGLRenderTarget(RES, RES); rtBlur.texture.generateMipmaps = false;
  const geo = new THREE.PlaneGeometry(w, d).rotateX(Math.PI / 2);
  const plane = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: rt.texture, opacity, transparent: true, depthWrite: false, toneMapped: false }));
  plane.renderOrder = 1; plane.scale.y = -1; plane.position.y = 0.002;
  const blurPlane = new THREE.Mesh(geo); blurPlane.visible = false;
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, 0, height);
  cam.rotation.x = Math.PI / 2;
  const depthMat = new THREE.MeshDepthMaterial();
  depthMat.onBeforeCompile = (sh) => {
    sh.uniforms.darkness = { value: darkness };
    sh.fragmentShader = 'uniform float darkness;\n' + sh.fragmentShader.replace(
      'gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
      'gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * darkness );');
  };
  depthMat.depthTest = false; depthMat.depthWrite = false;
  const hb = new THREE.ShaderMaterial(HorizontalBlurShader); hb.depthTest = false;
  const vb = new THREE.ShaderMaterial(VerticalBlurShader); vb.depthTest = false;
  const pass = (amount) => {
    blurPlane.visible = true;
    blurPlane.material = hb; hb.uniforms.tDiffuse.value = rt.texture; hb.uniforms.h.value = amount / 256;
    renderer.setRenderTarget(rtBlur); renderer.render(blurPlane, cam);
    blurPlane.material = vb; vb.uniforms.tDiffuse.value = rtBlur.texture; vb.uniforms.v.value = amount / 256;
    renderer.setRenderTarget(rt); renderer.render(blurPlane, cam);
    blurPlane.visible = false;
  };
  return {
    plane, blurPlane, cam,
    bake(scene, hide) {
      hide.forEach((o) => { o.visible = false; });
      scene.overrideMaterial = depthMat;
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam);
      scene.overrideMaterial = null;
      pass(blur); pass(blur * 0.4);
      renderer.setRenderTarget(null);
      hide.forEach((o) => { o.visible = true; });
    },
    dispose() { rt.dispose(); rtBlur.dispose(); geo.dispose(); depthMat.dispose(); hb.dispose(); vb.dispose(); },
  };
}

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

window.SCENES = SCENES;
window.renderScene = async (name, preview = false) => {
  const spec = SCENES[name];
  if (!spec) throw new Error('нет сцены ' + name);
  const aspect = spec.aspect ?? 1;
  const W = Math.round(BASE * (aspect >= 1 ? aspect : 1)), H = Math.round(BASE / (aspect >= 1 ? 1 : aspect));
  const outW = preview ? Math.round(W / 2) : W, outH = preview ? Math.round(H / 2) : H;
  renderer.setSize(W * SS, H * SS);

  const scene = new THREE.Scene();
  scene.environment = ENV;
  scene.environmentIntensity = spec.env ?? 0.9;

  const model = await spec.build();   // настоящие модели (glTF) загружаются асинхронно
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
  const size = box.getSize(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const R = sphere.radius;
  model.traverse((o) => { if (o.isMesh) { o.castShadow = !o.userData.noShadow; o.receiveShadow = true; } });

  // пол: принимает только тень
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(R * 40, R * 40), new THREE.ShadowMaterial({ opacity: spec.shadow ?? 0.14 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -R * 0.004; ground.receiveShadow = true;   // чуть ниже плоского дна модели — иначе полосы в тени
  scene.add(ground);

  // свет: ключевой сверху-слева, заполняющий справа, контровой сзади
  const key = new THREE.DirectionalLight(0xffffff, spec.key ?? 2.2);
  key.position.copy(sphere.center).add(new THREE.Vector3(-1.0, 3.4, 1.2).normalize().multiplyScalar(R * 4));
  key.target.position.copy(sphere.center);
  key.castShadow = true;
  const sc = key.shadow.camera;
  sc.left = -R * 1.7; sc.right = R * 1.7; sc.top = R * 1.7; sc.bottom = -R * 1.7; sc.near = R * 0.2; sc.far = R * 9;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 18; key.shadow.blurSamples = 25; key.shadow.bias = -0.0006;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffffff, spec.fill ?? 0.55);
  fill.position.copy(sphere.center).add(new THREE.Vector3(2.2, 0.9, 1.4).multiplyScalar(R * 3));
  const rim = new THREE.DirectionalLight(0xffffff, spec.rim ?? 1.0);
  rim.position.copy(sphere.center).add(new THREE.Vector3(0.5, 1.6, -2.2).multiplyScalar(R * 3));
  scene.add(fill, rim);

  const cs = contactShadow(size.x * 1.5 + R * 0.5, size.z * 1.5 + R * 0.5, { height: R * (spec.csHeight ?? 0.45), opacity: spec.contact ?? 0.85 });
  scene.add(cs.plane, cs.blurPlane);

  // камера: направление из углов, расстояние и центр подбираются по проекции модели
  const cam = new THREE.PerspectiveCamera(spec.fov ?? 24, W / H, R * 0.05, R * 60);
  const az = THREE.MathUtils.degToRad(spec.az ?? 0), el = THREE.MathUtils.degToRad(spec.el ?? 18);
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const target = sphere.center.clone();
  let dist = R / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2));
  // крупный план: если в модели есть объект с userData.focus, кадр строится по нему, остальное может уйти за край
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
    const extX = (x1 - x0) / 2, extY = (y1 - y0) / 2;
    const k = Math.max(extX / want, extY / want);
    right.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1);
    const halfH = dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    target.addScaledVector(right, (x0 + x1) / 2 * halfH * cam.aspect).addScaledVector(up, ((y0 + y1) / 2 + (spec.lift ?? 0)) * halfH);
    dist *= k;
  }
  cam.position.copy(target).addScaledVector(dir, dist);
  cam.lookAt(target); cam.updateMatrixWorld();

  cs.bake(scene, [ground, cs.plane]);
  renderer.setRenderTarget(null);
  renderer.render(scene, cam);

  const out = document.createElement('canvas');
  out.width = outW; out.height = outH;
  const g = out.getContext('2d');
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(renderer.domElement, 0, 0, outW, outH);
  // мягкое затухание к краям кадра, чтобы тень не обрывалась резкой линией
  const mask = document.createElement('canvas');
  mask.width = outW; mask.height = outH;
  const mg = mask.getContext('2d');
  const edge = (len, a, b) => { const gr = mg.createLinearGradient(...a, ...b); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.07, 'rgba(0,0,0,1)'); gr.addColorStop(0.93, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); return gr; };
  mg.fillStyle = edge(outW, [0, 0], [outW, 0]); mg.fillRect(0, 0, outW, outH);
  mg.globalCompositeOperation = 'destination-in';
  mg.fillStyle = edge(outH, [0, 0], [0, outH]); mg.fillRect(0, 0, outW, outH);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(mask, 0, 0);
  g.globalCompositeOperation = 'source-over';
  const url = out.toDataURL('image/webp', spec.quality ?? 0.86);

  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) [].concat(o.material).forEach((m) => m.dispose());
  });
  key.shadow.map?.dispose();
  cs.dispose();
  return url;
};
window.studioReady = true;
