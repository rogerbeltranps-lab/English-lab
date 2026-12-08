// 🙋 My classes from the website visits (Roger, 6 Dec 2026, 2ESO A student view: "There are days missing"). Classes done on the website
// where nobody pressed ✔ Finished in time have neither attendance nor a class performance record, so they never showed. The dashboard now
// takes them from the students' own 🟢 visits during the class of the timetable: on the website = there, never on it = absent. A class
// where the group was barely on the website (a day Roger was ill, a class without laptops) never shows.
import { school, NOW } from './world.mjs';
const AL = 'alex.sample@ietramuntana.cat', PAU = 'pau.exemple@ietramuntana.cat', SAM = 'sam.proba@ietramuntana.cat';
const at = (d, h) => Date.parse(`${d}T${h}:00+01:00`);
const visit = (uid, email, group, day, a, b) => ({ uid, email, name: 'x', group, day, s: { [String(a)]: { a, b, p: {} } }, t: {} });
export default [{
  name: '🙋 My classes: a class done on the website with no attendance shows, from who was on the website',
  async run(t) {
    // 2ESO A, Tue 24 Nov 12:00: Sam was on the website 40 minutes of the class, Pau never was
    const s24 = at('2026-11-24', '12:02'), s20 = at('2026-11-20', '13:10');
    const { roger } = await school(t, { extra: {
      'roster/sam.proba@ietramuntana.cat': { group: '2ESOA', first: 'Sam', surname1: 'Proba' },
      'visits/2026-11-24_u-sam': visit('u-sam', SAM, '2ESOA', '2026-11-24', s24, s24 + 40 * 60e3),
      // 4ESO A, Fri 20 Nov 13:00: Alex opened one page for 2 minutes and nothing was ticked that day: not a class done on the website
      'visits/2026-11-20_u-alex': visit('u-alex', AL, '4ESOA', '2026-11-20', s20, s20 + 2 * 60e3),
    } });
    await (await t.device(roger, { now: NOW })).open('teacher.html');
    const sam = await t.until(() => t.read('attMe/' + SAM), (x) => x && x.c && Object.keys(x.c).length, 30000);
    const pau = await t.until(() => t.read('attMe/' + PAU), (x) => x && x.c && Object.keys(x.c).length, 30000);
    const sr = sam && sam.c ? Object.values(sam.c)[0] : null, pr = pau && pau.c ? Object.values(pau.c)[0] : null;
    t.ok(sr && sr.s === 'ok' && sr.d === '2026-11-24', 'Sam, on the website during the class, is not "there" in My classes: ' + JSON.stringify(sam));
    t.ok(pr && pr.s === 'abs' && pr.d === '2026-11-24', 'Pau, never on the website during the class, is not "not there" in My classes: ' + JSON.stringify(pau));
    const id = sam && sam.c ? Object.keys(sam.c)[0] : '';
    const rec = id ? await t.read('attendance/' + id) : null;
    t.ok(rec && rec.from === 'visits' && rec.group === '2ESOA' && id.endsWith('_1200'), 'the class was not saved in the 🙋 Attendance register at 12:00: ' + id + ' ' + JSON.stringify(rec));
    t.ok(rec && !Object.keys(rec.late || {}).length, 'a class taken from the visits marked someone late: ' + JSON.stringify(rec && rec.late));
    const al = await t.read('attMe/' + AL);
    t.ok(!(al && al.c && Object.keys(al.c).length), 'a class where the group was barely on the website shows in My classes: ' + JSON.stringify(al));
  },
}];
