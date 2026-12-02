// 🔍 The Dictionary on 🔁 Learn from your mistakes (Roger, 1 Dec 2026, a 4ESO A student's problem report: "al dar doble click a la
// palabra podria salir el significado. ademàs no veo el dicionario"; Roger: "yes add it"): today.html#mistakes shows the 🔍 button, a
// double-click on a word of the page opens the dictionary with that word, and the button is not on the rest of the board.
import { school, NOW } from './world.mjs';
const fab = (p) => p.locator('.eldict-fab:visible');

export default [{
  name: 'Mistakes dictionary: 🔍 shows on Learn from your mistakes, double-click opens it, and it stays off the rest of the board',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open('today.html#mistakes');
    await fab(p).first().waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await fab(p).count() === 1, 'Learn from your mistakes has no 🔍 Dictionary button');
    const lead = p.locator('.mxw .xplead').first();
    const box = await lead.boundingBox().catch(() => null);
    t.ok(!!box, 'Learn from your mistakes has no intro line to double-click on');
    if (box) {
      await p.mouse.dblclick(box.x + 12, box.y + box.height / 2);
      await p.locator('.eldict:visible').first().waitFor({ timeout: 8000 }).catch(() => {});
      t.ok(await p.locator('.eldict:visible').count() === 1, 'a double-click on a word of Learn from your mistakes did not open the dictionary');
      const q = await p.locator('.eldict input').inputValue().catch(() => '');
      t.ok(/^[A-Za-zÀ-ÿ'’-]+$/.test(q), `the dictionary did not get the double-clicked word (it has "${q}")`);
      await p.keyboard.press('Escape');
    }
    await p.evaluate(() => { location.hash = '#todo'; });
    await t.until(() => fab(p).count(), (n) => n === 0, 5000).catch(() => {});
    t.ok(await fab(p).count() === 0, 'the 🔍 Dictionary button stays on the board after leaving Learn from your mistakes');
  },
}];
