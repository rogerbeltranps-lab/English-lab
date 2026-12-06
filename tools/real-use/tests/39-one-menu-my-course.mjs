// 🗂 My course and one menu per person (Roger, 5 Dec 2026, iPad: "al tocar My course ja va a un lloc i el que hauria de passar és que
// sobre el desplegable només … tampoc entenc pq … depèn d'on vagi tinc dos menús diferents"). A student's 🗂 My course only opens and
// closes its LSs, on a tap or a click, and never leaves the page. Roger on his own board gets the dashboard's menu, the same as on the
// course and LS pages. Invented students only.
import { school, NOW } from './world.mjs';
const ready = (p) => p.waitForFunction(() => document.querySelector('.app>aside.side .nvs a.nv[href]'), null, { timeout: 20000 }).catch(() => {});
const clean = (p) => p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('#el-rem').forEach((x) => x.remove()); });
const course = (p) => p.evaluate(() => { const h = [...document.querySelectorAll('.app>aside.side .nvg')].find((g) => /^course:/.test(g.dataset.g));
  if (!h) return null; const a = h.querySelector(':scope>.nv'); const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, open: h.classList.contains('open'), link: a.tagName === 'A' }; });
const isOpen = (p) => p.evaluate(() => [...document.querySelectorAll('.app>aside.side .nvg')].find((g) => /^course:/.test(g.dataset.g)).classList.contains('open'));

export default [{
  name: '🗂 A student\'s My course only opens and closes its LSs (iPad tap and Chromebook click), never leaves the page',
  async run(t) {
    const { alex } = await school(t);
    for (const size of [t.IPAD, undefined]) {
      const p = await (await t.device(alex, size ? { now: NOW, size } : { now: NOW })).open('today.html');
      await ready(p); await clean(p);
      const dev = size ? 'iPad' : 'Chromebook';
      // open the strip first (finger: a tap on it; mouse: hover), then press My course
      if (size) { const r = await p.evaluate(() => { const a = document.querySelector('.app>aside.side'); const b = a.getBoundingClientRect(); return { x: b.left + 20, y: b.top + 200 }; }); await p.touchscreen.tap(r.x, r.y); await p.waitForTimeout(400); }
      else { await p.mouse.move(30, 300); await p.waitForFunction(() => document.querySelector('.app>aside.side').classList.contains('elopen'), null, { timeout: 3000 }).catch(() => {}); }
      await p.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {}); await p.waitForTimeout(700); // the strip has finished opening and the menu is drawn for good
      const c = await course(p);
      if (size) t.ok(await p.evaluate(() => document.querySelector('.app>aside.side').classList.contains('elopen')), `${dev}: the first tap on the strip did not open it`);
      if (!t.ok(!!c, `${dev}: the student menu has no 🗂 My course card with its LSs`)) continue;
      t.ok(!c.link, `${dev}: 🗂 My course is still a link to another page`);
      const head = p.locator('.app>aside.side .nvg[data-g^="course:"]>.nv').first();
      const under = (x, y) => p.evaluate(([a, b]) => { const e = document.elementFromPoint(a, b); return e ? `${e.tagName}.${[...e.classList].join('.')} "${(e.textContent || '').trim().slice(0, 40)}"` : 'nothing'; }, [x, y]);
      // the daily ✅ Finish all your activities card can pop up after the first clean (once the account's work is read): take it away before each press
      const tap = async (x, y) => { await clean(p); if (size) return p.touchscreen.tap(x, y); try { await head.click({ timeout: 5000 }); } catch (e) { t.ok(false, `${dev}: My course can't be clicked: ${String(e.message).split('\n').find((l) => /intercept|visible|stable/.test(l)) || e.message.slice(0, 160)}`); } };
      const flip = (want) => p.waitForFunction((w) => [...document.querySelectorAll('.app>aside.side .nvg')].find((g) => /^course:/.test(g.dataset.g)).classList.contains('open') === w, want, { timeout: 3000 }).catch(() => {});
      await tap(c.x, c.y); await flip(!c.open);
      t.ok(/today\.html/.test(p.url()), `${dev}: pressing My course left the board (${p.url()})`);
      t.ok((await isOpen(p)) !== c.open, `${dev}: pressing My course did not open or close its LSs (under the point: ${await under(c.x, c.y)})`);
      const c2 = (await course(p)) || c; await tap(c2.x, c2.y); await flip(c.open);
      t.ok((await isOpen(p)) === c.open, `${dev}: pressing My course again did not put its LSs back`);
      t.ok(/today\.html/.test(p.url()), `${dev}: the second press on My course left the board`);
    }
  },
}, {
  name: '🧭 Roger on his own board has the dashboard\'s menu, the same as on a course page',
  async run(t) {
    const { roger } = await school(t);
    const d = await t.device(roger, { now: NOW, size: t.IPAD });
    const p = await d.open('today.html');
    await p.waitForFunction(() => document.querySelector('.app>aside.side .nvs.eltm .nv.tm'), null, { timeout: 25000 }).catch(() => {});
    const a = await p.evaluate(() => ({ tm: !!document.querySelector('.app>aside.side .nvs.eltm .nv.tm'), brand: (document.querySelector('.app>aside.side .brand') || {}).textContent || '', mini: document.body.classList.contains('elmini'),
      items: [...document.querySelectorAll('.app>aside.side .nv .lb')].map((x) => x.textContent.trim()) }));
    t.ok(a.tm, `Roger's own board still shows the students' menu (${a.items.slice(0, 4).join(', ')}), not the dashboard's`);
    t.ok(/Teacher dashboard/.test(a.brand), `Roger's own board's menu is headed "${a.brand}", not "Teacher dashboard"`);
    t.ok(!a.mini, 'Roger\'s own board still has the students\' icon strip');
    const q = await d.open('2eso/index.html');
    await q.waitForFunction(() => document.querySelector('.eltm .nv.tm'), null, { timeout: 25000 }).catch(() => {});
    const b = await q.evaluate(() => [...document.querySelectorAll('.eltm .nv.tm .lb')].map((x) => x.textContent.trim()));
    t.ok(b.length > 5 && a.items.slice(0, 6).join('|') === b.slice(0, 6).join('|'), `the menu on Roger's board (${a.items.slice(0, 6).join(', ')}) is not the course page's (${b.slice(0, 6).join(', ')})`);
  },
}];
