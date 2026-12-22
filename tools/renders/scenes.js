// Список рендеров: имя файла → модель, цвета и ракурс.
// Имя совпадает с полем img у товара в assets/products.js (картинка: assets/img/p/<имя>.webp).
// az — поворот камеры вокруг предмета (градусы), el — высота камеры, fit — доля кадра под предмет.
import * as M from './models.js';
import { glb, paint, matte, metal, screen, cable, bounds, group, wheel } from './real.js';

const { faceDigital, faceAnalog, faceKids } = M.FACES;
const S = {};
const add = (name, build, cam = {}) => { S[name] = { build, ...cam }; };

// ---------- Наушники ----------
const TWS = { az: 24, el: 24, fit: 0.8 };
add('momax-clip-pink', () => M.clipBuds({ color: 0xf1b7c5, accent: 0xe8c9cf }), TWS);
add('momax-clip-white', () => M.clipBuds({ color: 0xefefed, accent: 0xc9cbcf }), TWS);
add('momax-clip-purple', () => M.clipBuds({ color: 0xb7a2e6, accent: 0xd6ccef }), TWS);
const OVER = { az: 32, el: 12, fit: 0.8 };
const GAME = { az: 30, el: 12, fit: 0.8 };
add('hoco-w113', () => M.overEar({ color: 0x18181a, accent: 0x2a2a2c, gaming: true, mic: true, rgb: 0xe8e8e8 }), GAME);
add('hoco-w106', () => M.overEar({ color: 0x141416, accent: 0x1f8f4a, gaming: true, mic: true, rgb: 0x2bd96b }), GAME);
add('hoco-w119', () => M.overEar({ color: 0x141416, accent: 0x2a2a2c, gaming: true, mic: true, rgb: 'rainbow' }), GAME);
add('hoco-w124', () => M.overEar({ color: 0x1a1a1c, accent: 0x2bd96b, gaming: true, rgb: 0x2bd96b }), GAME);
// Guess: «Studio Quality Sound» (овальные чашки) и модель с круглыми чашками
// hoco W35 Air «Air Light» — прямоугольные чашки, W35 Max и W63 — круглые
// белые вкладыши с шумоподавлением: кейс пошире (с амбушюрами) и поуже

// ---------- Колонки ----------
const SPK = { az: 24, el: 14, fit: 0.78 };
add('yandex-mini3', () => M.puckSpeaker({ color: 0x4a4d52 }), { ...SPK, el: 18 });
add('yandex-lite2-gray', () => M.cubeSpeaker({ color: 0x75787d, clock: '12:35' }), SPK);
add('yandex-lite2-blue', () => M.cubeSpeaker({ color: 0x3d84cc, clock: null, top: 0x16325a }), SPK);
add('borofone-br102', () => M.cylSpeaker({ color: 0x2e2f33, r: 2.8, h: 4.2 }), SPK);
add('borofone-br109', () => M.cylSpeaker({ color: 0x2c58a3, r: 3.0, h: 5.4, cap: 0x1b2f55, ring: 'rainbow', ringPos: 'bottom' }), SPK);
add('borofone-br105', () => M.cylSpeaker({ color: 0x27282c, r: 3.1, h: 9.2, ring: 'rainbow', ringPos: 'top', handle: true }), SPK);
add('awei-y889', () => M.karaokeSpeaker({}), { az: 22, el: 14, fit: 0.8 });
add('yesido-ysw54', () => M.pcSpeakers({}), { az: 0, el: 14, fit: 0.82 });

// ---------- Часы и браслеты ----------
const WATCH = { az: 18, el: 10, fit: 0.78 };
add('watch-round-2025', () => M.roundWatch({ caseColor: 0x2b2b2e, bandColor: 0x1d1d1f, face: faceAnalog('#30d0ff', 'r25') }), WATCH);
add('watch-round-2026', () => M.roundWatch({ caseColor: 0x333438, bandColor: 0x202022, bezel: 0x6a6c70, face: faceAnalog('#ff6a00', 'r26') }), WATCH);
add('gs-wear-classic', () => M.roundWatch({ caseColor: 0x2a2b2e, bandColor: 0x1c1c1e, rugged: true, r: 2.45, d: 1.35, face: faceAnalog('#ff3b30', 'gs1', true) }), WATCH);
add('gs-wear-tactical', () => M.roundWatch({ caseColor: 0x1e1f21, bandColor: 0x16171a, rugged: true, r: 2.5, d: 1.45, bezel: 0x2d2e31, face: faceAnalog('#7cff6b', 'gs2', true) }), WATCH);
add('fitness-band', () => M.fitnessBand({}), WATCH);

