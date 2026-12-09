// 🔁 Learn from your mistakes takes a two-gap game question the way it is shown (problem report, 4ESOA, 9 Dec 2026: "He possat exactament
// el que diu la resposta automàtica i em diu malament"): "What ___ you ___ on New Year's Eve?" with the answer "are / doing" must accept
// "are doing" and the whole question, and a run of gaps (We ___ ___ ___ (decorate)…) the whole sentence too.
import { school, AFTERNOON, LS4 } from './world.mjs';

async function practise(t, q, ok, typed) {
  const { alex } = await school(t);
  await t.seed({ 'myGames/alex.sample@ietramuntana.cat': { games: { s1: { ls: LS4, deck: 'xmas-grammar', sid: 1, miss: [{ q, ok, a: 'will / doing' }] } } } });
  const p = await (await t.device(alex, { now: AFTERNOON })).open('today.html#mistakes');
  const go = p.locator('button.mxc[data-k="g"]');
  await go.waitFor({ timeout: 15000 }).catch(() => {});
  await t.until(() => go.isEnabled().catch(() => false), (x) => x, 10000).catch(() => {});
  t.ok(await go.isEnabled().catch(() => false), 'Learn from your mistakes has no class game mistake to practise');
  await go.click();
  await p.locator('#mxin').waitFor({ timeout: 8000 }).catch(() => {});
  t.ok(await p.locator('#mxq .fxgap').count() === (q.match(/_{2,}(?:\s+_{2,})*/g) || []).length, 'each gap of the question is not shown as one box');
  await p.fill('#mxin', typed);
  await p.click('#mxq form.fxform button[type="submit"]');
  await p.locator('#mxq .mxfb').waitFor({ timeout: 5000 }).catch(() => {});
  return p;
}

export default [{
  name: 'Mistakes: a two-gap question takes "are doing" for "are / doing"',
  async run(t) {
    const p = await practise(t, "What ___ you ___ on New Year's Eve? Have you got plans?", 'are / doing', 'are doing');
    t.ok(await p.locator('#mxq .mxfb.ok').count() === 1, '"are doing" was marked wrong for the answer "are / doing"');
  },
}, {
  name: 'Mistakes: a two-gap question takes the whole question with both gaps filled',
  async run(t) {
    const p = await practise(t, "What ___ you ___ on New Year's Eve? Have you got plans?", 'are / doing', "What are you doing on New Year's Eve? Have you got plans?");
    t.ok(await p.locator('#mxq .mxfb.ok').count() === 1, 'the whole question with both gaps filled was marked wrong');
  },
}, {
  name: 'Mistakes: a run of gaps takes the whole sentence',
  async run(t) {
    const p = await practise(t, "We ___ ___ ___ (decorate) the hall. It's our plan.", 'are going to decorate', "We are going to decorate the hall. It's our plan.");
    t.ok(await p.locator('#mxq .mxfb.ok').count() === 1, 'the whole sentence was marked wrong for a run of three gaps');
  },
}];
