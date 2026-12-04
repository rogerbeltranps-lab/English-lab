// ⛶ Full screen keeps the student where they were (problem report, 2ESOB, 4 Dec 2026: "when doing full screen the screen moves up to
// the top"): a student far down a step (the extra practice of a grammar step) pressed ⛶ Full screen and the page jumped back to the
// step's title. Entering and leaving the full screen view must keep the same question on screen, at about the same height.
import { school, NOW } from './world.mjs';
const LP = '4eso/seasons-and-celebrations/where-traditions-come-from.html';

export default [{
  name: 'Full screen of a step: pressing ⛶ far down the step keeps the same question on screen, in and out',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open(LP);
    // the step with the most questions (one of the page's grammar steps)
    await p.evaluate(() => { let best = null, m = 0; document.querySelectorAll('.tab[data-panel]').forEach((b) => { const n = document.querySelectorAll('#' + b.dataset.panel + ' .question').length; if (n > m) { m = n; best = b; } }); if (best) best.click(); });
    await p.waitForTimeout(600);
    const n = await p.evaluate(() => { const qs = document.querySelectorAll('.lp-panels>.panel.active .question'); qs.forEach((q, i) => { q.dataset.t33 = i; }); return qs.length; });
    t.ok(n >= 6, 'the step should have several questions to scroll down to');
    if (n < 6) return;
    const k = Math.min(5, n - 1);
    // where question k is on screen (null when it is not)
    const at = () => p.evaluate((k) => { const q = document.querySelector('[data-t33="' + k + '"]'); if (!q) return null; const y = q.getBoundingClientRect().top; return y > 40 && y < innerHeight - 40 ? Math.round(y) : null; }, k);
    await p.evaluate((k) => { const q = document.querySelector('[data-t33="' + k + '"]'); scrollTo(0, q.getBoundingClientRect().top + scrollY - 220); }, k);
    await p.waitForTimeout(600);
    const y0 = await at(), sy = await p.evaluate(() => Math.round(scrollY));
    t.ok(y0 !== null && sy > 200, `after scrolling down, question ${k + 1} should be on screen (scrollY ${sy}, at ${y0})`);
    if (y0 === null) return;
    await p.click('.elslpfl');
    await p.waitForTimeout(1500);
    t.ok(await p.evaluate(() => document.body.classList.contains('elslpfs')), 'pressing the floating ⛶ Full screen did not open the step full screen');
    const y1 = await at();
    t.ok(y1 !== null && Math.abs(y1 - y0) < 90, `in full screen question ${k + 1} should still be on screen near the same height (before ${y0}, now ${y1}): the page jumped`);
    await p.click('.elslpbar .ex');
    await p.waitForTimeout(1500);
    t.ok(await p.evaluate(() => !document.body.classList.contains('elslpfs')), '✕ Exit did not leave the full screen view');
    const y2 = await at();
    t.ok(y2 !== null && Math.abs(y2 - y0) < 90, `after ✕ Exit question ${k + 1} should still be on screen near the same height (before ${y0}, now ${y2}): the page jumped`);
  },
}];