// ---------- Повербанки ----------
const PB = { az: 26, el: 12, fit: 0.78 };
add('xiaomi-mag-gold', () => M.magPowerbank({ color: 0xcdb99c, metallic: 0.55 }), PB);
add('xiaomi-mag-silver', () => M.magPowerbank({ color: 0xd3d6da, metallic: 0.5 }), PB);
add('xiaomi-10000', () => M.slabPowerbank({ color: 0xe9e9e7, w: 7.0, h: 14.6, d: 1.6 }), PB);
add('xiaomi-pb2030-white', () => M.cablePowerbank({ color: 0xeeeeec }), PB);
add('xiaomi-pb2030-blue', () => M.cablePowerbank({ color: 0x2c3e66 }), PB);
add('redmi-20000-50', () => M.slabPowerbank({ color: 0x2b2c30, w: 7.6, h: 15.4, d: 2.7, r: 1.4 }), PB);
add('redmi-20000-18', () => M.slabPowerbank({ color: 0x1f2023, w: 7.4, h: 15.0, d: 2.6, r: 1.2, leds: 4 }), PB);
add('milliard-evo-10000', () => M.slabPowerbank({ color: 0x4a4c52, w: 7.0, h: 14.2, d: 2.3, r: 1.1, leds: 0, display: '88%', finish: 'gloss' }), PB);
add('milliard-evo-20000', () => M.slabPowerbank({ color: 0x45474d, w: 7.4, h: 15.0, d: 2.9, r: 1.2, leds: 0, display: '99%', finish: 'gloss' }), PB);

// ---------- Зарядки и кабели ----------
const CHG = { az: 30, el: 16, fit: 0.72 };
add('adapter-20w', () => M.wallCharger({ cube: true, ports: ['c'] }), CHG);
add('yesido-yc111', () => M.wallCharger({ ports: ['c'] }), CHG);
add('yesido-45w', () => M.wallCharger({ ports: ['c', 'c'] }), CHG);
const CAR = { az: 18, el: 30, fit: 0.78 };
add('hoco-nz10', () => M.carCharger({ color: 0xbfc2c6, ports: ['a', 'c'] }), CAR);
add('hoco-z52', () => M.carCharger({ transparent: true, ports: ['a', 'c'] }), CAR);
add('hoco-z57', () => M.carCharger({ color: 0x6d7076, ports: ['c'], cable: { a: 'usbC', b: 'usbC', color: 0x1e1e20 } }), CAR);
add('hoco-z57a', () => M.carCharger({ color: 0x5f6268, ports: ['a', 'c'], cable: { a: 'usbC', b: 'lightning', color: 0x1e1e20 } }), CAR);
add('hoco-nz16a', () => M.carCharger({ color: 0x3a3c40, ports: ['a', 'c'], cable: { a: 'usbC', b: 'lightning', color: 0x2a2a2c, braided: true } }), CAR);
add('hoco-nz16b', () => M.carCharger({ color: 0x73767c, ports: ['c', 'c'], cable: { a: 'usbC', b: 'lightning', color: 0x2a2a2c, braided: true } }), CAR);
const CAB = { az: 8, el: 52, fit: 0.8, csHeight: 0.6 };
add('cable-cc60', () => M.cableOnly({ a: 'usbC', b: 'usbC', color: 0xf4f4f2, braided: true }), CAB);
add('cable-cl', () => M.cableOnly({ a: 'usbC', b: 'lightning', color: 0xf4f4f2 }), CAB);
add('hoco-x109-ac', () => M.cableOnly({ a: 'usbA', b: 'usbC', color: 0xf2f2f0 }), CAB);
add('hoco-x109-cc', () => M.cableOnly({ a: 'usbC', b: 'usbC', color: 0xf2f2f0 }), CAB);
add('hoco-x109-micro', () => M.cableOnly({ a: 'usbA', b: 'micro', color: 0xf2f2f0 }), CAB);
add('hoco-x122', () => M.cableOnly({ a: 'usbC', b: 'lightning', color: 0xf6f6f4 }), CAB);
// HDMI 2.0: синие разъёмы, тёмная оплётка
add('hdmi-cable', () => M.cableOnly({ a: 'hdmi', b: 'hdmi', color: 0x1f2740, plug: 0x2f6fd8, r: 0.28, R: 3.9, loops: 2, braided: true }), CAB);
// чёрные сетевые зарядки USB-C, с кабелем и без
add('charger-25w', () => M.wallCharger({ color: 0x1a1a1c, ports: ['c'] }), CHG);
const KIT = { az: 24, el: 22, fit: 0.8 };
add('cable-cc-black', () => M.cableOnly({ a: 'usbC', b: 'usbC', color: 0x1c1c1e }), CAB);
// белые зарядки USB-A с кабелем USB-A — USB-C
add('xiaomi-hc90', () => M.chargerKit({ color: 0xf4f4f2, ports: ['a'], big: true, cable: { a: 'usbA', b: 'usbC' } }), KIT);
add('xiaomi-hc67', () => M.chargerKit({ color: 0xf4f4f2, ports: ['a'], cable: { a: 'usbA', b: 'usbC' } }), KIT);
add('charger-33w-kit', () => M.chargerKit({ color: 0xf4f4f2, ports: ['a'], cube: true, cable: { a: 'usbA', b: 'usbC' } }), KIT);

