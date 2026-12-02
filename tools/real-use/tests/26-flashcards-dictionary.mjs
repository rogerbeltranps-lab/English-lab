// 🧠 Flashcards study screen: 🔍 Dictionary (Roger, 2 Dec 2026: "dictionary should be there when doing flashcards"). The study screen covers
// the page, so its top bar has its own 🔍: the site's dictionary opens above the study screen, the card's own word or answer is never given
// away before the card is turned over, and Esc closes only the dictionary, never the study session.
import { school, NOW } from './world.mjs';

const CARD = '.elfd-full [data-fd="show"], .elfd-full #elfdIn';

export default [{
  name: 'Flashcards: the study screen has 🔍 Dictionary, on top, that never gives away the card on screen',
  async run(t) {
    const { alex } = await school(t);
    const cb = await t.device(alex, { now: NOW });
    const p = await cb.open('lab/practice.html#deck');
    await p.waitForSelector('[data-fd="ls"]', { timeout: 15000 });
    await p.click('[data-fd="ls"] >> nth=0');
    await p.click('.elfd-main[data-fd="study"]');
    await p.waitForSelector(CARD, { timeout: 8000 });

    const btn = await p.$('.elfd-top [data-fd="dict"]');
    t.ok(btn, 'the study screen has no 🔍 Dictionary button in its top bar');
    if (!btn) return;
    await btn.click();
    const box = await p.waitForSelector('.eldict.fc:not([hidden])', { timeout: 8000 }).catch(() => null);
    t.ok(box, 'pressing 🔍 did not open the dictionary over the study screen');
    if (!box) return;
    // really on top: the middle of its search box is the dictionary, not the study screen
    const onTop = await p.$eval('.eldict.fc input', (i) => { const r = i.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(e && e.closest('.eldict')); });
    t.ok(onTop, 'the dictionary opened under the study screen, where the student cannot use it');

    // the word on a vocabulary card (or the answer of a grammar card) is not given away before the card is turned over
    const vocab = await p.$('.elfd-full [data-fd="show"]');
    if (vocab) {
      const front = (await p.textContent('.elfd-front')).replace('⭐', '').replace(/\s+/g, ' ').trim();
      await p.fill('.eldict.fc input', front);
      await p.click('.eldict.fc form button');
      await p.waitForTimeout(300);
      t.ok(/Try to remember it first|Prova de recordar-la/.test(await p.textContent('.eldict.fc .eldict-b')), `looking up the card's own word "${front}" gave it away instead of "Try to remember it first"`);
    }

    // Esc closes the dictionary only; the card stays
    await p.click('.eldict.fc input');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(300);
    t.ok(await p.$eval('.eldict', (b) => b.hidden), 'Esc did not close the dictionary');
    t.ok(!!(await p.$(CARD)), 'Esc in the dictionary closed the study session too (it should close only the dictionary)');

    // 🔍 again opens it, ✕ Close of the session closes both
    await p.click('.elfd-top [data-fd="dict"]');
    await p.waitForSelector('.eldict.fc:not([hidden])', { timeout: 5000 });
    await p.click('.elfd-x[data-fd="close"]');
    t.ok(await p.$eval('.eldict', (b) => b.hidden), 'closing the study session left the dictionary open on the page');
  },
}];
