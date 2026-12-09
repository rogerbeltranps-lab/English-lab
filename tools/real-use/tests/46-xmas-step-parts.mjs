// A word step of its own (🎄 Christmas words, 4 ESO LP4 #xmas) is done only with its cards AND its sentences (problem report, 4ESOA,
// 9 Dec 2026: "i did but it marks like i don't do it"): the sentences said "12 / 12 correct · Step complete ✓" while the 10 cards were
// still to do, so the tab and 🧭 Your steps stayed without their tick. Now the sentences say what is left, and the step is done (and
// says so) once the cards are known too.
import { school } from './world.mjs';

const ANS = ['wreath', 'sleigh', 'stocking', 'Eve', 'Tió', 'nativity', 'boxing', 'tinsel', 'crackers', 'unwrap', 'carols'];

export default [{
  name: 'Christmas words: the sentences never say "Step complete" while the cards are still to do',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex)).open('4eso/seasons-and-celebrations/plan-the-day.html#xmas');
    await p.locator('#xmasPractice input').first().waitFor({ timeout: 15000 });
    await p.evaluate(() => { const tb = document.querySelector('.tab[data-panel="xmas"]'); if (tb) tb.click(); });
    await p.evaluate((a) => { [...document.querySelectorAll('#xmasPractice input')].forEach((x, i) => { x.value = a[i] || ''; x.dispatchEvent(new Event('input', { bubbles: true })); }); }, ANS);
    await p.click('#xmasCheck');
    await p.waitForTimeout(500);
    const res = () => p.locator('#xmasResult').textContent();
    const done = () => p.evaluate(() => document.querySelector('.tab[data-panel="xmas"]').classList.contains('done'));
    t.ok(!/Step complete/.test(await res()), 'the sentences say "Step complete" while the cards are still to do: ' + await res());
    t.ok(/cards/.test(await res()), 'the sentences do not say the cards are still to do: ' + await res());
    t.ok(!(await done()), 'the step is ticked before its cards are done');
    for (let i = 0; i < 30 && !(await done()); i++) {
      await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter((x) => x.offsetParent);
        const b = bs.find((x) => /I knew it|Ho sabia/.test(x.textContent)) || bs.find((x) => /Turn over|Gira/.test(x.textContent)); if (b) b.click(); });
      await p.waitForTimeout(200);
    }
    t.ok(await done(), 'the step is not ticked after the sentences and 10 known cards');
    t.ok(/Step complete/.test(await res()), 'the sentences do not say "Step complete" once the cards are done: ' + await res());
  },
}];
