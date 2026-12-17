// Список рендеров: имя файла → модель, цвета и ракурс.
// Имя совпадает с полем img у товара в assets/products.js (картинка: assets/img/p/<имя>.webp).
// az — поворот камеры вокруг предмета (градусы), el — высота камеры, fit — доля кадра под предмет.
import * as M from './models.js';

const { faceDigital, faceAnalog, faceKids } = M.FACES;
const S = {};
const add = (name, build, cam = {}) => { S[name] = { build, ...cam }; };

// ---------- Наушники ----------
const TWS = { az: 24, el: 24, fit: 0.8 };
add('awei-t230', () => M.tws({ color: 0x1c1c1e, w: 6.2, h: 4.6, r: 2.0 }), TWS);
add('awei-ta20', () => M.tws({ color: 0x151517, w: 5.6, h: 4.9, r: 1.6, finish: 'gloss' }), TWS);
add('awei-t29', () => M.tws({ color: 0x232326, w: 6.4, h: 4.4, r: 1.5, d: 3.0 }), TWS);
add('awei-t58', () => M.tws({ color: 0x18181a, w: 7.0, h: 4.8, r: 1.4, d: 3.1, display: true }), TWS);
add('hoco-ew69', () => M.tws({ color: 0xf1f1ef, w: 5.8, h: 4.8, r: 2.1, finish: 'gloss', stem: true }), TWS);
add('momax-clip-pink', () => M.clipBuds({ color: 0xf1b7c5, accent: 0xe8c9cf }), TWS);
add('momax-clip-white', () => M.clipBuds({ color: 0xefefed, accent: 0xc9cbcf }), TWS);
add('momax-clip-purple', () => M.clipBuds({ color: 0xb7a2e6, accent: 0xd6ccef }), TWS);
const OVER = { az: 32, el: 12, fit: 0.8 };
add('awei-a996', () => M.overEar({ color: 0x1d1d1f, accent: 0x3a3a3c, oval: 1.12, trim: 0xb9babe }), OVER);
add('awei-at38', () => M.overEar({ color: 0x232325, accent: 0x5a5a5e }), OVER);
add('awei-a799', () => M.overEar({ color: 0x151517, accent: 0x2b2b2e, band: 0x151517, glossy: true, oval: 1.16 }), OVER);
add('awei-at20', () => M.overEar({ color: 0x3a3b3f, accent: 0x8a8c91, trim: 0x8a8c91 }), OVER);
add('max-graphite', () => M.overEar({ style: 'max', color: 0x55575c, cushion: 0x3c3d41, band: 0x3c3d41 }), OVER);
add('max-blue', () => M.overEar({ style: 'max', color: 0x9fb6cf, cushion: 0xb7c8d9, band: 0xa9bdd2 }), OVER);
add('max-cream', () => M.overEar({ style: 'max', color: 0xe3d6c0, cushion: 0xeee6d6, band: 0xe6dcc8 }), OVER);
add('max-white', () => M.overEar({ style: 'max', color: 0xdfe2e6, cushion: 0xf1f2f3, band: 0xe8eaed }), OVER);
const GAME = { az: 30, el: 12, fit: 0.8 };
add('hoco-w113', () => M.overEar({ color: 0x18181a, accent: 0x2a2a2c, gaming: true, mic: true, rgb: 0xe8e8e8 }), GAME);
add('hoco-w106', () => M.overEar({ color: 0x141416, accent: 0x1f8f4a, gaming: true, mic: true, rgb: 0x2bd96b }), GAME);
add('hoco-w119', () => M.overEar({ color: 0x141416, accent: 0x2a2a2c, gaming: true, mic: true, rgb: 'rainbow' }), GAME);
add('hoco-w124', () => M.overEar({ color: 0x1a1a1c, accent: 0x2bd96b, gaming: true, rgb: 0x2bd96b }), GAME);
// Guess: «Studio Quality Sound» (овальные чашки) и модель с круглыми чашками
add('guess-pink', () => M.overEar({ color: 0xe6b3bc, cushion: 0xd49ea8, band: 0xe6b3bc, trim: 0xd9b58a, oval: 1.12 }), OVER);
add('guess-brown', () => M.overEar({ color: 0x3b2a22, cushion: 0x2a1d17, band: 0x3b2a22, trim: 0xc9a86a, oval: 1.12 }), OVER);
add('guess-beige', () => M.overEar({ color: 0xe4d6c0, cushion: 0xd6c5ab, band: 0xe4d6c0 }), OVER);
add('guess-black', () => M.overEar({ color: 0x1c1c1e, cushion: 0x161616, accent: 0xc9a03a, trim: 0xd4af37 }), OVER);
// hoco W35 Air «Air Light» — прямоугольные чашки, W35 Max и W63 — круглые
add('hoco-w35air-blue', () => M.overEar({ style: 'max', color: 0x5d72a8, cushion: 0x7083b3, band: 0x6a7cb0 }), OVER);
add('hoco-w35air-black', () => M.overEar({ style: 'max', color: 0x2e2f33, cushion: 0x232427, band: 0x2a2b2f }), OVER);
add('hoco-w35max-black', () => M.overEar({ color: 0x1d1d1f, accent: 0x3a3a3c, oval: 1.08 }), OVER);
add('hoco-w35max-red', () => M.overEar({ color: 0xcf4f58, accent: 0xd9666e, band: 0xcf4f58, oval: 1.08 }), OVER);
add('hoco-w63-silver', () => M.overEar({ color: 0xc9cbcf, accent: 0xb7b9bd, band: 0xc0c2c6, cushion: 0x3a3b3e, trim: 0x8d9095, oval: 1.15 }), OVER);
add('hoco-w63-black', () => M.overEar({ color: 0x1f1f21, accent: 0x343437, trim: 0x6b6d72, oval: 1.15 }), OVER);
// белые вкладыши с шумоподавлением: кейс пошире (с амбушюрами) и поуже
add('tws-anc', () => M.tws({ color: 0xf5f5f3, w: 6.0, h: 4.5, d: 2.2, r: 1.9, finish: 'gloss', stem: true, tip: 0xeeeeee }), TWS);
add('tws-anc-open', () => M.tws({ color: 0xf5f5f3, w: 5.0, h: 4.7, d: 2.2, r: 2.1, finish: 'gloss', stem: true, tip: 0xf2f2f2 }), TWS);

