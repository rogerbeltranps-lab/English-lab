// ↩ Take it back (Roger, 9 Dec 2026, after a 4ESO B student: "When I hand it in to my teacher I cannot cancel it to change mistakes"):
// a writing handed in and not corrected yet can be taken back, fixed and handed in again; once it has a correction it is final.
import { school, NOW, LS4, lpState, ALEX_WORK } from './world.mjs';
import { tabDone } from './01-hand-in.mjs';
const LP3 = '4eso/seasons-and-celebrations/where-traditions-come-from.html', KEY = 'ls2Traditions4ESO', RES = 'students/u-alex/results/4eso__ls2-where-traditions-come-from';
const TEXT = 'Diwali is celebrated in October or November. First, people clean their homes. Then, they light lamps and candles. Finally, families share sweets. ' +
  'It comes from India and it is a festival of light. People used to make lamps from clay. I like it because it is colourful and everybody is together. ' +
  'My group chose it because we love sweets, music and lights. We think it is the most beautiful celebration of the year. ' +
  'In our town we celebrate the local festival in summer, whereas Diwali is in autumn. Both festivals have music, food and lights, but our festival is outside in the streets and Diwali is mostly at home with the family.';
const HANDED = '2026-11-24T10:00:00.000Z';
const work = () => { const s = JSON.parse(ALEX_WORK.ls2Traditions4ESO);
  s.texts = { write_safe: TEXT }; s.steps = { write: { level: 'safe', title: 'Piece 2: our celebration', w: 1, ty: { p: 0, k: 640, s: 900, n: TEXT.length }, f: [{ l: 'My text', v: TEXT }], rate: [], avg: null, comment: '', date: HANDED } };
  return Object.assign({}, ALEX_WORK, { ls2Traditions4ESO: JSON.stringify(s) }); };
const shown = (p) => p.$eval('#writeTakeBack', (e) => getComputedStyle(e).display !== 'none');

export default [{
  name: 'Take it back: a writing not corrected yet is taken back, fixed and handed in again (keeping its writing log)',
  async run(t) {
    const { alex } = await school(t, { work: work() });
    const p = await (await t.device(alex, { now: NOW })).open(LP3);
    await p.click('.tab[data-panel="write"]');
    await p.waitForTimeout(1500);
    t.ok(await p.$eval('#writeText', (e) => e.readOnly), 'the handed-in writing is not read-only');
    t.ok(await shown(p), 'the handed-in writing, not corrected yet, has no ↩ Take it back to fix it button');
    await p.click('#writeTakeBack button');
    await p.waitForFunction(() => !document.getElementById('writeText').readOnly, null, { timeout: 8000 }).catch(() => {});
    t.ok(!(await p.$eval('#writeText', (e) => e.readOnly)), 'after ↩ Take it back the box is still read-only');
    t.ok((await p.inputValue('#writeText')).includes('Diwali'), 'after ↩ Take it back the box lost the text');
    t.ok(!(await tabDone(p, 'write')), 'after ↩ Take it back the Writing tab still has its ✓');
    const st = await t.until(() => lpState(t, alex.uid, LS4, KEY), (s) => s && !(s.steps || {}).write && !(s.done || {}).write);
    t.ok(st && !(st.steps || {}).write && !(st.done || {}).write, 'after ↩ Take it back the database still holds the writing as handed in');

    // fixed and handed in again
    await p.click('#writeText'); await p.keyboard.press('End'); await p.keyboard.type(' Thank you.');
    await p.$$eval('#writeList input', (bs) => bs.forEach((b) => { b.checked = true; }));
    await p.click('#writeAi');
    const st2 = await t.until(() => lpState(t, alex.uid, LS4, KEY), (s) => s && s.steps && s.steps.write && /Thank you/.test(JSON.stringify(s.steps.write.f)));
    t.ok(st2 && st2.done && st2.done.write && /Thank you/.test(JSON.stringify(st2.steps.write.f)), 'handed in again, the new version was not saved as done');
    t.ok(st2 && st2.steps.write.ty && st2.steps.write.ty.k >= 640, `handed in again, the writing log lost the keys of the first hand-in (k = ${st2 && st2.steps.write.ty && st2.steps.write.ty.k}), so it could look pasted`);
  },
}, {
  name: 'Take it back: a writing already corrected has no ↩ Take it back button',
  async run(t) {
    const { alex } = await school(t, { work: work(), extra: { [RES]: { ls: LS4, activity: '4eso/ls2-where-traditions-come-from', fbAt: { write: '2026-11-24T16:43:00.000Z' }, fbGo: { write: '2026-11-24T16:00:00.000Z' }, replies: { write: 'Good work.' } } } });
    const p = await (await t.device(alex, { now: NOW })).open(LP3);
    await p.click('.tab[data-panel="write"]');
    await p.waitForTimeout(4000);
    t.ok(await p.$eval('#writeText', (e) => e.readOnly), 'the corrected writing is not read-only');
    t.ok(!(await shown(p)), 'the corrected writing still offers ↩ Take it back to fix it');
  },
}];
