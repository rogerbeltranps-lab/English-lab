// ＋ On the class tab, a tab not on today's class can be added (Roger, 4 Dec 2026, 4ESO A in class: "in 4 ESO A I cant add make it formal";
// "I should be able to add it here"): the class tab hid every tab of the page that wasn't on today's plan, so "Day 2 · Make it formal" was
// only in the left menu and couldn't be reached. Now it shows dashed with a ＋; a click puts it on today's Time plan and goes there with the class.
import { school, NOW, LS4, OPEN4 } from './world.mjs';
const OPEN = OPEN4.concat(['4eso/ls2-party-project']);
export default [{
  name: '＋ A tab not on today stays on the class tab, and a click adds it to today and takes the class there',
  async run(t) {
    const { roger } = await school(t);
    const day = '2026-11-25';
    await t.seed({ ['ls/' + LS4]: { status: 'open', groups: ['4ESOA', '4ESOB'], open: { '4ESOA': OPEN, '4ESOB': OPEN },
      planEdits: { '4ESOA': { agenda: JSON.stringify({ days: { [day]: ['4eso/ls2-party-project#day1', '4eso/ls2-party-project#letter'] } }) } } } });
    const q = await (await t.device(roger, { now: NOW })).open('4eso/seasons-and-celebrations/party-project.html?elcm=4ESOA.' + (NOW + 50 * 60e3) + '.g');
    const tab = q.locator('.tab[data-panel="formal"]');
    let n = 0;
    await t.until(async () => { await q.clock.setFixedTime(new Date(NOW + (++n) * 700)).catch(() => {}); return tab.evaluate((e) => e.classList.contains('el-cm-add')).catch(() => false); }, (x) => x, 20000);
    t.ok(await tab.isVisible(), '“Day 2 · Make it formal” is hidden on the class tab');
    t.ok(await tab.evaluate((e) => e.classList.contains('el-cm-add')), 'the tab not on today is not marked ＋');
    t.ok(await q.locator('.tab[data-panel="day1"]').evaluate((e) => !e.classList.contains('el-cm-add')), 'a tab on today is marked ＋');
    await tab.click();
    const ls = await t.until(() => t.read('ls/' + LS4), (x) => x && /party-project#formal/.test((((x.planEdits || {})['4ESOA'] || {}).agenda) || ''), 20000);
    const ag = JSON.parse(((ls && ls.planEdits && ls.planEdits['4ESOA']) || {}).agenda || '{"days":{}}');
    t.ok((ag.days[day] || []).includes('4eso/ls2-party-project#formal'), 'Make it formal is not on today on the Time plan: ' + JSON.stringify(ag.days));
    const live = await t.until(async () => { await q.clock.setFixedTime(new Date(NOW + (++n) * 700)).catch(() => {}); return t.read('live/4ESOA'); }, (x) => x && x.go && x.go.p === 'formal' && (x.go.vis || []).some((v) => /#formal$/.test(v)), 30000);
    t.ok(live && live.go && live.go.p === 'formal', 'the class did not go to Make it formal: ' + JSON.stringify(live && live.go && { p: live.go.p, vis: live.go.vis }));
    t.ok(await tab.evaluate((e) => !e.classList.contains('el-cm-add')), 'the tab still shows ＋ after it was added');
  },
}];
