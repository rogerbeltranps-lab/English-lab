// 🎓 When the class ends, students stay where they are (Roger, 3 Dec 2026: "quan és la hora vull que els alumnes es quedin on estaven i si
// volen, només si volen, poden anar a un altre lloc"). During class mode the student's page runs inside class.html (the full screen that
// lasts from page to page); when the class ended (or ⏹ Stop), that page used to reload itself out of the frame, so the student lost the
// tab they were on, where they had scrolled to and anything typed in the last second. Now the page only leaves full screen and stays.
import { school, NOW } from './world.mjs';
const LP1 = '4eso/seasons-and-celebrations/getting-started.html';

export default [{
  name: '🎓 Class over: the student stays on the same page and tab, nothing reloads',
  async run(t) {
    const { alex } = await school(t);
    const until = NOW + 50 * 60e3;
    const p = await (await t.device(alex, { now: NOW })).open(LP1);
    await t.seed({ 'live/4ESOA': { go: { cm: true, u: LP1, p: 'read', pn: 'Reading', t: 'LP1 Getting started', at: NOW, s: NOW - 60e3, lock: true, until }, fs: { on: true, at: NOW, until, cm: NOW - 60e3 } } });
    await p.waitForURL(/class\.html/, { timeout: 20000 }).catch(() => {});
    t.ok(/class\.html/.test(p.url()), 'in class mode the page did not open inside class.html (the class full screen): ' + p.url());
    const fr = () => p.frames().find(f => /getting-started\.html/.test(f.url()));
    await t.until(() => !!fr(), (x) => x, 15000);
    const f = fr();
    t.ok(!!f, 'no learning path page inside class.html');
    if (!f) return;
    await f.waitForSelector('.tab[data-panel]', { timeout: 20000 }).catch(() => {});
    // the student works on another tab of the page, and the page remembers it was not reloaded
    const tab = await f.evaluate(() => { const ts = [...document.querySelectorAll('.tab[data-panel]')].filter(x => x.offsetParent && !x.classList.contains('active')); const x = ts[ts.length - 1]; if (x) x.click(); window.__elStay = 1; return x ? x.dataset.panel : ''; });
    // the class ends (⏹ Stop or the end of the class: go and fs go)
    await t.seed({ 'live/4ESOA': { go: null, fs: null } });
    await new Promise((r) => setTimeout(r, 5000));
    const f2 = fr();
    const still = f2 ? await f2.evaluate(() => window.__elStay === 1).catch(() => false) : false;
    t.ok(still, 'when the class ended the student\'s page reloaded (or left): ' + p.url());
    const act = f2 ? await f2.evaluate(() => (document.querySelector('.tab.active[data-panel]') || {}).dataset?.panel || '').catch(() => '') : '';
    t.ok(!tab || act === tab, `when the class ended the student was moved from the tab "${tab}" to "${act}"`);
    const lock = f2 ? await f2.locator('#el-lock').count().catch(() => 0) : 0;
    t.ok(!lock, 'the 🔒 class mode bar stays after the class ended');
  },
}];