// ---------- Чехлы и стёкла ----------
const CASE = { az: 28, el: 10, fit: 0.8 };
// KZDOO — для iPhone 18 Pro / Pro Max: плато камер во всю ширину
add('kzdoo-blue', () => M.caseSingle({ color: 0x9db9d9, layout: 'ip17' }), CASE);
add('kzdoo-burgundy', () => M.caseSingle({ color: 0x6b2740, layout: 'ip17' }), CASE);
add('kzdoo-clear', () => M.caseSingle({ color: 0xf2f4f6, clear: true, layout: 'ip17', phone: 0xd5d7da }), CASE);
add('kzdoo-black', () => M.caseSingle({ color: 0x222224, layout: 'ip17' }), CASE);
add('silicone-case', () => M.caseFan({ colors: [0xf3c2c8, 0xb9a6de, 0x2f3a4f, 0x9fc9b7] }), { az: 10, el: 10, fit: 0.84 });
add('unipro-hd', () => M.screenGlass({}), { az: 22, el: 34, fit: 0.8 });
add('unipro-privacy', () => M.screenGlass({ privacy: true }), { az: 22, el: 34, fit: 0.8 });
add('steve-hd', () => M.screenGlass({ border: true, phone: 0xc9cbcf }), { az: 22, el: 34, fit: 0.8 });
add('steve-privacy', () => M.screenGlass({ privacy: true, border: true, phone: 0x2e3a5c }), { az: 22, el: 34, fit: 0.8 });
// кольца на камеру: цвет телефона и рамок как на коробке
const LENS = { az: 24, el: 16, fit: 0.8 };
// кольца для iPhone 17 Pro — на плато; для 16 Pro — на квадратном блоке
add('lens-blue', () => M.lensSet({ phone: 0x2c3858, ring: 0x3d5394, layout: 'ip17' }), LENS);
add('lens-silver', () => M.lensSet({ phone: 0xd5d7da, ring: 0xd9dbde, layout: 'ip17' }), LENS);
add('lens-orange', () => M.lensSet({ phone: 0xd77a45, ring: 0xe0874e, layout: 'ip17' }), LENS);
add('lens-gold', () => M.lensSet({ phone: 0xbfa58c, ring: 0xd0b48a }), LENS);
add('lens-s26', () => M.lensSet({ phone: 0x2a2b2e, ring: 0x1c1c1e, layout: 's26' }), LENS);
// прозрачные чехлы Green Lion Delgado
// прозрачный чехол на серебристом телефоне — чтобы не казалось, что сам чехол цветной
add('delgado-clear', () => M.clearCase({ phone: 0xd5d7da, layout: 'ip17' }), CASE);
add('delgado-magsafe', () => M.clearCase({ phone: 0x2c3858, magsafe: true, layout: 'ip17' }), CASE);
add('delgado-magsafe-15', () => M.clearCase({ phone: 0x8a8b8f, magsafe: true }), CASE);   // iPhone 15 Pro
add('delgado-s26', () => M.clearCase({ phone: 0x3b3c40, layout: 's26' }), CASE);
// трикотажные чехлы Knit Phone
add('knit-case', () => M.knitFan({}), { az: 10, el: 10, fit: 0.84 });
// LUXO MagSafe «best of the best»: узоры «пиксели», «звёзды», «ёлочка», серебристая рамка камеры
add('luxo-case', () => M.patternFan({ sets: [['pixels', 0x1b1b1d, 0xe6e6e6], ['stars', 0x9b1d22, 0xffc2b5], ['chevron', 0x6c6e73, 0xc4c6ca], ['pixels', 0x1d2b52, 0x8fb0ff]] }), { az: 10, el: 10, fit: 0.84 });
add('luxo-lifeplus', () => M.patternCase({ kind: 'carbon', base: 0x8fb4d6, accent: 0x5b80a6, layout: 'ip' }), CASE);
// Galaxy Ultra: чёрный, серый, голубой
add('samsung-slim-magnet', () => M.ultraFan({ colors: [0x1c1c1e, 0x8d9096, 0x9db8d6] }), { az: 10, el: 10, fit: 0.84 });
// чехлы с подставкой и шнурком через плечо
add('beats-kickstand', () => M.strapFan({ colors: [0x4b3150, 0xa9c3e8, 0xeeece6, 0xf2b5cc] }), { az: 10, el: 14, fit: 0.84 });
// прозрачные с MagSafe и цветной рамкой: чёрная, голубая, бордовая
add('kareyar-clear', () => M.bumperFan({ bumpers: [0x1c1c1e, 0x8fb6e0, 0x6b2236] }), { az: 10, el: 10, fit: 0.84 });
// iPhone Air: белый и чёрный
add('xlevel-wings', () => M.plainFan({ colors: [0xf1f1ef, 0x1d1d1f], layout: 'air', phone: 0xd5d7da }), { az: 14, el: 10, fit: 0.82 });
add('piblue-leather', () => M.leatherCase({ color: 0x0e0e0f }), { az: 24, el: 14, fit: 0.8 });
// стёкла для Xiaomi и Redmi: камера-«точка» в экране, чёрная рамка
add('redmi-glass', () => M.screenGlass({ border: true, punch: true, phone: 0x3a3d44 }), { az: 22, el: 34, fit: 0.8 });
add('redmi-privacy', () => M.screenGlass({ privacy: true, border: true, punch: true, phone: 0x2f4a3f }), { az: 22, el: 34, fit: 0.8 });
add('redmi-privacy-esd', () => M.screenGlass({ privacy: true, border: true, punch: true, phone: 0x2c3858 }), { az: 22, el: 34, fit: 0.8 });

