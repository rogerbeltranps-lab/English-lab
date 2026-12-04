// 🔍 Sentences in the Dictionary (Roger, 4 Dec 2026: "I want them to see the translation English to Catalan in this direction add sentences.
// I dont want them to be able to translate cat/SP to English full sentences"): an English sentence comes out in Catalan; a Catalan or Spanish
// sentence never comes out in English. Google's free translator is answered here by the robot (the check never leaves GitHub's computer).
import { school, NOW, OPEN4, LS4 } from './world.mjs';
const OPEN = OPEN4.concat(['4eso/ls2-party-project']);
const PAGE = '4eso/seasons-and-celebrations/party-project.html';
const EN = 'We are going to decorate the classroom for the party';
const CA = 'Anirem a decorar la classe per a la festa de Nadal';

export default [{
  name: 'Dictionary sentences: English → Catalan yes, Catalan → English no',
  async run(t) {
    const { alex } = await school(t, { extra: { ['ls/' + LS4]: { status: 'open', groups: ['4ESOA', '4ESOB'], open: { '4ESOA': OPEN, '4ESOB': OPEN } } } });
    const p = await (await t.device(alex, { now: NOW })).open(PAGE);
    await p.route(/translate\.googleapis\.com/, (route) => {
      const q = new URL(route.request().url()).searchParams.get('q') || '';
      const en = q === EN, body = en ? { src: 'en', sentences: [{ trans: 'Decorarem la classe per a la festa', orig: q }] } : { src: 'ca', sentences: [{ trans: 'We will decorate the classroom for the Christmas party', orig: q }] };
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    });
    const fab = p.locator('.eldict-fab:visible');
    await fab.first().waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await fab.count() === 1, 'the page has no 🔍 Dictionary button');
    if (!(await fab.count())) return;
    await fab.first().click();
    const inp = p.locator('.eldict input[type=search]').first();
    await inp.fill(EN); await inp.press('Enter');
    const res = p.locator('.eldict .eldict-b').first();
    await t.until(() => res.innerText(), (s) => /Decorarem la classe/.test(s), 8000).catch(() => {});
    t.ok(/Decorarem la classe/.test(await res.innerText()), 'an English sentence did not come out in Catalan');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/dictionary-sentence-en.png' }).catch(() => {});
    await inp.fill(CA); await inp.press('Enter');
    await t.until(() => res.innerText(), (s) => /only translated from English|només es tradueixen/.test(s), 8000).catch(() => {});
    const txt = await res.innerText();
    t.ok(/only translated from English|només es tradueixen/.test(txt), 'a Catalan sentence did not say sentences are only from English');
    t.ok(!/Christmas party/.test(txt), 'a Catalan sentence came out in English');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/dictionary-sentence-ca.png' }).catch(() => {});
  },
}];
