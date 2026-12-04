// 👫 A long group draft (problem: 2ESO B, 3 Dec 2026, "hi ha com un tope i quan escriuen més es borra tot"): two students of a group
// keep writing at the same time, past the box's height and with new lines; nobody's words disappear.
import { school, NOW, OPEN4, LS4 } from './world.mjs';
const PAGE = '4eso/seasons-and-celebrations/party-project.html', ACT = 'ls2Party4ESO-letter';
const OPEN = OPEN4.concat(['4eso/ls2-party-project']);
export default [{
  name: '👫 two students write a long group draft at the same time and nothing they wrote is erased',
  async run(t) {
    const { alex } = await school(t, { extra: { ['ls/' + LS4]: { status: 'open', groups: ['4ESOA', '4ESOB'], open: { '4ESOA': OPEN, '4ESOB': OPEN } } } });
    const jana = await t.user({ uid: 'u-jana', email: 'jana.prova@ietramuntana.cat', name: 'Jana Prova' });
    await t.seed({
      'roster/jana.prova@ietramuntana.cat': { group: '4ESOA', first: 'Jana', surname1: 'Prova' },
      'students/u-jana': { group: '4ESOA', name: 'Jana Prova', email: jana.email }, ['students/u-jana/levels/' + LS4]: { level: 'insecure' },
      ['groupDrafts/' + ACT + '__4ESOA__1']: { act: ACT, group: '4ESOA', n: 1, name: 'Group 1', members: [alex.email, jana.email], names: ['Alex', 'Jana'], text: '', v: 0, w: [] },
    });
    const pa = await (await t.device(alex, { now: NOW })).open(PAGE);
    const pj = await (await t.device(jana, { now: NOW })).open(PAGE);
    for (const p of [pa, pj]) { await p.evaluate(() => document.querySelector('.tab[data-panel="letterDraft"]').click()); await p.waitForFunction(() => !document.getElementById('letterDraftText').disabled, null, { timeout: 15000 }).catch(() => {}); }
    const A = 'Alex writes the first part of the letter here.', J = 'Jana writes another part of the same letter.';
    await pa.locator('#letterDraftText').focus(); await pj.locator('#letterDraftText').focus();
    for (let i = 0; i < 12; i++) {
      await Promise.all([
        (async () => { await pa.keyboard.press('Control+End'); await pa.keyboard.type(' ' + A + i, { delay: 15 }); await pa.keyboard.press('Enter'); })(),
        (async () => { await pj.keyboard.press('Control+Home'); await pj.keyboard.type(J + i + ' ', { delay: 15 }); await pj.keyboard.press('Enter'); })(),
      ]);
    }
    await pa.waitForTimeout(9000);
    const doc = await t.read('groupDrafts/' + ACT + '__4ESOA__1');
    const txt = (doc && doc.text) || '', va = await pa.inputValue('#letterDraftText'), vj = await pj.inputValue('#letterDraftText');
    const missA = [...Array(12).keys()].filter(i => !txt.includes(A + i)), missJ = [...Array(12).keys()].filter(i => !txt.includes(J + i));
    t.ok(!missA.length && !missJ.length, 'words were erased: Alex lost ' + missA.join(',') + ' Jana lost ' + missJ.join(',') + ' · saved ' + txt.length + ' letters: ' + JSON.stringify(txt));
    t.ok(va === txt && vj === txt, 'the two boxes and the saved draft differ: ' + va.length + ' / ' + vj.length + ' / ' + txt.length);
  },
}];