// ---------- Фото и видео ----------
const MIC = { az: 22, el: 28, fit: 0.8 };
add('hollyland-m2', () => M.larkSet({ tx: 'button', plug: 'usbC' }), MIC);
add('hollyland-m2s', () => M.larkSet({ tx: 'clip', plug: 'usbC' }), MIC);
add('techx-aura-lite', () => M.auraSet({}), MIC);
add('techx-aura-compact', () => M.auraSet({ compact: true }), MIC);
const TRI = { az: 24, el: 10, fit: 0.86 };
add('jmary-tripod', () => M.tripod({}), TRI);
add('jmary-kt269', () => M.selfieStick({ color: 0x1c1c1e }), TRI);
add('selfie-tt', () => M.selfieStick({ color: 0x232326 }), TRI);
add('selfie-p160', () => M.selfieStick({ color: 0xe9e9e7, top: 'magnet', grip: 0xf1f1ef }), TRI);
add('seajic-ab236m', () => M.selfieStick({ color: 0xe6dccb, top: 'magnet', grip: 0xeae1d1 }), TRI);

// ---------- Мыши ----------
const MOUSE = { az: 38, el: 30, fit: 0.78 };
add('hoco-gm51-black', () => M.mouse({ color: 0x151515, dots: 0xd8352b, wheel: 0xf2c230 }), MOUSE);
add('hoco-gm51-white', () => M.mouse({ color: 0xf2f2f0, dots: 0x2f6fd8, wheel: 0x2f6fd8 }), MOUSE);
add('hoco-gm601', () => M.mouse({ color: 0x141414, rgb: true }), MOUSE);
add('hoco-gm651', () => M.mouse({ color: 0x1a1a1c, rgb: true, wired: false, wheel: 0x6b6d72 }), MOUSE);
add('mouse-600m', () => M.mouse({ color: 0x18181a, rgb: true, wheel: 0x3a3a3c }), MOUSE);
add('xtrike-gw322', () => M.mouse({ color: 0x141416, rgb: true, wired: false, wheel: 0x2a2a2c }), MOUSE);

