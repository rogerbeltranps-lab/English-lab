// 🎟 Guests in a class game (Roger, 9 Dec 2026: "es possible jugar a un joc amb invitats ni que no tinguin usuari, amb un codi o algo?";
// he chose "Yes, guests on the podium too"). Roger's board turns on 🎟 Let guests join in the lobby and shows a code; a phone with no
// account opens the join page, types the code and a nickname and is in the game; the board lists them with 🎟. A guest answers like a
// student but never gets a point, can read nothing else in the database, and the teacher's ✕ takes them out of the game.
import { school, NOW } from './world.mjs';
import { CHROMEBOOK_FULL, PHONE } from '../lib.mjs';
const SHOT = process.env.SHOTS || '';
const GAME = '4eso-ls2-lp3-grammar';

export default [{
  name: '🎟 Class games: a guest joins with the code and a nickname, plays, gets no points and can be taken out',
  async run(t) {
    const { roger } = await school(t);
    const sid = NOW - 60e3;
    const d = await t.device(roger, { size: CHROMEBOOK_FULL, now: NOW });
    await d.ctx.addInitScript(([deckId, sid]) => { try { if (!sessionStorage.getItem('elGame')) sessionStorage.setItem('elGame', JSON.stringify({ deckId, g: '4ESOA', sid, i: -1, phase: 'lobby', step: 0, keys: {}, aw: {} })); } catch (e) {} }, [GAME, sid]);
    const b = await d.open('lab/game/host.html?deck=' + GAME, { wait: 'none' });
    await b.waitForSelector('[data-do="guests"]', { timeout: 25000 });
    await b.click('[data-do="guests"]');
    await b.waitForSelector('.gst .gcode', { timeout: 15000 });
    const code = (await b.textContent('.gst .gcode')).trim();
    t.ok(/^\d{5}$/.test(code), `🎟 the board should show a 5-number code (${code})`);
    t.ok(await b.$('.gst .gqr svg'), '🎟 the board should show a QR code');
    const saved = await t.until(() => t.read('guestCodes/' + code), (x) => !!x);
    t.ok(saved && saved.g === '4ESOA', `🎟 the code should point at 4ESO A (${JSON.stringify(saved)})`);
    if (SHOT) await b.screenshot({ path: `${SHOT}/guests-board-code.png` });

    // a phone with no account
    const g = await t.device(null, { size: PHONE, now: NOW });
    const p = await g.open('join/?c=' + code, { wait: 'none' });
    await p.waitForSelector('#jnm', { timeout: 15000 });
    t.ok((await p.inputValue('#jcode')) === code, 'the code from the QR should be filled in');
    await p.fill('#jnm', 'Culo');
    await p.click('#jgo');
    await p.waitForFunction(() => /another nickname/.test(document.getElementById('jerr').textContent), null, { timeout: 8000 });
    await p.fill('#jnm', 'Sam');
    if (SHOT) await p.screenshot({ path: `${SHOT}/guests-join-phone.png` });
    await p.click('#jgo');
    await p.waitForURL(/play\.html\?guest=1/, { timeout: 20000 });
    await p.waitForFunction(() => /You're in, Sam/.test(document.body.textContent), null, { timeout: 20000 });
    if (SHOT) await p.screenshot({ path: `${SHOT}/guests-in-phone.png` });
    await b.waitForFunction(() => [...document.querySelectorAll('.gchip')].some((e) => /🎟 Sam/.test(e.textContent)), null, { timeout: 15000 });
    if (SHOT) await b.screenshot({ path: `${SHOT}/guests-board-lobby.png` });

    // the guest can read nothing else: another group's game, a student's points, the student list
    const denied = await p.evaluate(async () => {
      const { getApp } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
      const F = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');
      const db = F.getFirestore(getApp('el-guest')), out = [];
      for (const path of ['live/2ESOA', 'points/alex.sample@ietramuntana.cat', 'roster/alex.sample@ietramuntana.cat', 'live/4ESOA/answers/alex.sample@ietramuntana.cat'])
        try { await F.getDoc(F.doc(db, path)); out.push(path + ': READ'); } catch (e) { out.push(path + ': ' + (e.code || e.message)); }
      return out;
    });
    t.ok(denied.every((x) => /permission-denied/.test(x)), `a guest should be refused everything but their game (${denied.join(' | ')})`);

    // play: the board moves to the first question; the guest taps an option and the answer shows by itself (the only player)
    for (let k = 0; k < 30 && !(await p.$('.tile[data-v]')); k++) { await b.keyboard.press('s'); await b.keyboard.press('ArrowRight'); await b.waitForTimeout(500); }
    t.ok(await p.$('.tile[data-v]'), 'the guest should see the question\'s tiles');
    await p.click('.tile[data-v="0"]');
    await p.waitForSelector('.res', { timeout: 15000 });
    const guestId = Object.keys(await t.list('live/4ESOA/guests'))[0];
    t.ok(guestId, 'the guest\'s nickname should be saved under the game');
    const pts = Object.keys(await t.list('points'));
    t.ok(!pts.some((x) => /guest/.test(x)), `a guest should never get a points document (${pts.join(', ')})`);

    // ■ End (tapped twice): the code stops working and the guest's screen says so
    await b.click('[data-do="end"]');
    await b.click('[data-do="end"]');
    await p.waitForFunction(() => /The game is over/.test(document.body.textContent), null, { timeout: 15000 });
    t.ok(!(await t.read('guestCodes/' + code)), 'ending the game should delete the code');
    if (SHOT) await p.screenshot({ path: `${SHOT}/guests-over-phone.png` });
    await g.ctx.close().catch(() => {});
    await d.ctx.close().catch(() => {});
  },
}, {
  name: '🎟 Class games: ✕ on the lobby takes a guest out of the game',
  async run(t) {
    const { roger } = await school(t);
    const sid = NOW - 60e3;
    const d = await t.device(roger, { size: CHROMEBOOK_FULL, now: NOW });
    await d.ctx.addInitScript(([deckId, sid]) => { try { if (!sessionStorage.getItem('elGame')) sessionStorage.setItem('elGame', JSON.stringify({ deckId, g: '4ESOA', sid, i: -1, phase: 'lobby', step: 0, keys: {}, aw: {} })); } catch (e) {} }, [GAME, sid]);
    const b = await d.open('lab/game/host.html?deck=' + GAME, { wait: 'none' });
    await b.waitForSelector('[data-do="guests"]', { timeout: 25000 });
    await b.click('[data-do="guests"]');
    await b.waitForSelector('.gst .gcode', { timeout: 15000 });
    const code = (await b.textContent('.gst .gcode')).trim();
    const g = await t.device(null, { size: PHONE, now: NOW });
    const p = await g.open('join/?c=' + code, { wait: 'none' });
    await p.waitForSelector('#jnm', { timeout: 15000 });
    await p.fill('#jnm', 'Rex');
    await p.click('#jgo');
    await p.waitForFunction(() => /You're in, Rex/.test(document.body.textContent), null, { timeout: 20000 });
    await b.waitForSelector('.gchip [data-do="gkick"]', { timeout: 15000 });
    await b.click('.gchip [data-do="gkick"]');
    await p.waitForFunction(() => /The game is over/.test(document.body.textContent), null, { timeout: 15000 });
    await b.waitForFunction(() => !document.querySelector('.gchip'), null, { timeout: 10000 });
    const left = await t.until(() => t.list('live/4ESOA/guests'), (o) => !Object.keys(o).length);
    t.ok(!Object.keys(left).length, 'the guest\'s nickname should be gone');
    await g.ctx.close().catch(() => {});
    await d.ctx.close().catch(() => {});
  },
}, {
  name: '🎟 Class games: a guest joins 🚀 Space rescue with the code and gets their rocket',
  async run(t) {
    const { roger } = await school(t);
    const sid = NOW - 60e3;
    const d = await t.device(roger, { size: CHROMEBOOK_FULL, now: NOW });
    await d.ctx.addInitScript(([ids, sid]) => { try { if (!sessionStorage.getItem('elSR')) sessionStorage.setItem('elSR', JSON.stringify({ ids, g: '4ESOA', sid, phase: 'lobby', end: 0, mins: 8, hr: {} })); } catch (e) {} }, [GAME, sid]);
    const b = await d.open('lab/game/spacerescue.html?game=' + GAME, { wait: 'none' });
    await b.waitForSelector('[data-do="guests"]', { timeout: 25000 });
    await b.click('[data-do="guests"]');
    await b.waitForSelector('.gst .gcode', { timeout: 15000 });
    const code = (await b.textContent('.gst .gcode')).trim();
    await t.until(() => t.read('guestCodes/' + code), (x) => !!x);
    const g = await t.device(null, { size: PHONE, now: NOW });
    const p = await g.open('join/?c=' + code, { wait: 'none' });
    await p.waitForSelector('#jnm', { timeout: 15000 });
    await p.fill('#jnm', 'Luna');
    await p.click('#jgo');
    await p.waitForFunction(() => /You're in/.test(document.body.textContent) && /Luna/.test(document.body.textContent), null, { timeout: 25000 });
    await b.waitForFunction(() => /🎟 Luna/.test(document.querySelector('.names') && document.querySelector('.names').textContent || ''), null, { timeout: 15000 });
    if (SHOT) { await b.screenshot({ path: `${SHOT}/guests-sr-board.png` }); await p.screenshot({ path: `${SHOT}/guests-sr-phone.png` }); }
    await g.ctx.close().catch(() => {});
    await d.ctx.close().catch(() => {});
  },
}];
