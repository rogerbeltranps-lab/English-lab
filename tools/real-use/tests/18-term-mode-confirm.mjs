// ⚠ How daily work counts in a term asks first (Roger, 29 Nov 2026: "when I press that button nothing warn me and it was too easy to make
// this mistake"; one tap on 📐 levels had changed the Term 1 mark of every student in every group). The three chips above 📋 Activities done
// in class (scores count · only done or not · 📐 levels NA–AE) now ask, saying it changes every student's mark in all the groups. Since the
// bars were reorganized (29 Nov 2026) they are in ⚙ Term settings, which asks in its own window (and for an ended term, a tick first).
import { school, NOW } from './world.mjs';

export default [{
  name: '⚙ Term settings: changing how a term counts asks first, and says it changes every group',
  async run(t) {
    const { roger } = await school(t);
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    const asked = [];
    q.on('dialog', (d) => asked.push(d.message()));   // lib.mjs answers OK
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('.gtabs [data-do="gtab"][data-t="prog"]').click({ timeout: 20000 });
    await q.locator('[data-do="place"][data-p="students"]').first().click({ timeout: 20000 });
    // ⚙ Term settings (Roger, 29 Nov 2026: the bars reorganized): the one place that changes it, and it asks in its own window first
    const open = q.locator('[data-do="tset"]').first();
    await open.waitFor({ timeout: 20000 });
    const n = await open.getAttribute('data-n');
    await open.click();
    await q.locator('#dlg [data-do="tspick"][data-v="done"]').click({ timeout: 10000 });
    const before = await t.read('teams/4ESOA');
    t.ok(!(before && before.formative && before.formative['t' + n] === 'done'), 'choosing an option saved it straight away, with no confirm: ' + JSON.stringify(before && before.formative));
    await q.locator('#dlg [data-do="tsask"]').click();
    const msg = (await q.locator('#dlg').innerText()).replace(/\s+/g, ' ');
    t.ok(/Change how .* counts\?/.test(msg), 'Save did not ask first: ' + msg.slice(0, 300));
    t.ok(/every student/.test(msg) && /2ESO A/.test(msg) && /4ESO B/.test(msg), 'the confirm does not say it changes every student in all the groups: ' + msg.slice(0, 400));
    const ok = q.locator('#dlg [data-do="tsok"]');
    if (await ok.count()) {   // a term that has ended: the button waits for the tick
      t.ok(await q.locator('#tsgo').isDisabled(), 'an ended term could be changed without ticking the warning');
      await ok.check();
    }
    await q.locator('#tsgo').click();
    const tm = await t.until(() => t.read('teams/4ESOA'), (x) => x && x.formative && x.formative['t' + n] === 'done', 15000);
    t.ok(!asked.length, 'a browser pop-up asked again after the window had asked: ' + JSON.stringify(asked));
    t.ok(tm && tm.formative['t' + n] === 'done', 'after confirming, the new way of counting was not saved: ' + JSON.stringify(tm && tm.formative));
    const t2 = await t.read('teams/2ESOA');
    t.ok(t2 && t2.formative && t2.formative['t' + n] === 'done', 'the change did not reach the other groups (it is one setting for all): ' + JSON.stringify(t2 && t2.formative));
  },
}];