// ---------- Клавиатуры ----------
const KB = { az: 16, el: 42, fit: 0.9 };
add('freewolf-87', () => M.keyboard({ kind: 'tkl', body: 0x3b3d42, alpha: 0xe9e6df, mod: 0x6b6e75, accent: 0xe0612a }), KB);
add('freewolf-m75', () => M.keyboard({ kind: '75', body: 0xe8e6e1, alpha: 0xf4f2ed, mod: 0xb9bcc2, accent: 0x2a2b2e, screen: true }), KB);
add('mofii-x190', () => M.kbCombo({ kb: { kind: '75', body: 0xefede8, alpha: 0xf8f7f3, mod: 0xe3e0d9, accent: 0xd5d1c8, round: true }, ms: { color: 0xf1f0ec, wired: false, wheel: 0xd5d1c8 } }), KB);

// ---------- Планшеты ----------
const TAB = { az: 22, el: 8, fit: 0.8 };
add('chach-ch102', () => M.kidsTablet({ color: 0x5b7fd9 }), TAB);
add('chach-ch103', () => M.kidsTablet({ color: 0xf08db0 }), TAB);
add('ccit-pink', () => M.tabletBack({ color: 0xdba5a2 }), TAB);
add('ccit-red', () => M.tabletBack({ color: 0xa8243a }), TAB);

// ---------- Главный кадр ----------
add('hero', () => M.heroSet(), { az: 8, el: 13, fit: 0.86, aspect: 1.4 });

// ================= Настоящие модели (glTF) =================
// Для этих товаров вместо простых фигур — настоящие 3D-модели (Sketchfab, CC BY 4.0; авторы — README.md).
// Модели перекрашены под цвет товара, логотипы и чужие картинки убраны; форма показана приблизительно.
const SITE = '/site3d/', OWN = './glb/';

// полноразмерные в стиле «Max»: алюминиевые чашки, сетчатое оголовье, тканевые амбушюры
const maxPhones = (body, cushion, band) => () => glb(SITE + 'headphones.glb').then((s) => paint(s, {
  plastic: { color: body, map: null, metalness: 0.55, roughness: 0.38 },
  metal: { color: body, metalness: 0.7, roughness: 0.35 },
  knit: matte(band, 0.95),
  'leather-02': { color: cushion, map: null, metalness: 0, roughness: 0.95 },
}));
add('max-graphite', maxPhones(0x55575c, 0x3c3d41, 0x3c3d41), OVER);
add('max-blue', maxPhones(0x9fb6cf, 0xb7c8d9, 0xa9bdd2), OVER);
add('max-cream', maxPhones(0xe3d6c0, 0xeee6d6, 0xe6dcc8), OVER);
add('max-white', maxPhones(0xdfe2e6, 0xf1f2f3, 0xe8eaed), OVER);
add('hoco-w35air-blue', maxPhones(0x5d72a8, 0x7083b3, 0x6a7cb0), OVER);
add('hoco-w35air-black', maxPhones(0x2e2f33, 0x232427, 0x2a2b2f), OVER);

