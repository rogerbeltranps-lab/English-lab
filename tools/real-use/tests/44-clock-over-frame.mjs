// 🕒 The time never covers a button of the page inside the class frame (problem report, 4ESO A, 9 Dec 2026: "la hora tapa botones", in a
// class game). In class mode a student's page runs inside class.html (the full screen that lasts from page to page) and class.html draws
// the 🕒 pill. It moves down below any button under it, but it looked only at class.html, where the whole page is one frame, so it sat on
// the game's ⚠️ and 🔊. Now it looks inside the frame too. The robot opens a class game inside class.html in full screen.
import { school } from './world.mjs';

const GAME = '/lab/game/play.html?g=4ESOA&ca=0';

export default [{
  name: '🕒 The time sits below the game\'s ⚠️ and 🔊 inside the class frame, never on them',
  async run(t) {
    const { alex } = await school(t);
    const sid = Date.now();
    await t.seed({
      'live/4ESOA': { game: true, on: true, at: sid, sid, mode: 'cb', phase: 'play', title: '🕵️ Code Breakers · LP4 · Grammar · Future plans',
        cb: { decks: ['2eso-ls2-lp3-grammar'], wd: ['2eso-ls2-lp3-vocab'], end: sid + 10 * 60e3, pl: {} } },
      'live/4ESOA/answers/alex.sample@ietramuntana.cat': { sid, a: {}, cb: { pw: 'plan', ws: ['plan', 'meet'] } },
    });
    const d = await t.device(alex, { size: { name: 'chromebook-full', width: 1366, height: 768, chromeos: true } });
    // the robot's browser has no real full screen: class.html is told it is in one (as after the student's tap)
    await d.ctx.addInitScript(() => { if (window.top === window) Object.defineProperty(Document.prototype, 'fullscreenElement', { configurable: true, get() { return document.documentElement; } }); });
    const p = await d.open('class.html?u=' + encodeURIComponent(GAME), { wait: 'none' });
    const fr = () => p.frames().find((f) => /play\.html/.test(f.url()) && !/class\.html/.test(f.url()));
    await t.until(() => !!fr(), (x) => x, 20000);
    const f = fr();
    t.ok(!!f, 'no class game inside class.html');
    if (!f) return;
    await f.evaluate(() => { const c = document.getElementById('el-fs'); if (c) c.remove(); }).catch(() => {});
    await f.waitForSelector('.top .btn', { timeout: 20000 }).catch(() => {});
    await p.evaluate(() => dispatchEvent(new Event('resize')));
    await p.waitForTimeout(1500);
    const clock = await p.evaluate(() => { const c = document.getElementById('el-clock'); if (!c || c.hidden) return null; const r = c.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
    t.ok(!!clock, 'class.html in full screen shows no 🕒 time');
    if (!clock) return;
    const btns = await f.evaluate(() => [...document.querySelectorAll('.top .btn,.top button')].filter((e) => e.offsetParent)
      .map((e) => { const r = e.getBoundingClientRect(); return { n: e.textContent.trim().slice(0, 6), l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
    t.ok(btns.length > 0, 'the game shows no buttons in its top bar');
    const over = btns.filter((b) => b.l < clock.r && b.r > clock.l && b.t < clock.b && b.b > clock.t).map((b) => b.n);
    t.ok(!over.length, 'the 🕒 time covers the game\'s buttons: ' + over.join(', '));
  },
}];