// ---------- Колонки ----------
const SPK = { az: 24, el: 14, fit: 0.78 };
add('yandex-mini3', () => M.puckSpeaker({ color: 0x4a4d52 }), { ...SPK, el: 18 });
add('yandex-lite2-gray', () => M.cubeSpeaker({ color: 0x75787d, clock: '12:35' }), SPK);
add('yandex-lite2-blue', () => M.cubeSpeaker({ color: 0x3d84cc, clock: null, top: 0x16325a }), SPK);
add('hoco-hc36-green', () => M.capsuleSpeaker({ color: 0x2f6a46 }), SPK);
add('hoco-hc36-orange', () => M.capsuleSpeaker({ color: 0xe0612a }), SPK);
add('hoco-hc56-black', () => M.pillSpeaker({ color: 0x1d1d1f }), { ...SPK, el: 16 });
add('hoco-hc56-gray', () => M.pillSpeaker({ color: 0x8c8f94, trim: 0x5d6065 }), { ...SPK, el: 16 });
add('borofone-br102', () => M.cylSpeaker({ color: 0x2e2f33, r: 2.8, h: 4.2 }), SPK);
add('borofone-br109', () => M.cylSpeaker({ color: 0x2c58a3, r: 3.0, h: 5.4, cap: 0x1b2f55, ring: 'rainbow', ringPos: 'bottom' }), SPK);
add('borofone-br105', () => M.cylSpeaker({ color: 0x27282c, r: 3.1, h: 9.2, ring: 'rainbow', ringPos: 'top', handle: true }), SPK);
add('awei-y889', () => M.karaokeSpeaker({}), { az: 22, el: 14, fit: 0.8 });
add('yesido-ysw54', () => M.pcSpeakers({}), { az: 0, el: 14, fit: 0.82 });

