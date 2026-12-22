// Рендер картинок товаров: node render.mjs [имя или начало имени ...]
// Без аргументов рендерит все сцены из scenes.js в ../../assets/img/p/<имя>.webp
// PREVIEW=1 — уменьшенные картинки в папку preview/ (для быстрой проверки); DEBUG=1 — подробные ошибки
// GPU=1 — рендер на видеокарте (быстрее); по умолчанию — программный SwiftShader, он работает везде
// PT=1 — трассировка путей на видеокарте (studio-pt.html, WebGPU): реалистичный свет, но минуты на картинку;
//        PT_OPTS='{"spp":512,"hdri":"studio_small_09"}' — настройки (см. studio-pt.js); OUTDIR=папка — куда класть картинки
// RESUME=1 — пропускать картинки, которые уже есть в папке вывода (продолжить прерванный расчёт); PAUSE_MS=3000 — пауза между картинками
import http from 'node:http';
import { readFile, writeFile, mkdir, rename, stat } from 'node:fs/promises';
import { extname, join, dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PREVIEW = process.env.PREVIEW === '1';
const DEBUG = process.env.DEBUG === '1';
const PT = process.env.PT === '1';
const PT_OPTS = process.env.PT_OPTS ? JSON.parse(process.env.PT_OPTS) : {};
const OUT = process.env.OUTDIR ? resolve(process.env.OUTDIR) : PREVIEW ? join(ROOT, 'preview') : resolve(ROOT, '../../assets/img/p');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const only = process.argv.slice(2);
const RESUME = process.env.RESUME === '1';
const PAUSE = Number(process.env.PAUSE_MS) || 0;

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.webp': 'image/webp' };
const SITE3D = resolve(ROOT, '../../assets/3d');   // модели сайта (витрина) доступны студии по адресу /site3d/…
const server = http.createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    const site = p.startsWith('/site3d/');
    const base = site ? SITE3D : ROOT;
    const file = resolve(join(base, site ? p.slice(8) : p === '/' ? 'studio.html' : p));
    if (!file.startsWith(base + sep)) { res.writeHead(403).end(); return; }
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/${PT ? 'studio-pt.html' : 'studio.html'}`;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  protocolTimeout: 40 * 60e3,   // трассировка одной картинки может идти минуты
  // NO_SANDBOX=1 — для Linux-серверов, где песочница Chrome недоступна (страница своя, локальная)
  args: (PT ? ['--enable-unsafe-webgpu', '--window-size=800,800'] : process.env.GPU === '1' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--window-size=800,800'] : ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--window-size=800,800']).concat(process.env.NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
});
let failed = 0;
try {
  const page = await browser.newPage();
  page.on('console', (m) => {
    const t = m.text();
    if ((m.type() === 'error' || m.type() === 'warn' || (PT && m.type() === 'log')) && !/GPU stall|favicon|404/.test(t)) console.log('[page]', t);
  });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(url);
  await page.waitForFunction('window.studioReady === true', { timeout: 120000 });
  const names = await page.evaluate(() => Object.keys(window.SCENES));
  const todo = only.length ? names.filter((n) => only.some((o) => n === o || n.startsWith(o))) : names;
  if (!todo.length) console.log('Нет сцен для:', only.join(' '));
  await mkdir(OUT, { recursive: true });
  for (const name of todo) {
    if (RESUME && (await stat(join(OUT, name + '.webp')).then((st) => st.size > 0, () => false))) { console.log(`${name}  уже есть`); continue; }
    const t = Date.now();
    try {
      const dataUrl = await page.evaluate(async (n, pv, po) => {
        try { return await window.renderScene(n, pv, po); } catch (e) { throw new Error(e.stack || e.message); }
      }, name, PREVIEW, PT_OPTS);
      const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
      // сначала во временный файл, потом переименование: при обрыве питания не останется недописанной картинки
      await writeFile(join(OUT, name + '.webp.tmp'), buf);
      await rename(join(OUT, name + '.webp.tmp'), join(OUT, name + '.webp'));
      console.log(`${name}  ${(buf.length / 1024).toFixed(0)} KB  ${Date.now() - t} ms`);
    } catch (e) {
      failed++;
      console.log(`${name}  ОШИБКА: ${e.message.split('\n').slice(0, DEBUG ? 8 : 1).join('\n')}`);
    }
    if (PAUSE) await new Promise((r) => setTimeout(r, PAUSE));
  }
} finally {
  await browser.close();
  server.close();
}
process.exitCode = failed ? 1 : 0;
