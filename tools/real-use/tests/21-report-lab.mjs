// 📄 Report lab (Roger, 29 Nov 2026: "I want a report lab where I can manage all the groups at once"; REQUIREMENTS § 3 "📄 Report lab"):
// Roger opens 📄 Report lab in the menu, ticks only 4 ESO A, and with one button each rebuilds its reports, shows the draft and sets
// 🔢 Only the level. Only the ticked group changes (4 ESO B stays hidden), and Alex then opens the draft on their board.
import { school, NOW } from './world.mjs';
const H = 3600e3, EMAIL = 'alex.sample@ietramuntana.cat';

export default [{
  name: '📄 Report lab: rebuild, show the draft and only the level for the ticked groups only',
  async run(t) {
    const { alex, roger } = await school(t);
    const q = await (await t.device(roger, { now: NOW + H })).open('teacher.html');
    await q.click('#tabs button[data-g="rlab"]');
    await q.waitForSelector('.rlcard', { timeout: 30000 });
    t.ok((await q.locator('.rlcard').count()) >= 2, 'the Report lab shows no card per group');
    // only 4 ESO A
    await q.locator('[data-do="rlabtick"][data-g="none"]').click({ timeout: 10000 });
    await q.locator('[data-do="rlabtick"][data-g="4ESOA"]').click({ timeout: 10000 });
    // 🔄 Rebuild the reports (its question is answered OK: lib.mjs)
    await q.locator('[data-do="rlabrb"]').click({ timeout: 10000 });
    const rep = await t.until(() => t.read('termReports/' + EMAIL), (x) => x && x.t1 && x.t1.comment, 40000);
    t.ok(rep && rep.t1 && rep.t1.comment && rep.t1.commentCa, 'Rebuild in the Report lab saved no report for 4 ESO A: ' + (await q.innerText('#main').catch(() => '')).slice(0, 300));
    await q.waitForFunction(() => /reports rebuilt in 4ESO A|reports rebuilt in 4 ESO A/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {});
    // 📣 Show them the draft, then 🔢 Only the level
    await q.locator('[data-do="rlabpub"][data-v="1"]').click({ timeout: 10000 });
    const a = await t.until(() => t.read('teams/4ESOA'), (x) => x && x.repPub && x.repPub.t1, 15000);
    t.ok(a && a.repPub && a.repPub.t1, '📣 Show them the draft did not show 4 ESO A\'s reports');
    await q.locator('[data-do="rlablv"][data-v="1"]').click({ timeout: 10000 });
    const b = await t.until(() => t.read('teams/4ESOA'), (x) => x && x.repLv && x.repLv.t1, 15000);
    t.ok(b && b.repLv && b.repLv.t1 === true, '🔢 Only the level was not set for 4 ESO A');
    const o = await t.read('teams/4ESOB');
    t.ok(!(o && ((o.repPub || {}).t1 || (o.repLv || {}).t1)), 'an unticked group (4 ESO B) changed too: ' + JSON.stringify(o));
    // Alex sees the draft
    const s = await (await t.device(alex, { now: NOW + 2 * H })).open('today.html#report');
    await s.waitForSelector('table.cptab', { timeout: 30000 });
    t.ok((await s.locator('table.cptab .cpnum').count()) === 0, 'Only the level set in the Report lab: the student still sees marks out of 10');
  },
}];
