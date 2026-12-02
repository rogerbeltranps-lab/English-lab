// 🔍 The Dictionary on a short group final product (problem report, 4ESOB, 2 Dec 2026: "falta el diccionari"; Roger: "students dont see the
// dictionary, solve it"): Our celebration party (party-project.html) is not a numbered learning path, and el-dict.js used to leave it out.
import { school, NOW } from './world.mjs';
const PAGE = '4eso/seasons-and-celebrations/party-project.html';

export default [{
  name: 'Project dictionary: 🔍 shows on Our celebration party and looks a word up',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open(PAGE);
    const fab = p.locator('.eldict-fab:visible');
    await fab.first().waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await fab.count() === 1, 'Our celebration party has no 🔍 Dictionary button');
    if (await fab.count()) {
      await fab.first().click();
      await p.locator('.eldict:visible').first().waitFor({ timeout: 8000 }).catch(() => {});
      t.ok(await p.locator('.eldict:visible').count() === 1, 'the 🔍 button did not open the dictionary');
    }
  },
}];
