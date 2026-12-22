// SQL для первого заполнения базы из assets/products.js: товары, порядок, новинки, настройки витрины.
// node tools/db/seed-sql.mjs > seed.sql   (потом выполнить в SQL Editor; существующие товары с теми же id перезапишутся)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('../../', import.meta.url);
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('assets/products.js', root), 'utf8'), ctx);
const P = ctx.window.PRISMA_PRODUCTS, C = ctx.window.PRISMA_CATEGORIES;
// SHOP из gl.js — те же значения по умолчанию
const gl = readFileSync(new URL('assets/gl.js', root), 'utf8');
const pick = k => (new RegExp(k + ":\\s*'([^']*)'").exec(gl) || [])[1] || '';
const newCount = +((/newCount:\s*(\d+)/.exec(gl) || [])[1] || 12);
// новинки — как в gl.js: товары с самыми большими номерами артикула
const num = p => Math.max(0, ...p.v.map(v => +((/(\d+)/.exec(v.code) || [])[1] || 0)));
const NEW = new Set(P.slice().sort((a, b) => num(b) - num(a)).slice(0, newCount).map(p => p.id));
const rows = P.map((p, i) => ({
  id: p.id, brand: p.brand || '', name: p.name, cat: p.cat, note: p.note || '',
  price: p.price ?? null, price_from: !!p.from,
  v: p.v.map(v => { const o = { name: v.name ?? null, img: v.img, code: v.code, price: v.price ?? null }; if (v.from) o.from = true; return o; }),
  hidden: false, is_new: NEW.has(p.id), sort: (i + 1) * 10
}));
const shop = { featured: pick('featured'), station: pick('station'), telegram: pick('telegram'), address: pick('address'), phone: pick('phone') };
const J = s => '$j$' + JSON.stringify(s) + '$j$::jsonb';
console.log(`insert into public.products (id, brand, name, cat, note, price, price_from, v, hidden, is_new, sort)
select id, brand, name, cat, note, price, price_from, v, hidden, is_new, sort
from jsonb_to_recordset(${J(rows)}) as x(id text, brand text, name text, cat text, note text, price integer, price_from boolean, v jsonb, hidden boolean, is_new boolean, sort integer)
on conflict (id) do update set brand = excluded.brand, name = excluded.name, cat = excluded.cat, note = excluded.note, price = excluded.price,
  price_from = excluded.price_from, v = excluded.v, hidden = excluded.hidden, is_new = excluded.is_new, sort = excluded.sort;
insert into public.settings (key, value) values ('shop', ${J(shop)}), ('categories', ${J(C)})
on conflict (key) do update set value = excluded.value;
select 'ГОТОВО' as status, (select count(*) from public.products) as products;`);
