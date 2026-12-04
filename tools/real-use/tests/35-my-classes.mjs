// 🙋 My classes (Roger, 4 Dec 2026: "I want student to get an attendence register … a calendar where they will be able to see what we did
// during that class and a sad, worried, exceptic, normal and happy face of the mascot according to the their attendance"; "només els dies
// que hagi fet classmode"; "and what we did"). The class's attendance (attendance/*) stays Roger's: his 🙋 Attendance register copies each
// student's own line to attMe/{email}, and the student's board shows it at today.html#classes, with the mascot's face, what we did
// (the tabs ticked that day) and the homework set that day. A student never reads the class's attendance or a classmate's line.
import { school, NOW, LS4, OPEN4, DONE4 } from './world.mjs';
const AL = 'alex.sample@ietramuntana.cat';
const at = (d, h) => Date.parse(`${d}T${h}:00+01:00`);
export default [{
  name: '🙋 My classes: the register copies each student\'s line, and Alex sees their classes with the mascot\'s face, what we did and the homework',
  async run(t) {
    const s23 = at('2026-11-23', '09:00'), s25 = at('2026-11-25', '09:00');
    const { alex, roger } = await school(t, { extra: {
      'attendance/4ESOA_2026-11-23_0900': { group: '4ESOA', day: '2026-11-23', start: s23, absent: { [AL]: 'Alex Sample' }, late: {}, names: { [AL]: 'Alex Sample' }, n: 1, at: s23 + 600e3, auto: true },
      'attendance/4ESOA_2026-11-25_0900': { group: '4ESOA', day: '2026-11-25', start: s25, absent: {}, late: {}, names: { [AL]: 'Alex Sample' }, n: 1, at: s25 + 600e3, conn: { [AL]: 96 }, ct: s25 + 1200e3 },
      ['ls/' + LS4]: { status: 'open', groups: ['4ESOA', '4ESOB'], open: { '4ESOA': OPEN4, '4ESOB': OPEN4 }, done: { '4ESOA': DONE4 },
        homework: { '4ESOA': { h1: { text: 'Finish the Listening chart', by: '2026-11-27', set: '2026-11-23' } } } },
    } });
    // Roger opens the group's 🙋 Attendance register: the two classes are copied to Alex's own line
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('[data-do="gtab"][data-t="stu"]').first().click({ timeout: 20000 });
    await q.locator('[data-do="place"][data-p="att"]').first().click({ timeout: 20000 });
    const me = await t.until(() => t.read('attMe/' + AL), (x) => x && x.c && Object.keys(x.c).length === 2, 20000);
    t.ok(me && me.c && me.c['4ESOA_2026-11-23_0900'] && me.c['4ESOA_2026-11-23_0900'].s === 'abs', 'the register did not copy Alex\'s absence: ' + JSON.stringify(me));
    t.ok(me && me.c && me.c['4ESOA_2026-11-25_0900'] && me.c['4ESOA_2026-11-25_0900'].p === 96, 'the % of the class connected was not copied: ' + JSON.stringify(me && me.c));

    // Alex: today.html#classes, only their own line
    const p = await (await t.device(alex, { now: NOW })).open('today.html#classes');
    await p.locator('.clsbox .clsday').first().waitFor({ timeout: 25000 }).catch(() => {});
    t.ok(await p.locator('.clsbox .clsday').count() === 2, 'My classes does not show the two class-mode classes: ' + await p.locator('.clsbox .clsday').count());
    const sad = p.locator('.clsbox .clsday.sad');
    t.ok(await sad.count() === 1 && /Not there/.test(await sad.innerText()), 'the class Alex missed does not show the sad face and "Not there"');
    t.ok(/Listening chart/.test(await sad.innerText()) && /Finish the Listening chart/.test(await sad.innerText()), 'the missed class does not show what we did (its ticked tabs) and the homework set that day');
    t.ok(await p.locator('.clsbox .clsday.happy').count() === 1, 'the class Alex was in 96 % does not show the happy face');
    const denied = await p.evaluate(async () => { const F = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'), r = {};
      for (const [k, c, id] of [['class', 'attendance', '4ESOA_2026-11-23_0900'], ['mate', 'attMe', 'pau.exemple@ietramuntana.cat']])
        try { await F.getDoc(F.doc(window.ELCloud.db, c, id)); r[k] = 'READ'; } catch (e) { r[k] = 'denied'; }
      return r; });
    t.ok(denied.class === 'denied', 'a student could read the class\'s attendance (everyone\'s)');
    t.ok(denied.mate === 'denied', 'a student could read a classmate\'s My classes');
    if (process.env.RU_SHOT) await p.screenshot({ path: process.env.RU_SHOT, fullPage: true });
  },
}];
