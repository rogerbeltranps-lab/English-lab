// 🧠 A grammar or 💬 Expressions card written with its own options can't be answered without them (problem report, 2ESOA, 10 Dec 2026:
// “I’m wearing ___.” took only “black trainers”, but the card showed no options, so “a helmet” was marked wrong). Core and up now see the
// options as a word bank above the box and still type; Base taps one of them; the options are mixed, never the right one always first.
import { school, NOW, LS2 } from './world.mjs';
const P2 = (n) => '2eso/ls2-' + n;
const OPEN = { status: 'open', groups: ['2ESOA', '2ESOB'], open: { '2ESOA': [P2('getting-started'), P2('my-free-time'), P2('what-are-they-doing')], '2ESOB': [] } };

async function findWearing(t, p) {
  await p.waitForSelector('[data-fd="ls"]', { timeout: 15000 });
  await p.click('[data-fd="ls"][data-v="' + LS2 + '"]');
  const part = await p.$$eval('[data-fd="part"]', (a) => (a.map((e) => e.dataset.p).find((x) => /weather and clothes/i.test(x)) || ''));
  t.ok(part, 'the LS2 deck has no "Expressions: weather and clothes" part with What are they doing? open');
  if (!part) return false;
  await p.click(`[data-fd="part"][data-p="${part}"]`);
  const seen = []; t.seen = seen;
  for (let i = 0; i < 30; i++) {
    const f = await p.$eval('.elfd-full .elfd-front', (e) => e.textContent).catch(() => ''); seen.push(f.trim().slice(0, 40));
    if (/I.m wearing\s*\.?$/.test(f.trim())) return true;
    if (!(await p.$('#elfdIn, [data-fd="opt"], [data-fd="show"]'))) return false;
    if (await p.$('#elfdIn')) { await p.fill('#elfdIn', 'zzz'); await p.click('[data-fd="check"]'); }
    else if (await p.$('[data-fd="opt"]')) { for (let j = 0; j < 3 && !(await p.$('[data-fd="ans"]')); j++) await p.click(`[data-fd="opt"] >> nth=${j}`).catch(() => {}); }
    else await p.click('[data-fd="show"]');
    if (!(await p.waitForSelector('[data-fd="ans"]', { timeout: 3000 }).catch(() => null))) return false;
    await p.click('[data-fd="ans"][data-v="4"]');
  }
  return false;
}

export default [{
  name: 'Flashcards: a Core student sees the options of “I’m wearing ___.” as a word bank and types the answer',
  async run(t) {
    const { pau } = await school(t, { extra: { ['ls/' + LS2]: OPEN, ['students/u-pau/levels/' + LS2]: { level: 'safe' } } });
    const p = await (await t.device(pau, { now: NOW })).open('lab/practice.html#deck');
    t.ok(await findWearing(t, p), 'the “I’m wearing ___.” card did not come up in the part: ' + (t.seen || []).join(' | '));
    const bank = await p.$$eval('.elfd-card .elfd-opts span', (a) => a.map((e) => e.textContent)).catch(() => []);
    t.ok(bank.includes('black trainers') && bank.length === 3, `the card should show its 3 options above the box (it shows: ${bank.join(' · ') || 'none'})`);
    t.ok(!!(await p.$('#elfdIn')), 'a Core student should still type the answer');
    await p.fill('#elfdIn', 'black trainers');
    await p.click('[data-fd="check"]');
    const ok = await p.textContent('.elfd-res').catch(() => '');
    t.ok(/Right!/.test(ok), `“black trainers” should be right (it shows: ${ok || 'nothing'})`);
  },
}, {
  name: 'Flashcards: a Base student taps one of the options of “I’m wearing ___.”, mixed',
  async run(t) {
    const { pau } = await school(t, { extra: { ['ls/' + LS2]: OPEN } });
    const p = await (await t.device(pau, { now: NOW })).open('lab/practice.html#deck');
    t.ok(await findWearing(t, p), 'the “I’m wearing ___.” card did not come up in the part: ' + (t.seen || []).join(' | '));
    const opts = await p.$$eval('[data-fd="opt"]', (a) => a.map((e) => e.textContent)).catch(() => []);
    t.ok(opts.length === 3 && opts.includes('black trainers'), `the card should have its 3 options to tap (it has: ${opts.join(' · ') || 'none'})`);
  },
}];
