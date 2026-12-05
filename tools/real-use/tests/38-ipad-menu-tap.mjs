// 🧭 The side menu on an iPad (Roger, 5 Dec 2026, iPad, his board in the 👁 student view with the icon strip closed: "When I touch the
// menu I want it to open and keep open. Then when I touch the screen again the menu shrinks again"). A finger has no hover, so the
// first tap anywhere on the closed strip opens it (and does not open the page of that icon), it stays open, a tap on the page only
// closes it (it presses nothing there), and once open a tap on an item works as usual. A Chromebook's mouse is unchanged: a click on
// an icon opens its page at once. Invented students only.
import { school, NOW } from './world.mjs';
const open = (p) => p.evaluate(() => !!document.querySelector('.app>aside.side.elopen'));
const width = (p) => p.evaluate(() => Math.round(document.querySelector('.app>aside.side').getBoundingClientRect().width));
const ready = (p) => p.waitForFunction(() => { const a = document.querySelector('.app>aside.side'); return a && a.dataset.elmini && a.querySelector('a.nv[href]'); }, null, { timeout: 20000 }).catch(() => {});
// the first menu item that leaves the board (a real page, not the board itself)
const item = (p) => p.evaluate(() => { const a = [...document.querySelectorAll('.app>aside.side a.nv[href]:not(.sub)')].find((x) => x.offsetParent && !/today\.html(#|$)|^#/.test(x.getAttribute('href')));
  if (!a) return null; a.setAttribute('data-ru-it', '1'); const r = a.getBoundingClientRect(); return { x: r.left + 24, y: r.top + r.height / 2, href: a.getAttribute('href') }; });

export default [{
  name: '🧭 On an iPad a tap on the closed side menu opens it and keeps it open; a tap on the page closes it and presses nothing',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW, size: t.IPAD })).open('today.html');
    await ready(p);
    await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('#el-rem').forEach((x) => x.remove()); });
    t.ok(!(await open(p)), 'on an iPad the side menu is already open when the board opens (it should be a strip of icons)');
    const it = await item(p);
    t.ok(!!it, 'the side menu has no item that opens another page');
    if (!it) return;
    await p.touchscreen.tap(it.x, it.y);
    await p.waitForTimeout(600);
    t.ok(/today\.html/.test(p.url()), `the first tap on the closed menu opened ${p.url()} (it should only open the menu)`);
    t.ok(await open(p), 'a tap on the closed menu did not open it');
    t.ok((await width(p)) > 200, `the menu opened but is only ${await width(p)} px wide (labels hidden)`);
    await p.waitForTimeout(1200);
    t.ok(await open(p), 'the menu closed by itself after the tap (it should stay open)');
    // a tap on the page: the menu closes and nothing on the page is pressed
    await p.evaluate(() => { window.__ruPressed = 0; document.addEventListener('click', () => { window.__ruPressed++; }); });
    const at = { x: 760, y: 420 };   // the middle of the board, right of the open menu
    await p.touchscreen.tap(at.x, at.y);
    await p.waitForTimeout(600);
    t.ok(!(await open(p)), 'a tap on the page did not close the menu');
    t.ok((await p.evaluate(() => window.__ruPressed)) === 0, 'the tap that closed the menu also pressed something on the page');
    t.ok(/today\.html/.test(p.url()), `the tap that closed the menu left the board (${p.url()})`);
    // open again, then a tap on an item opens its page
    await p.touchscreen.tap(it.x, it.y);
    await p.waitForTimeout(500);
    const it2 = await p.evaluate(() => { const a = document.querySelector('[data-ru-it]'); const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await Promise.all([p.waitForNavigation({ timeout: 15000 }).catch(() => {}), p.touchscreen.tap(it2.x, it2.y)]);
    t.ok(!/today\.html/.test(p.url()), 'with the menu open, a tap on an item did not open its page');
    // 📚 Study (a card that opens its sub-items): on the closed strip the first tap opens the menu, not only Study's sub-items
    const p2 = await (await t.device(alex, { now: NOW, size: t.IPAD })).open('today.html');
    await ready(p2);
    await p2.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('#el-rem').forEach((x) => x.remove()); });
    const st = await p2.evaluate(() => { const a = document.querySelector('.app>aside.side .nvg>.nv.grp'); if (!a) return null; const r = a.getBoundingClientRect(); return { x: r.left + 24, y: r.top + r.height / 2, was: a.closest('.nvg').classList.contains('open') }; });
    if (t.ok(!!st, 'the side menu has no 📚 Study card')) {
      await p2.touchscreen.tap(st.x, st.y); await p2.waitForTimeout(500);
      t.ok(await open(p2), 'a tap on 📚 Study in the closed menu did not open the menu');
      t.ok((await p2.evaluate(() => document.querySelector('.app>aside.side .nvg>.nv.grp').closest('.nvg').classList.contains('open'))) === st.was, 'the first tap on 📚 Study in the closed menu also opened or closed its sub-items');
    }
  },
}, {
  name: '🧭 On a Chromebook a mouse click on an icon of the side menu still opens its page at once',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open('today.html');
    await ready(p);
    await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('#el-rem').forEach((x) => x.remove()); });
    const it = await item(p);
    if (!t.ok(!!it, 'the side menu has no item that opens another page')) return;
    await Promise.all([p.waitForNavigation({ timeout: 15000 }).catch(() => {}), p.click('[data-ru-it]')]);
    t.ok(!/today\.html/.test(p.url()), 'on a Chromebook a click on a menu icon did not open its page');
  },
}];
