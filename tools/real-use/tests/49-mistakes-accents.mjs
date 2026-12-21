// 🔁 Learn from your mistakes (and the LS2 learning path steps) don't mind accents (problem report, 2ESOB, 20 Dec 2026: "Tío és el
// correcte i em surt que no és correcte"): the key takes "Tió" and "Tio", so "Tío" (the accent on the other letter) is right too.
import { school, AFTERNOON, LS4 } from './world.mjs';

export default [{
  name: 'Mistakes: "Tío" is right for the answer "Tió"',
  async run(t) {
    const { alex } = await school(t);
    await t.seed({ 'myGames/alex.sample@ietramuntana.cat': { games: { s1: { ls: LS4, deck: 'xmas-grammar', sid: 1, miss: [{ q: 'In Catalonia, children hit the ___ with sticks so it gives them presents.', ok: 'Tió', a: 'sleigh' }] } } } });
    const p = await (await t.device(alex, { now: AFTERNOON })).open('today.html#mistakes');
    const go = p.locator('button.mxc[data-k="g"]');
    await go.waitFor({ timeout: 15000 }).catch(() => {});
    await t.until(() => go.isEnabled().catch(() => false), (x) => x, 10000).catch(() => {});
    t.ok(await go.isEnabled().catch(() => false), 'Learn from your mistakes has no class game mistake to practise');
    await go.click();
    await p.locator('#mxin').waitFor({ timeout: 8000 }).catch(() => {});
    await p.fill('#mxin', 'Tío');
    await p.click('#mxq form.fxform button[type="submit"]');
    await p.locator('#mxq .mxfb').waitFor({ timeout: 5000 }).catch(() => {});
    t.ok(await p.locator('#mxq .mxfb.ok').count() === 1, '"Tío" was marked wrong for the answer "Tió"');
  },
}];
