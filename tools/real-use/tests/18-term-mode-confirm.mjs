// ⚠ How daily work counts in a term asks first (Roger, 29 Nov 2026: "when I press that button nothing warn me and it was too easy to make
// this mistake"; one tap on 📐 levels had changed the Term 1 mark of every student in every group). The three chips above 📋 Activities done
// in class (scores count · only done or not · 📐 levels NA–AE) now ask, saying it changes every student's mark in all the groups.
import { school, NOW } from './world.mjs';

export default [{
  name: '⚠ Daily work chips: changing how a term counts asks first, and says it changes every group',
  async run(t) {
    const { roger } = await school(t);
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    const asked = [];
    q.on('dialog', (d) => asked.push(d.message()));   // lib.mjs answers OK
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('.gtabs [data-do="gtab"][data-t="prog"]').click({ timeout: 20000 });
    await q.locator('[data-do="place"][data-p="students"]').first().click({ timeout: 20000 });
    const chip = q.locator('[data-do="tform"][data-v="done"]').first();
    await chip.waitFor({ timeout: 20000 });
    const n = await chip.getAttribute('data-n');
    await chip.click();
    const tm = await t.until(() => t.read('teams/4ESOA'), (x) => x && x.formative && x.formative['t' + n] === 'done', 15000);
    const msg = asked.find((m) => /Change how daily work counts/.test(m)) || '';
    t.ok(!!msg, 'pressing "only done or not" changed the term with no warning: ' + JSON.stringify(asked));
    t.ok(/every student/.test(msg) && /2ESO A/.test(msg) && /4ESO B/.test(msg), 'the warning does not say it changes every student in all the groups: ' + JSON.stringify(msg));
    t.ok(tm && tm.formative['t' + n] === 'done', 'after OK the new way of counting was not saved: ' + JSON.stringify(tm && tm.formative));
    const t2 = await t.read('teams/2ESOA');
    t.ok(t2 && t2.formative && t2.formative['t' + n] === 'done', 'the change did not reach the other groups (it is one setting for all): ' + JSON.stringify(t2 && t2.formative));
  },
}];
