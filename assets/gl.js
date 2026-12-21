/* GREEN LINE — новый дизайн магазина (данные и товары — из PRISMA): 3D-витрина, каталог, страница товара, корзина и заказ в Telegram.
 * Товары берутся из assets/products.js (формат описан в начале того файла), фото — из assets/img/p/.
 * Языки интерфейса: RU / UZ / EN. Названия товаров — как в products.js (по-русски). */
(function () {
'use strict';

// ---------- НАСТРОЙКИ МАГАЗИНА ----------
const SHOP = {
  name: 'GREEN LINE',
  telegram: 'user4013530',              // юзернейм Telegram без @, куда приходят заказы
  address: '[АДРЕС МАГАЗИНА], Ташкент', // подвал
  phone: '[ТЕЛЕФОН]',                   // подвал
  featured: 'max-headphones',           // id товара для тёмного блока на главной
  station: 'yandex-mini3',              // id Станции в 3D-комнате «Станция с Алисой»
  newCount: 12                          // сколько последних товаров (по номеру артикула) считать новинками
};
const MAX_CHIPS = 4;   // у товаров с бо́льшим числом вариантов в карточке — выпадающий список
const IMG = document.currentScript ? new URL('img/p/', document.currentScript.src).href : '../assets/img/p/';

/* ================= ТЕКСТЫ ================= */
const I = {
ru: {nav_home:'Главная', nav_catalog:'Каталог', nav_new:'Новинки', nav_how:'Как заказать', search:'Поиск', cart:'Корзина', sort:'Сортировка',
loading:'Собираем витрину…',
hero_t:'Гаджеты и аксессуары на каждый день',
hero_p:'Наушники, колонки, смарт-часы, повербанки, зарядки и чехлы — в живой 3D-витрине. Соберите корзину: заказ придёт нам в Telegram, а менеджер подтвердит цену и наличие.',
hero_cta:'В каталог', write_tg:'Написать в Telegram', show:'Смотреть',
s1_p:'Чехлы с MagSafe, прозрачные и кожаные, защитные стёкла и кольца на камеру — для iPhone, Samsung и Redmi.',
s2_p:'Полноразмерные и беспроводные наушники с шумоподавлением, игровые — с подсветкой.',
s3_p:'Умные Станции с Алисой, портативные, караоке- и компьютерные колонки.',
s4_p:'Сетевые и автомобильные зарядки, кабели USB-C, Lightning и HDMI.',
s5_t:'Весь каталог — в одном месте', s5_p:'В каталоге {n}: от кабеля до смарт-часов и планшетов. Заказ — через Telegram.',
hint:'Тяните, чтобы вращать · нажмите на вещь', explode:'Разобрать', assemble:'Собрать', open:'Открыть', view_product:'Подробнее', zoom_in:'Приблизить', zoom_out:'Отдалить',
cats_t:'Категории', cats_p:'От кабеля до смарт-часов — всё для телефона, звука и работы.', all_products:'Все товары',
feat_k:'В центре внимания', feat_pick:'{n} на выбор', choose:'Выбрать вариант',
new_t:'Новинки', new_p:'Последние поступления в каталог.',
smart_t:'Станция с Алисой', smart_p:'Нажмите на Станцию — Алиса ответит. Лампы переключают режимы света, розетки — телевизор.',
room_hint:'Нажмите на устройство · тяните для обзора', smart_note:'Комната — для примера: Станции Яндекс есть в каталоге, а лампы и телевизор здесь для атмосферы.',
m_day:'День', m_eve:'Вечер', m_cinema:'Кино', m_em:'Изумруд', m_off:'Ночь', alice_n:'Алиса',
alice:['Привет! Я Алиса.', 'Включаю вечерний свет.', 'Ставлю вашу волну.', 'Напомню через 10 минут.'],
how_t:'Как заказать', how_p:'Без регистрации и оплаты на сайте: соберите корзину и отправьте её нам в Telegram.',
st1_t:'Соберите корзину', st1_p:'Выберите товар, цвет или модель и нажмите «В корзину».',
st2_t:'Отправьте заказ', st2_p:'В корзине нажмите «Оформить в Telegram» — откроется чат с готовым списком.',
st3_t:'Получите ответ', st3_p:'Менеджер подтвердит цену и наличие и договорится с вами о получении.',
brand_big:'{name} — гаджеты и аксессуары <em>на каждый день</em>.',
brand_p:'Наушники, колонки, смарт-часы, повербанки, зарядки, чехлы и стёкла — в одном каталоге. Подберите нужное, а менеджер в Telegram подтвердит цену и наличие.',
v1_t:'Корзина прямо на сайте', v1_p:'Выберите товар, цвет или модель — список сохранится в этом браузере.',
v2_t:'Заказ через Telegram', v2_p:'Заказ придёт менеджеру готовым текстом с артикулами.',
v3_t:'Цену и наличие подтвердит менеджер', v3_p:'Ответим в Telegram и договоримся о получении.',
img_note:'Изображения — 3D-визуализации: форма и цвет показаны приблизительно. Характеристики и цену уточняйте у менеджера.',
f_cat:'Категория', f_priced:'Только с ценой', f_new:'Новинки', reset:'Сбросить фильтры', all:'Все',
search_ph:'Поиск: наушники, iPhone 15, PR-083…', s_def:'По каталогу', s_new:'Сначала новинки', s_asc:'Сначала дешевле', s_desc:'Сначала дороже',
found:'Найдено', none:'Ничего не нашлось. Попробуйте другой запрос или сбросьте фильтры.',
add:'В корзину', added:'Добавлено в корзину', new_tag:'Новинка', on_request:'Цена по запросу', from_fmt:'от {x}', art:'Арт.',
variant:'Вариант', qty:'Количество', go_order:'Перейти к заказу', specs:'Характеристики', related:'Ещё в этой категории',
sp_brand:'Бренд', sp_cat:'Категория', sp_code:'Артикул', sp_var:'Вариант', sp_vars:'Вариантов',
perk1:'Заказ через Telegram', perk2:'Цену и наличие подтвердит менеджер',
cart_items:'Товаров', pcs:'шт.', total:'Итого', total_unknown:'по запросу', plus_unknown:' + по запросу',
unk_some:'Цену остальных товаров менеджер подтвердит в Telegram.', unk_all:'Цену и наличие менеджер подтвердит в Telegram.',
f_note:'Комментарий к заказу', note_ph:'Например: удобное время для связи', order_tg:'Оформить в Telegram',
order_hint:'Откроется чат с менеджером и готовым списком заказа.', copied:'Текст заказа скопирован — если чат открылся пустым, просто вставьте его.',
no_tg:'Контакт для заказов ещё не указан', clear:'Очистить корзину', cleared:'Корзина очищена',
empty_t:'Корзина пуста', empty_p:'Добавьте что-нибудь из каталога — корзина сохранится в этом браузере.', continue:'Перейти в каталог',
remove:'Удалить', removed:'Товар удалён',
foot_p:'Электроника и аксессуары · Ташкент', foot_shop:'Магазин', foot_contact:'Контакты', less_motion:'Меньше анимации', sum:'сум'},

uz: {nav_home:'Bosh sahifa', nav_catalog:'Katalog', nav_new:'Yangiliklar', nav_how:'Qanday buyurtma berish', search:'Qidiruv', cart:'Savat', sort:'Saralash',
loading:'Vitrina tayyorlanmoqda…',
hero_t:'Har kun uchun gadjet va aksessuarlar',
hero_p:'Quloqchinlar, kolonkalar, smart-soatlar, powerbanklar, zaryadlovchilar va g‘iloflar — jonli 3D vitrinada. Savatni to‘ldiring: buyurtma bizga Telegramda keladi, menejer narx va mavjudligini tasdiqlaydi.',
hero_cta:'Katalogga', write_tg:'Telegramda yozish', show:'Ko‘rish',
s1_p:'MagSafe, shaffof va charm g‘iloflar, himoya oynalari va kamera halqalari — iPhone, Samsung va Redmi uchun.',
s2_p:'Shovqinni bostiruvchi to‘liq o‘lchamli va simsiz quloqchinlar, yoritgichli o‘yin quloqchinlari.',
s3_p:'Alisa bilan aqlli Stansiyalar, portativ, karaoke va kompyuter kolonkalari.',
s4_p:'Tarmoq va avtomobil zaryadlovchilari, USB-C, Lightning va HDMI kabellari.',
s5_t:'Butun katalog — bir joyda', s5_p:'Katalogda {n}: kabeldan smart-soat va planshetgacha. Buyurtma — Telegram orqali.',
hint:'Aylantirish uchun torting · buyumni bosing', explode:'Ajratish', assemble:'Yig‘ish', open:'Ochish', view_product:'Batafsil', zoom_in:'Yaqinlashtirish', zoom_out:'Uzoqlashtirish',
cats_t:'Turkumlar', cats_p:'Kabeldan smart-soatgacha — telefon, ovoz va ish uchun hamma narsa.', all_products:'Barcha mahsulotlar',
feat_k:'Diqqat markazida', feat_pick:'Tanlash uchun {n}', choose:'Variantni tanlash',
new_t:'Yangiliklar', new_p:'Katalogga so‘nggi qo‘shilganlar.',
smart_t:'Alisa bilan Stansiya', smart_p:'Stansiyani bosing — Alisa javob beradi. Chiroqlar yorug‘lik rejimini, rozetkalar televizorni almashtiradi.',
room_hint:'Qurilmani bosing · ko‘rish uchun torting', smart_note:'Xona — namuna uchun: Yandex Stansiyalari katalogda bor, chiroqlar va televizor esa muhit uchun.',
m_day:'Kunduz', m_eve:'Kechqurun', m_cinema:'Kino', m_em:'Zumrad', m_off:'Tun', alice_n:'Alisa',
alice:['Salom! Men Alisaman.', 'Kechki yorug‘likni yoqyapman.', 'Sizning to‘lqiningizni qo‘yyapman.', '10 daqiqadan keyin eslataman.'],
how_t:'Qanday buyurtma berish', how_p:'Saytda ro‘yxatdan o‘tish va to‘lovsiz: savatni to‘ldiring va uni bizga Telegramda yuboring.',
st1_t:'Savatni to‘ldiring', st1_p:'Mahsulot, rang yoki modelni tanlang va «Savatga» tugmasini bosing.',
st2_t:'Buyurtmani yuboring', st2_p:'Savatda «Telegramda rasmiylashtirish» tugmasini bosing — tayyor ro‘yxat bilan chat ochiladi.',
st3_t:'Javob oling', st3_p:'Menejer narx va mavjudligini tasdiqlaydi va olib ketish haqida siz bilan kelishadi.',
brand_big:'{name} — <em>har kun uchun</em> gadjet va aksessuarlar.',
brand_p:'Quloqchinlar, kolonkalar, smart-soatlar, powerbanklar, zaryadlovchilar, g‘iloflar va oynalar — bitta katalogda. Keraklisini tanlang, menejer Telegramda narx va mavjudligini tasdiqlaydi.',
v1_t:'Savat saytning o‘zida', v1_p:'Mahsulot, rang yoki modelni tanlang — ro‘yxat shu brauzerda saqlanadi.',
v2_t:'Telegram orqali buyurtma', v2_p:'Buyurtma menejerga artikullar bilan tayyor matn ko‘rinishida keladi.',
v3_t:'Narx va mavjudlikni menejer tasdiqlaydi', v3_p:'Telegramda javob beramiz va olib ketish haqida kelishamiz.',
img_note:'Rasmlar — 3D vizualizatsiya: shakli va rangi taxminiy ko‘rsatilgan. Xususiyatlar va narxni menejerdan aniqlang.',
f_cat:'Turkum', f_priced:'Faqat narxi borlar', f_new:'Yangiliklar', reset:'Filtrlarni tozalash', all:'Hammasi',
search_ph:'Qidiruv: quloqchin, iPhone 15, PR-083…', s_def:'Katalog tartibida', s_new:'Avval yangilari', s_asc:'Avval arzonlari', s_desc:'Avval qimmatlari',
found:'Topildi', none:'Hech narsa topilmadi. Boshqa so‘rovni sinab ko‘ring yoki filtrlarni tozalang.',
add:'Savatga', added:'Savatga qo‘shildi', new_tag:'Yangi', on_request:'Narxi so‘rov bo‘yicha', from_fmt:'{x}dan', art:'Art.',
variant:'Variant', qty:'Miqdor', go_order:'Buyurtmaga o‘tish', specs:'Xususiyatlar', related:'Shu turkumdan yana',
sp_brand:'Brend', sp_cat:'Turkum', sp_code:'Artikul', sp_var:'Variant', sp_vars:'Variantlar soni',
perk1:'Telegram orqali buyurtma', perk2:'Narx va mavjudlikni menejer tasdiqlaydi',
cart_items:'Mahsulotlar', pcs:'dona', total:'Jami', total_unknown:'so‘rov bo‘yicha', plus_unknown:' + so‘rov bo‘yicha',
unk_some:'Qolgan mahsulotlar narxini menejer Telegramda tasdiqlaydi.', unk_all:'Narx va mavjudlikni menejer Telegramda tasdiqlaydi.',
f_note:'Buyurtmaga izoh', note_ph:'Masalan: bog‘lanish uchun qulay vaqt', order_tg:'Telegramda rasmiylashtirish',
order_hint:'Menejer bilan chat tayyor buyurtma ro‘yxati bilan ochiladi.', copied:'Buyurtma matni nusxalandi — chat bo‘sh ochilsa, shunchaki joylashtiring.',
no_tg:'Buyurtmalar uchun kontakt hali ko‘rsatilmagan', clear:'Savatni tozalash', cleared:'Savat tozalandi',
empty_t:'Savat bo‘sh', empty_p:'Katalogdan biror narsa qo‘shing — savat shu brauzerda saqlanadi.', continue:'Katalogga o‘tish',
remove:'O‘chirish', removed:'Mahsulot o‘chirildi',
foot_p:'Elektronika va aksessuarlar · Toshkent', foot_shop:'Do‘kon', foot_contact:'Aloqa', less_motion:'Kamroq animatsiya', sum:'so‘m'},

en: {nav_home:'Home', nav_catalog:'Catalog', nav_new:'New arrivals', nav_how:'How to order', search:'Search', cart:'Cart', sort:'Sort',
loading:'Setting up the showroom…',
hero_t:'Everyday gadgets and accessories',
hero_p:'Headphones, speakers, smartwatches, power banks, chargers and cases in a live 3D showroom. Fill your cart: the order comes to us on Telegram, and a manager confirms the price and availability.',
hero_cta:'Shop the catalog', write_tg:'Message us on Telegram', show:'Browse',
s1_p:'MagSafe, clear and leather cases, screen protectors and camera lens rings for iPhone, Samsung and Redmi.',
s2_p:'Over-ear and wireless headphones with noise cancelling, gaming headsets with lighting.',
s3_p:'Smart Stations with Alice, portable, karaoke and computer speakers.',
s4_p:'Wall and car chargers, USB-C, Lightning and HDMI cables.',
s5_t:'The whole catalog in one place', s5_p:'{n} in the catalog, from cables to smartwatches and tablets. Order through Telegram.',
hint:'Drag to rotate · tap an item', explode:'Take apart', assemble:'Assemble', open:'Open', view_product:'View product', zoom_in:'Zoom in', zoom_out:'Zoom out',
cats_t:'Categories', cats_p:'From cables to smartwatches: everything for your phone, sound and work.', all_products:'All products',
feat_k:'In the spotlight', feat_pick:'{n} to choose from', choose:'Choose an option',
new_t:'New arrivals', new_p:'The latest additions to the catalog.',
smart_t:'Station with Alice', smart_p:'Tap the Station and Alice answers. The lamps switch the lighting, the plugs switch the TV.',
room_hint:'Tap a device · drag to look around', smart_note:'The room is just an example: Yandex Stations are in the catalog, the lamps and TV are here for atmosphere.',
m_day:'Day', m_eve:'Evening', m_cinema:'Cinema', m_em:'Emerald', m_off:'Night', alice_n:'Alice',
alice:["Hi! I'm Alice.", 'Turning on the evening lights.', 'Playing your mix.', "I'll remind you in 10 minutes."],
how_t:'How to order', how_p:'No sign-up and no payment on the site: fill your cart and send it to us on Telegram.',
st1_t:'Fill your cart', st1_p:'Pick a product, colour or model and tap “Add to cart”.',
st2_t:'Send the order', st2_p:'In the cart, tap “Order on Telegram” and a chat opens with the list ready.',
st3_t:'Get a reply', st3_p:'A manager confirms the price and availability and arranges pick-up or delivery with you.',
brand_big:'{name}: gadgets and accessories <em>for every day</em>.',
brand_p:'Headphones, speakers, smartwatches, power banks, chargers, cases and screen protectors in one catalog. Pick what you need and a manager confirms the price and availability on Telegram.',
v1_t:'A cart right on the site', v1_p:'Pick a product, colour or model; the list stays saved in this browser.',
v2_t:'Order through Telegram', v2_p:'The order reaches a manager as ready text with item codes.',
v3_t:'A manager confirms price and stock', v3_p:'We reply on Telegram and arrange how you get your order.',
img_note:'Images are 3D renders: shape and colour are approximate. Check specifications and prices with a manager.',
f_cat:'Category', f_priced:'With a price only', f_new:'New arrivals', reset:'Reset filters', all:'All',
search_ph:'Search: headphones, iPhone 15, PR-083…', s_def:'Catalog order', s_new:'Newest first', s_asc:'Price: low to high', s_desc:'Price: high to low',
found:'Found', none:'Nothing found. Try another search or reset the filters.',
add:'Add to cart', added:'Added to cart', new_tag:'New', on_request:'Price on request', from_fmt:'from {x}', art:'SKU',
variant:'Option', qty:'Quantity', go_order:'Go to order', specs:'Details', related:'More in this category',
sp_brand:'Brand', sp_cat:'Category', sp_code:'SKU', sp_var:'Option', sp_vars:'Options',
perk1:'Order through Telegram', perk2:'A manager confirms price and stock',
cart_items:'Items', pcs:'pcs', total:'Total', total_unknown:'on request', plus_unknown:' + on request',
unk_some:'A manager will confirm the price of the other items on Telegram.', unk_all:'A manager will confirm the price and availability on Telegram.',
f_note:'Order note', note_ph:'For example: a good time to contact you', order_tg:'Order on Telegram',
order_hint:'A chat with a manager opens with your order list ready.', copied:'The order text is copied: if the chat opens empty, just paste it.',
no_tg:'The order contact is not set yet', clear:'Clear cart', cleared:'Cart cleared',
empty_t:'Your cart is empty', empty_p:'Add something from the catalog; your cart stays saved in this browser.', continue:'Go to catalog',
remove:'Remove', removed:'Item removed',
foot_p:'Electronics and accessories · Tashkent', foot_shop:'Shop', foot_contact:'Contact', less_motion:'Reduce motion', sum:'UZS'}
};
const CAT_T = {
  'Наушники': {uz:'Quloqchinlar', en:'Headphones'},
  'Колонки': {uz:'Kolonkalar', en:'Speakers'},
  'Часы и браслеты': {uz:'Soat va bilaguzuklar', en:'Watches & bands'},
  'Повербанки': {uz:'Powerbanklar', en:'Power banks'},
  'Зарядки и кабели': {uz:'Zaryadlovchi va kabellar', en:'Chargers & cables'},
  'Чехлы и стёкла': {uz:'G‘ilof va himoya oynalari', en:'Cases & screen protectors'},
  'Фото и видео': {uz:'Foto va video', en:'Photo & video'},
  'Мыши и клавиатуры': {uz:'Sichqoncha va klaviaturalar', en:'Mice & keyboards'},
  'Планшеты': {uz:'Planshetlar', en:'Tablets'}
};

/* ================= СОСТОЯНИЕ ================= */
const store = {
  get(k, d) { try { const v = localStorage.getItem('prisma-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('prisma-' + k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
};
const S = { lang: store.get('lang', 'ru'), rm: matchMedia('(prefers-reduced-motion: reduce)').matches };
if (!I[S.lang]) S.lang = 'ru';
const rmSaved = store.get('rm', null); if (rmSaved !== null) S.rm = !!rmSaved;

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const tl = (l, k) => { const v = I[l] && I[l][k]; return v != null ? v : (I.ru[k] != null ? I.ru[k] : k); };
const t = k => tl(S.lang, k);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е');
const plural = (n, f) => { const a = n % 10, b = n % 100; return f[a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 1 : 2]; };
const itemsTxt = (n, l = S.lang) => l === 'ru' ? n + ' ' + plural(n, ['товар', 'товара', 'товаров']) : l === 'uz' ? n + ' ta mahsulot' : n + (n === 1 ? ' item' : ' items');
const varsTxt = (n, l = S.lang) => l === 'ru' ? n + ' ' + plural(n, ['вариант', 'варианта', 'вариантов']) : l === 'uz' ? n + ' ta variant' : n + (n === 1 ? ' option' : ' options');
const isMob = matchMedia('(max-width:760px)').matches || matchMedia('(pointer:coarse)').matches;

/* ================= ТОВАРЫ ================= */
const CATS = (window.PRISMA_CATEGORIES || []).slice();
const P = (window.PRISMA_PRODUCTS || []).filter(p => p && p.id && p.v && p.v.length);
P.forEach(p => { if (!CATS.includes(p.cat)) CATS.push(p.cat); });
const CATS_USED = CATS.filter(c => P.some(p => p.cat === c));
const byId = {}, byCode = {}, chosen = {};   // chosen: id товара → номер выбранного варианта
P.forEach((p, idx) => {
  byId[p.id] = p; p._i = idx; p._n = 0;
  const ct = CAT_T[p.cat] || {};
  p._s = norm([p.brand, p.name, p.cat, p.note, ct.uz, ct.en].join(' '));
  p.v.forEach((v, i) => {
    byCode[v.code] = { p, v, i };
    v._s = norm(v.name); v._c = norm(v.code);
    const m = /(\d+)/.exec(v.code); if (m) p._n = Math.max(p._n, +m[1]);
  });
});
// новинки — товары с самыми большими номерами артикула (новые строки таблицы)
const NEW = new Set(P.slice().sort((a, b) => b._n - a._n).slice(0, SHOP.newCount).map(p => p.id));
const countIn = c => P.filter(p => p.cat === c).length;

const priceOf = (p, v) => v.price != null ? v.price : p.price;
const fromOf = (p, v) => v.price != null ? !!v.from : !!p.from;
const minPrice = p => p.v.reduce((m, v) => { const x = priceOf(p, v); return x != null && (m == null || x < m) ? x : m; }, null);
const money = (n, l = S.lang) => Number(n).toLocaleString('ru-RU') + '\u00a0' + tl(l, 'sum');
const fromFmt = (s, l = S.lang) => tl(l, 'from_fmt').replace('{x}', s);
const priceText = (p, v, l = S.lang) => { const pr = priceOf(p, v); return pr == null ? tl(l, 'on_request') : fromOf(p, v) ? fromFmt(money(pr, l), l) : money(pr, l); };
const label = (p, v) => (p.brand ? p.brand + ' ' : '') + p.name + (v && v.name ? ', ' + v.name : '');
const title = p => (p.brand ? p.brand + ' ' : '') + p.name;
const imgOf = v => IMG + v.img + '.webp';
const catName = (c, l = S.lang) => l === 'ru' ? c : ((CAT_T[c] || {})[l] || c);
const cur = p => { const i = chosen[p.id] | 0; return p.v[i] ? i : 0; };

/* ================= 3D: МОДЕЛИ ================= */
const T = window.THREE;
const has3D = !!T && (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
const V = (x, y, z) => new T.Vector3(x, y, z);
const COL = { emerald: '#0f8a5f', white: '#eef0ee', graphite: '#2b2f31', silver: '#c4cacd', sand: '#d6c4a2' };
function mat(c, o = {}) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .45, metalness: .1 }, o)); }
function rbox(w, h, d, r) {
  const b = Math.min(d * .35, r * .6), W = w - 2 * b, Hh = h - 2 * b, R = Math.max(.001, Math.min(r - b, W / 2, Hh / 2)); const s = new T.Shape(), x = -W / 2, y = -Hh / 2;
  s.moveTo(x + R, y); s.lineTo(x + W - R, y); s.quadraticCurveTo(x + W, y, x + W, y + R); s.lineTo(x + W, y + Hh - R); s.quadraticCurveTo(x + W, y + Hh, x + W - R, y + Hh); s.lineTo(x + R, y + Hh); s.quadraticCurveTo(x, y + Hh, x, y + Hh - R); s.lineTo(x, y + R); s.quadraticCurveTo(x, y, x + R, y);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 }); g.center(); return g;
}
function part(g, parent, geo, m, pos, ex, o = {}) { const me = new T.Mesh(geo, m); me.position.copy(pos); me.castShadow = true; me.receiveShadow = true; if (o.rot) me.rotation.set(...o.rot); if (o.sc) me.scale.set(...o.sc); me.userData.base = pos.clone(); if (ex) me.userData.ex = ex; if (o.tint) me.userData.tint = 1; parent.add(me); return me; }
let screenTex = null;
function getScreen() {
  if (screenTex) return screenTex; const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 512); g.addColorStop(0, '#0f8a5f'); g.addColorStop(.55, '#0b3d2e'); g.addColorStop(1, '#081512'); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '600 64px Manrope,sans-serif'; x.textAlign = 'center'; x.fillText('12:45', 128, 120); x.font = '500 18px Manrope,sans-serif'; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(SHOP.name, 128, 150);
  for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(255,255,255,${.12 + .05 * (i % 3)})`; const cx = 40 + (i % 4) * 58, cy = 330 + Math.floor(i / 4) * 64; x.beginPath(); x.roundRect ? x.roundRect(cx - 20, cy - 20, 40, 40, 10) : x.rect(cx - 20, cy - 20, 40, 40); x.fill(); }
  screenTex = new T.CanvasTexture(c); screenTex.encoding = T.sRGBEncoding; return screenTex;
}
const B = {
phone(g, c) { part(g, g, rbox(.8, 1.64, .085, .12), mat(c, { metalness: .65, roughness: .3 }), V(0, 0, 0), null, { tint: 1 });
  part(g, g, rbox(.77, 1.61, .012, .11), mat('#07100d', { roughness: .08, metalness: .3 }), V(0, 0, .046), V(0, 0, .42));
  part(g, g, new T.PlaneGeometry(.71, 1.53), new T.MeshStandardMaterial({ map: getScreen(), emissive: '#ffffff', emissiveMap: getScreen(), emissiveIntensity: .85, roughness: .2 }), V(0, 0, .054), V(0, 0, .5));
  part(g, g, new T.BoxGeometry(.62, .9, .02), mat('#1f6b4c', { roughness: .6 }), V(0, .15, .02), V(0, 0, .24));
  part(g, g, new T.BoxGeometry(.56, .7, .035), mat('#9aa3a8', { metalness: .5 }), V(0, -.25, -.01), V(0, 0, -.26));
  const cam = new T.Group(); cam.position.set(-.2, .6, -.05); cam.userData.base = cam.position.clone(); cam.userData.ex = V(0, 0, -.5); g.add(cam);
  part(g, cam, rbox(.32, .32, .03, .08), mat('#14181a', { roughness: .25, metalness: .4 }), V(0, 0, -.01));
  [[-.07, .07], [.07, .07], [-.07, -.07]].forEach(p => part(g, cam, new T.CylinderGeometry(.05, .05, .03, 24), mat('#050708', { roughness: .05, metalness: .8 }), V(p[0], p[1], -.025), null, { rot: [Math.PI / 2, 0, 0] }));
  part(g, cam, new T.CylinderGeometry(.025, .025, .02, 16), mat('#fff', { emissive: '#ffe9b0', emissiveIntensity: .4 }), V(.07, -.07, -.025), null, { rot: [Math.PI / 2, 0, 0] }); },
case(g, c) { part(g, g, rbox(.88, 1.72, .13, .15), mat(c, { roughness: .85 }), V(0, 0, 0), null, { tint: 1 }); part(g, g, rbox(.36, .36, .14, .09), mat('#111', { roughness: .6 }), V(-.2, .6, -.01));
  const ph = new T.Group(); ph.position.set(0, 0, .04); ph.userData.base = ph.position.clone(); ph.userData.ex = V(0, 0, .55); g.add(ph); B.phone(ph, '#2b2f31'); ph.children.forEach(m => { delete m.userData.ex; }); ph.scale.setScalar(.96); },
charger(g, c) { part(g, g, new T.CylinderGeometry(.72, .78, .1, 64), mat(c, { metalness: .4, roughness: .35 }), V(0, 0, 0), V(0, -.15, 0), { tint: 1 });
  part(g, g, new T.CylinderGeometry(.62, .62, .02, 64), mat('#101513', { roughness: .7 }), V(0, .06, 0), V(0, .42, 0));
  part(g, g, new T.TorusGeometry(.32, .035, 12, 48), mat('#c27a3a', { metalness: .9, roughness: .3 }), V(0, .03, 0), V(0, .22, 0), { rot: [Math.PI / 2, 0, 0] });
  part(g, g, new T.TorusGeometry(.75, .012, 8, 80), mat('#0f8a5f', { emissive: '#22e09a', emissiveIntensity: 1.5 }), V(0, -.03, 0), V(0, -.25, 0), { rot: [Math.PI / 2, 0, 0] }); },
adapter(g, c) { part(g, g, rbox(.62, .62, .55, .1), mat(c, { roughness: .4 }), V(0, 0, 0), null, { tint: 1 });
  [-.12, .12].forEach(x => part(g, g, new T.CylinderGeometry(.04, .04, .3, 12), mat('#c9ced1', { metalness: .9, roughness: .2 }), V(x, 0, -.4), V(0, 0, -.3), { rot: [Math.PI / 2, 0, 0] }));
  [.13, -.05].forEach(y => part(g, g, rbox(.24, .08, .04, .03), mat('#111'), V(0, y, .28), V(0, 0, .15)));
  part(g, g, new T.BoxGeometry(.4, .4, .3), mat('#1f6b4c'), V(0, 0, 0), V(.55, 0, 0)); },
headphones(g, c) { const tm = () => mat(c, { roughness: .55, metalness: .2 });
  part(g, g, new T.TorusGeometry(.78, .065, 16, 60, Math.PI), tm(), V(0, .05, 0), V(0, .35, 0), { tint: 1 });
  part(g, g, new T.TorusGeometry(.72, .04, 10, 60, Math.PI), mat('#1a1d1e', { roughness: .9 }), V(0, .03, 0), V(0, .25, 0));
  [-1, 1].forEach(s => { part(g, g, new T.BoxGeometry(.05, .36, .07), mat('#c9ced1', { metalness: .9, roughness: .2 }), V(s * .78, -.08, 0), V(s * .25, .12, 0));
    part(g, g, new T.CylinderGeometry(.34, .34, .22, 40), tm(), V(s * .8, -.42, 0), V(s * .55, 0, 0), { rot: [0, 0, Math.PI / 2], tint: 1 });
    part(g, g, new T.CylinderGeometry(.22, .22, .03, 32), mat('#c9ced1', { metalness: .8, roughness: .3 }), V(s * .67, -.42, 0), V(s * .3, 0, 0), { rot: [0, 0, Math.PI / 2] });
    part(g, g, new T.TorusGeometry(.25, .085, 16, 40), mat('#16191a', { roughness: .95 }), V(s * .64, -.42, 0), V(s * .12, 0, 0), { rot: [0, Math.PI / 2, 0] }); }); },
buds(g, c) { part(g, g, new T.SphereGeometry(.5, 40, 24), mat(c, { roughness: .3 }), V(0, -.12, 0), V(0, -.2, 0), { sc: [1.2, .7, .75], tint: 1 });
  part(g, g, new T.SphereGeometry(.5, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, { roughness: .3 }), V(0, 0, 0), V(0, .45, -.2), { sc: [1.2, .55, .75], tint: 1 });
  [-1, 1].forEach(s => { const b = new T.Group(); b.position.set(s * .25, .05, 0); b.userData.base = b.position.clone(); b.userData.ex = V(s * .6, .5, .25); g.add(b);
    part(g, b, new T.SphereGeometry(.14, 24, 16), mat('#f4f5f4', { roughness: .25 }), V(0, 0, 0)); part(g, b, new T.CylinderGeometry(.05, .05, .3, 12), mat('#f4f5f4', { roughness: .25 }), V(0, -.18, .03)); part(g, b, new T.CylinderGeometry(.06, .06, .06, 16), mat('#2b2f31'), V(s * -.1, .02, 0), null, { rot: [0, 0, Math.PI / 2] }); }); },
speaker(g, c) { part(g, g, new T.CylinderGeometry(.55, .55, 1.2, 48), mat(c, { roughness: .95 }), V(0, 0, 0), null, { tint: 1 });
  part(g, g, new T.CylinderGeometry(.56, .56, .08, 48), mat('#c9ced1', { metalness: .8, roughness: .3 }), V(0, .64, 0), V(0, .55, 0));
  part(g, g, new T.TorusGeometry(.4, .025, 10, 60), mat('#0f8a5f', { emissive: '#2ff0a8', emissiveIntensity: 1.6 }), V(0, .69, 0), V(0, .6, 0), { rot: [Math.PI / 2, 0, 0] });
  part(g, g, new T.CylinderGeometry(.35, .2, .22, 32), mat('#222', { roughness: .4, metalness: .5 }), V(0, .38, 0), V(0, .32, 0));
  part(g, g, new T.CylinderGeometry(.56, .56, .08, 48), mat('#202425', { roughness: .6 }), V(0, -.64, 0), V(0, -.4, 0));
  part(g, g, new T.BoxGeometry(.4, .5, .18), mat('#1f6b4c'), V(0, -.1, 0), V(.7, 0, 0)); },
station(g, c) { part(g, g, new T.CylinderGeometry(.6, .62, .62, 56), mat(c, { roughness: .95 }), V(0, 0, 0), null, { tint: 1 });
  part(g, g, new T.CylinderGeometry(.6, .6, .07, 56), mat('#0c0c10', { roughness: .15, metalness: .4 }), V(0, .345, 0), V(0, .45, 0));
  part(g, g, new T.TorusGeometry(.5, .02, 10, 64), mat('#7b5cff', { emissive: '#8f73ff', emissiveIntensity: 2 }), V(0, .385, 0), V(0, .5, 0), { rot: [Math.PI / 2, 0, 0] });
  part(g, g, new T.CylinderGeometry(.4, .3, .2, 32), mat('#222', { roughness: .4, metalness: .5 }), V(0, .15, 0), V(0, .28, 0));
  part(g, g, new T.CylinderGeometry(.55, .55, .04, 56), mat('#111'), V(0, -.33, 0), V(0, -.3, 0)); },
bulb(g, c) { part(g, g, new T.SphereGeometry(.48, 40, 28), mat('#fff', { emissive: '#ffd9a0', emissiveIntensity: .9, roughness: .3, transparent: true, opacity: .95 }), V(0, .35, 0), V(0, .45, 0));
  part(g, g, new T.SphereGeometry(.12, 16, 12), mat('#ffe7b8', { emissive: '#ffcf73', emissiveIntensity: 2 }), V(0, .3, 0), V(0, .2, 0));
  part(g, g, new T.CylinderGeometry(.3, .22, .35, 32), mat(c, { roughness: .4 }), V(0, -.12, 0), null, { tint: 1 });
  const th = new T.Group(); th.position.set(0, -.45, 0); th.userData.base = th.position.clone(); th.userData.ex = V(0, -.35, 0); g.add(th);
  for (let i = 0; i < 4; i++) part(g, th, new T.TorusGeometry(.17, .03, 8, 24), mat('#c9ced1', { metalness: .9, roughness: .3 }), V(0, .1 - i * .07, 0), null, { rot: [Math.PI / 2, 0, 0] });
  part(g, th, new T.CylinderGeometry(.17, .08, .15, 24), mat('#c9ced1', { metalness: .9 }), V(0, -.15, 0)); },
plug(g, c) { part(g, g, rbox(.8, .8, .38, .18), mat(c, { roughness: .35 }), V(0, 0, 0), null, { tint: 1 });
  part(g, g, new T.CylinderGeometry(.3, .3, .04, 40), mat('#e4e7e6', { roughness: .4 }), V(0, 0, .2), V(0, 0, .35), { rot: [Math.PI / 2, 0, 0] });
  [-.1, .1].forEach(x => part(g, g, new T.CylinderGeometry(.04, .04, .05, 12), mat('#111'), V(x, 0, .215), V(0, 0, .36), { rot: [Math.PI / 2, 0, 0] }));
  part(g, g, new T.SphereGeometry(.03, 10, 8), mat('#22e09a', { emissive: '#22e09a', emissiveIntensity: 2 }), V(.3, .3, .19), V(0, 0, .1)); },
watchband(g, c) { part(g, g, rbox(.66, .8, .22, .18), mat('#c4cacd', { metalness: .85, roughness: .25 }), V(0, 0, 0), V(0, 0, .3));
  part(g, g, rbox(.58, .72, .02, .15), mat('#050708', { roughness: .05 }), V(0, 0, .115), V(0, 0, .38));
  part(g, g, new T.PlaneGeometry(.4, .4), new T.MeshStandardMaterial({ color: '#0f8a5f', emissive: '#0f8a5f', emissiveIntensity: .6 }), V(0, 0, .127), V(0, 0, .39));
  part(g, g, new T.CylinderGeometry(.05, .05, .08, 16), mat('#c4cacd', { metalness: .9 }), V(.36, .12, 0), V(0, 0, .3), { rot: [0, 0, Math.PI / 2] });
  [1, -1].forEach(s => part(g, g, rbox(.5, .85, .06, .12), mat(c, { roughness: .95 }), V(0, s * .78, -.05), V(0, s * .2, -.1), { rot: [s * -.35, 0, 0], tint: 1 })); },
mouse(g, c) { part(g, g, new T.SphereGeometry(.5, 40, 28, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, { roughness: .35 }), V(0, 0, 0), V(0, .35, 0), { sc: [.85, .55, 1.35], tint: 1 });
  part(g, g, new T.CylinderGeometry(.43, .43, .06, 40), mat('#16191a'), V(0, -.02, 0), null, { sc: [1, 1, 1.55] });
  part(g, g, new T.CylinderGeometry(.06, .06, .05, 20), mat('#0f8a5f', { metalness: .3 }), V(0, .24, -.35), V(0, .55, 0), { rot: [0, 0, Math.PI / 2] });
  part(g, g, new T.BoxGeometry(.3, .04, .5), mat('#1f6b4c'), V(0, .05, 0), V(0, .18, 0)); }
};
function build(type, color) {
  const g = new T.Group(); (B[type] || B.phone)(g, color); g.userData.type = type;
  const box = new T.Box3().setFromObject(g), sz = box.getSize(V(0, 0, 0)), ct = box.getCenter(V(0, 0, 0)), s = 1.7 / Math.max(sz.x, sz.y, sz.z);
  const w = new T.Group(); g.position.copy(ct).multiplyScalar(-1); w.add(g); w.scale.setScalar(s); w.userData.inner = g; w.userData.ex = 0; w.userData.exT = 0; return w;
}
function explode(w, k) { w.userData.inner.traverse(o => { if (o.userData.ex && o.userData.base) o.position.copy(o.userData.base).addScaledVector(o.userData.ex, k); }); }
const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
function stepExplode(w, dt) { const u = w.userData; if (Math.abs(u.exT - u.ex) > .001) { u.ex += (u.exT - u.ex) * Math.min(1, dt * (S.rm ? 20 : 5)); explode(w, ease(u.ex)); } }
function lights(sc, shadow, q) {
  sc.add(new T.HemisphereLight('#ffffff', '#bcd3c8', .75)); const d = new T.DirectionalLight('#ffffff', 1.25); d.position.set(3, 6, 5);
  if (shadow) { d.castShadow = true; d.shadow.mapSize.set(q, q); d.shadow.camera.left = -7; d.shadow.camera.right = 7; d.shadow.camera.top = 7; d.shadow.camera.bottom = -7; d.shadow.bias = -.0005; d.shadow.radius = 4; } sc.add(d);
  const r = new T.DirectionalLight('#c8ffe6', .55); r.position.set(-5, 2, -3); sc.add(r); return d;
}
function mkRenderer(cv, alpha = true) {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: !isMob || devicePixelRatio < 2, alpha, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, isMob ? 1.5 : 2)); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; return r;
}
// жесты: перетаскивание, щипок, тап, колесо
function Gest(el, o) {
  const pts = new Map(); let sx = 0, sy = 0, st = 0, moved = false, pinch = 0; const all = () => [...pts.values()];
  el.addEventListener('pointerdown', e => { if (el.setPointerCapture) el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { sx = e.clientX; sy = e.clientY; st = performance.now(); moved = false; o.down && o.down(e); } else if (pts.size === 2) { const [a, b] = all(); pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  el.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) { o.hover && o.hover(e); return; } const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { const [a, b] = all(); const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) o.zoom && o.zoom(pinch / d); pinch = d; moved = true; return; }
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) moved = true; o.drag && o.drag(dx, dy, e); });
  const up = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size === 0) { if (!moved && performance.now() - st < 450 && e.type === 'pointerup') o.tap && o.tap(e); o.up && o.up(e); } pinch = 0; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  if (o.wheel) el.addEventListener('wheel', e => { if (o.wheel(e)) e.preventDefault(); }, { passive: false });
}
function ndc(e, el) { const r = el.getBoundingClientRect(); return new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); }
function pickRoot(hit, list) { let o = hit; while (o && !list.includes(o)) o = o.parent; return o; }
// анимация крутится, только пока сцена видна на экране
function visLoop(el, fn) {
  let on = false, raf = 0, last = performance.now();
  const io = new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { rootMargin: '100px' }); io.observe(el);
  function tick(now) { if (!on || document.hidden) { raf = 0; return; } const dt = Math.min(.05, (now - last) / 1000); last = now; fn(dt, now / 1000); raf = requestAnimationFrame(tick); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } });
}

/* ================= ПЕРВЫЙ ЭКРАН: 3D-ВИТРИНА ================= */
// первые четыре вещи — «остановки» при прокрутке (сцены 1–4 с текстом), остальные — для красоты; у каждой своя категория
const HERO_OBJ = [
  { m: 'case', col: '#8fb8e8', cat: 'Чехлы и стёкла', at: [-.3, .25, .9], sc: 1.25, ry: -.35 },
  { m: 'headphones', col: COL.graphite, cat: 'Наушники', at: [-3.2, .25, -1.1], sc: 1.15, ry: .4 },
  { m: 'speaker', col: COL.emerald, cat: 'Колонки', at: [2.3, .05, -.7], sc: .95, ry: 0 },
  { m: 'adapter', col: COL.white, cat: 'Зарядки и кабели', at: [3.9, -.7, 1.3], sc: .72, ry: -.6 },
  { m: 'buds', col: COL.white, cat: 'Наушники', at: [1.2, -.85, 2.4], sc: .55, ry: -.4 },
  { m: 'mouse', col: COL.graphite, cat: 'Мыши и клавиатуры', at: [-2.1, -.9, 2.2], sc: .5, ry: .6 },
  { m: 'watchband', col: COL.sand, cat: 'Часы и браслеты', at: [-4.6, -.6, 1.4], sc: .6, ry: .5 }
];
const HERO = {};
function initHero() {
  const cv = $('#heroCv'), R = mkRenderer(cv), sc = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 100);
  lights(sc, true, isMob ? 1024 : 2048);
  const fl = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .14 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1.35; fl.receiveShadow = true; sc.add(fl);
  const ring = new T.Mesh(new T.RingGeometry(5.6, 5.63, 128), new T.MeshBasicMaterial({ color: 0x0b8a5e, transparent: true, opacity: .35 })); ring.rotation.x = -Math.PI / 2; ring.position.y = -1.34; sc.add(ring);
  const world = new T.Group(); sc.add(world);
  const objs = HERO_OBJ.map((d, i) => { const w = build(d.m, d.col); const h = new T.Group(); h.add(w); h.position.set(...d.at); w.rotation.set(d.rx || 0, d.ry, 0); h.scale.setScalar(d.sc); h.userData = { cat: d.cat, base: h.position.clone(), ph: i * 1.3, w, manual: false, spin: 0, sc: d.sc }; world.add(h); return h; });
  // ключевые кадры камеры: общий план → 4 вещи → общий план сверху
  const K = [{ p: V(0, 1.6, 11.5), t: V(0, -.1, 0) }];
  [0, 1, 2, 3].forEach(i => { const o = objs[i].userData.base; K.push({ p: o.clone().add(V(.9, .55, 3.6)), t: o.clone(), focus: i }); });
  K.push({ p: V(-1, 4.2, 10.5), t: V(0, -.6, 0) });
  let yaw = 0, pitch = 0, zoom = 1, mx = 0, my = 0, drag = null, sel = null, prog = 0, stage = -1;
  const ray = new T.Raycaster();
  const hitObj = e => { ray.setFromCamera(ndc(e, cv), cam); const h = ray.intersectObjects(objs, true)[0]; return h ? pickRoot(h.object, objs) : null; };
  Gest(cv, {
    down: e => { drag = hitObj(e); },
    drag: (dx, dy) => { if (drag) { drag.userData.w.rotation.y += dx * .012; drag.userData.w.rotation.x = Math.max(-1, Math.min(1, drag.userData.w.rotation.x + dy * .008)); } else { yaw += dx * .004; pitch = Math.max(-.25, Math.min(.35, pitch + dy * .002)); } },
    up: () => { drag = null; }, tap: e => select(hitObj(e)), zoom: k => { zoom = Math.max(.55, Math.min(1.5, zoom * k)); },
    wheel: e => { if (!e.ctrlKey) return false; zoom = Math.max(.55, Math.min(1.5, zoom * (1 + e.deltaY * .002))); return true; },
    hover: e => { cv.style.cursor = hitObj(e) ? 'pointer' : 'grab'; }
  });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  $('#zIn').onclick = () => { zoom = Math.max(.55, zoom * .85); }; $('#zOut').onclick = () => { zoom = Math.min(1.5, zoom * 1.18); };
  function select(o) { if (sel && sel !== o) { sel.userData.manual = false; sel.userData.w.userData.exT = 0; } sel = o; const pn = $('#selPanel'); if (!o) { pn.classList.add('out'); return; } o.userData.spin = 1; renderSel(); pn.classList.remove('out'); }
  function renderSel() { if (!sel) return; const c = sel.userData.cat; $('#selName').textContent = catName(c); $('#selCount').textContent = itemsTxt(countIn(c)); $('#selGo').dataset.cat = c; $('#selEx span').textContent = sel.userData.w.userData.exT > .5 ? t('assemble') : t('explode'); }
  HERO.select = select; HERO.renderSel = renderSel;
  $('#selEx').onclick = () => { if (!sel) return; const w = sel.userData.w; sel.userData.manual = true; w.userData.exT = w.userData.exT > .5 ? 0 : 1; renderSel(); };
  $('#selX').onclick = () => select(null);
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(cv); size();
  const hero = $('#hero'), stEls = $$('#stages .stage'), dots = $$('#prog i');
  function scrollProg() { const r = hero.getBoundingClientRect(), span = r.height - innerHeight; prog = Math.max(0, Math.min(1, -r.top / Math.max(1, span))); }
  addEventListener('scroll', scrollProg, { passive: true }); scrollProg();
  const cp = V(0, 0, 0), ct = V(0, 0, 0), tp = V(0, 0, 0), tt = V(0, 0, 0); let first = true;
  visLoop(cv, (dt, time) => {
    const n = K.length - 1, f = prog * n, i = Math.min(n - 1, Math.floor(f)), lt = f - i;
    const hold = x => { const a = .22; return x < a ? 0 : x > 1 - a ? 1 : ease((x - a) / (1 - 2 * a)); }; const k = hold(lt);
    tp.copy(K[i].p).lerp(K[i + 1].p, k); tt.copy(K[i].t).lerp(K[i + 1].t, k);
    const port = cv.clientWidth < 760, wide = cv.clientWidth > 1000;
    const shift = V(0, 0, 0); if (port) shift.y = -.75; else if (wide && Math.round(f) > 0 && Math.round(f) < n) shift.x = -1.1; else if (!port && Math.round(f) === 0) shift.x = -1.6;
    if (port && Math.round(f) === 0) { tp.z += 4.5; shift.y = -1.2; }
    tt.add(shift);
    const off = tp.clone().sub(tt); off.multiplyScalar(zoom);
    const yy = yaw + (S.rm ? 0 : mx * .18), pp = pitch + (S.rm ? 0 : my * .08); off.applyAxisAngle(V(0, 1, 0), yy);
    const right = V(off.z, 0, -off.x).normalize(); off.applyAxisAngle(right, pp); tp.copy(tt).add(off);
    if (first) { cp.copy(tp); ct.copy(tt); first = false; } const a = S.rm ? 1 : Math.min(1, dt * 4); cp.lerp(tp, a); ct.lerp(tt, a); cam.position.copy(cp); cam.lookAt(ct);
    if (!drag) yaw *= Math.pow(.2, dt);
    const s = Math.round(f); if (s !== stage) { stage = s; stEls.forEach((el, j) => el.classList.toggle('out', j !== s)); dots.forEach((d, j) => d.classList.toggle('on', j === s)); }
    objs.forEach((o, j) => { const u = o.userData, w = u.w;
      if (!S.rm) o.position.y = u.base.y + Math.sin(time * .9 + u.ph) * .08;
      if (u.spin > 0) { w.rotation.y += dt * 6 * u.spin; u.spin = Math.max(0, u.spin - dt * 1.2); } else if (!S.rm && drag !== o) w.rotation.y += dt * .12;
      if (!u.manual) w.userData.exT = (K[s] && K[s].focus === j && Math.abs(f - s) < .3) ? 1 : 0;
      stepExplode(w, dt);
      const glow = o === sel ? 1 : 0; o.scale.setScalar(u.sc * (1 + glow * .06 * (1 + Math.sin(time * 4) * .3))); });
    if (sel) $('#selEx span').textContent = sel.userData.w.userData.exT > .5 ? t('assemble') : t('explode');
    ring.rotation.z += dt * .05; R.render(sc, cam);
  });
}

/* ================= 3D-КОМНАТА «СТАНЦИЯ С АЛИСОЙ» ================= */
const STATION = byId[SHOP.station] || P.find(p => /яндекс/i.test(p.brand || '')) || null;
const ROOM = {};
const MODES = { day: { amb: ['#ffffff', .85], sun: ['#fff4e0', 1.3], bulb: ['#fff1d6', .4], tv: .3 }, eve: { amb: ['#ffd2a1', .35], sun: ['#ff9c5a', .35], bulb: ['#ffb35c', 1.6], tv: .4 }, cinema: { amb: ['#5b6cff', .12], sun: ['#3040a0', .1], bulb: ['#4a5bff', .35], tv: 1.6 }, em: { amb: ['#7dffc9', .3], sun: ['#0f8a5f', .25], bulb: ['#22e09a', 1.7], tv: .6 }, off: { amb: ['#8fa0c8', .06], sun: ['#203050', .05], bulb: ['#ffb35c', 0], tv: .05 } };
function initRoom() {
  const cv = $('#roomCv'), R = mkRenderer(cv, false), sc = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 60); sc.background = new T.Color('#1b2420');
  const amb = new T.HemisphereLight('#ffffff', '#7a6a58', .8); sc.add(amb);
  const sun = new T.DirectionalLight('#fff4e0', 1.3); sun.position.set(5, 6, 3); sun.castShadow = true; sun.shadow.mapSize.set(isMob ? 1024 : 2048, isMob ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); sun.shadow.bias = -.0005; sc.add(sun);
  const M = (c, o) => mat(c, Object.assign({ roughness: .85 }, o || {}));
  const box = (w, h, d, c, x, y, z, o) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c, o)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; sc.add(m); return m; };
  box(9, .1, 7, '#c9b79c', 0, -.05, 0);
  box(9, 3.4, .1, '#eef0ec', 0, 1.7, -3.05); box(.1, 3.4, 7, '#e4e8e3', -4.5, 1.7, 0); box(.1, 3.4, 7, '#e9ece8', 4.5, 1.7, 0);
  const rug = new T.Mesh(new T.CylinderGeometry(1.9, 1.9, .02, 64), M('#9db7a4')); rug.position.set(0, .01, -.2); rug.receiveShadow = true; sc.add(rug);
  const win = new T.Mesh(new T.PlaneGeometry(2.4, 1.8), new T.MeshBasicMaterial({ color: '#cfe9ff' })); win.position.set(4.44, 1.8, -.6); win.rotation.y = -Math.PI / 2; sc.add(win);
  const sofa = new T.Group(); sc.add(sofa);
  [[2.6, .45, 1, 0, .32, 0], [2.6, .8, .25, 0, .7, -.4], [.25, .6, 1, -1.2, .55, 0], [.25, .6, 1, 1.2, .55, 0]].forEach(a => { const m = new T.Mesh(rbox(a[0], a[1], a[2], .12), M('#5d6b66')); m.position.set(a[3], a[4], a[5]); m.castShadow = m.receiveShadow = true; sofa.add(m); });
  [-.6, .6].forEach(x => { const c = new T.Mesh(rbox(1.1, .18, .85, .08), M('#6f7d77')); c.position.set(x, .62, .08); c.castShadow = true; sofa.add(c); });
  sofa.position.set(-3.6, 0, -.2); sofa.rotation.y = Math.PI / 2;
  box(2.8, .5, .55, '#2a2f2d', 0, .25, -2.7, { roughness: .5 }); box(2.7, .03, .5, '#b8a68a', 0, .51, -2.7);
  const tvG = new T.Group(); sc.add(tvG); const tvb = new T.Mesh(rbox(2.5, 1.45, .06, .03), M('#0b0d0c', { roughness: .3, metalness: .5 })); tvb.castShadow = true; tvG.add(tvb);
  const tvc = document.createElement('canvas'); tvc.width = 512; tvc.height = 288; const tvx = tvc.getContext('2d'); const tvT = new T.CanvasTexture(tvc); tvT.encoding = T.sRGBEncoding;
  const scr = new T.Mesh(new T.PlaneGeometry(2.4, 1.35), new T.MeshBasicMaterial({ map: tvT })); scr.position.z = .032; tvG.add(scr); tvG.position.set(0, 1.75, -2.97);
  const dev = []; const addDev = (obj, kind) => { obj.userData.dev = { kind }; dev.push(obj); return obj; };
  const st = build('station', COL.graphite); st.scale.multiplyScalar(.3); st.position.set(.95, .68, -2.62); sc.add(st); addDev(st, 'speaker');
  // столик с зарядкой и телефоном — просто обстановка
  const tbl = new T.Group(); sc.add(tbl); const tt = new T.Mesh(new T.CylinderGeometry(.42, .42, .04, 40), M('#b8a68a')); tt.position.y = .58; tt.castShadow = tt.receiveShadow = true; tbl.add(tt); const tlg = new T.Mesh(new T.CylinderGeometry(.04, .04, .56, 12), M('#2a2f2d')); tlg.position.y = .29; tbl.add(tlg); const tf = new T.Mesh(new T.CylinderGeometry(.25, .25, .03, 30), M('#2a2f2d')); tf.position.y = .015; tbl.add(tf); tbl.position.set(-3.6, 0, -1.9);
  const ch = build('charger', COL.white); ch.scale.multiplyScalar(.28); ch.position.set(-3.6, .63, -1.9); sc.add(ch);
  const ph = build('phone', COL.emerald); ph.scale.multiplyScalar(.2); ph.rotation.x = -Math.PI / 2; ph.position.set(-3.6, .67, -1.9); sc.add(ph);
  const lamp = new T.Group(); sc.add(lamp); const lp = new T.Mesh(new T.CylinderGeometry(.02, .02, 1.7, 10), M('#2a2f2d', { metalness: .6 })); lp.position.y = .85; lamp.add(lp); const lb = new T.Mesh(new T.CylinderGeometry(.22, .25, .04, 30), M('#2a2f2d')); lb.position.y = .02; lamp.add(lb);
  const shade = new T.Mesh(new T.CylinderGeometry(.22, .34, .4, 32, 1, true), M('#f3efe6', { side: T.DoubleSide, emissive: '#ffd9a0', emissiveIntensity: .2 })); shade.position.y = 1.8; lamp.add(shade);
  const lbulb = new T.Mesh(new T.SphereGeometry(.09, 16, 12), mat('#fff', { emissive: '#ffd9a0', emissiveIntensity: 2 })); lbulb.position.y = 1.72; lamp.add(lbulb); lamp.position.set(3.6, 0, -2.3); addDev(lamp, 'light');
  const pl1 = new T.PointLight('#ffd9a0', 1, 7, 2); pl1.position.set(3.6, 1.6, -2.3); pl1.castShadow = !isMob; sc.add(pl1);
  const pend = new T.Group(); sc.add(pend); const cord = new T.Mesh(new T.CylinderGeometry(.008, .008, .8, 6), M('#222')); cord.position.y = .55; pend.add(cord);
  const pb = build('bulb', COL.white); pb.scale.multiplyScalar(.28); pb.rotation.z = Math.PI; pend.add(pb); pend.position.set(0, 2.45, 0); addDev(pend, 'light');
  const pl2 = new T.PointLight('#ffd9a0', 1, 9, 2); pl2.position.set(0, 2.2, 0); sc.add(pl2);
  [[2.2, .42], [-2.1, .42]].forEach(([x, y]) => { const p = build('plug', COL.white); p.scale.multiplyScalar(.16); p.position.set(x, y, -2.96); sc.add(p); addDev(p, 'plug'); });
  const pot = new T.Mesh(new T.CylinderGeometry(.22, .17, .4, 24), M('#e7e2d8')); pot.position.set(3.7, .2, 1.6); pot.castShadow = true; sc.add(pot);
  for (let i = 0; i < 7; i++) { const lf = new T.Mesh(new T.SphereGeometry(.18, 12, 8), M('#2f7a52')); const a = i / 7 * 6.28; lf.scale.set(.6, 1.6, .25); lf.position.set(3.7 + Math.cos(a) * .18, .75 + (i % 3) * .1, 1.6 + Math.sin(a) * .18); lf.rotation.set(Math.sin(a) * .5, a, Math.cos(a) * .5); lf.castShadow = true; sc.add(lf); }
  box(1.6, .05, .3, '#b8a68a', -2.4, 1.9, -2.85); ['#0f8a5f', '#c9ced1', '#2b2f31', '#d6c4a2'].forEach((c, i) => box(.08, .3 + i % 2 * .06, .22, c, -2.9 + i * .12, 2.08, -2.85));
  const hp = build('headphones', COL.graphite); hp.scale.multiplyScalar(.2); hp.position.set(-2, 2.07, -2.85); sc.add(hp);
  const waves = [0, 1, 2].map(() => { const m = new T.Mesh(new T.TorusGeometry(.2, .012, 8, 64), new T.MeshBasicMaterial({ color: '#8f73ff', transparent: true, opacity: 0 })); m.rotation.x = Math.PI / 2; m.position.set(.95, .85, -2.62); sc.add(m); return m; });
  addDev(tvG, 'tv');
  let ringM = null; st.userData.inner.traverse(o => { if (o.isMesh && o.material.emissiveIntensity === 2) ringM = o; });
  Object.assign(ROOM, { mode: 'day', tvOn: true });
  let yaw = 0, pitch = 0, zoom = 1, sel = null, pulse = 0, waveT = -1, bubbleT = 0, aliceI = 0;
  const curL = { amb: new T.Color('#fff'), ai: .85, sun: new T.Color('#fff4e0'), si: 1.3, bulb: new T.Color('#fff1d6'), bi: .4, tv: .3 };
  const ray = new T.Raycaster(); const hit = e => { ray.setFromCamera(ndc(e, cv), cam); const h = ray.intersectObjects(dev, true)[0]; return h ? pickRoot(h.object, dev) : null; };
  Gest(cv, {
    drag: (dx, dy) => { yaw = Math.max(-.5, Math.min(.5, yaw - dx * .003)); pitch = Math.max(-.15, Math.min(.25, pitch + dy * .002)); }, zoom: k => { zoom = Math.max(.6, Math.min(1.25, zoom * k)); },
    wheel: e => { if (!e.ctrlKey) return false; zoom = Math.max(.6, Math.min(1.25, zoom * (1 + e.deltaY * .002))); return true; },
    tap: e => { const o = hit(e); if (!o) { closeR(); return; } const kind = o.userData.dev.kind; sel = o; pulse = 0;
      if (kind === 'light') { const ks = Object.keys(MODES); setMode(ks[(ks.indexOf(ROOM.mode) + 1) % ks.length]); }
      if (kind === 'speaker') { waveT = 0; aliceI = (aliceI + 1) % 4; bubbleT = 4; showBubble(); openR(); }
      if (kind === 'tv' || kind === 'plug') ROOM.tvOn = !ROOM.tvOn; },
    hover: e => { cv.style.cursor = hit(e) ? 'pointer' : 'grab'; }
  });
  function showBubble() { const b = $('#bubble'); b.innerHTML = `<b>${esc(t('alice_n'))}:</b> ${esc(t('alice')[aliceI])}`; b.classList.remove('out'); }
  ROOM.showBubble = () => { if (bubbleT > 0) showBubble(); };
  function openR() { if (!STATION) return; ROOM.open = true; renderR(); $('#rPanel').classList.remove('out'); }
  function closeR() { sel = null; ROOM.open = false; $('#rPanel').classList.add('out'); }
  $('#rX').onclick = closeR;
  function renderR() { if (!ROOM.open || !STATION) return; const p = STATION, v = p.v[cur(p)];
    $('#rName').textContent = title(p); $('#rDesc').textContent = [p.note, catName(p.cat)].filter(Boolean).join(' · ');
    $('#rPrice').textContent = priceText(p, v); $('#rView').href = '#product-' + p.id; $('#rAdd').textContent = p.v.length > 1 ? t('choose') : t('add'); }
  ROOM.renderR = renderR;
  $('#rAdd').onclick = e => { if (!STATION) return; if (STATION.v.length > 1) location.hash = 'product-' + STATION.id; else addCart(STATION.v[0].code, 1, e.currentTarget); };
  function setMode(m) { ROOM.mode = m; $$('#modes button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); if (m === 'cinema') ROOM.tvOn = true; }
  ROOM.setMode = setMode;
  $('#modes').onclick = e => { const b = e.target.closest('button'); if (b) { setMode(b.dataset.m); sel = pend; pulse = 0; } };
  function drawTV(time) { const x = tvx, w = 512, h = 288; if (!ROOM.tvOn) { x.fillStyle = '#050606'; x.fillRect(0, 0, w, h); tvT.needsUpdate = true; return; }
    const g = x.createLinearGradient(0, 0, w, h); const m = ROOM.mode; g.addColorStop(0, m === 'cinema' ? '#1a1f5a' : '#0b3d2e'); g.addColorStop(1, m === 'cinema' ? '#06081c' : '#062018'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(255,255,255,${.05 + i * .02})`; x.beginPath(); x.arc((time * 30 * (i + 1) + i * 120) % (w + 200) - 100, h * .6 + Math.sin(time + i) * 30, 40 + i * 14, 0, 7); x.fill(); }
    x.fillStyle = '#fff'; x.font = '600 34px Unbounded,Manrope,sans-serif'; x.fillText(SHOP.name, 28, 64); x.font = '500 18px Manrope,sans-serif'; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText(m === 'cinema' ? '▶  Cinema' : 'Smart Home', 30, 96); tvT.needsUpdate = true; }
  drawTV(0);
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(cv); size();
  const look = V(0, 1.1, -1), tmpC = new T.Color(); let tvAcc = 0;
  visLoop(cv, (dt, time) => {
    const asp = cam.aspect, d = (asp < 1 ? 9.2 : 6.4) * zoom;
    cam.position.set(Math.sin(yaw) * d, 1.7 + pitch * 6 + (asp < 1 ? .8 : 0), -1 + Math.cos(yaw) * d); cam.lookAt(look);
    const M0 = MODES[ROOM.mode], k = S.rm ? 1 : Math.min(1, dt * 2.5);
    curL.amb.lerp(tmpC.set(M0.amb[0]), k); curL.ai += (M0.amb[1] - curL.ai) * k; curL.sun.lerp(tmpC.set(M0.sun[0]), k); curL.si += (M0.sun[1] - curL.si) * k; curL.bulb.lerp(tmpC.set(M0.bulb[0]), k); curL.bi += (M0.bulb[1] - curL.bi) * k; curL.tv += ((ROOM.tvOn ? M0.tv : 0) - curL.tv) * k;
    amb.color.copy(curL.amb); amb.intensity = curL.ai; sun.color.copy(curL.sun); sun.intensity = curL.si;
    [pl1, pl2].forEach(l => { l.color.copy(curL.bulb); l.intensity = curL.bi * 1.6; });
    lbulb.material.emissive.copy(curL.bulb); lbulb.material.emissiveIntensity = curL.bi * 2; shade.material.emissive.copy(curL.bulb); shade.material.emissiveIntensity = curL.bi * .5;
    pb.traverse(o => { if (o.isMesh && o.material.emissive && o.material.emissiveIntensity > .5) o.material.emissive.copy(curL.bulb); });
    sc.background.copy(curL.amb).multiplyScalar(.12 + curL.ai * .1);
    scr.material.color.setScalar(Math.max(.05, Math.min(1, curL.tv)));
    tvAcc += dt; if (tvAcc > .1 && !S.rm) { tvAcc = 0; drawTV(time); } else if (S.rm && tvAcc > 1) { tvAcc = 0; drawTV(0); }
    if (waveT >= 0) { waveT += dt; waves.forEach((w, i) => { const tt2 = (waveT - i * .25) % 1.2; const on = waveT < 3.6 && waveT - i * .25 > 0; w.material.opacity = on ? (1 - tt2 / 1.2) * .9 : 0; const s = 1 + tt2 * 4; w.scale.set(s, s, s); }); if (waveT > 3.8) { waveT = -1; waves.forEach(w => { w.material.opacity = 0; }); } }
    if (ringM) ringM.material.emissiveIntensity = 2 + (waveT >= 0 ? Math.sin(time * 12) * 1.2 : Math.sin(time * 2) * .3);
    if (bubbleT > 0) { bubbleT -= dt; const p = V(.95, 1.05, -2.62).project(cam); const b = $('#bubble'); b.style.left = ((p.x + 1) / 2 * cv.clientWidth + 12) + 'px'; b.style.top = ((1 - p.y) / 2 * cv.clientHeight - 60) + 'px'; if (bubbleT <= 0) b.classList.add('out'); }
    dev.forEach(o => { const on = o === sel; const tgt = on ? 1 + Math.sin(pulse * 6) * .04 + .04 : 1; const bs = o.userData.bs || (o.userData.bs = o.scale.x); const cs = o.scale.x / bs; const ns = cs + (tgt - cs) * Math.min(1, dt * 8); o.scale.setScalar(bs * ns); }); pulse += dt;
    R.render(sc, cam);
  });
}

