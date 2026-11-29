// 📄 Term report in Catalan, only the level, adaptations made (Roger, 29 Nov 2026; REQUIREMENTS § 3 "📄 Term report" and § 8 "🤝 Inclusion"):
// the report opens in Catalan with an English button; 🧩 My competences is a table whose indicators say "Tendeix a …"; Roger sets
// 🔢 Students see: Only the level, and the student's report then shows no mark out of 10; at the end, 🤝 the adaptations made, never 🛟 or 🤏.
import { school, NOW } from './world.mjs';
const H = 3600e3;

export default [{
  name: '📄 Term report: Catalan first with an English button, competences table, only the level on Roger\'s switch, adaptations made at the end',
  async run(t) {
    const { alex, roger } = await school(t, { extra: {
      'roster/alex.sample@ietramuntana.cat': { group: '4ESOA', first: 'Alex', surname1: 'Sample', inc: { time: true, spell: true, net: true, near: true, step: true } },
      'teams/4ESOA': { repPub: { t1: '2026-11-25T08:00:00.000Z' } } } });
    // Roger: 4 ESO A › 📄 Term reports › Term 1 › 🔢 Students see: Only the level
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('.gtabs [data-do="gtab"][data-t="rep"]').click({ timeout: 20000 });
    await q.locator('[data-do="place"][data-p="reports"]').first().click({ timeout: 20000 });
    await q.locator('[data-do="repterm"][data-v="t1"]').click({ timeout: 15000 });
    await q.locator('[data-do="replv"][data-v="1"]').click({ timeout: 15000 });
    const tm = await t.until(() => t.read('teams/4ESOA'), (x) => x && x.repLv && x.repLv.t1, 15000);
    t.ok(tm && tm.repLv && tm.repLv.t1 === true && tm.repPub && tm.repPub.t1, 'Only the level was not saved for Term 1: ' + JSON.stringify(tm && tm.repLv));
    // Alex: the report in Catalan, with the table and no marks out of 10
    const s = await (await t.device(alex, { now: NOW + H })).open('today.html#report');
    await s.waitForSelector('table.cptab', { timeout: 30000 });
    await s.waitForTimeout(1500);
    const ca = await s.innerText('#main');
    t.ok(/Informe del 1r trimestre|Les teves notes/.test(ca) && /Les meves competències/.test(ca), 'the report did not open in Catalan: ' + ca.slice(0, 300));
    t.ok(/Tendeix a /.test(ca), 'the indicators of the report do not say "Tendeix a …"');
    t.ok(!/\/\s*10/.test(ca) && (await s.locator('table.cptab .cpnum').count()) === 0, 'Only the level: the report still shows a mark out of 10');
    t.ok(/Adaptacions que s'han dut a terme/.test(ca) && /tres setmanes/.test(ca) && /ortografia/.test(ca), 'the adaptations made are not at the end of the report');
    t.ok(!/4,7|4\.7|xarxa|Almost|Safety|pas a pas/i.test(ca.slice(ca.indexOf('Adaptacions'))), 'the adaptations show 🛟 / 🤏 or one for new activities');
    // English on a tap
    await s.locator('[data-do="replang"][data-v="en"]').click({ timeout: 10000 });
    await s.waitForFunction(() => /Adaptations made/.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {});
    const en = await s.innerText('#main');
    t.ok(/My competences/.test(en) && /Tends to /.test(en) && /Adaptations made/.test(en) && /three weeks/.test(en), 'English did not switch the report to English');
  },
}];
