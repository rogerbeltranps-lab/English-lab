// 🆕 A new term starts with an empty ✅ To do (Roger, 30 Nov 2026: "always when we start a term, the old to do task don't sum up. We reset them").
// On NOW (Wed 25 Nov, Term 2) Alex has left LP2's Writing undone: it was taught on 28 Oct (Term 1), so it is no longer To do,
// while LP3's Listening chart, taught again on 23 Nov (Term 2), still is. The student can still open the Term 1 tab.
import { school, NOW, ALEX_WORK } from './world.mjs';

export default [{
  name: '🆕 New term: ✅ To do lists only what was taught this term; a Term 1 tab never done no longer adds up',
  async run(t) {
    const st = JSON.parse(ALEX_WORK.ls2Celebrations4ESO);
    delete st.done.write; delete st.doneAt.write;
    const { alex } = await school(t, { work: Object.assign({}, ALEX_WORK, { ls2Celebrations4ESO: JSON.stringify(st) }) });
    const p = await (await t.device(alex, { now: NOW })).open('today.html#todo');
    await p.waitForSelector('.box.todo', { timeout: 15000 });
    await p.waitForFunction(() => /Listening chart/.test((document.querySelector('.box.todo') || {}).innerText || ''), null, { timeout: 15000 }).catch(() => {});
    const box = await p.$eval('.box.todo', (e) => e.innerText);
    t.ok(/Listening chart/.test(box), `✅ To do should still list LP3's Listening chart, taught this term (it shows: ${JSON.stringify(box.slice(0, 900))})`);
    t.ok(!/Celebrations around the world/.test(box), `✅ To do should not list LP2 (Writing taught in Term 1, never done) (it shows: ${JSON.stringify(box.slice(0, 900))})`);
    const lp2 = await (await t.device(alex, { now: NOW })).open('4eso/seasons-and-celebrations/celebrations-around-the-world.html');
    t.ok(await lp2.$('.tab[data-panel="write"]'), 'the Term 1 Writing tab should still be there to do on LP2');
  },
}];
