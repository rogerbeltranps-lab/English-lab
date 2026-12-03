// 🔁 Learn from your mistakes takes every right version the correction names (problem report, 2ESOB, 3 Dec 2026: "I put the correct
// forme but say that it's incorrect"). A writing mistake "the match is finish" had the fix "the match is over" and the why "We say
// “the match is over” or “the match finishes”"; the student typed "the match finishes" and got ✗ Not yet. Every version the why gives
// in quotes now counts (alone or in the whole sentence), never one after "not", and the mistake itself still doesn't.
import { school, NOW } from './world.mjs';

export default [{
  name: 'Mistakes: a writing fix counts every right version its why names in quotes, never the mistake or a "not" one',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open('today.html#mistakes');
    await t.until(() => p.evaluate(() => typeof mxCheck), (v) => v === 'function', 15000).catch(() => {});
    t.ok(await p.evaluate(() => typeof mxCheck) === 'function', 'Learn from your mistakes has no answer check');
    const r = await p.evaluate(() => {
      const x = { src: 'w', w: 'the match is finish', fix: 'the match is over', why: 'We say “the match is over” or “the match finishes”, not “the match is finished”.',
        sent: 'After that, the red team scores a goal, but the match is finish.', rows: [] };
      return ['the match finishes', 'The match is over', 'After that, the red team scores a goal, but the match finishes.', 'the match is finish', 'the match is finished']
        .map((v) => mxCheck(x, v));
    });
    t.ok(r[0], '"the match finishes" (named in the why) was refused');
    t.ok(r[1], 'the fix itself was refused');
    t.ok(r[2], 'the whole sentence with "the match finishes" was refused');
    t.ok(!r[3], 'the mistake itself was accepted');
    t.ok(!r[4], 'a version the why says "not" to was accepted');
  },
}];
