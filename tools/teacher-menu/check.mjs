// 🧭 The teacher's menu on 🎯 Practise and 🧠 Flashcards (Roger, 30 Nov 2026, Mac Chrome: "Look a bug!"). The browser tab of the morning's
// class mode kept its class-tab mark (sessionStorage el_cmtab, el-catalog.js), so once class mode had stopped 🧠 Flashcards
// (lab/practice.html#deck) took the whole width and the dashboard's side menu spread across the page as one long list, pushing the cards
// out of sight. This check opens the page as the teacher, with invented data and no database, and fails when:
//   • in a normal tab, and in the class tab after class mode has stopped, the menu is not the 240 px column beside the page;
//   • the class tab's other English Lab pages (🎲 Games) show the menu across the whole width (they hide it, as the class tab does);
//   • the teacher's page drawn first for a student (a student's el_who on this browser) keeps the students' icon strip or its brand.
// Every request outside the repo is blocked; el-cloud.js is replaced by a stub that says "the teacher is signed in".
// Usage: node tools/teacher-menu/check.mjs        → exit 1 and a list of what broke.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { CHROMEBOOK, contextOptions } from '../devices.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const srv = http.createServer((q, s) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].split('#')[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (/el-cloud\.js$/.test(f)) { s.writeHead(200, { 'content-type': 'text/javascript' }); return s.end('export {};'); }   // the stub below stands in for it
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
});
await new Promise((r) => srv.listen(0, r));
const BASE = `http://localhost:${srv.address().port}/`;
const browser = await chromium.launch();
const problems = [];
const WIDE = { name: 'mac', width: 1440, height: 900 };

async function look(dev, url, { first = 'teacher', cmtab = false } = {}) {
  const ctx = await browser.newContext(contextOptions(dev, browser));
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await ctx.addInitScript(([first, cmtab]) => {
    try { localStorage.setItem('el_who', JSON.stringify(first === 'student' ? { role: 'student', group: '4ESOA' } : { role: 'teacher' }));
      if (cmtab) sessionStorage.setItem('el_cmtab', '1'); } catch (e) {}
    window.ELCloud = { viewing: null, isTeacher: () => true, isTester: () => false, viewGroup: () => null, group: () => null, onUser(cb) { setTimeout(() => cb({ uid: 'teacher-demo' }), 300); } };
  }, [first, cmtab]);
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => { if (!/Failed to fetch dynamically imported module: https?:\/\/(?!localhost)/.test(e.message)) errs.push(e.message); });   // a blocked outside file (Firebase) is not the page's fault
  await page.goto(BASE + url); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const s = document.querySelector('.app>aside.sidebar'), m = document.querySelector('main.content'), b = s && s.querySelector('.brand');
    const sr = s && s.getBoundingClientRect(), mr = m && m.getBoundingClientRect();
    return { shown: !!s && getComputedStyle(s).display !== 'none' && sr.width > 0, w: sr ? Math.round(sr.width) : 0, mainX: mr ? Math.round(mr.left) : 0,
      tm: !!(s && s.querySelector('.eltm .nv.tm')), brand: b ? b.textContent.trim() : '', mini: document.body.classList.contains('elmini'), strip: !!(s && s.querySelector('.elmtop')) };
  });
  await ctx.close();
  return { ...r, errs };
}

const cases = [
  ['🧠 Flashcards', 'lab/practice.html#deck'],
  ['🎯 Practise', 'lab/practice.html'],
];
for (const dev of [CHROMEBOOK, WIDE]) {
  for (const [name, url] of cases) {
    for (const cmtab of [false, true]) {
      const at = `${name} on ${dev.name}${cmtab ? ' (the class tab, class mode stopped)' : ''}`;
      const r = await look(dev, url, { cmtab });
      if (r.errs.length) problems.push(`${at}: ${r.errs.join(' | ')}`);
      if (!r.shown || !r.tm) problems.push(`${at}: the teacher's menu is not shown`);
      else if (r.w > 260) problems.push(`${at}: the menu is ${r.w} px wide (it spreads across the page)`);
      if (r.mainX < 200) problems.push(`${at}: the page starts at ${r.mainX} px, under or over the menu`);
      if (r.brand !== 'Teacher dashboard') problems.push(`${at}: the menu's title is "${r.brand}"`);
    }
  }
  // 🎲 Games in the class tab: the class tab hides its menu, but never draws it across the whole page
  const g = await look(dev, 'lab/index.html', { cmtab: true });
  if (g.shown && g.w > 260) problems.push(`🎲 Games on ${dev.name} (the class tab): the menu is ${g.w} px wide (it spreads across the page)`);
  // drawn first for a student (a student's el_who on this browser), then the teacher signs in
  const s = await look(dev, 'lab/practice.html#deck', { first: 'student' });
  if (s.mini || s.strip) problems.push(`🧠 Flashcards on ${dev.name}, first drawn for a student: the students' icon strip stays`);
  if (s.brand !== 'Teacher dashboard') problems.push(`🧠 Flashcards on ${dev.name}, first drawn for a student: the menu's title is "${s.brand}"`);
  if (s.w > 260 || s.w < 200) problems.push(`🧠 Flashcards on ${dev.name}, first drawn for a student: the menu is ${s.w} px wide`);
}
await browser.close(); srv.close();
if (problems.length) { console.log('✗ The teacher\'s menu on Practise and Flashcards:\n  • ' + problems.join('\n  • ')); process.exit(1); }
console.log('✓ The teacher\'s menu on Practise and Flashcards: a 240 px column beside the page, in a normal tab and in the class tab.');
