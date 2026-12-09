// 🏆 Rankings in the class games (Roger, 9 Dec 2026: "vull ranking generals i per nivells als games"). At the end of a game the board has
// 🏅 Whole class (the podium) · 🎚 By level (each level's top 3 in this game) · 🏆 This term (the term's points: class games + 🔁 mistakes +
// 🧠 flashcards, whole class and by level), and Code Breakers' live ranking has level chips. The robot ends a Code Breakers round for
// 4ESO A on Roger's board (a computer where the dashboard was never opened, so the levels are read from the group's students) and looks.
import { school, NOW, LS4 } from './world.mjs';
import { CHROMEBOOK_FULL } from '../lib.mjs';
const SHOT = process.env.SHOTS || '';
const GAME = '4eso-ls2-lp3-grammar';
const kids = [['nil.prova@ietramuntana.cat', 'u-nil', 'Nil', 'Prova', 'insecure', 30, 4], ['lia.test@ietramuntana.cat', 'u-lia', 'Lia', 'Test', 'safe', 55, 6]];

export default [{
  name: '🏆 Class games: the end screen shows the ranking of the whole class, by level, and the term\'s points',
  async run(t) {
    const { roger } = await school(t);
    const sid = NOW - 20 * 60e3, seed = {
      'live/4ESOA': { game: true, on: true, at: sid, sid, mode: 'cb', phase: 'end', title: '🕵️ Code Breakers', cb: { decks: [GAME], end: sid + 8 * 60e3, pl: {} } },
      'live/4ESOA/answers/alex.sample@ietramuntana.cat': { sid, a: {}, cb: { e: 80, n: 9, r: 8 } },
      'points/alex.sample@ietramuntana.cat': { t2: 10 },
      'students/u-alex': { group: '4ESOA', name: 'Alex Sample', email: 'alex.sample@ietramuntana.cat', mist: { m1: '2026-11-23 2026-11-24' }, fcd: '2026-11-23 2026-11-24 2026-11-25' },
    };
    kids.forEach(([e, u, f, s, lv, bits, pts]) => Object.assign(seed, { ['roster/' + e]: { group: '4ESOA', first: f, surname1: s }, ['students/' + u]: { group: '4ESOA', name: f + ' ' + s, email: e },
      ['students/' + u + '/levels/' + LS4]: { level: lv }, ['live/4ESOA/answers/' + e]: { sid, a: {}, cb: { e: bits, n: 6, r: 5 } }, ['points/' + e]: { t2: pts } }));
    await t.seed(seed);
    const d = await t.device(roger, { size: CHROMEBOOK_FULL, now: NOW });
    await d.ctx.addInitScript(([ids, sid]) => { try { if (!sessionStorage.getItem('elCB')) sessionStorage.setItem('elCB', JSON.stringify({ ids, g: '4ESOA', sid, phase: 'end', end: sid + 8 * 60e3, mins: 8, hr: {} })); } catch (e) {} }, [GAME, sid]);
    const p = await d.open('lab/game/codebreakers.html?game=' + GAME, { wait: 'none' });
    await p.waitForSelector('.cbpod .nm', { timeout: 25000 });
    const pod = await p.$$eval('.cbpod .nm', (l) => l.map((e) => e.textContent));
    t.ok(pod.length === 3 && /Alex/.test(pod[1]), `🏅 Whole class should show the podium with Alex first (${pod.join(' | ')})`);
    // 🎚 By level: Core (Alex 80, Lia 55) and Base (Nil 30)
    await p.click('[data-do="rkview"][data-v="lv"]');
    await p.waitForSelector('.rkgrid .rkcard', { timeout: 20000 });
    const lv = await p.$$eval('.rkgrid .rkcard', (l) => l.map((c) => [c.querySelector('h3').textContent.trim(), [...c.querySelectorAll('.rknm')].map((x) => x.textContent)]));
    t.ok(lv.length === 2 && lv[0][0] === 'Base' && lv[0][1].join() === 'Nil P.' && lv[1][0] === 'Core' && lv[1][1].join() === 'Alex S.,Lia T.', `🎚 By level should have a Base card (Nil) and a Core card (Alex, Lia) (${JSON.stringify(lv)})`);
    if (SHOT) { await p.waitForTimeout(1200); await p.screenshot({ path: `${SHOT}/rank-by-level.png` }); }
    // 🏆 This term: Alex 10 game + 2 mistakes + 3 flashcards = 15, Lia 6, Nil 4
    await p.click('[data-do="rkview"][data-v="term"]');
    await p.waitForSelector('.rkterm .rkall', { timeout: 20000 });
    const all = await p.$$eval('.rkall .rkrow', (l) => l.map((r) => r.querySelector('.rknm').textContent + ' ' + r.querySelector('.rkn').textContent));
    t.ok(all.join(' | ') === 'Alex S. 15 pts | Lia T. 6 pts | Nil P. 4 pts', `🏆 This term should add games + mistakes + flashcards (${all.join(' | ')})`);
    const fit = await p.evaluate(() => { const r = document.querySelector('.rkterm').getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1; });
    t.ok(fit, '🏆 This term should fit the width of the screen');
    if (SHOT) { await p.waitForTimeout(1200); await p.screenshot({ path: `${SHOT}/rank-term.png` }); }
    // back to the podium
    await p.click('[data-do="rkview"][data-v="all"]');
    await p.waitForSelector('.cbpod', { timeout: 10000 });
    await d.ctx.close().catch(() => {});
  },
}, {
  name: '🏆 Class games: the 🎮 quiz\'s end screen has the same 🎚 By level ranking',
  async run(t) {
    const { roger } = await school(t);
    const sid = NOW - 20 * 60e3, A = 'alex.sample@ietramuntana.cat', N = kids[0][0], L = kids[1][0], seed = {
      'live/4ESOA': { game: true, on: true, at: sid, sid, deck: GAME, phase: 'end', i: 30 },
      ['live/4ESOA/answers/' + A]: { sid, a: { 1: 0 } },
    };
    kids.forEach(([e, u, f, s, lv]) => Object.assign(seed, { ['roster/' + e]: { group: '4ESOA', first: f, surname1: s }, ['students/' + u]: { group: '4ESOA', name: f + ' ' + s, email: e },
      ['students/' + u + '/levels/' + LS4]: { level: lv }, ['live/4ESOA/answers/' + e]: { sid, a: { 1: 0 } } }));
    await t.seed(seed);
    const d = await t.device(roger, { size: CHROMEBOOK_FULL, now: NOW });
    // Alex 3 right, Lia 2, Nil 1
    await d.ctx.addInitScript(([deckId, sid, A, N, L]) => { try { if (!sessionStorage.getItem('elGame')) sessionStorage.setItem('elGame', JSON.stringify({ deckId, g: '4ESOA', sid, i: 30, phase: 'end', step: 0, keys: {}, aw: { 1: [A, L, N], 2: [A, L], 3: [A] } })); } catch (e) {} }, [GAME, sid, A, N, L]);
    const p = await d.open('lab/game/host.html?deck=' + GAME, { wait: 'none' });
    await p.waitForSelector('.podium .nm', { timeout: 25000 });
    await p.click('[data-do="rkview"][data-v="lv"]');
    await p.waitForSelector('.rkgrid .rkcard', { timeout: 20000 });
    const lv = await p.$$eval('.rkgrid .rkcard', (l) => l.map((c) => c.querySelector('h3').textContent.trim() + ': ' + [...c.querySelectorAll('.rkrow')].map((x) => x.querySelector('.rknm').textContent + ' ' + x.querySelector('.rkn').textContent).join(', ')));
    t.ok(lv.join(' | ') === 'Base: Nil P. 1 right | Core: Alex S. 3 right, Lia T. 2 right', `🎚 By level should show Base (Nil) and Core (Alex, Lia) with their right answers (${lv.join(' | ')})`);
    if (SHOT) { await p.waitForTimeout(1200); await p.screenshot({ path: `${SHOT}/rank-quiz-by-level.png` }); }
    await d.ctx.close().catch(() => {});
  },
}];
