// 👫 Group work (Roger, 1 Dec 2026: "all the members of the group will be able to edit that box"; "the groups can be selected from a place
// where the teachers do them, or you can do random groups matching the same level or mixing levels"). Roger makes random mixed-level groups
// on the dashboard (👥 Students › 👫 Groups) and uses them for the formal letter draft: each group gets one shared box. Two students of the
// same group write in it at the same time on their own Chromebooks, and both end up with both texts. Dictation is refused, as in every
// writing box, a student outside the group can't read the box, and the step counts as done once the draft has 40 words.
import { school, NOW, OPEN4, LS4 } from './world.mjs';
const PAGE = '4eso/seasons-and-celebrations/party-project.html', ACT = 'ls2Party4ESO-letter';
const OPEN = OPEN4.concat(['4eso/ls2-party-project']);

export default [{
  name: '👫 Roger makes mixed-level groups for the letter draft; two students of a group write in the same box at once and both keep each other\'s words',
  async run(t) {
    const { alex, roger } = await school(t, { extra: { ['ls/' + LS4]: { status: 'open', groups: ['4ESOA', '4ESOB'], open: { '4ESOA': OPEN, '4ESOB': OPEN } } } });
    const jana = await t.user({ uid: 'u-jana', email: 'jana.prova@ietramuntana.cat', name: 'Jana Prova' });
    const nil = await t.user({ uid: 'u-nil', email: 'nil.proba@ietramuntana.cat', name: 'Nil Proba' });
    await t.seed({
      'roster/jana.prova@ietramuntana.cat': { group: '4ESOA', first: 'Jana', surname1: 'Prova' },
      'roster/nil.proba@ietramuntana.cat': { group: '4ESOA', first: 'Nil', surname1: 'Proba' },
      'students/u-jana': { group: '4ESOA', name: 'Jana Prova', email: jana.email }, ['students/u-jana/levels/' + LS4]: { level: 'insecure' },
      'students/u-nil': { group: '4ESOA', name: 'Nil Proba', email: nil.email }, ['students/u-nil/levels/' + LS4]: { level: 'daring' },
    });

    // Roger: 👥 Students › 👫 Groups, random mixed levels, two per group, save, use them for the letter draft
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.click('#main [data-do="gtab"][data-t="stu"]');
    await q.click('#main [data-do="place"][data-p="wg"]');
    await q.locator('#gwRoot [data-gw="size"]').selectOption('2', { timeout: 20000 });
    await q.click('#gwRoot button[data-gw="make"]');
    t.ok(await q.locator('#gwRoot .gw-g').count() >= 1, 'Make the groups showed no groups to check before saving');
    await q.click('#gwRoot button[data-gw="save"]');
    const wg = await t.until(() => t.read('workGroups/4ESOA'), (x) => x && x.sets && Object.keys(x.sets).length, 15000);
    const set = wg && wg.sets && Object.values(wg.sets)[0];
    t.ok(set && set.how === 'mixed' && set.groups.flatMap((g) => g.m).length === 3, 'the mixed-level groups were not saved with the three students of the class: ' + JSON.stringify(set));
    await q.click(`#gwRoot button[data-gw="use"][data-a="${ACT}"]`);
    const drafts = await t.until(() => t.list('groupDrafts'), (x) => x && Object.keys(x).length >= 2, 15000);
    t.ok(drafts && Object.keys(drafts).length === 2, 'using the groups for the letter draft did not make one box per group: ' + JSON.stringify(drafts));

    // the test puts Alex and Jana in the same box (as Roger would by hand), Nil in the other one
    await t.seed({
      ['groupDrafts/' + ACT + '__4ESOA__1']: { act: ACT, group: '4ESOA', n: 1, name: 'Group 1', members: [alex.email, jana.email], names: ['Alex', 'Jana'], text: '', v: 0, w: [] },
      ['groupDrafts/' + ACT + '__4ESOA__2']: { act: ACT, group: '4ESOA', n: 2, name: 'Group 2', members: [nil.email], names: ['Nil'], text: '', v: 0, w: [] },
    });

    const pa = await (await t.device(alex, { now: NOW })).open(PAGE);
    const pj = await (await t.device(jana, { now: NOW })).open(PAGE);
    for (const p of [pa, pj]) await p.evaluate(() => document.querySelector('.tab[data-panel="letterDraft"]').click());   // a new student's first card may sit over the tabs
    const boxA = pa.locator('#letterDraftText'), boxJ = pj.locator('#letterDraftText');
    await pa.waitForFunction(() => !document.getElementById('letterDraftText').disabled, null, { timeout: 15000 }).catch(() => {});
    t.ok(!(await pa.locator('#letterDraftText').isDisabled()), 'the group\'s box did not open for writing: ' + await pa.innerText('#letterDraftWho'));
    await pj.waitForFunction(() => !document.getElementById('letterDraftText').disabled, null, { timeout: 15000 }).catch(() => {});
    t.ok(!(await pj.locator('#letterDraftText').isDisabled()), 'the group\'s box did not open for writing: ' + await pj.innerText('#letterDraftWho'));
    t.ok(/Jana/.test(await pa.innerText('#letterDraftWho')) && /Alex/.test(await pa.innerText('#letterDraftWho')), 'Alex does not see who is in the group');
    // ⚖️ No word count to reach in group work, only a fair share (Roger, 3 Dec 2026)
    const gwTxt = await pa.innerText('#letterDraftGw');
    t.ok(!/\d+\s*[–-]\s*\d+\s*(words|paraules)|\(\d+\s*[–-]\s*\d+\)/.test(gwTxt), 'the group task shows students a number of words to write: ' + (gwTxt.match(/.{0,30}\d+\s*[–-]\s*\d+.{0,20}/) || [''])[0]);
    t.ok(/each of you writes about the same share/.test(gwTxt), 'the group task does not tell students to write a fair share');

    // dictation is refused here too
    await boxA.focus();
    const cdp = await pa.context().newCDPSession(pa);
    await cdp.send('Input.insertText', { text: 'Dear Ms Puig, we are writing to propose a party.' });
    t.ok((await boxA.inputValue()) === '', 'a dictated sentence went into the group\'s box (it holds: "' + await boxA.inputValue() + '")');

    // both type at the same time, in different places
    await pa.keyboard.type('Dear Ms Puig,\n');
    await boxJ.focus();
    await pj.keyboard.type('Yours sincerely, Jana');
    const both = (v) => /Dear Ms Puig,/.test(v) && /Yours sincerely, Jana/.test(v);
    await t.until(() => boxA.inputValue(), both, 20000);
    await t.until(() => boxJ.inputValue(), both, 20000);
    t.ok(both(await boxA.inputValue()), 'Alex lost Jana\'s words (Alex\'s box: "' + await boxA.inputValue() + '")');
    t.ok(both(await boxJ.inputValue()), 'Jana lost Alex\'s words (Jana\'s box: "' + await boxJ.inputValue() + '")');
    const saved = await t.until(() => t.read('groupDrafts/' + ACT + '__4ESOA__1'), (x) => x && both(x.text), 15000);
    t.ok(saved && both(saved.text) && (saved.w || []).length === 2, 'the shared box did not save both students\' text and who wrote: ' + JSON.stringify(saved));

    // 40 words: the step is done for the group
    await boxA.focus(); await pa.keyboard.press('Control+Home');
    await pa.keyboard.type('We are writing to propose a Holi party at our school. The party is going to be on Friday in the hall. It starts at ten. There will be music, colours and food for everyone. Could you let us use the hall, please? ');
    await pa.waitForFunction(() => document.querySelector('.tab[data-panel="letterDraft"]').classList.contains('done'), null, { timeout: 20000 }).catch(() => {});
    t.ok(await pa.locator('.tab[data-panel="letterDraft"].done').count(), 'the group letter draft did not count as done once it had 40 words');

    // 🖍 who wrote what: saved with the text, shaded in soft colours with the names (and shares) as the legend; ⚖️ fair share lines
    const wr = await t.until(() => t.read('groupDrafts/' + ACT + '__4ESOA__1'), (x) => x && /Holi/.test(x.text || '') && x.r, 20000);
    const runs = []; String((wr && wr.r) || '').split(',').forEach((x) => { const [k, l] = x.split(':').map(Number); for (let j = 0; j < l; j++) runs.push(k); });
    const at = (str) => { const i = (wr.text || '').indexOf(str); return i < 0 ? 'none' : wr.w[runs[i]]; };
    t.ok(wr && runs.length === wr.text.length && at('Holi') === alex.email && at('Yours sincerely') === jana.email,
      'who wrote each part was not saved with the text (Holi → ' + (wr && at('Holi')) + ', Yours sincerely → ' + (wr && at('Yours sincerely')) + ')');
    await pj.waitForFunction(() => document.querySelectorAll('#letterDraftHl span').length >= 2 && /Holi/.test(document.getElementById('letterDraftHl').textContent), null, { timeout: 20000 }).catch(() => {});
    const look = await pj.evaluate(() => { const h = document.getElementById('letterDraftHl'), b = document.getElementById('letterDraftText');
      return { spans: [...new Set([...h.querySelectorAll('span')].map((x) => x.style.background))].length, same: h.textContent.replace(/\n $/, '') === b.value, who: document.getElementById('letterDraftWho').innerText,
        fair: document.getElementById('letterDraftFair').hidden ? '' : document.getElementById('letterDraftFair').innerText }; });
    t.ok(look.spans === 2 && look.same, 'the box is not shaded in one colour per student: ' + JSON.stringify(look));
    t.ok(/Alex\s*\d+ %/.test(look.who) && /Jana\s*\d+ %/.test(look.who), 'the legend does not show each student\'s share: ' + look.who);
    t.ok(/Alex is doing more than their share/.test(look.fair) && /Jana is writing less than their share/.test(look.fair), 'the fair-share lines did not show: "' + look.fair + '"');
    // ✋ a teammate's words can't be deleted, only moved: Jana's Backspace on Alex's "Holi" does nothing; cut + paste moves it and keeps it Alex's
    const before = await boxJ.inputValue();
    await boxJ.focus();
    await pj.evaluate(() => { const b = document.getElementById('letterDraftText'), i = b.value.indexOf('Holi') + 4; b.setSelectionRange(i, i); });
    await pj.keyboard.press('Backspace');
    t.ok((await boxJ.inputValue()) === before, 'Jana could delete a letter Alex wrote');
    t.ok(await pj.locator('#letterDraftNo').isVisible(), 'no message told Jana she can\'t delete a teammate\'s text');
    await pj.evaluate(() => { const b = document.getElementById('letterDraftText'), i = b.value.indexOf('Holi '); b.setSelectionRange(i, i + 5); });
    await pj.keyboard.press('Control+X');
    await pj.evaluate(() => { const b = document.getElementById('letterDraftText'); b.setSelectionRange(b.value.length, b.value.length); });
    await pj.keyboard.press('Control+V');
    const moved = await t.until(() => t.read('groupDrafts/' + ACT + '__4ESOA__1'), (x) => x && /Holi\s*$/.test(x.text || '') && !/a Holi party/.test(x.text || ''), 20000);
    const r2 = []; String((moved && moved.r) || '').split(',').forEach((x) => { const [k, l] = x.split(':').map(Number); for (let j = 0; j < l; j++) r2.push(k); });
    t.ok(moved && moved.w[r2[moved.text.lastIndexOf('Holi')]] === alex.email, 'cut and paste did not move Alex\'s words with Alex as their writer: ' + JSON.stringify(moved && moved.text));
    // the colours show in both looks: the course theme paints step boxes white, which hid them in 🖥 Normal page (problem report, 4ESOB, 2 Dec)
    for (const nb of [true, false]) {
      await pj.evaluate((nb) => { if (document.documentElement.classList.contains('el-lpnb') !== nb) document.querySelector('#letterDraftGw').closest('.panel').querySelector('.ellpnb').click(); }, nb);
      await pj.waitForFunction((nb) => document.documentElement.classList.contains('el-lpnb') === nb, nb, { timeout: 5000 }).catch(() => {});
      const bg = await pj.evaluate(() => getComputedStyle(document.getElementById('letterDraftText')).backgroundColor);
      t.ok(/rgba\(0, 0, 0, 0\)|transparent|rgba\(\d+, \d+, \d+, 0?\.0\d*\)/.test(bg), 'in the ' + (nb ? 'notebook' : 'normal page') + ' look the box covers the colours (its background is ' + bg + ')');
    }
    await pj.evaluate(() => document.getElementById('letterDraftTg').click());   // a new student's first card may sit over the page
    // the box repaints on the next frame (requestAnimationFrame in el-groupwork.js), so wait for it instead of checking at once
    t.ok(await pj.locator('#letterDraftHl').waitFor({ state: 'hidden', timeout: 3000 }).then(() => true, () => false), '🖍 Colours: off did not take the colours away');
    t.ok(await pj.evaluate(() => { try { return localStorage.getItem('el_gw_hl'); } catch (e) { return 'x'; } }) === '0', 'the colours choice was not kept on the device');

    // Nil (another group) can't read this box
    const pn = await (await t.device(nil, { now: NOW })).open(PAGE);
    const got = await pn.evaluate(async (id) => { const F = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');
      try { const d = await F.getDoc(F.doc(window.ELCloud.db, 'groupDrafts', id)); return d.exists() ? 'READ' : 'empty'; } catch (e) { return 'denied'; } }, ACT + '__4ESOA__1');
    t.ok(got === 'denied', 'a student of another group could read the group\'s box: ' + got);

    // 💻 No laptop today (Roger, 2 Dec 2026): a teammate who is connected can't be marked; one who isn't can, and a member writes for them
    await pj.waitForFunction(() => document.getElementById('letterDraftWho').innerText.includes('Alex'), null, { timeout: 5000 }).catch(() => {});
    t.ok(!/Alex has no laptop/.test(await pj.locator('#letterDraftAw').innerText().catch(() => '')), 'Jana could mark Alex as having no laptop while Alex is connected');
    const pol = await t.user({ uid: 'u-pol', email: 'pol.absent@ietramuntana.cat', name: 'Pol Absent' });
    await t.seed({ 'roster/pol.absent@ietramuntana.cat': { group: '4ESOA', first: 'Pol', surname1: 'Absent' }, 'students/u-pol': { group: '4ESOA', name: 'Pol Absent', email: pol.email },
      ['groupDrafts/' + ACT + '__4ESOA__2']: { act: ACT, group: '4ESOA', n: 2, name: 'Group 2', members: [nil.email, pol.email], names: ['Nil', 'Pol'], text: '', v: 0, w: [] } });
    const pn2 = await (await t.device(nil, { now: NOW })).open(PAGE);
    await pn2.evaluate(() => document.querySelector('.tab[data-panel="letterDraft"]').click());
    await pn2.waitForFunction(() => !!document.querySelector('#letterDraftAw button[data-aw="mark"]'), null, { timeout: 15000 }).catch(() => {});
    t.ok(/Pol has no laptop/.test(await pn2.locator('#letterDraftAw').innerText().catch(() => '')), 'Nil was not offered "💻 Pol has no laptop" for a teammate who isn\'t connected');
    await pn2.evaluate(() => document.querySelector('#letterDraftAw button[data-aw="mark"]').click());
    await pn2.waitForFunction(() => /writing for Pol/.test(document.getElementById('letterDraftAw').innerText), null, { timeout: 10000 }).catch(() => {});
    t.ok(/writing for Pol/.test(await pn2.locator('#letterDraftAw').innerText()), 'marking Pol did not let Nil write for Pol');
    await pn2.locator('#letterDraftText').focus(); await pn2.keyboard.type('Pol thinks we need a DJ.');
    const pd = await t.until(() => t.read('groupDrafts/' + ACT + '__4ESOA__2'), (x) => x && /DJ/.test(x.text || '') && x.r, 20000);
    const r3 = []; String((pd && pd.r) || '').split(',').forEach((x) => { const [k, l] = x.split(':').map(Number); for (let j = 0; j < l; j++) r3.push(k); });
    t.ok(pd && pd.w[r3[pd.text.indexOf('DJ')]] === pol.email && pd.away && pd.away['pol_absent_ietramuntana_cat'], 'what Nil wrote for Pol was not saved as Pol\'s: ' + JSON.stringify(pd));
    // Pol connects: the mark goes, and Nil writes as Nil again
    const pp = await (await t.device(pol, { now: NOW })).open(PAGE);
    await pp.evaluate(() => document.querySelector('.tab[data-panel="letterDraft"]').click());
    const back = await t.until(() => t.read('groupDrafts/' + ACT + '__4ESOA__2'), (x) => x && !(x.away || {})['pol_absent_ietramuntana_cat'], 20000);
    t.ok(back && !(back.away || {})['pol_absent_ietramuntana_cat'], 'Pol connected but was still marked as having no laptop');
    await pn2.waitForFunction(() => !/writing for Pol|Pol has no laptop/.test(document.getElementById('letterDraftAw').innerText), null, { timeout: 15000 }).catch(() => {});
    t.ok(!/writing for Pol|Pol has no laptop/.test(await pn2.locator('#letterDraftAw').innerText().catch(() => '')), 'Nil could still write for Pol after Pol connected');

    // 💬 Beltran's feedback (no mark): held until its time, then shown to the group with the mistakes and the corrected text
    const cur = await t.read('groupDrafts/' + ACT + '__4ESOA__1');
    const fb = { t: 'A clear, polite letter with a good plan.', ca: '', rows: [{ m: 'It starts at ten', c: 'It starts at ten o’clock', y: 'Say the time in full in a formal letter.' }], corr: 'Dear Ms Puig, … It starts at ten o’clock.', sig: 'x' };
    await t.seed({ ['groupDrafts/' + ACT + '__4ESOA__1']: Object.assign({}, cur, { fb: Object.assign({ go: '2099-01-01T16:00:00.000Z' }, fb) }) });
    const pb = await (await t.device(alex, { now: NOW })).open(PAGE);
    await pb.evaluate(() => document.querySelector('.tab[data-panel="letterDraft"]').click());
    await pb.waitForFunction(() => !document.getElementById('letterDraftText').disabled, null, { timeout: 15000 }).catch(() => {});
    t.ok(await pb.locator('#letterDraftFb').isHidden(), 'the group saw Beltran\'s feedback before its time');
    await t.seed({ ['groupDrafts/' + ACT + '__4ESOA__1']: Object.assign({}, cur, { fb: Object.assign({ go: '2020-01-01T16:00:00.000Z' }, fb) }) });
    await pb.waitForFunction(() => { const e = document.getElementById('letterDraftFb'); return e && !e.hidden; }, null, { timeout: 15000 }).catch(() => {});
    const fbText = await pb.locator('#letterDraftFb').innerText().catch(() => '');
    t.ok(/Feedback on your draft/.test(fbText) && /ten o’clock/.test(fbText) && !/\b(NA|AS|AN|AE)\b|\/ ?10/.test(fbText), 'the group\'s feedback did not show (or showed a level): "' + fbText + '"');
  },
}];
