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
    t.ok(inc.best, 'a curricular plan did not bring 🧭 Tends to helps (every PSI brings it, 2 Dec 2026): ' + JSON.stringify(inc));
    t.ok(!/cur|PSI|plan/i.test(JSON.stringify(inc)), 'the student-list entry (which the student reads) names the plan: ' + JSON.stringify(inc));
    t.ok(ro && ro.group === '4ESOA' && ro.first === 'Alex', 'saving the adaptations damaged the student-list entry: ' + JSON.stringify(ro));
    const st = await t.until(() => t.read('settings/inclusion'), (x) => x && x.p && x.p[EMAIL], 15000);
    // every PSI curricular is also metodològic (Roger, 6 Dec 2026): ticking curricular saves both, and brings 🤏 Almost there
    t.ok(st && st.p && String(st.p[EMAIL]) === 'cur,met', 'PSI curricular was not saved with PSI metodològic in settings/inclusion: ' + JSON.stringify(st));
    t.ok(inc.near, 'PSI curricular (also metodològic) did not bring 🤏 Almost there: ' + JSON.stringify(inc));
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
}, {
  // Roger, 28 Nov 2026: "the ticks are missing". Ticks saved while the dashboard's copy of the student list was older (tools/inclusion/apply.mjs,
  // or the dashboard on his other computer) showed the profiles but empty switches, and a Save there would have wiped them.
  name: '🤝 Inclusion: ticks saved from elsewhere show on the dashboard at the next open, with no 🔄 Update',
  async run(t) {
    const { roger } = await school(t);
    const d = await t.device(roger, { now: NOW });
    const q = await d.open('teacher.html');
    await q.click('#tabs [data-g="inc"]');
    await q.locator('#main select[data-do="incadd"]').waitFor({ timeout: 20000 });
    await q.waitForTimeout(2500);   // the dashboard keeps its copy of the student list in this browser
    await q.close();
    // saved from elsewhere, as tools/inclusion/apply.mjs does: switches on the list entry, profiles teacher only, with the time
    await t.seed({ [RO]: { group: '4ESOA', first: 'Alex', surname1: 'Sample', inc: { four: true, net: true, time: true } },
      'settings/inclusion': { p: { [EMAIL]: ['cur'] }, n: {}, updated: { __ts: Date.now() } } });
    const q2 = await d.open('teacher.html');
    await q2.click('#tabs [data-g="inc"]');
    await q2.waitForFunction(() => /PSI curricular/.test(document.querySelector('#main').innerText), null, { timeout: 20000 }).catch(() => {});
    await q2.waitForFunction(() => document.querySelectorAll('#main .inct .inca').length >= 3, null, { timeout: 20000 }).catch(() => {});
    t.ok(await q2.locator('#main .inct .inca').count() >= 3, 'the adaptations saved from elsewhere do not show on the dashboard (it kept its old copy of the student list)');
    // Roger, 28 Nov 2026: "when I hover over an icon I want to see the explanation of it"
    await q2.locator('#main .inct .inca').first().hover();
    const tipTxt = await q2.locator('.itip:not([hidden])').innerText({ timeout: 5000 }).catch(() => '');
    t.ok(/Only the four skills/.test(tipTxt) && /CE2 to CE5/.test(tipTxt), 'hovering an adaptation icon does not show what it does: ' + JSON.stringify(tipTxt));
    if (process.env.RU_SHOT) await q2.screenshot({ path: process.env.RU_SHOT });
    await q2.locator('#main [data-do="incdlg"]').first().click();
    t.ok(await q2.locator('#dlg .incr.on').count() >= 3, "the student's window shows the switches off, so a Save would wipe them");
  },
}, {
  // Roger, 29 Nov 2026: "students that have a PSI metodologic, if they have a 4,7-4,99, they should pass the term if they have presented the
  // final product and if the[y] have done most of the activities. that must be a rule". Ticking PSI metodològic turns 🤏 Almost there on (a
  // plain switch on the list entry, no plan named) and the rule's limits hold on the student's own page, where their term mark is worked out.
  name: '🤏 Inclusion: PSI metodològic brings Almost there (4.7 to 4.99 passes with the final product and 3 in 4 activities done)',
  async run(t) {
    const { alex, roger } = await school(t);
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs [data-g="inc"]');
    await q.locator('#main select[data-do="incadd"]').selectOption(alex.uid, { timeout: 20000 });
    await q.locator('#dlg [data-do="incp"][data-k="met"]').click({ timeout: 15000 });
    t.ok(await q.locator('#dlg .incr.on [data-do="inca"][data-k="near"]').count() >= 1, 'ticking PSI metodològic did not turn 🤏 Almost there on in the window');
    await q.locator('#dlg [data-do="incsave"]').click();
    const ro = await t.until(() => t.read(RO), (x) => x && x.inc && x.inc.near, 15000);
    const inc = (ro && ro.inc) || {};
    t.ok(inc.near && inc.time && inc.step && !inc.four && !inc.net, 'a methodological plan did not save Almost there, more time and step by step (and nothing else): ' + JSON.stringify(inc));
    // the student's page: the rule itself (the same helper the dashboard uses)
    const p = await (await t.device(alex, { now: NOW + 3600e3 })).open('today.html');
    const r = await p.evaluate(() => { const I = { near: true }, ok = (...a) => window.elIncNearOk(...a);
      return { pass: ok(4.7, I, 8, 2, true), top: ok(4.99, I, 4, 1, null), low: ok(4.69, I, 8, 0, true), few: ok(4.8, I, 8, 3, true), noFp: ok(4.8, I, 8, 0, false), off: ok(4.8, {}, 8, 0, true), five: ok(5, I, 8, 0, true) }; });
    t.ok(r.pass && r.top, '4.7 to 4.99 with the final product and 3 in 4 done did not pass: ' + JSON.stringify(r));
    t.ok(!r.low && !r.few && !r.noFp && !r.off && !r.five, 'Almost there lifted a mark it should not (under 4.7, fewer than 3 in 4 done, no final product, switch off, or already 5): ' + JSON.stringify(r));
    t.ok(!/Almost there|🤏|PSI/.test(await p.innerText('body')), "the student's board names the adaptation");
  },
}];
