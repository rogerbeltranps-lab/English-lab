// ⛶ Full screen keeps the student where they were (problem report, 2ESOB, 4 Dec 2026: "when doing full screen the screen moves up to
// the top"): a student far down a step (the extra practice of a grammar step) pressed ⛶ Full screen and the page jumped back to the
// step's title. Entering and leaving the full screen view must keep the same question on screen.
import { school, NOW } from './world.mjs';
const LP = '4eso/seasons-and-celebrations/where-traditions-come-from.html';

// the question nearest the middle of the screen, and its distance from the top of the screen
const place = (p) => p.evaluate(() => {
  const qs = [...document.querySelectorAll('.lp-panels>.panel.active .question')];
  return qs.map((q, i) => [i, q.getBoundingClientRect().top]).filter(([, y]) => y > 60 && y < innerHeight - 40)[0] || null;
});

export default [{
  name: 'Full screen of a step: pressing ⛶ far down the step keeps the same question on screen, in and out',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open(LP);
    // the step with the most questions (the page's own grammar or practice step)
    await p.evaluate(() => { let best = null, m = 0; document.querySelectorAll('.tab[data-panel]').forEach((b) => { const n = document.querySelectorAll('#' + b.dataset.panel + ' .question, [data-panel-id="' + b.dataset.panel + '"] .question').length; if (n > m) { m = n; best = b; } }); if (best) best.click(); });
    await p.waitForTimeout(400);
    const n = await p.evaluate(() => document.querySelectorAll('.lp-panels>.panel.active .question').length);
    t.ok(n >= 6, 'the grammar step should have several questions to scroll down to');
    await p.evaluate(() => { const qs = document.querySelectorAll('.lp-panels>.panel.active .question'); const q = qs[Math.min(5, qs.length - 1)]; scrollTo(0, q.getBoundingClientRect().top + scrollY - 200); });
    await p.waitForTimeout(400);
    const before = await place(p);
    t.ok(before && before[0] > 0, 'after scrolling down, a later question should be on screen');
    if (!before) return;
    await p.click('.elslpfl');
    await p.waitForTimeout(1300);
    t.ok(await p.evaluate(() => document.body.classList.contains('elslpfs')), 'pressing the floating ⛶ Full screen did not open the step full screen');
    t.ok(await p.evaluate(() => scrollY > 200), 'entering full screen jumped back to the top of the step');
    const inFs = await place(p);
    t.ok(inFs && Math.abs(inFs[0] - before[0]) <= 1, `in full screen the student should still see question ${before[0] + 1}, not ${inFs ? inFs[0] + 1 : 'none'}`);
    await p.click('.elslpbar .ex');
    await p.waitForTimeout(1300);
    t.ok(await p.evaluate(() => !document.body.classList.contains('elslpfs') && scrollY > 200), 'leaving full screen jumped back to the top of the step');
    const after = await place(p);
    t.ok(after && Math.abs(after[0] - before[0]) <= 1, `after ✕ Exit the student should still see question ${before[0] + 1}, not ${after ? after[0] + 1 : 'none'}`);
  },
}];
