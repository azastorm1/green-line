/* GREEN LINE — админка: товары и цены, фото (фон убирается прямо в браузере), заказы, новинки и витрина, настройки.
 * Данные — в базе Supabase (схема и права — supabase/setup.sql). Сайт читает их через assets/data.js.
 * Вход — только паролем: учётная запись админа одна (ADMIN_EMAIL), права проверяет база (таблица admins).
 * Фон с фото убирает нейросеть U²-Net (u2netp.onnx, Apache-2.0) через onnxruntime-web (MIT) — без сервера. */
(function () {
'use strict';
const DB = {   // тот же проект и публичный ключ, что в assets/data.js
  url: 'https://qkzeocdzpvdxusicmcwb.supabase.co',
  key: 'sb_publishable_iKBH32RV3SiVrGjqP2Sf1Q_sxG6DHKr'
};
const ADMIN_EMAIL = 'admin@example.com';
const BUCKET = 'products';
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
const SITE_IMG = new URL('../assets/img/p/', location.href).href;
const STORE_PUB = DB.url + '/storage/v1/object/public/' + BUCKET + '/';

const sb = window.supabase.createClient(DB.url, DB.key, { auth: { storageKey: 'gl-auth', persistSession: true, autoRefreshToken: true } });

/* ---------- мелочи ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е');
const money = n => Number(n).toLocaleString('ru-RU') + '\u00a0сум';
const imgUrl = img => !img ? '' : /^https?:\/\//.test(img) ? img : SITE_IMG + img + '.webp';
const title = p => (p.brand ? p.brand + ' ' : '') + p.name;
let toastT = 0;
function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.className = 'on' + (bad ? ' bad' : ''); clearTimeout(toastT); toastT = setTimeout(() => { t.className = ''; }, bad ? 5000 : 2600); }
const fail = (what, e) => { console.error(what, e); toast(what + ': ' + (e && e.message ? e.message : e), true); };
function openModal(id) { $(id).hidden = false; document.body.style.overflow = 'hidden'; }
function closeModal(id) { $(id).hidden = true; if ($$('.modal').every(m => m.hidden)) document.body.style.overflow = ''; }
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModal('#' + m.id); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = $$('.modal').reverse().find(x => !x.hidden); if (m) closeModal('#' + m.id); } });

/* ---------- данные ---------- */
let products = [], shop = {}, cats = [], orders = [];
const byId = id => products.find(p => p.id === id);
const allCats = () => { const c = cats.slice(); products.forEach(p => { if (!c.includes(p.cat)) c.push(p.cat); }); return c; };
async function loadProducts() {
  const { data, error } = await sb.from('products').select('*').order('sort').order('id');
  if (error) throw error; products = data;
}
async function loadSettings() {
  const { data, error } = await sb.from('settings').select('key,value');
  if (error) throw error;
  const st = {}; data.forEach(r => { st[r.key] = r.value; });
  shop = st.shop || {}; cats = Array.isArray(st.categories) ? st.categories : [];
}
const saveSetting = (key, value) => sb.from('settings').upsert({ key, value });

/* ---------- вход ---------- */
async function isAdmin() { const { data, error } = await sb.rpc('is_admin'); return !error && data === true; }
function showLogin() { $('#app').hidden = true; $('#login').hidden = false; setTimeout(() => $('#pw').focus(), 50); }
$('#loginForm').onsubmit = async e => {
  e.preventDefault(); const btn = e.submitter || $('#loginForm button'); btn.disabled = true; $('#loginErr').textContent = '';
  const { error } = await sb.auth.signInWithPassword({ email: ADMIN_EMAIL, password: $('#pw').value });
  if (error) { btn.disabled = false; $('#loginErr').textContent = /invalid/i.test(error.message) ? 'Неверный пароль' : 'Не удалось войти: ' + error.message; return; }
  if (!await isAdmin()) { await sb.auth.signOut(); btn.disabled = false; $('#loginErr').textContent = 'У этой учётной записи нет прав админа'; return; }
  $('#pw').value = ''; btn.disabled = false; start();
};
let started = false, ordersTimer = 0;
async function start() {
  $('#login').hidden = true; $('#app').hidden = false;
  if (started) return; started = true;
  try { await Promise.all([loadProducts(), loadSettings()]); } catch (e) { return fail('Не загрузились товары', e); }
  renderProducts(); fillShow(); fillSettings();
  loadOrders(); ordersTimer = setInterval(() => loadOrders(), 60000);
}
(async () => {
  const { data } = await sb.auth.getSession();
  if (data.session && await isAdmin()) start(); else showLogin();
})();

/* ---------- вкладки ---------- */
$('#tabs').onclick = e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  $$('#tabs button').forEach(x => x.classList.toggle('on', x === b));
  $$('.tab').forEach(t => { t.hidden = t.id !== 't-' + b.dataset.tab; });
  if (b.dataset.tab === 'orders') loadOrders();
  if (b.dataset.tab === 'show') fillShow();
  scrollTo({ top: 0 });
};

/* ================= ТОВАРЫ ================= */
function fillCatSelects() {
  const c = allCats();
  const f = $('#fCat'), fv = f.value;
  f.innerHTML = '<option value="">Все категории</option>' + c.map(x => `<option>${esc(x)}</option>`).join('');
  f.value = c.includes(fv) ? fv : '';
}
function renderProducts() {
  fillCatSelects();
  const q = norm($('#q').value.trim()), cat = $('#fCat').value, onlyHidden = $('#fHidden').checked;
  const words = q.split(/\s+/).filter(Boolean);
  const list = products.filter(p => {
    if (cat && p.cat !== cat) return false;
    if (onlyHidden && !p.hidden) return false;
    if (!words.length) return true;
    const s = norm([p.brand, p.name, p.note, p.cat, p.id, ...p.v.map(v => v.name + ' ' + v.code)].join(' '));
    return words.every(w => s.includes(w));
  });
  $('#pCount').textContent = `Показано ${list.length} из ${products.length}` + (products.some(p => p.hidden) ? ` · скрытых: ${products.filter(p => p.hidden).length}` : '');
  $('#plist').innerHTML = list.map(p => {
    const prices = p.v.map(v => v.price != null ? v.price : p.price).filter(x => x != null);
    const pr = prices.length ? (prices.length < p.v.length || p.price_from || p.v.some(v => v.from) ? 'от ' : '') + money(Math.min(...prices)) : 'цена по запросу';
    return `<button class="pi${p.hidden ? ' hidden-p' : ''}" data-id="${esc(p.id)}"><img src="${esc(imgUrl(p.v[0] && p.v[0].img))}" alt="" loading="lazy">` +
      `<span><b>${esc(title(p))}</b><span class="m">${esc(p.cat)} · ${p.v.length} ${p.v.length === 1 ? 'вариант' : p.v.length < 5 ? 'варианта' : 'вариантов'} · ${esc(pr)}</span><br>` +
      `${p.is_new ? '<span class="tag new">Новинка</span>' : ''}${p.hidden ? '<span class="tag hid">Скрыт</span>' : ''}</span></button>`;
  }).join('') || '<p class="muted">Ничего не найдено.</p>';
}
$('#q').oninput = renderProducts; $('#fCat').onchange = renderProducts; $('#fHidden').onchange = renderProducts;
$('#plist').onclick = e => { const b = e.target.closest('[data-id]'); if (b) openEditor(byId(b.dataset.id)); };
$('#addProduct').onclick = () => openEditor(null);

/* ---------- карточка товара ---------- */
let cur = null;   // { isNew, origId, oldImgs, vars: [{ name, img, code, price, from, pending: { blob, url } }] }
const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
const slug = s => norm(s).split('').map(c => TR[c] != null ? TR[c] : c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'tovar';
const parsePrice = s => { s = String(s || '').replace(/[\s\u00a0]/g, ''); if (!s) return null; return /^\d{1,10}$/.test(s) ? +s : NaN; };
const fmtPrice = n => n == null ? '' : String(n);

function openEditor(p) {
  const isNew = !p;
  cur = { isNew, origId: p ? p.id : null, oldImgs: p ? p.v.map(v => v.img) : [],
    vars: (p ? p.v : [{ name: null, img: '', code: '', price: null }]).map(v => ({ name: v.name, img: v.img, code: v.code, price: v.price, from: !!v.from })) };
  $('#eTitle').textContent = isNew ? 'Новый товар' : title(p);
  $('#eName').value = p ? p.name : ''; $('#eBrand').value = p ? p.brand : ''; $('#eNote').value = p ? p.note : '';
  $('#ePrice').value = p ? fmtPrice(p.price) : ''; $('#eFrom').checked = !!(p && p.price_from);
  $('#eNew').checked = !!(p && p.is_new); $('#eHidden').checked = !!(p && p.hidden);
  $('#eId').value = p ? p.id : ''; $('#eId').readOnly = !isNew; $('#eId').placeholder = isNew ? 'создастся из названия' : '';
  $('#eSort').value = p ? p.sort : (Math.max(0, ...products.map(x => x.sort)) + 10);
  const c = allCats(), sel = $('#eCat');
  sel.innerHTML = c.map(x => `<option>${esc(x)}</option>`).join('') + '<option value="__new">+ Новая категория…</option>';
  sel.value = p ? p.cat : ($('#fCat').value || c[0] || '__new');
  sel.dataset.prev = sel.value;
  $('#brandDl').innerHTML = [...new Set(products.map(x => x.brand).filter(Boolean))].sort().map(b => `<option value="${esc(b)}">`).join('');
  $('#eDel').hidden = isNew; $('#eErr').textContent = '';
  renderVars(); openModal('#editor'); setTimeout(() => (isNew ? $('#eName') : null) && $('#eName').focus(), 50);
}
$('#eCat').onchange = e => {
  const s = e.target; if (s.value !== '__new') { s.dataset.prev = s.value; return; }
  const n = (prompt('Название новой категории') || '').trim().slice(0, 60);
  if (!n) { s.value = s.dataset.prev || ''; return; }
  if (![...s.options].some(o => o.value === n)) s.insertBefore(new Option(n, n), s.lastElementChild);
  s.value = n; s.dataset.prev = n;
};
function codeOwner(code, idx) {
  if (!code) return null;
  const other = products.find(p => p.id !== cur.origId && p.v.some(v => v.code === code));
  if (other) return 'уже есть у товара «' + title(other) + '»';
  if (cur.vars.some((v, i) => i !== idx && v.code === code)) return 'повторяется в этом товаре';
  return null;
}
function renderVars() {
  $('#vlist').innerHTML = cur.vars.map((v, i) => {
    const src = v.pending ? v.pending.url : imgUrl(v.img), w = codeOwner(v.code, i);
    return `<div class="vi" data-i="${i}">
      <button type="button" class="pic${v.pending ? ' pending' : ''}" data-pic="${i}" title="Выбрать фото">${src ? `<img src="${esc(src)}" alt="">` : 'Добавить<br>фото'}</button>
      <label class="f"><span>Подпись (цвет, модель)</span><input data-k="name" value="${esc(v.name || '')}" maxlength="120" placeholder="${cur.vars.length > 1 ? 'например: Чёрные' : 'можно пусто'}"></label>
      <label class="f"><span>Артикул *</span><input data-k="code" value="${esc(v.code || '')}" maxlength="40" placeholder="PR-250"></label>
      <label class="f"><span>Цена варианта</span><input data-k="price" value="${esc(fmtPrice(v.price))}" inputmode="numeric" placeholder="как у товара"></label>
      <label class="chk"><input type="checkbox" data-k="from"${v.from ? ' checked' : ''}> от</label>
      <div class="acts"><button type="button" class="ib" data-mv="-1" title="Выше" ${i ? '' : 'disabled'}>↑</button><button type="button" class="ib" data-mv="1" title="Ниже" ${i < cur.vars.length - 1 ? '' : 'disabled'}>↓</button><button type="button" class="ib" data-rm title="Удалить вариант" ${cur.vars.length > 1 ? '' : 'disabled'}>✕</button></div>
      <p class="warn"${w ? '' : ' hidden'}>${w ? `Артикул ${esc(v.code)} ${esc(w)}` : ''}</p>
    </div>`;
  }).join('');
}
$('#vlist').addEventListener('input', e => {
  const k = e.target.dataset.k, row = e.target.closest('[data-i]'); if (!k || !row) return;
  const v = cur.vars[+row.dataset.i];
  if (k === 'from') v.from = e.target.checked;
  else if (k === 'price') v.price = e.target.value;
  else v[k] = e.target.value;
  if (k === 'code') refreshWarns();
});
// предупреждения о повторяющихся артикулах — без перерисовки списка (иначе теряется нажатие на соседнюю кнопку)
function refreshWarns() {
  $$('#vlist .vi').forEach(row => {
    const i = +row.dataset.i, code = String(cur.vars[i].code || '').trim(), w = codeOwner(code, i), el = $('.warn', row);
    el.hidden = !w; el.textContent = w ? 'Артикул ' + code + ' ' + w : '';
  });
}
$('#vlist').addEventListener('click', e => {
  const row = e.target.closest('[data-i]'); if (!row) return; const i = +row.dataset.i;
  if (e.target.closest('[data-pic]')) return pickPhoto(i);
  const mv = e.target.closest('[data-mv]');
  if (mv) { const j = i + +mv.dataset.mv; [cur.vars[i], cur.vars[j]] = [cur.vars[j], cur.vars[i]]; renderVars(); }
  if (e.target.closest('[data-rm]') && cur.vars.length > 1 && confirm('Удалить вариант' + (cur.vars[i].name ? ' «' + cur.vars[i].name + '»' : '') + '?')) { cur.vars.splice(i, 1); renderVars(); }
});
$('#addVar').onclick = () => { cur.vars.push({ name: '', img: '', code: '', price: null, from: false }); renderVars(); $$('#vlist .vi').pop().scrollIntoView({ block: 'nearest' }); };

const storePath = url => typeof url === 'string' && url.startsWith(STORE_PUB) ? decodeURIComponent(url.slice(STORE_PUB.length)) : null;
async function removeStored(urls) {
  const paths = urls.map(storePath).filter(Boolean); if (!paths.length) return;
  const { error } = await sb.storage.from(BUCKET).remove(paths); if (error) console.warn('не удалились старые фото', error);
}

$('#pForm').onsubmit = async e => {
  e.preventDefault();
  const err = m => { $('#eErr').textContent = m; return false; };
  err('');
  const name = $('#eName').value.trim(), brand = $('#eBrand').value.trim(), note = $('#eNote').value.trim(), cat = $('#eCat').value;
  if (!name) return err('Впишите название товара.');
  if (!cat || cat === '__new') return err('Выберите категорию.');
  const price = parsePrice($('#ePrice').value); if (Number.isNaN(price)) return err('Цена товара — только цифры, например 250000.');
  const vars = [];
  for (let i = 0; i < cur.vars.length; i++) {
    const v = cur.vars[i], n = i + 1, code = String(v.code || '').trim();
    if (!code) return err(`Вариант ${n}: впишите артикул.`);
    if (!v.img && !v.pending) return err(`Вариант ${n}: добавьте фото.`);
    const vp = parsePrice(v.price); if (Number.isNaN(vp)) return err(`Вариант ${n}: цена — только цифры.`);
    vars.push({ v, code, price: vp });
  }
  if (cur.vars.length > 1 && cur.vars.some(v => !String(v.name || '').trim())) return err('Когда вариантов несколько, у каждого нужна подпись (цвет, модель…).');
  const dups = vars.map((x, i) => codeOwner(x.code, i) && x.code + ' ' + codeOwner(x.code, i)).filter(Boolean);
  if (dups.length && !confirm('Артикул ' + dups.join('; ') + '.\nВсё равно сохранить?')) return;
  let id = cur.origId;
  if (cur.isNew) {
    id = ($('#eId').value.trim() || slug((brand ? brand + ' ' : '') + name)).toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(id)) return err('ID товара — латинские буквы, цифры и дефис.');
    if ($('#eId').value.trim() && byId(id)) return err('Товар с таким ID уже есть.');
    let k = 2; const b = id; while (byId(id)) id = (b.slice(0, 55) + '-' + k++);
  }
  const sort = parseInt($('#eSort').value, 10);
  const btn = $('#eSave'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Сохраняю…';
  try {
    // новые фото — в хранилище
    for (let i = 0; i < vars.length; i++) {
      const v = vars[i].v; if (!v.pending) continue;
      const ext = v.pending.blob.type === 'image/webp' ? 'webp' : 'png';
      const path = `${id}/${Date.now().toString(36)}${i}.${ext}`;
      const { error } = await sb.storage.from(BUCKET).upload(path, v.pending.blob, { contentType: v.pending.blob.type, cacheControl: '31536000', upsert: false });
      if (error) throw error;
      v.img = STORE_PUB + path.split('/').map(encodeURIComponent).join('/');
      URL.revokeObjectURL(v.pending.url); v.pending = null;
    }
    const row = { id, brand, name, cat, note, price, price_from: $('#eFrom').checked, hidden: $('#eHidden').checked, is_new: $('#eNew').checked,
      sort: Number.isFinite(sort) ? sort : 0,
      v: vars.map(x => { const o = { name: String(x.v.name || '').trim() || null, img: x.v.img, code: x.code, price: x.price }; if (x.v.from) o.from = true; return o; }) };
    const q = cur.isNew ? sb.from('products').insert(row) : sb.from('products').update(row).eq('id', cur.origId);
    const { error } = await q; if (error) throw error;
    // новая категория — в конец списка категорий
    if (!cats.includes(cat)) { cats = allCats(); if (!cats.includes(cat)) cats.push(cat); await saveSetting('categories', cats); }
    const used = new Set(row.v.map(v => v.img));
    await removeStored(cur.oldImgs.filter(u => !used.has(u)));
    await loadProducts(); renderProducts(); closeModal('#editor'); toast('Сохранено. На сайте — после обновления страницы.');
  } catch (e2) { fail('Не сохранилось', e2); renderVars(); }
  finally { btn.disabled = false; btn.textContent = 'Сохранить'; }
};
$('#eDel').onclick = async () => {
  const p = byId(cur.origId); if (!p) return;
  if (!confirm(`Удалить товар «${title(p)}» с сайта насовсем?\nЕсли он просто закончился — лучше отметьте «скрыть с сайта».`)) return;
  const { error } = await sb.from('products').delete().eq('id', p.id);
  if (error) return fail('Не удалилось', error);
  await removeStored(p.v.map(v => v.img));
  await loadProducts(); renderProducts(); closeModal('#editor'); toast('Товар удалён');
};

/* ================= ФОТО: убрать фон ================= */
let ortSession = null, photo = null, photoFor = -1;
function pickPhoto(i) { photoFor = i; const f = $('#file'); f.value = ''; f.click(); }
$('#file').onchange = async e => {
  const file = e.target.files && e.target.files[0]; if (!file) return;
  if (!/^image\//.test(file.type)) return toast('Это не картинка', true);
  photo = { src: null, alpha: null }; $('#phOk').disabled = true; $('#phCut').checked = true;
  [$('#pvD'), $('#pvL')].forEach(c => c.getContext('2d').clearRect(0, 0, c.width, c.height));
  openModal('#photo');
  const st = $('#phStatus');
  try {
    st.innerHTML = '<span class="spin"></span> Открываю фото…';
    photo.src = await loadImage(file);
    drawPreview();
    st.innerHTML = '<span class="spin"></span> Убираю фон… (первый раз — загрузка 5 МБ, потом быстро)';
    photo.alpha = await cutout(photo.src);
    st.textContent = 'Готово. Проверьте края; если фон убрался плохо — снимите галочку «убрать фон».';
  } catch (e2) {
    console.error(e2); st.textContent = 'Фон убрать не получилось (' + (e2.message || e2) + '). Можно сохранить фото как есть.'; $('#phCut').checked = false;
  }
  drawPreview(); $('#phOk').disabled = !photo.src;
};
['#phCut', '#phShadow', '#phFill'].forEach(s => $(s).addEventListener('input', () => drawPreview()));
function drawPreview() {
  if (!photo || !photo.src) return;
  const out = compose(photo.src, $('#phCut').checked ? photo.alpha : null, +$('#phFill').value, $('#phShadow').checked);
  photo.out = out;
  [$('#pvD'), $('#pvL')].forEach(c => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(out, 0, 0, c.width, c.height); });
}
$('#phOk').onclick = async () => {
  if (!photo || !photo.out) return;
  const blob = await encode(photo.out);
  const v = cur.vars[photoFor]; if (!v) return;
  if (v.pending) URL.revokeObjectURL(v.pending.url);
  v.pending = { blob, url: URL.createObjectURL(blob) };
  closeModal('#photo'); renderVars();
};

async function loadImage(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) { bmp = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('не открылось')); im.src = URL.createObjectURL(file); }); }
  const w0 = bmp.width, h0 = bmp.height, k = Math.min(1, 1600 / Math.max(w0, h0));
  const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('нет связи с ' + new URL(src).host)); document.head.appendChild(s); }); }
