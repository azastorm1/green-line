/* GREEN LINE — сайт магазина: 3D-витрина, каталог, страница товара, корзина и заказ в Telegram.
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
  newCount: 12                          // сколько последних товаров (по номеру артикула) считать новинками, если отметок «Новинка» нет
};
// если товары пришли из базы (assets/data.js), настройки из админки важнее значений выше
if (window.GL_SHOP) ['featured', 'station', 'telegram', 'address', 'phone'].forEach(k => { const v = window.GL_SHOP[k]; if (typeof v === 'string' && v.trim()) SHOP[k] = v.trim(); });
const MAX_CHIPS = 4;   // у товаров с бо́льшим числом вариантов в карточке — выпадающий список
const IMG = document.currentScript ? new URL('img/p/', document.currentScript.src).href : 'assets/img/p/';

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
room_hint:'Нажмите на устройство · тяните для обзора', smart_note:'Комната — для примера: Станции Яндекс есть в каталоге, а мебель, лампы и телевизор здесь для атмосферы.',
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
credits_mod:'изменены: сжаты, перекрашены, убраны логотипы, заменены экраны, добавлена анимация', img_note:'Изображения — 3D-визуализации: форма и цвет показаны приблизительно. Характеристики и цену уточняйте у менеджера.',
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
room_hint:'Qurilmani bosing · ko‘rish uchun torting', smart_note:'Xona — namuna uchun: Yandex Stansiyalari katalogda bor, mebel, chiroqlar va televizor esa muhit uchun.',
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
credits_mod:'o‘zgartirilgan: siqilgan, qayta bo‘yalgan, logotiplar olib tashlangan, ekranlar almashtirilgan, animatsiya qo‘shilgan', img_note:'Rasmlar — 3D vizualizatsiya: shakli va rangi taxminiy ko‘rsatilgan. Xususiyatlar va narxni menejerdan aniqlang.',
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
room_hint:'Tap a device · drag to look around', smart_note:'The room is just an example: Yandex Stations are in the catalog, the furniture, lamps and TV are here for atmosphere.',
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
credits_mod:'modified: compressed, recoloured, logos removed, screens replaced, animation added', img_note:'Images are 3D renders: shape and colour are approximate. Check specifications and prices with a manager.',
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
// новинки — отмеченные в админке; если отметок нет (товары из products.js) — товары с самыми большими номерами артикула
const NEW = P.some(p => typeof p.isNew === 'boolean')
  ? new Set(P.filter(p => p.isNew).map(p => p.id))
  : new Set(P.slice().sort((a, b) => b._n - a._n).slice(0, SHOP.newCount).map(p => p.id));
const countIn = c => P.filter(p => p.cat === c).length;

const priceOf = (p, v) => v.price != null ? v.price : p.price;
const fromOf = (p, v) => v.price != null ? !!v.from : !!p.from;
const minPrice = p => p.v.reduce((m, v) => { const x = priceOf(p, v); return x != null && (m == null || x < m) ? x : m; }, null);
const money = (n, l = S.lang) => Number(n).toLocaleString('ru-RU') + '\u00a0' + tl(l, 'sum');
const fromFmt = (s, l = S.lang) => tl(l, 'from_fmt').replace('{x}', s);
const priceText = (p, v, l = S.lang) => { const pr = priceOf(p, v); return pr == null ? tl(l, 'on_request') : fromOf(p, v) ? fromFmt(money(pr, l), l) : money(pr, l); };
const label = (p, v) => (p.brand ? p.brand + ' ' : '') + p.name + (v && v.name ? ', ' + v.name : '');
const title = p => (p.brand ? p.brand + ' ' : '') + p.name;
const imgOf = v => /^https?:\/\//.test(v.img) ? v.img : IMG + v.img + '.webp';
const catName = (c, l = S.lang) => l === 'ru' ? c : ((CAT_T[c] || {})[l] || c);
const cur = p => { const i = chosen[p.id] | 0; return p.v[i] ? i : 0; };

/* ================= 3D ================= */
// витрина первого экрана и комната «Станция с Алисой» — в assets/gl3d.js (модуль, three.js 0.187, реалистичные модели);
// здесь — только данные для них и связь с ними (window.GL ниже)
const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
// категории четырёх «остановок» при прокрутке (сцены 1–4 с текстом) — в том же порядке, что первые вещи на витрине в gl3d.js
const HERO_CATS = ['Чехлы и стёкла', 'Наушники', 'Колонки', 'Зарядки и кабели'];
const HERO = {};
// комната: Станция из каталога и режимы света (кнопки под комнатой; сам свет — в gl3d.js, в том же порядке)
const STATION = byId[SHOP.station] || P.find(p => /яндекс/i.test(p.brand || '')) || null;
const ROOM = { mode: 'day' };
const MODE_KEYS = ['day', 'eve', 'cinema', 'em', 'off'];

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
  $$('#stages .stage').forEach(el => { const s = +el.dataset.s; if (s < 1 || s > 4) return; const c = HERO_CATS[s - 1];
    el.querySelector('.hs-name').textContent = catName(c); el.querySelector('.hs-count').textContent = itemsTxt(countIn(c)); el.querySelector('.hs-go').dataset.cat = c; });
  $('#s5p').textContent = t('s5_p').replace('{n}', itemsTxt(P.length));
  renderFeat();
  $('#rail').innerHTML = P.filter(p => NEW.has(p.id)).sort((a, b) => b._n - a._n).map(card).join('');
  $('#modes').innerHTML = MODE_KEYS.map(m => `<button data-m="${m}" class="${(ROOM.mode || 'day') === m ? 'on' : ''}">${esc(t('m_' + m))}</button>`).join('');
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
// номер заказа (GL-…): один на текущее содержимое корзины; при изменении корзины — новый
const DBX = window.GL_DB && window.GL_DB.url ? window.GL_DB : null;
let orderNum = null; const sentNums = new Set();
const curNum = () => orderNum || (orderNum = 'GL-' + Date.now().toString(36).slice(-5).toUpperCase() + Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, '0'));
// текст заказа всегда по-русски: его читает менеджер
function orderText() {
  const ls = cartLines(), out = ['Здравствуйте! Хочу оформить заказ' + (DBX ? ' №' + curNum() : '') + ' на сайте ' + SHOP.name + ':', ''];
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
function saveCart() { orderNum = null; store.set('cart', cart); updateBadge(); if (curView === 'cart') renderCart(); else updateOrderLink(); }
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
  saveOrder();
  // копия текста в буфер — на случай, если приложение Telegram не подставит его само
  try { navigator.clipboard.writeText(orderText()).then(() => { $('#cartHint').textContent = t('copied'); }, () => {}); } catch (err) { /* ссылка всё равно откроется */ }
};

