// 🧪 Try class mode: choose the class day (Roger, 1 Dec 2026): pictures with INVENTED students only (teacher-demo.mjs).
// Usage: node tools/site-video/try-day-preview.mjs <folder> [scale]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), OUT = path.resolve(process.argv[2] || 'try-day-preview');
const { CHROMEBOOK, PHONE, contextOptions } = await import('../devices.mjs');
const { body } = await import('./teacher-demo.mjs');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const browser = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
async function shot(size, name) {
  const ctx = await browser.newContext({ ...contextOptions(size, browser, { scale: +(process.argv[3] || 1) }), locale: 'en-GB', timezoneId: 'Europe/Madrid' });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'el.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const b = rel === 'teacher.html' ? body(rel) : (fs.existsSync(path.join(ROOT, rel)) && !fs.statSync(path.join(ROOT, rel)).isDirectory() ? fs.readFileSync(path.join(ROOT, rel)) : null);
    if (!b) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: b, contentType: TYPES[path.extname(rel)] || 'application/octet-stream' }); });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const opened = []; await p.exposeFunction('__open', (u) => opened.push(u)); await p.addInitScript(() => { window.open = (u) => { window.__open(String(u)); return null; }; });
  await p.clock.setFixedTime(new Date('2026-12-01T23:50:00+01:00'));
  await p.goto('http://el.local/teacher.html'); await p.waitForTimeout(2000);
  const ok = await p.evaluate(() => { const b = document.querySelector('[data-do="cmtry"]'); if (!b) return false; b.click(); return true; }); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(OUT, name) });
  console.log(name, ok ? 'try button found' : 'NO TRY BUTTON', await p.evaluate(() => [...document.querySelectorAll('.cmday')].map((x) => x.textContent.slice(0, 70))));
  await p.evaluate(() => { const b = [...document.querySelectorAll('.cmday')].pop(); b && b.click(); }); await p.waitForTimeout(300);
  console.log('opened:', opened, errs.length ? errs : 'no errors');
  await ctx.close();
}
await shot(CHROMEBOOK, '1-chromebook.png');
await shot(PHONE, '2-phone.png');
await browser.close();