async function session() {
  if (ortSession) return ortSession;
  if (!window.ort) await loadScript(ORT + 'ort.wasm.min.js');
  window.ort.env.wasm.wasmPaths = ORT;
  ortSession = await window.ort.InferenceSession.create(new URL('u2netp.onnx?v=1', location.href).href, { executionProviders: ['wasm'] });
  return ortSession;
}
// маска предмета: U²-Net-p на 320×320 → чистка мелких пятен → растянуть до размера фото → альфа 0…255 по пикселям
async function cutout(src) {
  const S = 320, ses = await session();
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0, S, S);
  const d = x.getImageData(0, 0, S, S).data;
  let mx = 1e-6; for (let i = 0; i < d.length; i += 4) mx = Math.max(mx, d[i], d[i + 1], d[i + 2]);
  const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225], N = S * S, t = new Float32Array(3 * N);
  for (let p = 0; p < N; p++) for (let ch = 0; ch < 3; ch++) t[ch * N + p] = (d[p * 4 + ch] / mx - mean[ch]) / std[ch];
  const res = await ses.run({ [ses.inputNames[0]]: new window.ort.Tensor('float32', t, [1, 3, S, S]) });
  const m = res[ses.outputNames[0]].data;
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < N; i++) { lo = Math.min(lo, m[i]); hi = Math.max(hi, m[i]); }
  const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = (m[i] - lo) / (hi - lo || 1);
  // мелкие отдельные пятна (буквы, блики фона) — убрать
  const lab = new Int32Array(N), sizes = [0]; let total = 0;
  for (let i = 0; i < N; i++) {
    if (a[i] < 0.5 || lab[i]) continue;
    const id = sizes.length; let n = 0; const st = [i]; lab[i] = id;
    while (st.length) { const j = st.pop(); n++; const y = (j / S) | 0, xx = j - y * S;
      for (const k of [xx > 0 ? j - 1 : -1, xx < S - 1 ? j + 1 : -1, y > 0 ? j - S : -1, y < S - 1 ? j + S : -1]) if (k >= 0 && !lab[k] && a[k] >= 0.5) { lab[k] = id; st.push(k); } }
    sizes.push(n); total += n;
  }
  if (!total) throw new Error('предмет не найден');
  const drop = new Set(); sizes.forEach((n, id) => { if (id && n < total * 0.01) drop.add(id); });
  // пиксели у выброшенных пятен (и их мягкий край) гасим: ближайшая метка в окрестности 2 px
  const mk = new Uint8ClampedArray(N * 4);
  for (let i = 0; i < N; i++) {
    let v = a[i];
    if (drop.size) { const y = (i / S) | 0, xx = i - y * S; let near = lab[i];
      for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2 && !near; dx++) { const yy = y + dy, x2 = xx + dx; if (yy >= 0 && yy < S && x2 >= 0 && x2 < S) near = lab[yy * S + x2]; }
      if (near && drop.has(near)) v = 0; }
    mk[i * 4 + 3] = Math.round(v * 255);
  }
  const mc = document.createElement('canvas'); mc.width = mc.height = S; mc.getContext('2d').putImageData(new ImageData(mk, S, S), 0, 0);
  const W = src.width, H = src.height, big = document.createElement('canvas'); big.width = W; big.height = H;
  const bx = big.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(mc, 0, 0, W, H);
  const bd = bx.getImageData(0, 0, W, H).data, alpha = new Uint8ClampedArray(W * H);
  for (let i = 0; i < W * H; i++) { const v = bd[i * 4 + 3] / 255; alpha[i] = Math.round(Math.min(1, Math.max(0, (v - 0.3) / 0.4)) * 255); }   // края чётче
  return alpha;
}
const CANVAS_FILTER = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;
// как tools/photos/make.py: предмет по центру 900×900, заполняет fill кадра; мягкая тень (если предмет не обрезан краем фото)
function compose(src, alpha, fill, shadow) {
  const W = src.width, H = src.height, O = 900;
  const obj = document.createElement('canvas'); obj.width = W; obj.height = H;
  const o = obj.getContext('2d'); o.drawImage(src, 0, 0);
  let bx = 0, by = 0, bw = W, bh = H, edge = true;
  if (alpha) {
    const id = o.getImageData(0, 0, W, H), dd = id.data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const a = alpha[i]; dd[i * 4 + 3] = a; if (a > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    o.putImageData(id, 0, 0);
    if (x1 >= 0) { bx = x0; by = y0; bw = x1 - x0 + 1; bh = y1 - y0 + 1; edge = x0 <= 2 || y0 <= 2 || x1 >= W - 3 || y1 >= H - 3; }
  }
  const out = document.createElement('canvas'); out.width = out.height = O;
  const c = out.getContext('2d'); c.imageSmoothingQuality = 'high';
  const k = fill * O / Math.max(bw, bh), dw = bw * k, dh = bh * k, dx = (O - dw) / 2, dy = (O - dh) / 2;
  if (alpha && shadow && !edge) {
    const fh = Math.max(2, dh / 6), sil = document.createElement('canvas');
    const small = !CANVAS_FILTER, sc = small ? 1 / 10 : 1;
    sil.width = Math.max(2, Math.round(dw * sc)); sil.height = Math.max(2, Math.round(fh * sc));
    const s = sil.getContext('2d'); s.drawImage(obj, bx, by, bw, bh, 0, 0, sil.width, sil.height);
    s.globalCompositeOperation = 'source-in'; s.fillStyle = '#000'; s.fillRect(0, 0, sil.width, sil.height);
    c.save(); c.globalAlpha = 0.55;
    if (CANVAS_FILTER) { c.filter = 'blur(18px)'; c.drawImage(sil, dx, dy + dh - fh / 2, dw, fh); }
    else c.drawImage(sil, dx - 12, dy + dh - fh / 2 - 6, dw + 24, fh + 12);   // без фильтров: маленькая копия, растянутая, — тоже размытие
    c.restore();
  }
  c.drawImage(obj, bx, by, bw, bh, dx, dy, dw, dh);
  return out;
}
function encode(canvas) {
  return new Promise(ok => canvas.toBlob(b => {
    if (b && b.type === 'image/webp') return ok(b);
    canvas.toBlob(p => ok(p), 'image/png');   // Safari не умеет webp — тогда png
  }, 'image/webp', 0.9));
}

/* ================= ЗАКАЗЫ ================= */
const ST = { new: 'Новый — оформлен на сайте', work: 'В работе', done: 'Выполнен', cancel: 'Отменён' };
let oFilter = '', ordersBusy = false;
async function loadOrders() {
  if (ordersBusy) return; ordersBusy = true;
  try {
    const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false }).limit(300);
    if (error) throw error; orders = data; renderOrders();
  } catch (e) { if (!$('#t-orders').hidden) fail('Не загрузились заказы', e); }
  finally { ordersBusy = false; }
}
function renderOrders() {
  const nNew = orders.filter(o => o.status === 'new').length, b = $('#ordersBadge');
  b.textContent = nNew; b.hidden = !nNew;
  const list = orders.filter(o => !oFilter || o.status === oFilter);
  const focused = document.activeElement && document.activeElement.closest('#olist'); if (focused && document.activeElement.tagName === 'TEXTAREA') return;   // не мешать, пока пишут заметку
  $('#olist').innerHTML = list.map(o => {
    const items = Array.isArray(o.items) ? o.items : [];
    const dt = new Date(o.created_at).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const tot = o.total != null ? money(o.total) + (o.unpriced ? ' + цена части товаров по запросу' : '') : 'цена по запросу';
    return `<div class="oi s-${esc(o.status)}" data-o="${o.id}">
      <div class="oh"><b>№${esc(o.num)}</b><span class="muted">${esc(dt)}${o.lang && o.lang !== 'ru' ? ' · язык сайта: ' + esc(o.lang.toUpperCase()) : ''}</span><span class="sp"></span>
        <select data-st>${Object.keys(ST).map(k => `<option value="${k}"${k === o.status ? ' selected' : ''}>${ST[k]}</option>`).join('')}</select>
        <button class="ib" data-odel title="Удалить заказ">✕</button></div>
      <ol>${items.map(it => { const s = it.price != null ? (it.from ? 'от ' : '') + money(it.price * (it.qty || 1)) : 'по запросу';
        return `<li>${esc(it.name || it.code)} <span class="code">арт. ${esc(it.code)}</span> × ${esc(it.qty)} — ${esc(s)}</li>`; }).join('')}</ol>
      <div class="tot">Итого: ${esc(tot)}</div>
      ${o.comment ? `<p>Комментарий покупателя: ${esc(o.comment)}</p>` : ''}
      <textarea data-note maxlength="1000" placeholder="Заметка для себя (покупатель её не видит)">${esc(o.admin_note || '')}</textarea>
    </div>`;
  }).join('') || '<p class="muted">Заказов пока нет.</p>';
}
$('#oFilter').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; oFilter = b.dataset.s; $$('#oFilter button').forEach(x => x.classList.toggle('on', x === b)); renderOrders(); };
$('#oRefresh').onclick = () => loadOrders();
$('#olist').addEventListener('change', async e => {
  const box = e.target.closest('[data-o]'); if (!box) return; const id = +box.dataset.o, o = orders.find(x => x.id === id);
  const patch = e.target.matches('[data-st]') ? { status: e.target.value } : e.target.matches('[data-note]') ? { admin_note: e.target.value.slice(0, 1000) } : null;
  if (!patch) return;
  const { error } = await sb.from('orders').update(patch).eq('id', id);
  if (error) return fail('Не сохранилось', error);
  Object.assign(o, patch); toast('Сохранено'); if (patch.status) renderOrders();
});
$('#olist').addEventListener('click', async e => {
  if (!e.target.closest('[data-odel]')) return; const box = e.target.closest('[data-o]'), id = +box.dataset.o, o = orders.find(x => x.id === id);
  if (!confirm('Удалить заказ №' + o.num + '?')) return;
  const { error } = await sb.from('orders').delete().eq('id', id);
  if (error) return fail('Не удалилось', error);
  orders = orders.filter(x => x.id !== id); renderOrders(); toast('Заказ удалён');
});

