// 🔄 The students' work updates by itself (Roger, 29 Nov 2026: "is it possible to make it automatic when I check marks or activities done?
// or before an important action like marking exams final product activities or whatever. or before making reports"). Roger never needs
// ↻ Now: a group's tab opened when its copy is over 10 minutes old fetches what changed, and 🔄 Rebuild the reports fetches the group's
// latest work first when its copy is over 2 minutes old. The bar says so ("it updates by itself") and shows the time of the copy.
import { school, NOW } from './world.mjs';
const MIN = 60e3;
const bar = (q) => q.locator('#loadbar').innerText().catch(() => '');

export default [{
  name: '🔄 Students\' work updates by itself: opening a tab after 10 minutes, and before 🔄 Rebuild the reports',
  async run(t) {
    const { roger } = await school(t);
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.waitForFunction(() => /it updates by itself/.test(document.querySelector('#loadbar').innerText) && /10:30/.test(document.querySelector('#loadbar').innerText), null, { timeout: 25000 }).catch(() => {});
    const b0 = await bar(q);
    t.ok(/4ESO A/.test(b0) && /10:30/.test(b0) && /it updates by itself/.test(b0), 'the bar does not say the group\'s work updates by itself, with the time of the copy: ' + JSON.stringify(b0));
    t.ok(!/Update all|🔄 Update/.test(b0), 'the bar still asks Roger to press Update: ' + JSON.stringify(b0));

    // 5 minutes later: the copy is fresh, nothing is fetched
    await q.clock.setFixedTime(new Date(NOW + 5 * MIN));
    await q.locator('.gtabs [data-do="gtab"][data-t="prog"]').click({ timeout: 20000 });
    await q.waitForTimeout(3500);
    t.ok(/10:30/.test(await bar(q)), 'a copy 5 minutes old was fetched again (too many reads): ' + JSON.stringify(await bar(q)));

    // 11 minutes later: opening a tab fetches what changed, by itself
    await q.clock.setFixedTime(new Date(NOW + 11 * MIN));
    await q.locator('.gtabs [data-do="gtab"][data-t="mark"]').click({ timeout: 20000 });
    await q.waitForFunction(() => /10:41/.test(document.querySelector('#loadbar').innerText), null, { timeout: 25000 }).catch(() => {});
    t.ok(/10:41/.test(await bar(q)), 'opening a tab of a group whose copy was 11 minutes old did not fetch its latest work: ' + JSON.stringify(await bar(q)));

    // 3 minutes after that: 🔄 Rebuild the reports fetches the group's latest work first
    await q.clock.setFixedTime(new Date(NOW + 14 * MIN));
    await q.locator('.gtabs [data-do="gtab"][data-t="rep"]').click({ timeout: 20000 });
    await q.locator('[data-do="place"][data-p="reports"]').first().click({ timeout: 20000 });
    await q.waitForTimeout(2500);
    t.ok(/10:41/.test(await bar(q)), 'opening the reports refetched a copy only 3 minutes old: ' + JSON.stringify(await bar(q)));
    await q.locator('[data-do="reprb"]').click({ timeout: 20000 });   // its "Rebuild … ?" question is answered OK (lib.mjs)
    await q.waitForFunction(() => /10:44/.test(document.querySelector('#loadbar').innerText), null, { timeout: 25000 }).catch(() => {});
    t.ok(/10:44/.test(await bar(q)), '🔄 Rebuild the reports did not fetch the group\'s latest work first: ' + JSON.stringify(await bar(q)));
    const rep = await t.until(() => t.read('termReports/alex.sample@ietramuntana.cat'), (x) => x && x.t1, 30000);
    t.ok(rep && rep.t1, 'the report was not rebuilt after the work was fetched');
    if (process.env.RU_SHOT) await q.screenshot({ path: process.env.RU_SHOT });
  },
}];