// полноразмерные с круглыми чашками и мягким оголовьем
const roundPhones = (body, cushion, trim, rough = 0.5) => () => glb(OWN + 'sony.glb').then((s) => paint(s, {
  PLASTICO: { color: body, metalness: 0, roughness: rough },
  suave: { color: cushion, emissive: 0x000000, transparent: false, opacity: 1, depthWrite: true, metalness: 0, roughness: 0.85, clearcoat: 0 },  // в исходнике амбушюры светились розовым
  masdorado: metal(trim, 0.35), dorado: metal(trim, 0.35), negro: matte(0x141414, 0.5),
}));
add('awei-a996', roundPhones(0x1d1d1f, 0x2a2a2c, 0xb9babe), OVER);
add('awei-at38', roundPhones(0x232325, 0x2e2e31, 0x5a5a5e), OVER);
add('awei-a799', roundPhones(0x151517, 0x1e1e20, 0x2b2b2e, 0.2), OVER);
add('awei-at20', roundPhones(0x3a3b3f, 0x2c2d30, 0x8a8c91), OVER);
add('guess-pink', roundPhones(0xe6b3bc, 0xd49ea8, 0xd9b58a), OVER);
add('guess-brown', roundPhones(0x3b2a22, 0x2a1d17, 0xc9a86a), OVER);
add('guess-beige', roundPhones(0xe4d6c0, 0xd6c5ab, 0xc9b48f), OVER);
add('guess-black', roundPhones(0x1c1c1e, 0x161616, 0xd4af37), OVER);
add('hoco-w35max-black', roundPhones(0x1d1d1f, 0x262628, 0x3a3a3c), OVER);
add('hoco-w35max-red', roundPhones(0xcf4f58, 0xb8424b, 0xd9666e), OVER);
add('hoco-w63-silver', roundPhones(0xc9cbcf, 0x3a3b3e, 0x8d9095), OVER);
add('hoco-w63-black', roundPhones(0x1f1f21, 0x29292b, 0x6b6d72), OVER);

// белые вкладыши с ножкой — кейс и наушники AirPods-типа (модель с витрины сайта)
add('hoco-ew69', () => glb(SITE + 'airpods.glb'), { az: 30, el: 20, fit: 0.8 });
add('tws-anc', () => glb(SITE + 'airpods.glb'), { az: 20, el: 24, fit: 0.8 });
add('tws-anc-open', () => glb(SITE + 'airpods.glb'), { az: -24, el: 22, fit: 0.8 });

// чёрные кейсы вкладышей без ножки
const budsCase = (color, rough) => () => glb(OWN + 'budscase.glb').then((s) => paint(s, { Body: { color, metalness: 0, roughness: rough } }));
add('awei-t230', budsCase(0x1c1c1e, 0.45), TWS);
add('awei-ta20', budsCase(0x151517, 0.12), { ...TWS, az: 34 });
add('awei-t29', budsCase(0x232326, 0.5), { ...TWS, az: 14 });
add('awei-t58', budsCase(0x18181a, 0.3), { ...TWS, el: 30 });

// квадратные смарт-часы: корпус, ремешок и наш циферблат на экране
const sqWatch = (caseColor, band, face) => () => glb(SITE + 'watch.glb').then((s) => screen(paint(s, {
  Case_1: metal(caseColor, 0.32), Case_2_5: metal(caseColor, 0.32), Button_0: metal(caseColor, 0.3), Cap_7: metal(caseColor, 0.3),
  Strap_2: matte(band, 0.62), Rivet_4: metal(caseColor, 0.35),
}), 'screen', face));
add('watch-46-silver', sqWatch(0xcfd2d6, 0xbfc3c9, faceDigital('#ff9f0a', 's1')), WATCH);
add('watch-46-black', sqWatch(0x2a2a2d, 0x1d1d1f, faceDigital('#30d0ff', 's2')), WATCH);
add('greenlion-gray', sqWatch(0x6e6b73, 0x8f8a96, faceDigital('#ffd60a', 'gl1')), WATCH);
add('greenlion-black', sqWatch(0x252527, 0x18181a, faceDigital('#64d2ff', 'gl2')), WATCH);
add('hoco-dy12', sqWatch(0x1f1f21, 0x161618, faceDigital('#ff375f', 'dy')), WATCH);

