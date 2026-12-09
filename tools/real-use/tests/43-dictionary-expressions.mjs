// 💬 Expressions in the Dictionary (Roger, 9 Dec 2026: "can you add a expression dictionary (theres a free source) in our dictionary like the
// one I used for Lumo"): an idiom comes out the way Catalan says it, never word by word, also typed in the past ("broke the ice") or with a
// possessive ("changed my mind"); a whole Catalan expression gives the English idiom. shared/dict/idioms-ca.json is the site's own file;
// the online sources are answered here by the robot (the check never leaves GitHub's computer).
import { school, NOW, OPEN4, LS4 } from './world.mjs';
const OPEN = OPEN4.concat(['4eso/ls2-party-project']);
const PAGE = '4eso/seasons-and-celebrations/party-project.html';

export default [{
  name: 'Dictionary expressions: idioms come out the Catalan way, both ways',
  async run(t) {
    const { alex } = await school(t, { extra: { ['ls/' + LS4]: { status: 'open', groups: ['4ESOA', '4ESOB'], open: { '4ESOA': OPEN, '4ESOB': OPEN } } } });
    const p = await (await t.device(alex, { now: NOW })).open(PAGE);
    await p.route(/translate\.googleapis\.com|mymemory|dictionaryapi\.dev/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ src: 'en', sentences: [{ trans: 'trencar el glaç (literal)' }] }) }));
    await p.route(/wiktionary\.org\/api/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ en: [{ partOfSpeech: 'Verb', definitions: [{ definition: 'To start a conversation with someone you don’t know.' }] }] }) }));
    const fab = p.locator('.eldict-fab:visible');
    await fab.first().waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await fab.count() === 1, 'the page has no 🔍 Dictionary button');
    if (!(await fab.count())) return;
    await fab.first().click();
    const inp = p.locator('.eldict input[type=search]').first(), res = p.locator('.eldict .eldict-b').first();
    const ask = async (q, re) => { await inp.fill(q); await inp.press('Enter'); await t.until(() => res.innerText(), (s) => re.test(s), 8000).catch(() => {}); return res.innerText(); };
    let s = await ask('broke the ice', /trencar el gel/);
    t.ok(/break the ice/.test(s) && /trencar el gel/.test(s), '"broke the ice" did not show the expression break the ice → trencar el gel');
    t.ok(/Wiktionary/.test(s), 'the expression card does not name its source (Wiktionary)');
    await t.until(() => res.innerText(), (x) => /start a conversation/.test(x), 6000).catch(() => {});
    t.ok(/start a conversation/.test(await res.innerText()), 'the expression card did not show its English meaning');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/dictionary-expression-en.png' }).catch(() => {});
    s = await ask('I changed my mind', /canviar d/);
    t.ok(/change one's mind/.test(s), '"I changed my mind" did not find change one\'s mind');
    s = await ask('bufar i fer ampolles', /piece of cake/);
    t.ok(/piece of cake/.test(s), 'the Catalan expression "bufar i fer ampolles" did not give a piece of cake');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/dictionary-expression-ca.png' }).catch(() => {});
  },
}];