/* ================= ВИТРИНА ================= */
const opts = (sel, val) => products.filter(p => !p.hidden).map(p => `<option value="${esc(p.id)}"${p.id === val ? ' selected' : ''}>${esc(title(p))}</option>`).join('');
function fillShow() {
  $('#sFeatured').innerHTML = opts('#sFeatured', shop.featured);
  $('#sStation').innerHTML = opts('#sStation', shop.station);
  renderCats(); renderNew();
}
$('#saveShow').onclick = async () => {
  const next = Object.assign({}, shop, { featured: $('#sFeatured').value, station: $('#sStation').value });
  const { error } = await saveSetting('shop', next); if (error) return fail('Не сохранилось', error);
  shop = next; toast('Сохранено');
};
let catDraft = [];
function renderCats() {
  if (!catDraft.length) catDraft = allCats();
  $('#catList').innerHTML = catDraft.map((c, i) => { const n = products.filter(p => p.cat === c).length;
    return `<div class="ci" data-c="${i}"><span>${esc(c)}</span><small class="muted">${n}</small><button class="ib" data-cm="-1" ${i ? '' : 'disabled'}>↑</button><button class="ib" data-cm="1" ${i < catDraft.length - 1 ? '' : 'disabled'}>↓</button><button class="ib" data-cx title="${n ? 'В категории есть товары' : 'Убрать'}" ${n ? 'disabled' : ''}>✕</button></div>`; }).join('');
}
$('#catList').onclick = e => {
  const row = e.target.closest('[data-c]'); if (!row) return; const i = +row.dataset.c;
  const m = e.target.closest('[data-cm]'); if (m) { const j = i + +m.dataset.cm; [catDraft[i], catDraft[j]] = [catDraft[j], catDraft[i]]; }
  if (e.target.closest('[data-cx]')) catDraft.splice(i, 1);
  renderCats();
};
$('#addCat').onclick = () => { const n = $('#newCat').value.trim().slice(0, 60); if (!n || catDraft.includes(n)) return; catDraft.push(n); $('#newCat').value = ''; renderCats(); };
$('#saveCats').onclick = async () => {
  const { error } = await saveSetting('categories', catDraft); if (error) return fail('Не сохранилось', error);
  cats = catDraft.slice(); fillCatSelects(); toast('Порядок категорий сохранён');
};
function renderNew() {
  const nw = products.filter(p => p.is_new);
  $('#newCount').textContent = nw.length ? '— ' + nw.length : '';
  $('#newList').innerHTML = nw.map(p => `<div class="ni"><img src="${esc(imgUrl(p.v[0].img))}" alt=""><span>${esc(title(p))}${p.hidden ? ' <span class="tag hid">Скрыт</span>' : ''}</span><button class="ib" data-unnew="${esc(p.id)}" title="Убрать из новинок">✕</button></div>`).join('') || '<p class="muted">Новинок нет — на сайте лента «Новинки» будет пустой.</p>';
  $('#newDl').innerHTML = products.filter(p => !p.is_new).map(p => `<option value="${esc(title(p))} — ${esc(p.id)}">`).join('');
}
async function setNew(id, val) {
  const { error } = await sb.from('products').update({ is_new: val }).eq('id', id);
  if (error) return fail('Не сохранилось', error);
  byId(id).is_new = val; renderNew(); renderProducts();
}
$('#newList').onclick = e => { const b = e.target.closest('[data-unnew]'); if (b) setNew(b.dataset.unnew, false); };
$('#newAdd').onclick = () => {
  const v = $('#newQ').value, m = / — ([a-z0-9-]+)$/.exec(v), p = m ? byId(m[1]) : products.find(x => norm(title(x)) === norm(v.trim()));
  if (!p) return toast('Выберите товар из списка подсказок', true);
  $('#newQ').value = ''; setNew(p.id, true);
};