// заказ — в базу (видно в админке как «оформлен на сайте»); не ждём ответа, чтобы не задерживать переход в Telegram
function saveOrder() {
  if (!DBX) return; const num = curNum(); if (sentNums.has(num)) return; sentNums.add(num);
  const ls = cartLines(); if (!ls.length) return; const r = cartTotal(ls);
  const body = { num, lang: S.lang, comment: $('#cNote').value.trim().slice(0, 1000), total: r.known ? r.sum : null, unpriced: r.unknown > 0,
    items: ls.slice(0, 60).map(l => ({ code: l.v.code, id: l.p.id, name: label(l.p, l.v), qty: l.q, price: priceOf(l.p, l.v), from: fromOf(l.p, l.v) })) };
  try {
    fetch(DBX.url + '/rest/v1/orders', { method: 'POST', keepalive: true,
      headers: { apikey: DBX.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(body) }).catch(() => {});
  } catch (e) { /* заказ всё равно уйдёт сообщением в Telegram */ }
}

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
// без 3D: короткий первый экран с картинкой-подсветкой вместо витрины
function heroFallback() {
  if (!$('#heroCv')) return;
  $('#hero').style.height = 'auto'; $('#hero .stick').style.position = 'relative';
  $('#heroCv').replaceWith(Object.assign(document.createElement('div'), { style: 'position:absolute;inset:0;background:radial-gradient(circle at 70% 40%,#bfe8d6,transparent 60%)' }));
  $$('.prog,.ctl,.hint').forEach(e => { e.hidden = true; });
  $$('#stages .stage').forEach(el => el.classList.toggle('out', el.dataset.s !== '0'));
  HERO.select = null; $('#selPanel').classList.add('out');
}
// 3D совсем не запустилось (нет WebGL или не загрузился модуль): короткий первый экран, комнату прячем
function no3D() { heroFallback(); $('#smart-home').hidden = true; }
// всё, что нужно 3D-модулю (assets/gl3d.js)
window.GL = { SHOP, S, t, $, $$, isMob, esc, catName, itemsTxt, countIn, title, priceText, cur, addCart, STATION, HERO, ROOM, heroFallback, no3D, webgl };
function boot() {
  setRM(S.rm); progBar(20); updateBadge();
  if (!webgl) no3D();   // витрину и комнату запускает assets/gl3d.js; если он не загрузится — тоже no3D()
  progBar(100); applyI18n(); setTimeout(() => $('#loader').classList.add('done'), 250);
}
boot();
})();
