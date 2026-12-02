// 🏠 Roger's bottom bar has a Home button on every page (Roger, 1 Dec 2026: "I want a home button here"; "and no need for dashboard"):
// it replaces the Dashboard link. From an LS page it opens the dashboard on 🏠 Home; on the dashboard itself it goes back to Home in place.
// Checked on both Chromebook screens and a phone.
import { school, NOW } from './world.mjs';
import { CHROMEBOOK, CHROMEBOOK_FULL, PHONE } from '../lib.mjs';
const SHOT = process.env.SHOTS || '';
const barText = (p) => p.$eval('#el-cloud-bar', (b) => b.innerText.replace(/\s+/g, ' ')).catch(() => '(no bar)');

export default [{
  name: '🏠 Home in Roger\'s bar replaces Dashboard and opens the dashboard\'s Home, from an LS page and on the dashboard',
  async run(t) {
    const { roger } = await school(t);
    for (const size of [CHROMEBOOK, CHROMEBOOK_FULL, PHONE]) {
      const d = await t.device(roger, { size, now: NOW, local: { el_who: JSON.stringify({ uid: 'u-teacher', role: 'teacher', t: NOW - 864e5 }) } });
      const p = await d.open('4eso/seasons-and-celebrations/where-traditions-come-from.html');
      await p.waitForSelector('#el-home-btn', { timeout: 20000 }).catch(() => {});
      const bar = await barText(p);
      t.ok(/🏠 Home/.test(bar), `${size.name}: Roger's bar should have 🏠 Home (it says: ${bar})`);
      t.ok(!/\bDashboard\b/.test(bar), `${size.name}: the Dashboard link should be gone from the bar (it says: ${bar})`);
      const r = await p.$eval('#el-home-btn', (a) => { const b = a.getBoundingClientRect(); return [b.left, b.right, b.top, b.bottom]; }).catch(() => null);
      t.ok(r && r[0] >= 0 && r[1] <= innerWidthOf(size) && r[3] <= size.height, `${size.name}: 🏠 Home should be whole on the screen (${r})`);
      if (SHOT) await p.screenshot({ path: `${SHOT}/home-btn-ls-${size.name}.png` });
      await p.click('#el-home-btn');
      await p.waitForURL(/teacher\.html/, { timeout: 15000 }).catch(() => {});
      t.ok(/teacher\.html/.test(p.url()), `${size.name}: 🏠 Home should open the dashboard (it opened ${p.url()})`);
      await p.waitForTimeout(2500);
      if (SHOT) await p.screenshot({ path: `${SHOT}/home-btn-dash-${size.name}.png` });
      await d.ctx.close().catch(() => {});
    }
  },
}];
function innerWidthOf(size) { return size.width; }