/* ================= КАРТОЧКИ ================= */
function varsHtml(p, sel, big) {
  if (p.v.length < 2) return '';
  const nm = v => esc(v.name || v.code);
  if (!big && p.v.length > MAX_CHIPS) return `<select class="vsel" data-pid="${esc(p.id)}" aria-label="${esc(t('variant') + ': ' + p.name)}">${p.v.map((v, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${nm(v)}</option>`).join('')}</select>`;
  return `<div class="vars${big ? ' lg' : ''}" role="group" aria-label="${esc(t('variant') + ': ' + p.name)}">${p.v.map((v, i) => `<button type="button" data-pid="${esc(p.id)}" data-vi="${i}" class="${i === sel ? 'on' : ''}" aria-pressed="${i === sel}">${nm(v)}</button>`).join('')}</div>`;
}
function card(p) {
  const sel = cur(p), v = p.v[sel], href = '#product-' + esc(p.id), ask = priceOf(p, v) == null;
  return `<article class="card tilt" data-pid="${esc(p.id)}"><a class="im" href="${href}">${NEW.has(p.id) ? `<span class="tag">${esc(t('new_tag'))}</span>` : ''}<img loading="lazy" decoding="async" width="900" height="900" src="${esc(imgOf(v))}" alt="${esc(label(p, v))}"></a>` +
    `<div class="ct">${esc([p.brand, catName(p.cat)].filter(Boolean).join(' · '))}</div><h3><a href="${href}">${esc(p.name)}</a></h3>${p.note ? `<p class="nt">${esc(p.note)}</p>` : ''}${varsHtml(p, sel)}` +
    `<div class="bot"><div class="pr"><b class="${ask ? 'ask' : ''}">${esc(priceText(p, v))}</b><span class="code">${esc(t('art'))} ${esc(v.code)}</span></div><button class="add" data-add="${esc(p.id)}" aria-label="${esc(t('add') + ': ' + label(p, v))}" title="${esc(t('add'))}"><svg class="i"><use href="#i-plus"/></svg></button></div></article>`;
}
function swapImg(img, src) {
  if (!img) return; if (!img.getAttribute('src')) { img.src = src; return; } if (img.src === src) return;
  img.classList.add('swap'); const n = new Image(); n.onload = n.onerror = () => { img.src = src; img.classList.remove('swap'); }; n.src = src;
}
// выбор варианта: картинка, цена и артикул меняются на месте во всех карточках этого товара
function choose(p, i) {
  if (!p || !p.v[i]) return; chosen[p.id] = i; const v = p.v[i], ask = priceOf(p, v) == null;
  $$('.card[data-pid="' + CSS.escape(p.id) + '"]').forEach(c => {
    const img = c.querySelector('.im img'); swapImg(img, imgOf(v)); img.alt = label(p, v);
    const b = c.querySelector('.pr b'); b.textContent = priceText(p, v); b.classList.toggle('ask', ask);
    c.querySelector('.pr .code').textContent = t('art') + ' ' + v.code;
    c.querySelector('.add').setAttribute('aria-label', t('add') + ': ' + label(p, v));
    c.querySelectorAll('[data-vi]').forEach(x => { const on = +x.dataset.vi === i; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    const s = c.querySelector('.vsel'); if (s) s.value = i;
  });
  if (curProd === p && curView === 'product') renderProductVariant();
  if (p === FEAT) renderFeat();
  if (STATION === p) ROOM.renderR && ROOM.renderR();
}

/* ================= ГЛАВНАЯ ================= */
const FEAT = byId[SHOP.featured] || P[0];
function renderFeat() {
  const p = FEAT; if (!p) return; const i = cur(p), v = p.v[i];
  swapImg($('#featImg'), imgOf(v)); $('#featImg').alt = label(p, v);
  $('#featName').textContent = title(p);
  $('#featDesc').textContent = [p.note, p.v.length > 1 ? t('feat_pick').replace('{n}', varsTxt(p.v.length)) : ''].filter(Boolean).join(' · ');
  $('#featList').innerHTML = p.v.length > 1 ? p.v.map((x, j) => `<li><button type="button" data-pid="${esc(p.id)}" data-vi="${j}" class="${j === i ? 'on' : ''}" aria-pressed="${j === i}"><svg class="i"><use href="#i-check"/></svg>${esc(x.name || x.code)}</button></li>`).join('') : '';
  $('#featPrice').textContent = priceText(p, v); $('#featGo').href = '#product-' + p.id;
}
function renderStatic() {
  // категории: первая — большая плитка; если плиток не хватает до ровной сетки, часть делаем широкими
  const n = CATS_USED.length; let wide = (4 - (3 + n) % 4) % 4;
  $('#bento').innerHTML = CATS_USED.map((c, i) => { const p = P.find(x => x.cat === c); let cls = i === 0 ? 'big' : ''; if (i > 0 && wide > 0 && i >= n - wide) cls = 'wide';
    return `<a class="tile ${cls}" href="#catalog" data-cat="${esc(c)}"><b>${esc(catName(c))}</b><small>${esc(itemsTxt(countIn(c)))}</small><img loading="lazy" src="${esc(imgOf(p.v[0]))}" alt=""></a>`; }).join('');
  // подписи сцен первого экрана
  $$('#stages .stage').forEach(el => { const s = +el.dataset.s; if (s < 1 || s > 4) return; const c = HERO_OBJ[s - 1].cat;
    el.querySelector('.hs-name').textContent = catName(c); el.querySelector('.hs-count').textContent = itemsTxt(countIn(c)); el.querySelector('.hs-go').dataset.cat = c; });
  $('#s5p').textContent = t('s5_p').replace('{n}', itemsTxt(P.length));
  renderFeat();
  $('#rail').innerHTML = P.filter(p => NEW.has(p.id)).sort((a, b) => b._n - a._n).map(card).join('');
  $('#modes').innerHTML = Object.keys(MODES).map(m => `<button data-m="${m}" class="${(ROOM.mode || 'day') === m ? 'on' : ''}">${esc(t('m_' + m))}</button>`).join('');
  $('#fCats').innerHTML = CATS_USED.map(c => `<a href="#catalog" data-cat="${esc(c)}">${esc(catName(c))}</a>`).join('');
  $('#brandBig').innerHTML = t('brand_big').replace('{name}', esc(SHOP.name));
  $('#fAddr').textContent = SHOP.address; $('#fPhone').textContent = SHOP.phone;
}

/* ================= КАТАЛОГ И ПОИСК ================= */
const F = { cat: 'all', q: '', priced: false, isNew: false, sort: 'def' };
// каждое слово запроса должно найтись в товаре или в одном и том же его варианте;
// артикул совпадает только целиком: «pr-154» или «154», но не «15»
function inVariant(v, w) { return v._s.indexOf(w) !== -1 || v._c === w || v._c === 'pr-' + w; }
function matchVariant(p, words) {
  let best = -1, bestScore = -1;
  p.v.forEach((v, i) => { let score = 0; for (const w of words) { if (inVariant(v, w)) score++; else if (p._s.indexOf(w) === -1) return; } if (score > bestScore) { best = i; bestScore = score; } });
  return { i: best, score: bestScore };
}
function find(q, cat) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  return P.filter(p => { if (cat && cat !== 'all' && p.cat !== cat) return false; if (!words.length) return true;
    const m = matchVariant(p, words); if (m.i < 0) return false; if (m.score > 0) chosen[p.id] = m.i; return true; });   // сразу показываем совпавший вариант
}
function byPrice(dir) { return (a, b) => { const x = minPrice(a), y = minPrice(b); if (x == null && y == null) return a._i - b._i; if (x == null) return 1; if (y == null) return -1; return dir * (x - y) || a._i - b._i; }; }
let lastList = [];
function renderCatalog() {
  const list = find(F.q, F.cat).filter(p => (!F.priced || minPrice(p) != null) && (!F.isNew || NEW.has(p.id)));
  list.sort({ def: (a, b) => a._i - b._i, new: (a, b) => b._n - a._n || a._i - b._i, asc: byPrice(1), desc: byPrice(-1) }[F.sort] || ((a, b) => a._i - b._i));
  $('#chips').innerHTML = ['all', ...CATS_USED].map(c => `<button class="chip ${F.cat === c ? 'on' : ''}" data-c="${esc(c)}" aria-pressed="${F.cat === c}">${esc(c === 'all' ? t('all') : catName(c))}<small>${c === 'all' ? P.length : countIn(c)}</small></button>`).join('');
  $('#catTitle').textContent = F.isNew ? t('nav_new') : F.cat !== 'all' ? catName(F.cat) : t('nav_catalog');
  $('#count').textContent = t('found') + ': ' + itemsTxt(list.length);
  $('#grid').innerHTML = list.length ? list.map(card).join('') : `<div class="empty">${esc(t('none'))}</div>`;
  if (document.activeElement !== $('#q')) $('#q').value = F.q;
  $('#sort').value = F.sort; $('#fPriced').checked = F.priced; $('#fNew').checked = F.isNew;
  lastList = list; bindTilt();
}
$('#chips').onclick = e => { const b = e.target.closest('.chip'); if (b) { F.cat = b.dataset.c; renderCatalog(); } };
$('#q').oninput = e => { F.q = e.target.value; renderCatalog(); };
$('#sort').onchange = e => { F.sort = e.target.value; renderCatalog(); };
$('#fPriced').onchange = e => { F.priced = e.target.checked; renderCatalog(); };
$('#fNew').onchange = e => { F.isNew = e.target.checked; renderCatalog(); };
$('#fReset').onclick = () => { Object.assign(F, { cat: 'all', q: '', priced: false, isNew: false, sort: 'def' }); renderCatalog(); };

/* ================= СТРАНИЦА ТОВАРА ================= */
let curProd = null, qty = 1;
function renderProduct(id) {
  const p = byId[id]; if (!p) { location.replace('#catalog'); return; }
  if (curProd !== p) { curProd = p; qty = 1; $('#pvImg').removeAttribute('src'); }
  $('#pCrumbs').innerHTML = `<a href="#home">${esc(t('nav_home'))}</a> / <a href="#catalog" data-cat="${esc(p.cat)}">${esc(catName(p.cat))}</a> / <span>${esc(p.name)}</span>`;
  $('#pBrand').textContent = [p.brand, catName(p.cat)].filter(Boolean).join(' · ');
  $('#pName').textContent = p.name; $('#pDesc').textContent = p.note || ''; $('#pDesc').hidden = !p.note;
  $('#pVarWrap').hidden = p.v.length < 2; $('#qV').textContent = qty;
  renderProductVariant();
  const rel = P.filter(x => x !== p && x.cat === p.cat).slice(0, 4);
  $('#related').innerHTML = rel.map(card).join(''); $('#related').closest('.sec').hidden = !rel.length;
  document.title = title(p) + ' — ' + SHOP.name; bindTilt();
}
function renderProductVariant() {
  const p = curProd, i = cur(p), v = p.v[i], ask = priceOf(p, v) == null;
  swapImg($('#pvImg'), imgOf(v)); $('#pvImg').alt = label(p, v);
  $('#pPrice').textContent = priceText(p, v); $('#pPrice').classList.toggle('ask', ask);
  $('#pCode').textContent = t('art') + ' ' + v.code;
  $('#pVars').innerHTML = varsHtml(p, i, true);
  // миниатюры — по одной на каждую разную картинку вариантов
  const seen = new Set(), th = []; p.v.forEach((x, j) => { if (!seen.has(x.img)) { seen.add(x.img); th.push(j); } });
  $('#thumbs').innerHTML = th.length > 1 ? th.map(j => `<button type="button" data-pid="${esc(p.id)}" data-vi="${j}" class="${p.v[j].img === v.img ? 'on' : ''}" aria-label="${esc(p.v[j].name || p.v[j].code)}"><img src="${esc(imgOf(p.v[j]))}" alt="" loading="lazy"></button>`).join('') : '';
  const rows = [];
  if (p.brand) rows.push(['sp_brand', p.brand]);
  rows.push(['sp_cat', catName(p.cat)], ['sp_code', v.code]);
  if (v.name) rows.push(['sp_var', v.name]);
  if (p.v.length > 1) rows.push(['sp_vars', String(p.v.length)]);
  $('#pSpecs').innerHTML = rows.map(r => `<tr><td>${esc(t(r[0]))}</td><td>${esc(r[1])}</td></tr>`).join('');
  $('#pAdd').setAttribute('aria-label', t('add') + ': ' + label(p, v));
}
$('#qM').onclick = () => { qty = Math.max(1, qty - 1); $('#qV').textContent = qty; };
$('#qP').onclick = () => { qty = Math.min(99, qty + 1); $('#qV').textContent = qty; };
$('#pAdd').onclick = e => { const p = curProd; addCart(p.v[cur(p)].code, qty, e.currentTarget); };
$('#pBuy').onclick = () => { const p = curProd; addCart(p.v[cur(p)].code, qty, null, true); location.hash = 'cart'; };

/* ================= КОРЗИНА И ЗАКАЗ В TELEGRAM ================= */
// хранится в браузере покупателя: { артикул варианта: количество } — тот же формат и ключ, что у прежнего сайта
let cart = (() => { const c = store.get('cart', {}), out = {}; if (c && typeof c === 'object' && !Array.isArray(c)) Object.keys(c).forEach(code => { const q = Math.floor(c[code]); if (byCode[code] && q > 0) out[code] = Math.min(q, 99); }); return out; })();
const tg = String(SHOP.telegram || '').trim().replace(/^@/, '');
const tgReady = /^[A-Za-z0-9_]{5,32}$/.test(tg);
const cartLines = () => Object.keys(cart).map(code => ({ p: byCode[code].p, v: byCode[code].v, q: cart[code] }));
const lineSum = l => { const pr = priceOf(l.p, l.v); return pr == null ? null : pr * l.q; };
const sumText = (l, lang = S.lang) => { const s = lineSum(l); return s == null ? tl(lang, 'on_request') : fromOf(l.p, l.v) ? fromFmt(money(s, lang), lang) : money(s, lang); };
function cartTotal(ls) { const r = { sum: 0, known: 0, unknown: 0, from: false }; ls.forEach(l => { const s = lineSum(l); if (s == null) { r.unknown++; return; } r.known++; r.sum += s; if (fromOf(l.p, l.v)) r.from = true; }); return r; }
function totalText(r, lang = S.lang) { if (!r.known) return tl(lang, 'total_unknown'); const m = money(r.sum, lang); return (r.from ? fromFmt(m, lang) : m) + (r.unknown ? tl(lang, 'plus_unknown') : ''); }
// текст заказа всегда по-русски: его читает менеджер
function orderText() {
  const ls = cartLines(), out = ['Здравствуйте! Хочу оформить заказ на сайте ' + SHOP.name + ':', ''];
  ls.forEach((l, i) => out.push((i + 1) + '. ' + label(l.p, l.v) + ' (арт. ' + l.v.code + ') × ' + l.q + (lineSum(l) == null ? '' : ' — ' + sumText(l, 'ru'))));
  const r = cartTotal(ls); out.push('');
  if (r.known) out.push('Итого: ' + totalText(r, 'ru'));
  if (r.unknown) out.push(r.known ? 'Подскажите, пожалуйста, цену остальных товаров и наличие.' : 'Подскажите, пожалуйста, цену и наличие.');
  const note = $('#cNote').value.trim(); if (note) out.push('Комментарий: ' + note);
  return out.join('\n');
}
// «Оформить» — обычная ссылка с актуальным текстом: её не блокируют ни защита от всплывающих окон, ни встроенные браузеры приложений
function updateOrderLink() { if (tgReady) $('#cartOrder').href = 'https://t.me/' + tg + '?text=' + encodeURIComponent(orderText()); }
function updateBadge() { const n = Object.values(cart).reduce((a, q) => a + q, 0), b = $('#cartN'); b.textContent = n || ''; b.dataset.n = n; }
function saveCart() { store.set('cart', cart); updateBadge(); if (curView === 'cart') renderCart(); else updateOrderLink(); }
function addCart(code, q = 1, from = null, silent = false) {
  const r = byCode[code]; if (!r) return; cart[code] = Math.min(99, (cart[code] || 0) + q); saveCart();
  if (from && !S.rm) fly(from); else bumpCart(); if (!silent) toast(t('added') + ': ' + label(r.p, r.v));
}
function renderCart() {
  const ls = cartLines(); $('#cartFull').hidden = !ls.length; $('#cartEmpty').hidden = !!ls.length; if (!ls.length) return;
  $('#cartLines').innerHTML = ls.map(l => { const href = '#product-' + esc(l.p.id), code = esc(l.v.code);
    return `<div class="line"><a href="${href}" data-pick="${code}"><img src="${esc(imgOf(l.v))}" alt=""></a><div><h3><a href="${href}" data-pick="${code}">${esc(title(l.p))}</a></h3><small>${l.v.name ? esc(l.v.name) + ' · ' : ''}<span class="code">${esc(t('art'))} ${code}</span></small>` +
      `<div class="ctl2"><div class="qty"><button data-code="${code}" data-d="-1" aria-label="−"><svg class="i"><use href="#i-minus"/></svg></button><span>${l.q}</span><button data-code="${code}" data-d="1" aria-label="+"><svg class="i"><use href="#i-plus"/></svg></button></div></div></div>` +
      `<div class="r"><b>${esc(sumText(l))}</b><button class="ib" data-rm="${code}" aria-label="${esc(t('remove'))}" title="${esc(t('remove'))}"><svg class="i"><use href="#i-trash"/></svg></button></div></div>`; }).join('');
  const r = cartTotal(ls), n = ls.reduce((s, l) => s + l.q, 0);
  $('#sumRows').innerHTML = `<div class="rw"><span>${esc(t('cart_items'))}</span><b>${n} ${esc(t('pcs'))}</b></div><div class="rw tot"><span>${esc(t('total'))}</span><span>${esc(totalText(r))}</span></div>` + (r.unknown ? `<p class="unk">${esc(r.known ? t('unk_some') : t('unk_all'))}</p>` : '');
  updateOrderLink();
}
$('#cartLines').onclick = e => {
  const q = e.target.closest('[data-d]'), rm = e.target.closest('[data-rm]');
  if (q) { const c = q.dataset.code, nq = (cart[c] || 0) + +q.dataset.d; if (nq > 0) cart[c] = Math.min(99, nq); else delete cart[c]; saveCart(); }
  if (rm) { delete cart[rm.dataset.rm]; saveCart(); toast(t('removed')); }
};
$('#cartClear').onclick = () => { cart = {}; saveCart(); toast(t('cleared')); };
$('#cNote').oninput = updateOrderLink;
$('#cartOrder').onclick = e => {
  if (!tgReady) { e.preventDefault(); return; }
  updateOrderLink();
  // копия текста в буфер — на случай, если приложение Telegram не подставит его само
  try { navigator.clipboard.writeText(orderText()).then(() => { $('#cartHint').textContent = t('copied'); }, () => {}); } catch (err) { /* ссылка всё равно откроется */ }
};

/* ================= МАРШРУТЫ ================= */
let curView = '';
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home'; let v = 'home';
  if (h === 'catalog') v = 'catalog'; else if (h === 'new') { v = 'catalog'; F.isNew = true; } else if (h.startsWith('product-')) v = 'product'; else if (h === 'cart') v = 'cart';
  if (v !== curView) { $$('.view').forEach(s => { s.hidden = s.id !== 'v-' + v; }); if (curView && h !== 'how' && h !== 'smart-home') scrollTo({ top: 0, behavior: 'instant' }); curView = v; }
  $$('#links a').forEach(a => a.classList.toggle('on', a.dataset.r === (h === 'new' ? 'new' : h === 'how' ? 'how' : v)));
  if (v !== 'product') document.title = SHOP.name + ' — ' + t('foot_p');
  if (v === 'catalog') renderCatalog(); if (v === 'product') renderProduct(h.slice(8)); if (v === 'cart') renderCart();
  if (h === 'how' || h === 'smart-home') requestAnimationFrame(() => document.getElementById(h).scrollIntoView({ behavior: S.rm ? 'auto' : 'smooth' }));
  $('#drawer').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); bindTilt(); reveal();
}
addEventListener('hashchange', () => { if (location.hash !== '#new') F.isNew = false; route(); });
document.addEventListener('click', e => {
  const pick = e.target.closest('[data-pick]'); if (pick) { const r = byCode[pick.dataset.pick]; if (r) chosen[r.p.id] = r.i; }
  const a = e.target.closest('[data-cat]');
  if (a && a.dataset.cat) { F.cat = a.dataset.cat; F.isNew = false; F.q = ''; if (location.hash === '#catalog') { e.preventDefault(); renderCatalog(); scrollTo({ top: 0 }); } }
  const vb = e.target.closest('[data-vi]'); if (vb) { e.preventDefault(); choose(byId[vb.dataset.pid], +vb.dataset.vi); }
  const ad = e.target.closest('[data-add]'); if (ad) { e.preventDefault(); const p = byId[ad.dataset.add]; if (p) addCart(p.v[cur(p)].code, 1, ad); }
});
document.addEventListener('change', e => { if (e.target.matches('.vsel')) choose(byId[e.target.dataset.pid], +e.target.value); });
$('#featAdd').onclick = e => { const p = FEAT; if (p) addCart(p.v[cur(p)].code, 1, e.currentTarget); };

/* ================= ПОИСК (оверлей) ================= */
function openSearch() { $('#search').classList.add('open'); $('#sq').value = ''; renderS(); setTimeout(() => $('#sq').focus(), 50); }
function closeSearch() { $('#search').classList.remove('open'); }
function renderS() {
  const q = $('#sq').value.trim();
  const r = (q ? find(q) : P.filter(p => NEW.has(p.id)).sort((a, b) => b._n - a._n)).slice(0, 8);
  $('#sRes').innerHTML = r.length ? r.map(p => { const v = p.v[cur(p)]; return `<a href="#product-${esc(p.id)}"><img src="${esc(imgOf(v))}" alt=""><span>${esc(title(p))}<small>${esc(v.name || catName(p.cat))} · ${esc(v.code)}</small></span><b>${esc(priceText(p, v))}</b></a>`; }).join('') : `<div class="empty">${esc(t('none'))}</div>`;
}
$('#bSearch').onclick = openSearch; $('#sClose').onclick = closeSearch; $('#sq').oninput = renderS;
$('#sq').onkeydown = e => { if (e.key === 'Enter') { F.q = $('#sq').value.trim(); F.cat = 'all'; closeSearch(); if (location.hash === '#catalog') renderCatalog(); else location.hash = 'catalog'; } };
$('#sRes').onclick = e => { if (e.target.closest('a')) closeSearch(); };
addEventListener('keydown', e => { if (e.key === 'Escape') { closeSearch(); HERO.select && HERO.select(null); } if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });

/* ================= ПРОЧЕЕ ================= */
function toast(msg) { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = '<svg class="i"><use href="#i-check"/></svg><span></span>'; d.querySelector('span').textContent = msg; $('#toasts').appendChild(d); setTimeout(() => { d.style.transition = 'opacity .3s'; d.style.opacity = 0; setTimeout(() => d.remove(), 300); }, 2400); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); }
function bumpCart() { const b = $('#cartN'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
function fly(el) {
  const a = el.getBoundingClientRect(), b = $('#cartBtn').getBoundingClientRect(); const d = document.createElement('div'); d.className = 'fly'; document.body.appendChild(d);
  const x0 = a.left + a.width / 2 - 11, y0 = a.top + a.height / 2 - 11, x1 = b.left + b.width / 2 - 11, y1 = b.top + b.height / 2 - 11;
  d.style.left = d.style.top = '0';
  const an = d.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 120}px) scale(1.2)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) scale(.4)`, opacity: .6 }], { duration: 750, easing: 'cubic-bezier(.5,0,.5,1)' });
  an.onfinish = () => { d.remove(); bumpCart(); };
}
function applyI18n() {
  document.documentElement.lang = S.lang;
  $$('[data-i]').forEach(e => { e.textContent = t(e.dataset.i); });
  $$('[data-ip]').forEach(e => { e.placeholder = t(e.dataset.ip); });
  $$('[data-ia]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.ia)); if (e.matches('button,a')) e.title = t(e.dataset.ia); });
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === S.lang));
  $$('.shopName').forEach(e => { e.textContent = SHOP.name; });
  $('#lmsg').textContent = t('loading');
  $('#cartHint').textContent = tgReady ? t('order_hint') : t('no_tg');
  renderStatic(); route();
  HERO.renderSel && HERO.renderSel(); ROOM.renderR && ROOM.renderR(); ROOM.showBubble && ROOM.showBubble();
}
$$('.lang button').forEach(b => { b.onclick = () => { S.lang = b.dataset.l; store.set('lang', S.lang); applyI18n(); }; });
$('#burger').onclick = () => { const o = $('#drawer').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); };
$('#railL').onclick = () => $('#rail').scrollBy({ left: -300, behavior: 'smooth' }); $('#railR').onclick = () => $('#rail').scrollBy({ left: 300, behavior: 'smooth' });
$('#rail').onkeydown = e => { if (e.key === 'ArrowLeft') $('#railL').click(); if (e.key === 'ArrowRight') $('#railR').click(); };
function setRM(v) { S.rm = v; document.documentElement.classList.toggle('rm', v); $('#rmT').checked = v; }
$('#rmT').onchange = e => { setRM(e.target.checked); store.set('rm', S.rm); };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
function reveal() { $$('.reveal:not(.in)').forEach(el => io.observe(el)); }
function bindTilt() {
  if (isMob || S.rm) return;
  $$('.tilt:not([data-tb])').forEach(c => { c.dataset.tb = 1;
    c.addEventListener('mousemove', e => { if (S.rm) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`; });
    c.addEventListener('mouseleave', () => { c.style.transform = ''; }); });
}
document.addEventListener('mousemove', e => {
  if (isMob || S.rm) return; const m = e.target.closest('.mag');
  $$('.mag[data-m]').forEach(x => { if (x !== m) { x.style.transform = ''; delete x.dataset.m; } }); if (!m) return;
  const r = m.getBoundingClientRect(); m.dataset.m = 1; m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .25}px)`;
});
// ссылки «Написать в Telegram»
if (tgReady) $$('[data-tg]').forEach(a => { a.href = 'https://t.me/' + tg; a.target = '_blank'; a.rel = 'noopener'; });
else $('#cartOrder').setAttribute('aria-disabled', 'true');

/* ================= ЗАПУСК ================= */
function progBar(p) { $('#lbar').style.width = p + '%'; }
function boot() {
  setRM(S.rm); progBar(20); updateBadge();
  if (has3D) {
    try { initHero(); progBar(70); } catch (err) { console.error(err); }
    const rio = new IntersectionObserver(es => { if (es[0].isIntersecting) { rio.disconnect(); try { initRoom(); ROOM.setMode('day'); } catch (err) { console.error(err); } } }, { rootMargin: '400px' });
    rio.observe($('#roomCv'));
  } else {
    // без WebGL: короткий первый экран без 3D, комнату прячем
    $('#hero').style.height = 'auto'; $('#hero .stick').style.position = 'relative';
    $('#heroCv').replaceWith(Object.assign(document.createElement('div'), { style: 'position:absolute;inset:0;background:radial-gradient(circle at 70% 40%,#bfe8d6,transparent 60%)' }));
    $$('.prog,.ctl,.hint').forEach(e => { e.hidden = true; });
    $('#smart-home').hidden = true;
  }
  progBar(100); applyI18n(); setTimeout(() => $('#loader').classList.add('done'), 250);
}
boot();
})();
