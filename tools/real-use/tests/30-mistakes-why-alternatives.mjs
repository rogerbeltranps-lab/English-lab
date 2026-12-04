// 🔁 Learn from your mistakes takes every right version the correction names (problem report, 2ESOB, 3 Dec 2026: "I put the correct
// forme but say that it's incorrect"). A mistake of the exam writing, "the match is finish", had the fix "the match is over" and the why
// "We say “the match is over” or “the match finishes”"; the student typed "the match finishes" and got ✗ Not yet. Every version the
// why gives in quotes now counts (alone or in the whole sentence), never one after "not", and the mistake itself still doesn't.
import { school, NOW, LS4 } from './world.mjs';
const RES = 'students/u-alex/results/' + LS4 + '__assessment';
const original = 'I went to the final with my cousin. After that, the red team scores a goal, but the match is finish. We were very happy.';
const errors = [{ orig: 'the match is finish', fix: 'the match is over', why: 'We say “the match is over” or “the match finishes”, not “the match is finished”.' }];

async function tryAnswer(p, v) {
  const item = p.locator('button.mxit', { hasText: 'the match is finish' }).first();
  await item.waitFor({ timeout: 20000 });
  await item.click();
  const box = p.locator('#mxin');
  await box.waitFor({ timeout: 5000 });
  await box.fill('');
  await box.click(); await p.keyboard.type(v, { delay: 5 });
  await p.locator('form[data-mx] button.sub').click();
  await p.locator('.mxfb').first().waitFor({ timeout: 5000 });
  return (await p.locator('.mxfb').first().getAttribute('class')) || '';
}

export default [{
  name: 'Mistakes: an exam-writing mistake counts every right version its why names in quotes, never the mistake or a "not" one',
  async run(t) {
    const { alex } = await school(t, { extra: { [RES]: { ls: LS4, activity: LS4 + '/assessment', paper: 'core-A',
      sections: { writing: { score: 7, max: 10 } }, showFrom: '2026-11-20T08:00:00.000Z', report: { writing: { original, errors } } } } });
    const cases = [['the match finishes', true], ['After that, the red team scores a goal, but the match finishes.', true],
      ['the match is over', true], ['the match is finished', false]];
    for (const [v, ok] of cases) {
      const p = await (await t.device(alex, { now: NOW })).open('today.html#mistakes');
      const cls = await tryAnswer(p, v).catch((e) => 'error: ' + e.message.split('\n')[0]);
      t.ok(ok ? /\bok\b/.test(cls) : /\bno\b/.test(cls), `"${v}" was ${ok ? 'refused' : 'accepted'} (feedback: ${cls})`);
    }
  },
}];