// ---------- Часы и браслеты ----------
const WATCH = { az: 18, el: 10, fit: 0.78 };
add('watch-46-silver', () => M.squareWatch({ caseColor: 0xcfd2d6, bandColor: 0xbfc3c9, face: faceDigital('#ff9f0a', 's1') }), WATCH);
add('watch-46-black', () => M.squareWatch({ caseColor: 0x2a2a2d, bandColor: 0x1d1d1f, face: faceDigital('#30d0ff', 's2') }), WATCH);
add('watch-round-2025', () => M.roundWatch({ caseColor: 0x2b2b2e, bandColor: 0x1d1d1f, face: faceAnalog('#30d0ff', 'r25') }), WATCH);
add('watch-round-2026', () => M.roundWatch({ caseColor: 0x333438, bandColor: 0x202022, bezel: 0x6a6c70, face: faceAnalog('#ff6a00', 'r26') }), WATCH);
add('gs-wear-classic', () => M.roundWatch({ caseColor: 0x2a2b2e, bandColor: 0x1c1c1e, rugged: true, r: 2.45, d: 1.35, face: faceAnalog('#ff3b30', 'gs1', true) }), WATCH);
add('gs-wear-tactical', () => M.roundWatch({ caseColor: 0x1e1f21, bandColor: 0x16171a, rugged: true, r: 2.5, d: 1.45, bezel: 0x2d2e31, face: faceAnalog('#7cff6b', 'gs2', true) }), WATCH);
add('greenlion-gray', () => M.squareWatch({ caseColor: 0x6e6b73, bandColor: 0x8f8a96, face: faceDigital('#ffd60a', 'gl1') }), WATCH);
add('greenlion-black', () => M.squareWatch({ caseColor: 0x252527, bandColor: 0x18181a, face: faceDigital('#64d2ff', 'gl2') }), WATCH);
add('hoco-dy12', () => M.squareWatch({ caseColor: 0x1f1f21, bandColor: 0x161618, face: faceDigital('#ff375f', 'dy') }), WATCH);
add('hoco-y106-pink', () => M.squareWatch({ caseColor: 0xf09ab2, bandColor: 0xf5b3c6, kids: true, crown: false, w: 4.4, h: 5.0, d: 1.6, face: faceKids('#ff7eb3', '#ff9a8b', 'p1') }), WATCH);
add('hoco-y106-black', () => M.squareWatch({ caseColor: 0x222225, bandColor: 0x1a1a1c, kids: true, crown: false, w: 4.4, h: 5.0, d: 1.6, face: faceKids('#4facfe', '#00c6fb', 'b1') }), WATCH);
add('hoco-y109-pink', () => M.squareWatch({ caseColor: 0xf3a6bd, bandColor: 0xf7c0d0, kids: true, crown: false, w: 4.2, h: 4.7, d: 1.5, face: faceKids('#f093fb', '#f5576c', 'p2') }), WATCH);
add('hoco-y109-blue', () => M.squareWatch({ caseColor: 0x6fa8e6, bandColor: 0x8dbcef, kids: true, crown: false, w: 4.2, h: 4.7, d: 1.5, face: faceKids('#43e97b', '#38f9d7', 'b2') }), WATCH);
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
add('charger-25w-kit', () => M.chargerKit({ color: 0x1a1a1c, ports: ['c'], cable: { color: 0x1c1c1e } }), KIT);
add('charger-45w-kit', () => M.chargerKit({ color: 0x1a1a1c, ports: ['c'], big: true, cable: { color: 0x1c1c1e } }), KIT);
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
add('yesido-kb45', () => M.mouse({ color: 0xf1f1ef, wired: false, wheel: 0xd9d9d9, side: 0xd5d5d3 }), MOUSE);
add('mouse-600m', () => M.mouse({ color: 0x18181a, rgb: true, wheel: 0x3a3a3c }), MOUSE);
add('xtrike-gw322', () => M.mouse({ color: 0x141416, rgb: true, wired: false, wheel: 0x2a2a2c }), MOUSE);
add('marvo-m809w', () => M.mouse({ color: 0x2b2c30, wired: false, wheel: 0x55575c, side: 0x1a1a1c }), MOUSE);
add('aietoo-e0', () => M.mouse({ color: 0xf2f2f0, wired: false, wheel: 0xe3c74a }), MOUSE);
add('aietoo-e9se', () => M.mouse({ color: 0x3a3b3f, wired: false, wheel: 0x1c1c1e }), MOUSE);
add('acer-m119', () => M.mouse({ color: 0x1c1c1e, wheel: 0x2a2a2a }), MOUSE);
add('acer-omw910', () => M.mouse({ color: 0xf1f1ef, wheel: 0xcfcfcf, side: 0xd9d9d7 }), MOUSE);

// ---------- Клавиатуры ----------
const KB = { az: 16, el: 42, fit: 0.9 };
add('acer-oak920', () => M.keyboard({ kind: 'full', body: 0x18181a, alpha: 0x252527, slim: true }), KB);
add('acer-combo', () => M.kbCombo({ kb: { kind: 'full', body: 0x18181a, alpha: 0x252527, slim: true }, ms: { color: 0x1c1c1e } }), KB);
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

export const SCENES = S;
