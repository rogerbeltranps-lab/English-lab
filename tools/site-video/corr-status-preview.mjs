// ✏️ Corrections with a status on every row (Roger, 1 Dec 2026): pictures with INVENTED students only (teacher-demo.mjs).
// Usage: node tools/site-video/corr-status-preview.mjs <folder> [scale]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), OUT = path.resolve(process.argv[2] || 'corr-status-preview');
const { CHROMEBOOK, PHONE, contextOptions } = await import('../devices.mjs');
const { D, body } = await import('./teacher-demo.mjs');
// a few corrections still held until tomorrow 17:00, the rest already shown
let n = 0; Object.values(D.rs).forEach((r) => Object.values(r).forEach((x) => { if (!x || !x.fbSig) return;
  x.fbGo = Object.fromEntries(Object.keys(x.fbSig).map((k) => [k, (n++ % 3 === 0) ? '2026-12-02T16:00:00Z' : (x.fbAt || {})[k] || '2026-11-27T16:00:00Z'])); }));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const browser = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
async function shot(size, name, sort) {
  const ctx = await browser.newContext({ ...contextOptions(size, browser, { scale: +(process.argv[3] || 1) }), locale: 'en-GB', timezoneId: 'Europe/Madrid' });
  if (sort) await ctx.addInitScript((s) => { try { localStorage.setItem('el_t_corrsort', s); } catch (e) {} }, sort);
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'el.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const b = rel === 'teacher.html' ? body(rel) : (fs.existsSync(path.join(ROOT, rel)) && !fs.statSync(path.join(ROOT, rel)).isDirectory() ? fs.readFileSync(path.join(ROOT, rel)) : null);
    if (!b) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: b, contentType: TYPES[path.extname(rel)] || 'application/octet-stream' }); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-01T21:10:00+01:00'));
  await p.goto('http://el.local/teacher.html'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const b = document.querySelector('[data-do="tab"][data-g="corr"]'); b && b.click(); }); await p.waitForTimeout(1500);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  await p.screenshot({ path: path.join(OUT, name) });
  // Beltran's table, from its heading
  await p.evaluate(() => { const h = [...document.querySelectorAll('.chead h2')].find((x) => /Beltran/.test(x.textContent)); h && h.scrollIntoView(); }); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, 'b-' + name) });
  await p.evaluate(() => { const r = [...document.querySelectorAll('span.cstat.sent,span.cstat.hold')].filter((x) => x.closest('td'))[0]; r && r.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, 'c-' + name) });
  console.log(await p.evaluate(() => [...document.querySelectorAll('td.cstt .cstat')].reduce((o, x) => (o[x.textContent] = (o[x.textContent] || 0) + 1, o), {})));
  console.log(name, errs.length ? errs : 'no errors', wide ? 'WIDER THAN SCREEN' : '');
  await ctx.close();
}
await shot(CHROMEBOOK, '1-chromebook.png');
await shot({ ...CHROMEBOOK, height: 768, name: 'cbf' }, '2-chromebook-full.png');
await shot(CHROMEBOOK, '3-by-student.png', 'stu');
await shot(PHONE, '4-phone.png');
await browser.close();
