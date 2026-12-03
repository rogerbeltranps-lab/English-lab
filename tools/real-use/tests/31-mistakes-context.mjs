// ✍️ A writing mistake in 🔁 Learn from your mistakes shows the text around it (Roger, 3 Dec 2026: "when correcting from my mistakes
// (writings) give more context of the sentence to understand it better"): the sentence with the mistake, highlighted and underlined, between
// the sentence before and the one after in grey; a mistake in the hand-in's second box is found too, and so is one whose capitals differ.
// Fixing the highlighted sentence is right.
import { school, AFTERNOON, LS4, ALEX_WORK } from './world.mjs';
const RES = 'students/u-alex/results/4eso__ls2-celebrations-around-the-world';
const TEXT1 = 'Dear Ms Puig,', TEXT2 = 'Last year my family celebrate the Chinese New Year at home. We cooked dumplings and we gave red envelopes. It was amazing.';
const REPLY = 'Good work! Watch your past tenses.\n✗ my family celebrate → my family celebrated — Past simple: add -ed.\n✗ It Was amazing → It was really amazing — Add a word to make it stronger.\n✅ Dear Ms Puig, Last year my family *celebrated* the Chinese New Year at home. We cooked dumplings and we gave red envelopes. It was *really* amazing.';

export default [{
  name: 'Mistakes context: a writing mistake shows its sentence highlighted between the sentence before and after, and fixing it is right',
  async run(t) {
    const st = JSON.parse(ALEX_WORK.ls2Celebrations4ESO);
    st.steps = { write: { f: [{ v: TEXT1 }, { v: TEXT2 }] } };
    const { alex } = await school(t, { work: Object.assign({}, ALEX_WORK, { ls2Celebrations4ESO: JSON.stringify(st) }) });
    await t.seed({ [RES]: { ls: LS4, activity: '4eso/ls2-celebrations-around-the-world', replies: { write: REPLY }, fbAt: { write: '2026-11-24T16:00:00.000Z' } } });
    const p = await (await t.device(alex, { now: AFTERNOON })).open('today.html#mistakes');
    const go = p.locator('button.mxc[data-k="w"]');
    await go.waitFor({ timeout: 15000 }).catch(() => {});
    await t.until(() => go.isEnabled().catch(() => false), (x) => x, 10000).catch(() => {});
    t.ok(await go.isEnabled().catch(() => false), 'Learn from your mistakes has no writing mistake to practise (✍️ My writings is empty)');
    await go.click();
    const ctx = p.locator('#mxq .mxctx');
    await ctx.waitFor({ timeout: 8000 }).catch(() => {});
    t.ok(await ctx.count() === 1, 'a writing mistake shows no text around its sentence (no .mxctx)');
    if (!(await ctx.count())) return;
    const all = await p.locator('#mxq .mxtag').innerText();
    const mark = await ctx.locator('mark').innerText(), u = await ctx.locator('mark u').innerText(), grey = await ctx.locator('.mxo').allInnerTexts();
    const first = /celebrate/.test(mark);
    if (first) {
      t.ok(mark === 'Last year my family celebrate the Chinese New Year at home.', `the highlighted sentence is not the one with the mistake (it is "${mark}")`);
      t.ok(u === 'my family celebrate', `the mistake is not underlined inside its sentence (underlined: "${u}")`);
      t.ok(grey[0] === 'Dear Ms Puig,' && grey[1] === 'We cooked dumplings and we gave red envelopes.', `the sentence before and after are not shown in grey (they are ${JSON.stringify(grey)})`);
      await p.fill('#mxin', 'Last year my family celebrated the Chinese New Year at home.');
    } else {
      t.ok(mark === 'It was amazing.' && u === 'It was amazing', `the mistake written with other capitals is not found in its sentence ("${mark}", underlined "${u}", from ${all})`);
      t.ok(grey[0] === 'We cooked dumplings and we gave red envelopes.', `the sentence before is not shown in grey (${JSON.stringify(grey)})`);
      await p.fill('#mxin', 'It was really amazing.');
    }
    await p.click('#mxq form.fxform button[type="submit"]');
    await p.locator('#mxq .mxfb.ok').waitFor({ timeout: 5000 }).catch(() => {});
    t.ok(await p.locator('#mxq .mxfb.ok').count() === 1, 'writing the highlighted sentence again without the mistake was not counted as right');
  },
}];