/* ================= НАСТРОЙКИ ================= */
function fillSettings() { $('#sTg').value = shop.telegram || ''; $('#sAddr').value = shop.address || ''; $('#sPhone').value = shop.phone || ''; }
$('#saveShop').onclick = async () => {
  const tg = $('#sTg').value.trim().replace(/^@/, '');
  if (tg && !/^[A-Za-z0-9_]{5,32}$/.test(tg)) return toast('Юзернейм Telegram: 5–32 латинских букв, цифр или _', true);
  const next = Object.assign({}, shop, { telegram: tg, address: $('#sAddr').value.trim(), phone: $('#sPhone').value.trim() });
  const { error } = await saveSetting('shop', next); if (error) return fail('Не сохранилось', error);
  shop = next; toast('Сохранено');
};
$('#savePw').onclick = async () => {
  const a = $('#pw1').value, b = $('#pw2').value;
  if (a.length < 10) return toast('Пароль — не короче 10 символов', true);
  if (a !== b) return toast('Пароли не совпадают', true);
  const { error } = await sb.auth.updateUser({ password: a }); if (error) return fail('Пароль не сменился', error);
  $('#pw1').value = $('#pw2').value = ''; toast('Пароль сменён');
};
$('#logout').onclick = async () => { await sb.auth.signOut(); clearInterval(ordersTimer); location.reload(); };
// запасная копия каталога для assets/products.js (тот же формат; новинки — isNew; скрытые товары не попадают)
$('#exportJs').onclick = () => {
  const js = x => JSON.stringify(x);
  const lines = products.filter(p => !p.hidden).map(p => {
    const v = p.v.map(x => { let s = `{ name: ${js(x.name)}, img: ${js(x.img)}, code: ${js(x.code)}`; if (x.price != null) s += `, price: ${x.price}`; if (x.from) s += ', from: true'; return s + ' }'; });
    return `  { id: ${js(p.id)}, brand: ${js(p.brand)}, name: ${js(p.name)}, cat: ${js(p.cat)}, note: ${js(p.note)}, price: ${p.price == null ? 'null' : p.price}${p.price_from ? ', from: true' : ''}, isNew: ${!!p.is_new},\n    v: [${v.join(',\n        ')}] }`;
  });
  const text = `/* GREEN LINE — каталог товаров: запасная копия, выгружена из админки ${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent' })}.
 * Сайт берёт товары из базы; этот файл — только на случай, если база недоступна (см. assets/data.js).
 * Формат: id, brand, name, cat (категория), note (пометка), price (сум или null — «по запросу»), from (цена «от»), isNew (новинка),
 * v — варианты: name, img (имя файла в assets/img/p/ без .webp или полный адрес фото), code (артикул), price, from.
 * Себестоимость сюда не попадает. */
window.PRISMA_CATEGORIES = ${js(allCats())};

window.PRISMA_PRODUCTS = [
${lines.join(',\n')}
];
`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); a.download = 'products.js'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
})();
