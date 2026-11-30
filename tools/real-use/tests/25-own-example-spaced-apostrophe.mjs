// ✏️ Your own example accepts "I 'll" (problem report, 4ESOB, 30 Nov 2026: "going to go should be accepted"). On LP4 Plan the day ·
// Grammar, a student wrote "This weekend I'm going to go to a party. But if you want I 'll help you do the homework." and got
// "Not yet. Use going to and I'll": the stray space before 'll hid the I'll. A typing slip never hides the form the step asks for.
import { school, NOW } from './world.mjs';
const LP4 = '4eso/seasons-and-celebrations/plan-the-day.html';

export default [{
  name: 'Own example: "I \'ll" with a space (or "I´ll") counts as I’ll in LP4 Plan the day · Grammar',
  async run(t) {
    const { alex } = await school(t);
    const d = await t.device(alex, { now: NOW });
    const p = await d.open(LP4);
    await p.click('.tab[data-panel="grammar"]');
    const box = p.locator('#grammarList textarea.typed.own:visible').first();
    t.ok(await box.waitFor({ timeout: 8000 }).then(() => true, () => false), 'the ✏️ Your own example box of Grammar · Future forms is not there');
    if (!(await box.count())) return;
    const id = await box.getAttribute('id'), n = id.match(/\d+$/)[0], fb = '#' + id.replace(/(\d+)$/, 'f$1');
    for (const txt of ["This weekend I'm going to go to a party. But if you want I 'll help you do the homework.",
      'This weekend I’m going to go to a party. If you want, I´ll help you with the homework.']) {
      // typed letter by letter: writing boxes refuse a whole chunk at once (✋ no dictation)
      await box.fill(''); await box.click(); await p.keyboard.type(txt, { delay: 5 });
      await p.locator(`button.el-one[data-i="${n}"][data-one="grammar"]`).click();
      const said = (await p.textContent(fb)).trim();
      t.ok(/Well done/.test(said), `the own example ${JSON.stringify(txt)} was refused (it says: "${said}")`);
    }
  },
}];
