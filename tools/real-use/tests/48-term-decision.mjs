// ✍ Your decision (Roger, 14 Dec 2026, after raising two Term 1 marks by hand in Clickedu; he chose "Yes, my mark wins"): in 🔍 Where this
// mark comes from, Roger writes the Term 1 mark he decided and why. It is kept on the student's list entry (roster/{email}.dec.t1), the reason
// in a 📌 saved version (termMarks, src "dec", teacher only), the dashboard's table shows it with ✍, and the student's own Term 1 report
// shows the decided mark. 🗑 Use the mark of the work takes it away again.
import { school, NOW } from './world.mjs';
const H = 3600e3, RO = 'roster/alex.sample@ietramuntana.cat';

export default [{
  name: "✍ Your decision: Roger's own Term 1 mark replaces the mark of the work, on the dashboard and on the student's report",
  async run(t) {
    const { alex, roger } = await school(t);
    const tm = (await t.read('teams/4ESOA')) || {};
    const at = new Date(NOW - 24 * H).toISOString();
    await t.seed({ 'teams/4ESOA': { ...tm, repPub: { t1: at }, repFinal: { t1: at } } });
    const D = await t.device(roger, { now: NOW + H });
    const q = await D.open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('.gtabs [data-do="gtab"][data-t="rep"]').click({ timeout: 20000 });
    await q.locator('[data-do="yearview"]').first().click({ timeout: 20000 });
    await q.evaluate(() => document.querySelectorAll('#main details').forEach((d) => { d.open = true }));
    const cell = q.locator(`td.tmc[data-u="${alex.uid}"][data-n="1"]`).first();
    await cell.click({ timeout: 20000 });
    await q.locator('#dlg .tmdecm').fill('9.3', { timeout: 15000 });
    await q.locator('#dlg .tmdecw').fill('Raised in Clickedu');
    await q.locator('#dlg [data-tmdec="save"]').click();
    const ro = await t.until(() => t.read(RO), (x) => x && x.dec && x.dec.t1 === 9.3, 15000);
    t.ok(ro && ro.dec && ro.dec.t1 === 9.3, 'the decision was not kept on the student\'s list entry: ' + JSON.stringify(ro && ro.dec));
    const vs = await t.until(() => t.list('termMarks'), (o) => o && Object.values(o).some((v) => v.src === 'dec'), 15000);
    const dv = Object.values(vs || {}).find((v) => v.src === 'dec');
    t.ok(dv && dv.why && dv.why[alex.uid] === 'Raised in Clickedu' && dv.s[alex.uid].m === 9.3, 'no 📌 saved version with the decision and its reason: ' + JSON.stringify(dv));
    t.ok(/Your decision: 9\.3/.test(await q.locator('#dlg').innerText()), 'the 🔍 window does not show ✍ Your decision: 9.3');
    await q.locator('#dlg [data-do="close"]').click();
    const row = q.locator('tr', { has: q.locator(`td.tmc[data-u="${alex.uid}"][data-n="1"]`) }).first();
    t.ok(/9\.3/.test(await cell.innerText()), 'the Term 1 table does not show the decided mark: ' + (await cell.innerText()));
    t.ok(await row.locator('.tmst.tmdec').count() >= 1, 'the Term 1 table does not show the ✍ step beside the mark');
    // the student: their Term 1 report shows the mark Roger decided
    const s = await (await t.device(alex, { now: NOW + 2 * H })).open('today.html#report');
    await s.waitForFunction(() => /9[.,]3/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    t.ok(/9[.,]3/.test(await s.innerText('body')), "the student's Term 1 report does not show the mark Roger decided (9.3)");
    t.ok(!/Your decision|Clickedu/.test(await s.innerText('body')), "the student's report names the decision or its reason");
    // 🗑 back to the mark of the work
    await q.reload();
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('.gtabs [data-do="gtab"][data-t="rep"]').click({ timeout: 20000 });
    await q.locator('[data-do="yearview"]').first().click({ timeout: 20000 });
    await q.evaluate(() => document.querySelectorAll('#main details').forEach((d) => { d.open = true }));
    await q.locator(`td.tmc[data-u="${alex.uid}"][data-n="1"]`).first().click({ timeout: 20000 });
    await q.locator('#dlg [data-tmdec="del"]').click({ timeout: 15000 });
    const ro2 = await t.until(() => t.read(RO), (x) => x && !(x.dec && x.dec.t1 != null), 15000);
    t.ok(ro2 && !(ro2.dec && ro2.dec.t1 != null), '🗑 Use the mark of the work did not take the decision away: ' + JSON.stringify(ro2 && ro2.dec));
  },
}];
