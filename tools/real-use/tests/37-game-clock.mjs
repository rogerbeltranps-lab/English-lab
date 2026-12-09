// 🕒 The clock never covers the class game's buttons (problem report, 4ESOA, 9 Dec 2026: "la hora tapa botones", 🚀 Space rescue on a
// Chromebook in full screen, 1366 × 768). In class mode the game runs inside class.html, which draws the clock; it only saw its frame, so
// the clock stayed at the top right, on the game's ⚠️ and 🔊. Now it looks inside the frame too.
import { school } from './world.mjs';
import { CHROMEBOOK_FULL } from '../../devices.mjs';

const GAME = 'lab/game/play.html?g=4ESOA&ca=0';
export default [{
  name: 'Class game: the 🕒 clock never sits on the top bar (Space rescue, Chromebook full screen)',
  async run(t) {
    const { alex } = await school(t);
    const sid = Date.now();
    await t.seed({
      'live/4ESOA': { game: true, on: true, at: sid, sid, mode: 'cb', phase: 'play', title: '🚀 Space rescue · 🎄 Christmas special',
        cb: { th: 'sr', decks: ['2eso-ls2-lp3-grammar'], wd: ['2eso-ls2-lp3-vocab'], end: sid + 10 * 60e3, pl: {} } },
      'live/4ESOA/answers/alex.sample@ietramuntana.cat': { sid, a: {}, cb: { pw: 'plan', ws: ['plan', 'meet'] } },
    });
    const d = await t.device(alex, { size: CHROMEBOOK_FULL });
    const p = await d.open('class.html', { wait: 'none' });
    await p.waitForSelector('#el-shell');
    await p.evaluate((g) => { document.getElementById('el-shell').src = new URL(g, location.href).href; }, GAME);
    const fr = () => p.frames().find((f) => /game\/play\.html/.test(f.url()));
    await t.until(() => !!fr(), (x) => x, 15000);
    const f = fr();
    // in class the shell is in full screen (a tap on the cover); the robot's browser has no real one, so both documents are told so
    for (const w of [p, f]) await w.evaluate(() => { Object.defineProperty(Document.prototype, 'fullscreenElement', { configurable: true, get() { return window.top.document.documentElement; } });
      const c = document.getElementById('el-fs'); if (c) c.remove(); document.dispatchEvent(new Event('fullscreenchange')); });
    await f.waitForSelector('.tile, #cbwa', { timeout: 20000 });
    const covers = () => p.evaluate(() => {
      const c = document.getElementById('el-clock'); if (!c || c.hidden) return 'not shown';
      const r = c.getBoundingClientRect(), fe = document.getElementById('el-shell'), fo = fe.getBoundingClientRect();
      const hit = [...fe.contentDocument.querySelectorAll('button,a[href],input,.pill')].filter((e) => { const b = e.getBoundingClientRect();
        return b.width > 0 && b.left + fo.left < r.right && b.right + fo.left > r.left && b.top + fo.top < r.bottom && b.bottom + fo.top > r.top; })
        .map((e) => (e.textContent || e.tagName).trim().slice(0, 14));
      return hit.length ? `over ${hit.join(', ')} (at ${Math.round(r.left)},${Math.round(r.top)})` : '';
    });
    for (const ms of [400, 1500, 3000]) { await p.waitForTimeout(ms); const c = await covers(); t.ok(!c, `inside class.html, after ${ms} ms the clock is ${c}`); }
  },
}];
