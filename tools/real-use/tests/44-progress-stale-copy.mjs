// 📋 How I'm working reads each learning path's work from its own LS (problem report, 4ESOA, 9 Dec 2026: "i have 5 activities to do, but i
// did all of them"): an older copy of an LS2 store had stayed in the student's LS1 progress document, and 🎓 My progress › ✅ My activities
// read that copy (the first one it found), so tabs she had done showed ⏳ To do. Here Alex did the three LP3 tabs taught on Mon 23 Nov,
// and an old copy without them sits in her LS1 document: the page must count them as done.
import { school, NOW, ALEX_WORK } from './world.mjs';

export default [{
  name: 'My progress: a tab done counts as done, even with an older copy of the path in another LS',
  async run(t) {
    const st = JSON.parse(ALEX_WORK.ls2Traditions4ESO);
    ['chart', 'speak', 'talk'].forEach((k) => { st.done[k] = true; st.doneAt[k] = Date.parse('2026-11-23T17:00:00Z'); });
    const { alex } = await school(t, {
      work: Object.assign({}, ALEX_WORK, { ls2Traditions4ESO: JSON.stringify(st) }),
      extra: { 'students/u-alex/progress/4eso-my-real-routine': { data: { ls2Traditions4ESOLevel: 'safe', ls2Traditions4ESO: ALEX_WORK.ls2Traditions4ESO } } },
    });
    const p = await (await t.device(alex, { now: NOW })).open('today.html#progress-activities');
    const chip = (k) => p.locator(`button[data-do="hwf"][data-k="${k}"]`).innerText().catch(() => '');
    await t.until(() => chip('done'), (x) => /\d/.test(x), 15000).catch(() => {});
    const done = await chip('done'), todo = await chip('todo');
    t.ok(/·\s*3\b/.test(done), `the three tabs Alex did are not all ✅ Done (the chip says "${done}")`);
    t.ok(/·\s*0\b/.test(todo), `tabs Alex did still show as ⏳ To do (the chip says "${todo}")`);
  },
}];