// детские часы: толстый корпус, мягкий ремешок
// у этой модели UV экрана не перевёрнуты — картинку не переворачиваем
const kidsWatch = (caseColor, band, face) => () => glb(OWN + 'kidswatch.glb').then((s) => { face.flipY = false; face.needsUpdate = true; return s; }).then((s) => screen(paint(s, {
  Frame: { color: caseColor, metalness: 0, roughness: 0.45 }, Rubber: matte(band, 0.7), GlassBack: matte(caseColor, 0.5), Metal: metal(0xc4c7cc, 0.35),
}), 'Glass', face));
add('hoco-y106-pink', kidsWatch(0xf09ab2, 0xf5b3c6, faceKids('#ff7eb3', '#ff9a8b', 'p1')), WATCH);
add('hoco-y106-black', kidsWatch(0x222225, 0x1a1a1c, faceKids('#4facfe', '#00c6fb', 'b1')), WATCH);
add('hoco-y109-pink', kidsWatch(0xf3a6bd, 0xf7c0d0, faceKids('#f093fb', '#f5576c', 'p2')), WATCH);
add('hoco-y109-blue', kidsWatch(0x6fa8e6, 0x8dbcef, faceKids('#43e97b', '#38f9d7', 'b2')), WATCH);

// мыши: колёсико своего цвета, проводным дорисован провод (белые чуть темнее — иначе на светлом фоне пересвет)
const MOUSE_WHEEL = { y: 8.02, z: 8.75, r: 4.76, w: 2.12 };   // где у mouse.glb колёсико (обмерено лучами)
const officeMouse = (color, wheelColor, wired) => () => glb(SITE + 'mouse.glb').then((s0) => {
  const light = color > 0x888888;
  paint(s0, { '*': { color: light ? 0xe4e4e1 : color, metalness: 0, roughness: light ? 0.48 : 0.42 } });
  const s = group([[s0]]);
  s.add(wheel(MOUSE_WHEEL, wheelColor, 0.55));
  if (!wired) return s;
  const b = bounds(s0), z = b.max.z, y = b.min.y, w = b.max.x - b.min.x;
  s.add(cable([[0, y + 4.2, z - 1], [0, y + 3.5, z + 3], [w * 0.1, y + 0.9, z + 10], [w * 0.5, y + 0.8, z + 22], [w * 1.2, y + 0.8, z + 30]], { r: 0.75, color: light ? 0xd6d6d3 : 0x1c1c1e }));
  return s;
});
add('acer-m119', officeMouse(0x1c1c1e, 0x2a2a2a, true), MOUSE);
add('acer-omw910', officeMouse(0xf1f1ef, 0xcfcfcf, true), MOUSE);
add('aietoo-e0', officeMouse(0xf2f2f0, 0xe3c74a), MOUSE);
add('aietoo-e9se', officeMouse(0x3a3b3f, 0x1c1c1e), MOUSE);
add('marvo-m809w', officeMouse(0x2b2c30, 0x55575c), MOUSE);
add('yesido-kb45', officeMouse(0xf1f1ef, 0xbdbdbd), MOUSE);

// тонкая клавиатура и комплект с мышью
const MOUSE_PARTS = { 'plastik_mat.001': false, 'plastik_polysk.002': false, guma: false, Object_10: false };
add('acer-oak920', () => glb(OWN + 'kbcombo.glb').then((s) => paint(s, MOUSE_PARTS)), KB);
add('acer-combo', () => glb(OWN + 'kbcombo.glb'), KB);

// сетевые зарядки USB-C с кабелем USB-C — USB-C
const chgKit = (color) => () => glb(OWN + 'chgkit.glb').then((s) => paint(s, { '*': { color, map: null, metalness: 0, roughness: 0.4 } }));
add('charger-25w-kit', chgKit(0x1a1a1c), KIT);
add('charger-45w-kit', chgKit(0x1a1a1c), { ...KIT, az: 36 });

// портативные колонки-«капсулы»
const pill = (color, grille, trim) => () => glb(OWN + 'btspeaker.glb').then((s) => paint(s, {
  PlasticBlack: { color, metalness: 0, roughness: 0.35 }, Mesh: { color: grille }, MetallPassive: metal(trim, 0.4), RubberButtons: matte(trim, 0.6),
}));
add('hoco-hc56-black', pill(0x1d1d1f, 0x3a3a3c, 0x2a2a2c), { ...SPK, el: 16 });
add('hoco-hc56-gray', pill(0x8c8f94, 0x9a9da2, 0x5d6065), { ...SPK, el: 16 });
add('hoco-hc36-green', pill(0x2f6a46, 0x4d8a63, 0x234d34), SPK);
add('hoco-hc36-orange', pill(0xe0612a, 0xf07a45, 0xb84d1f), SPK);

export const SCENES = S;
