/* GREEN LINE — откуда берутся товары.
 * Основной источник — база Supabase (её правят в админке /admin/). Если база не ответила за 6 секунд
 * или недоступна (бесплатный проект «уснул», нет связи), сайт берёт товары из assets/products.js —
 * поэтому этот файл оставляем как запасной вариант (он может отставать от базы).
 * После загрузки данных подключает assets/gl.js (каталог, корзина) и assets/gl3d.js (3D).
 * Версии файлов (?v=…) — здесь, в V: после правок gl.js / gl3d.js / products.js увеличьте нужную цифру. */
(function () {
'use strict';
const DB = {
  url: 'https://qkzeocdzpvdxusicmcwb.supabase.co',
  key: 'sb_publishable_iKBH32RV3SiVrGjqP2Sf1Q_sxG6DHKr'   // публичный ключ (только чтение витрины и отправка заказов — так настроена база)
};
const V = { products: 8, gl: 7, gl3d: 2 };
const base = document.currentScript.src;
window.GL_DB = DB;   // gl.js записывает в базу оформленные заказы

const load = (src, module) => new Promise((ok, fail) => {
  const s = document.createElement('script');
  if (module) s.type = 'module';
  s.src = new URL(src, base).href; s.onload = ok; s.onerror = fail;
  document.head.appendChild(s);
});

const fallback = load('products.js?v=' + V.products);   // грузится сразу и параллельно — на случай, если база не ответит
const ctl = 'AbortController' in window ? new AbortController() : null;
const timer = setTimeout(() => ctl && ctl.abort(), 6000);
const get = path => fetch(DB.url + '/rest/v1/' + path, { headers: { apikey: DB.key }, signal: ctl && ctl.signal })
  .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });

Promise.all([
  get('products?select=id,brand,name,cat,note,price,price_from,v,is_new&order=sort.asc,id.asc'),
  get('settings?select=key,value'),
  fallback.catch(() => null)
]).then(([rows, settings]) => {
  clearTimeout(timer);
  if (!Array.isArray(rows) || !rows.length) throw new Error('пустая база');
  window.PRISMA_PRODUCTS = rows.map(r => ({
    id: r.id, brand: r.brand, name: r.name, cat: r.cat, note: r.note, price: r.price, from: r.price_from,
    v: r.v, isNew: !!r.is_new
  }));
  const st = {}; (settings || []).forEach(x => { st[x.key] = x.value; });
  if (Array.isArray(st.categories) && st.categories.length) window.PRISMA_CATEGORIES = st.categories;
  if (st.shop && typeof st.shop === 'object') window.GL_SHOP = st.shop;
  window.GL_SOURCE = 'db';
}).catch(err => {
  clearTimeout(timer);
  console.warn('GREEN LINE: база недоступна, товары из assets/products.js —', err && err.message);
  window.GL_SOURCE = 'file';
  return fallback;
}).then(() => load('gl.js?v=' + V.gl))
  .then(() => load('gl3d.js?v=' + V.gl3d, true).catch(() => { if (window.GL) window.GL.no3D(); }))
  .catch(err => console.error('GREEN LINE: не загрузился gl.js', err));
})();
