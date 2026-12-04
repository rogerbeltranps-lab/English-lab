// 🙋 My classes from classes finished in class mode with no attendance saved (Roger, 4 Dec 2026, in the student view on his iPhone:
// "Nothing in here"; "We said the last two weeks"). Before 4 Dec attendance was saved only by hand, so no class had an attendance
// document and every student's 🙋 My classes was empty. The dashboard now takes it from the class's 📈 class performance record
// (classPerf, written at ✔ Finished: rows = the students connected in that class): connected = there, never connected = absent.
import { school, NOW } from './world.mjs';
const AL = 'alex.sample@ietramuntana.cat', PAU = 'pau.exemple@ietramuntana.cat', SAM = 'sam.proba@ietramuntana.cat';
const at = (d, h) => Date.parse(`${d}T${h}:00+01:00`);
export default [{
  name: '🙋 My classes: a class finished in class mode with no attendance saved shows, from who was connected',
  async run(t) {
    const s20 = at('2026-11-20', '08:31'), s23 = at('2026-11-23', '08:57'), s24 = at('2026-11-24', '09:02');
    const row = (e, name) => ({ e, uid: 'x', name, n: 1, of: 1, left: [] });
    const { alex, roger } = await school(t, { extra: {
      'roster/sam.proba@ietramuntana.cat': { group: '2ESOA', first: 'Sam', surname1: 'Proba' },
      // 4ESO A on Mon 23 Nov: Alex was connected (✔ Finished 40 minutes in)
      ['classPerf/4ESOA_2026-11-23_' + s23]: { group: '4ESOA', day: '2026-11-23', s: s23, at: { __ts: s23 + 40 * 60e3 }, steps: [], rows: [row(AL, 'Alex Sample')] },
      // 4ESO A on Fri 20 Nov: a record with nobody connected (a try) is not the class: it never says Alex was not there
      ['classPerf/4ESOA_2026-11-20_' + s20]: { group: '4ESOA', day: '2026-11-20', s: s20, at: { __ts: s20 }, steps: [], rows: [] },
      // 2ESO A on Tue 24 Nov: Sam was connected, Pau never was
      ['classPerf/2ESOA_2026-11-24_' + s24]: { group: '2ESOA', day: '2026-11-24', s: s24, at: { __ts: s24 + 45 * 60e3 }, steps: [], rows: [row(SAM, 'Sam Proba')] },
    } });
    // Roger only opens the dashboard: each class is saved in the register and copied to each student's own line
    await (await t.device(roger, { now: NOW })).open('teacher.html');
    const a = await t.until(() => t.read('attMe/' + AL), (x) => x && x.c && Object.keys(x.c).length, 30000);
    const p = await t.until(() => t.read('attMe/' + PAU), (x) => x && x.c && Object.keys(x.c).length, 30000);
    const ar = a && a.c ? Object.values(a.c)[0] : null, pr = p && p.c ? Object.values(p.c)[0] : null;
    t.ok(a && a.c && Object.keys(a.c).length === 1, 'a record with nobody connected (a try) became a class in My classes: ' + JSON.stringify(a));
    t.ok(ar && ar.s === 'ok' && ar.d === '2026-11-23', 'Alex, connected in the class, is not "there" in My classes: ' + JSON.stringify(a));
    t.ok(pr && pr.s === 'abs' && pr.d === '2026-11-24', 'Pau, never connected in the class, is not "not there" in My classes: ' + JSON.stringify(p));
    const id = a && a.c ? Object.keys(a.c)[0] : '';
    const rec = id ? await t.read('attendance/' + id) : null;
    t.ok(rec && rec.from === 'classPerf' && rec.group === '4ESOA', 'the class was not saved in the 🙋 Attendance register: ' + JSON.stringify(rec));
    // Alex's board: the class shows with the happy face (no % known = the whole class)
    const pg = await (await t.device(alex, { now: NOW, size: t.PHONE })).open('today.html#classes');
    await pg.locator('.clsbox .clsday').first().waitFor({ timeout: 25000 }).catch(() => {});
    t.ok(await pg.locator('.clsbox .clsday.happy').count() === 1, 'My classes does not show Alex\'s class with the happy face');
    t.ok(/last two weeks/.test(await pg.locator('.clsbox').first().innerText().catch(() => '')), 'My classes does not say "the last two weeks"');
    if (process.env.RU_SHOT) await pg.screenshot({ path: process.env.RU_SHOT, fullPage: true });
  },
}];
