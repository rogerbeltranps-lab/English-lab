// 🙋 My classes without opening the register (Roger, 4 Dec 2026, in the student view of a 2ESO student on his iPhone: "No veig l'agenda
// amb la mascota"). The students' copies (attMe/{email}) were written only when Roger opened the 🙋 Attendance register of their group,
// so on a board with no copy the 🙋 My classes chip did not show at all. Now the dashboard copies every group's classes of the last 15 days
// when it opens (at most every 2 hours on that computer), and the board always has the chip, on a phone too.
import { school, NOW } from './world.mjs';
const AL = 'alex.sample@ietramuntana.cat';
const at = (d, h) => Date.parse(`${d}T${h}:00+01:00`);
export default [{
  name: '🙋 My classes: the chip is on the phone board before any class is copied, and opening the dashboard (no register) copies the classes',
  async run(t) {
    const s23 = at('2026-11-23', '09:00');
    const { alex, roger } = await school(t, { extra: {
      'attendance/4ESOA_2026-11-23_0900': { group: '4ESOA', day: '2026-11-23', start: s23, absent: {}, late: {}, names: { [AL]: 'Alex Sample' }, n: 1, at: s23 + 600e3, conn: { [AL]: 92 }, ct: s23 + 1200e3 },
    } });
    // before Roger opens the dashboard: no copy yet, but the phone board still shows 🙋 My classes, and it explains it is empty
    const phone = await t.device(alex, { now: NOW, size: t.PHONE });
    const p = await phone.open('today.html');
    const chip = p.locator('a[href="#classes"]').first();
    await chip.waitFor({ timeout: 25000 }).catch(() => {});
    t.ok(await chip.isVisible().catch(() => false), 'the 🙋 My classes chip does not show on the phone board when no class has been copied yet');
    // Roger only opens the dashboard: the class is copied to Alex's own line, with no click on 🙋 Attendance
    await (await t.device(roger, { now: NOW })).open('teacher.html');
    const me = await t.until(() => t.read('attMe/' + AL), (x) => x && x.c && x.c['4ESOA_2026-11-23_0900'], 25000);
    t.ok(me && me.c && me.c['4ESOA_2026-11-23_0900'] && me.c['4ESOA_2026-11-23_0900'].p === 92, 'opening the dashboard did not copy Alex\'s class: ' + JSON.stringify(me));
    // Alex, on the phone again: the chip opens the class with the mascot's happy face
    const p2 = await phone.open('today.html');
    await p2.locator('a[href="#classes"]').first().click({ timeout: 25000 });
    await p2.locator('.clsbox .clsday').first().waitFor({ timeout: 25000 }).catch(() => {});
    t.ok(await p2.locator('.clsbox .clsday.happy').count() === 1, 'on the phone, My classes does not show the class with the happy face');
    if (process.env.RU_SHOT) await p2.screenshot({ path: process.env.RU_SHOT, fullPage: true });
  },
}];
