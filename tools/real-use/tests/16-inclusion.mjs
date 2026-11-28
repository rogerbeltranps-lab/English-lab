// 🤝 Inclusion (Roger, 28 Nov 2026: "make the PSIs options … when adapting the way we assess them, the reports should work automatically";
// REQUIREMENTS § 8 "Inclusion"): Roger opens 🤝 Inclusion, adds a student and ticks PSI curricular. The adaptations it brings are saved as
// plain switches on the student-list entry (roster/{email}.inc), the profile only where the teacher reads (settings/inclusion). No profile
// turns Aa Easy reading on (Roger, 28 Nov 2026: "students wont notice any change… they dont feel discriminats"); Roger switches it on by
// hand, and then the student finds it on in a reading. The student can't read the profiles and never sees "PSI" or "Inclusion".
// 🗑 Clear all takes every switch off again (the database merges maps, so each one has to be deleted).
import { school, NOW } from './world.mjs';
const H = 3600e3, EMAIL = 'alex.sample@ietramuntana.cat', RO = 'roster/' + EMAIL, LP3 = '4eso/seasons-and-celebrations/where-traditions-come-from.html';

export default [{
  name: '🤝 Inclusion: Roger ticks PSI curricular, the adaptations reach the student (Easy reading only by hand), the profile stays with the teacher',
  async run(t) {
    const { alex, roger } = await school(t);
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs [data-g="inc"]');
    await q.locator('#main select[data-do="incadd"]').selectOption(alex.uid, { timeout: 20000 });
    await q.locator('#dlg [data-do="incp"][data-k="cur"]').click({ timeout: 15000 });
    t.ok(await q.locator('#dlg .incr.on').count() >= 7, 'ticking PSI curricular did not turn its adaptations on in the window');
    t.ok(!(await q.locator('#dlg .incr.on [data-k="easy"]').count()), 'ticking PSI curricular turned Aa Easy reading on by itself (it shows on the screen)');
    await q.locator('#dlg [data-do="inca"][data-k="easy"]').click();   // Roger turns it on by hand
    await q.locator('#dlg [data-do="incsave"]').click();
    const ro = await t.until(() => t.read(RO), (x) => x && x.inc && x.inc.four, 15000);
    const inc = (ro && ro.inc) || {};
    t.ok(inc.four && inc.net && inc.time && inc.easy && inc.lvl === 's', 'the adaptations of a curricular plan (and Easy reading by hand) were not saved on the student-list entry: ' + JSON.stringify(inc));
    t.ok(!/cur|PSI|plan/i.test(JSON.stringify(inc)), 'the student-list entry (which the student reads) names the plan: ' + JSON.stringify(inc));
    t.ok(ro && ro.group === '4ESOA' && ro.first === 'Alex', 'saving the adaptations damaged the student-list entry: ' + JSON.stringify(ro));
    const st = await t.until(() => t.read('settings/inclusion'), (x) => x && x.p && x.p[EMAIL], 15000);
    t.ok(st && st.p && String(st.p[EMAIL]) === 'cur', 'the profile was not saved in settings/inclusion: ' + JSON.stringify(st));
    t.ok(/PSI curricular/.test(await q.innerText('#main')), 'the Inclusion list does not show the student with their profile after saving');

    // the student, on their Chromebook: the reading opens with Aa Easy reading on, though they never pressed it
    const p = await (await t.device(alex, { now: NOW + H })).open(LP3);
    await p.click('.tab[data-panel="read"]');
    await p.waitForFunction(() => /\bel-er-on\b/.test(document.documentElement.className), null, { timeout: 15000 }).catch(() => {});
    t.ok(/\bel-er-on\b/.test(await p.evaluate(() => document.documentElement.className)), 'the reading did not open with Aa Easy reading on for a student with that adaptation');
    // …they can't read the profiles, and nothing on their pages names them
    const denied = await p.evaluate(async () => { const F = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');
      try { const d = await F.getDoc(F.doc(window.ELCloud.db, 'settings', 'inclusion')); return d.exists() ? 'READ' : 'empty'; } catch (e) { return 'denied'; } });
    t.ok(denied === 'denied', 'a student could read settings/inclusion (the profiles): ' + denied);
    for (const h of ['today.html', 'today.html#progress-competences', 'today.html#marks']) {
      const b = await (await t.device(alex, { now: NOW + H })).open(h); await b.waitForTimeout(1500);
      const txt = await b.innerText('body');
      t.ok(!/\bPSI\b|Inclusion|curricular|adaptation/i.test(txt), `the student's page ${h} names the plan or the adaptations`);
      t.ok(!/three weeks|3 setmanes|tres setmanes/i.test(txt), `the student's page ${h} says three weeks to hand in, which classmates never read`);
    }

    // 🗑 Clear all: every switch goes, the profile too
    await q.locator('#main [data-do="incdlg"]').first().click();
    await q.locator('#dlg [data-do="incclear"]').click({ timeout: 15000 });   // its question is answered OK (lib.mjs)
    const ro2 = await t.until(() => t.read(RO), (x) => x && !x.inc, 15000);
    t.ok(ro2 && !ro2.inc && ro2.group === '4ESOA', '🗑 Clear all left adaptations on the student-list entry: ' + JSON.stringify(ro2 && ro2.inc));
    const st2 = await t.until(() => t.read('settings/inclusion'), (x) => x && !(x.p || {})[EMAIL], 15000);
    t.ok(st2 && !(st2.p || {})[EMAIL], '🗑 Clear all left the profile in settings/inclusion');
  },
}];
