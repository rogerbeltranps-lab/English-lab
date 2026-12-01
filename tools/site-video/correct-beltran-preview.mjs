// 🤖 Correct with Beltran in a waiting hand-in's window (Roger, 1 Dec 2026): pictures with INVENTED students only (teacher-demo.mjs).
// Usage: node tools/site-video/correct-beltran-preview.mjs <folder>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), OUT = path.resolve(process.argv[2] || 'correct-beltran-preview');
const { CHROMEBOOK, PHONE, contextOptions } = await import('../devices.mjs');
const { body } = await import('./teacher-demo.mjs');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const browser = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
async function shot(size, name) {
  const ctx = await browser.newContext({ ...contextOptions(size, browser, { scale: 1 }), locale: 'en-GB', timezoneId: 'Europe/Madrid' });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'el.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const b = rel === 'teacher.html' ? body(rel) : (fs.existsSync(path.join(ROOT, rel)) && !fs.statSync(path.join(ROOT, rel)).isDirectory() ? fs.readFileSync(path.join(ROOT, rel)) : null);
    if (!b) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: b, contentType: TYPES[path.extname(rel)] || 'application/octet-stream' }); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-01T21:10:00+01:00'));
  await p.goto('http://el.local/teacher.html'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const b = document.querySelector('[data-do="tab"][data-g="corr"]'); b && b.click(); }); await p.waitForTimeout(1500);
  const ok = await p.evaluate(() => { const r = document.querySelector('tbody.cwait [data-do="corropen"]'); if (r) r.click(); return !!r; }); await p.waitForTimeout(800);
  await p.evaluate(() => { const b = document.querySelector('#dlg [data-do="corrask1"]'); b && b.scrollIntoView({ block: 'center' }); });
  await p.screenshot({ path: path.join(OUT, '1-' + name) });
  const has = await p.evaluate(() => !!document.querySelector('#dlg [data-do="corrask1"]'));
  await p.evaluate(() => document.querySelector('#dlg [data-do="corrask1"]').click()); await p.waitForTimeout(800);
  await p.evaluate(() => { const b = document.querySelector('#dlg .cask'); b && b.scrollIntoView({ block: 'center' }); });
  await p.screenshot({ path: path.join(OUT, '2-' + name) });
  console.log(name, { opened: ok, button: has, after: await p.evaluate(() => (document.querySelector('#dlg .cask') || {}).textContent) }, errs.length ? errs : 'no errors');
  await ctx.close();
}
await shot(CHROMEBOOK, 'chromebook.png');
await shot(PHONE, 'phone.png');
await browser.close();
