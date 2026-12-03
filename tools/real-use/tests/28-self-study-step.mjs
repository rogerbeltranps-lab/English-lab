// 🧑‍🎓 Self study left on (problem: 2ESO B, 3 Dec 2026, "my students aren't being pulled in"): Self study had been switched on right after
// class mode started, and the class tab no longer knew it (its button said 🧑‍🎓 Self study), so a step of 📋 Today sent nobody anywhere: the
// students were still let go. Now the class tab reads live/{group}.go.self and shows ✕ End self study, and a step of 📋 Today ends self
// study, so the students follow the step.
import { school, NOW, LS4 } from './world.mjs';
const LP1 = '4eso/seasons-and-celebrations/getting-started.html';

export default [{
  name: '🧑‍🎓 Self study left on: the class tab shows ✕ End self study, and a step of 📋 Today ends it so the students follow',
  async run(t) {
    const { roger } = await school(t);
    const day = '2026-11-25';
    await t.seed({ ['ls/' + LS4]: { planEdits: { '4ESOA': { agenda: JSON.stringify({ days: { [day]: ['4eso/ls2-getting-started#read', '4eso/ls2-getting-started#vocab'] } }) } } } });
    const q = await (await t.device(roger, { now: NOW })).open(LP1 + '?elcm=4ESOA.' + (NOW + 50 * 60e3) + '.g');
    await q.locator('#el-cmag').waitFor({ timeout: 20000 }).catch(() => {});
    const s0 = await q.evaluate(() => JSON.parse(sessionStorage.getItem('el_cm')).s);
    // self study on in the database, but this tab's memory of it is gone (another tab, a reload in a new window…)
    await t.seed({ 'live/4ESOA': { go: { cm: true, u: LP1, p: 'read', at: NOW, s: s0, lock: true, until: NOW + 50 * 60e3, self: { s: s0, at: NOW } } } });
    await q.evaluate(() => sessionStorage.removeItem('el_cm_self'));
    await q.reload();
    const btn = q.locator('#el-cmag [data-self]');
    await btn.first().waitFor({ timeout: 20000 }).catch(() => {});
    await t.until(() => btn.first().innerText().catch(() => ''), (x) => /End self study/.test(x), 15000);
    t.ok(/End self study/.test(await btn.first().innerText().catch(() => '')), 'with self study on, the class tab does not say ✕ End self study: ' + JSON.stringify(await btn.first().innerText().catch(() => '')));
    const step = q.locator('#el-cmag button.it:not(.std)');
    t.ok(await step.count() > 0, '📋 Today shows no step to click: ' + JSON.stringify(await q.locator('#el-cmag').innerText().catch(() => '')));
    if (!(await step.count())) return;
    await step.last().click();
    const live = await t.until(() => t.read('live/4ESOA'), (x) => x && x.go && !x.go.self, 15000);
    t.ok(live && live.go && !live.go.self && live.go.cm, 'a step of 📋 Today did not end self study (live/4ESOA.go.self): ' + JSON.stringify(live && live.go && live.go.self));
  },
}];
