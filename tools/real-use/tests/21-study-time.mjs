// 📚 Study time on the Time plan (Roger, 29 Nov 2026: "I want to be able to set study time any of the options of the pictures so that when
// we are in classmode sudents are pulled up there"). The Time plan's list has 📚 Study time with the four places of the students' 📚 Study
// menu (🔁 Learn from your mistakes, 🎯 General practice, 🧠 Flashcards, 📝 Mock exams) to drag to a class day; in class mode its item in
// 📋 Today writes live/{group}.go.study and every student in that class mode is taken there and kept there until it ends.
import { school, NOW, LS4 } from './world.mjs';
const LP1 = '4eso/seasons-and-celebrations/getting-started.html';

export default [{
  name: '📚 Study time: the Time plan lists the four study places and one dropped on a class day is saved on the agenda',
  async run(t) {
    const { roger } = await school(t);
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('.gtabs [data-do="gtab"][data-t="plan"]').click({ timeout: 20000 });
    const box = q.locator('.agla.std').first();
    await box.waitFor({ timeout: 20000 }).catch(() => {});
    const chips = box.locator('.agc.std');
    t.ok(await chips.count() === 4, 'the Time plan has no 📚 Study time box with the four study places: ' + (await chips.allInnerTexts().catch(() => [])).join(' | '));
    const txt = (await chips.allInnerTexts().catch(() => [])).join(' | ');
    for (const n of ['Learn from your mistakes', 'General practice', 'Flashcards', 'Mock exams']) t.ok(txt.includes(n), `📚 Study time misses "${n}": ${txt}`);
    const fl = chips.filter({ hasText: 'Flashcards' }).first();
    const day = q.locator('.agday[data-agdrop][data-gid="4ESOA"]:not(.past)').first();
    t.ok(await day.count() > 0, 'no class day from today on to drop it on');
    if (!(await fl.count()) || !(await day.count())) return;
    const d = await day.getAttribute('data-agdrop');
    await fl.dragTo(day);
    const IT = 'note:📚 Study time: 🧠 Flashcards';
    const ls = await t.until(() => t.read('ls/' + LS4), (x) => { try { return JSON.parse(x.planEdits['4ESOA'].agenda).days[d].includes(IT); } catch (e) { return false; } }, 15000);
    let ag = null; try { ag = JSON.parse(ls.planEdits['4ESOA'].agenda); } catch (e) {}
    t.ok(ag && (ag.days[d] || []).includes(IT), `🧠 Flashcards dropped on ${d} was not saved on the agenda: ` + JSON.stringify(ag && ag.days[d]));
    t.ok(await q.locator(`.agday[data-agdrop="${d}"] .agc.std`).count() === 1, 'the class day does not show the 📚 Study time item');
  },
}, {
  name: '📚 Study time: in class mode the student is taken to 🧠 Flashcards, kept there, and back to the class when it ends',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open(LP1);
    const go = { cm: true, u: LP1, p: 'read', pn: 'Reading', t: 'LP1 Getting started', at: NOW, s: NOW - 60e3, lock: true, until: NOW + 50 * 60e3 };
    await t.seed({ 'live/4ESOA': { go: Object.assign({}, go, { study: { s: go.s, at: NOW, k: 'flash' } }) } });
    await p.waitForURL(/lab\/practice\.html#deck/, { timeout: 20000 }).catch(() => {});
    t.ok(/lab\/practice\.html#deck/.test(p.url()), 'study time 🧠 Flashcards did not take the student to the flashcards page: ' + p.url());
    await p.waitForSelector('#el-study', { timeout: 15000 }).catch(() => {});
    const bar = await p.locator('#el-study').innerText().catch(() => '');
    t.ok(/Study time/.test(bar) && /Flashcards/.test(bar), 'the student sees no "📚 Study time: 🧠 Flashcards" bar: ' + JSON.stringify(bar));
    // a page outside it: back to the flashcards
    await p.goto(t.SITE + 'today.html#books').catch(() => {});
    await p.waitForURL(/lab\/practice\.html/, { timeout: 20000 }).catch(() => {});
    t.ok(/lab\/practice\.html/.test(p.url()), 'a student who left study time for another page was not sent back: ' + p.url());
    // the teacher ends it (✕ End study time): class mode takes them back to the class step
    await t.seed({ 'live/4ESOA': { go: Object.assign({}, go, { at: NOW + 1000 }) } });
    await p.waitForURL(/getting-started\.html/, { timeout: 25000 }).catch(() => {});
    t.ok(/getting-started\.html/.test(p.url()), 'when study time ended the student was not taken back to the class step: ' + p.url());
    t.ok(!(await p.locator('#el-study').count()), 'the 📚 Study time bar stays after it ended');
  },
}, {
  name: '📚 Study time: 🔁 Learn from your mistakes on the board changes only the place, and the board keeps them there',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open('today.html');
    const go = { cm: true, u: LP1, p: 'read', at: NOW, s: NOW - 60e3, lock: true, until: NOW + 50 * 60e3, study: { s: NOW - 60e3, at: NOW, k: 'mistakes' } };
    await t.seed({ 'live/4ESOA': { go } });
    await t.until(() => p.url(), (u) => /today\.html#mistakes/.test(u), 15000);
    t.ok(!(await p.locator('#el-go-move').count()), 'a "Your teacher is taking you to" notice stays over the board after Learn from your mistakes opened');
    t.ok(/today\.html#mistakes/.test(p.url()), 'study time 🔁 Learn from your mistakes did not open #mistakes on the board: ' + p.url());
    await p.evaluate(() => { location.hash = 'books'; });
    await t.until(() => p.url(), (u) => /#mistakes/.test(u), 8000);
    t.ok(/#mistakes/.test(p.url()), 'another place of the board during study time was not sent back to Learn from your mistakes: ' + p.url());
  },
}, {
  name: '📚 Study time: the class tab\'s 📋 Today shows it on today\'s class, a click sends the students there and ✕ End study time brings them back',
  async run(t) {
    const { roger } = await school(t);
    const IT = 'note:📚 Study time: 🧠 Flashcards', day = '2026-11-25';
    await t.seed({ ['ls/' + LS4]: { planEdits: { '4ESOA': { agenda: JSON.stringify({ days: { [day]: ['4eso/ls2-getting-started#read', IT] } }) } } } });
    const q = await (await t.device(roger, { now: NOW })).open(LP1 + '?elcm=4ESOA.' + (NOW + 50 * 60e3) + '.g');
    const it = q.locator('#el-cmag button.it.std');
    await it.first().waitFor({ timeout: 20000 }).catch(() => {});
    t.ok(await it.count() === 1, '📋 Today does not show 📚 Study time: 🧠 Flashcards on today\'s class: ' + JSON.stringify(await q.locator('#el-cmag').innerText().catch(() => '')));
    if (!(await it.count())) return;
    // the class tab's first move (its own write waits for the page's clock to move, and the robot's clock stands still)
    const s0 = await q.evaluate(() => JSON.parse(sessionStorage.getItem('el_cm')).s);
    await t.seed({ 'live/4ESOA': { go: { cm: true, u: LP1, p: 'read', at: NOW, s: s0, lock: true, until: NOW + 50 * 60e3 } } });
    await it.first().click();
    const live = await t.until(() => t.read('live/4ESOA'), (x) => x && x.go && x.go.study && x.go.study.k === 'flash', 15000);
    t.ok(live && live.go && live.go.study && live.go.study.k === 'flash' && live.go.cm, 'a click on 📚 Study time did not send the students to Flashcards (live/4ESOA.go.study): ' + JSON.stringify(live && live.go));
    const end = q.locator('#el-cmag [data-std]');
    await end.first().waitFor({ timeout: 10000 }).catch(() => {});
    t.ok(await end.count() === 1, 'no ✕ End study time button while study time is on');
    if (await end.count()) await end.first().click();
    const off = await t.until(() => t.read('live/4ESOA'), (x) => x && x.go && !x.go.study, 15000);
    t.ok(off && off.go && !off.go.study && off.go.cm, '✕ End study time did not end it (or ended class mode too): ' + JSON.stringify(off && off.go));
  },
}, {
  // a student on the board in class mode is on the way to the class step (the notice counts down) when the teacher starts study time on
  // 🔁 Learn from your mistakes: the notice takes the new place, and on the same page it goes away (no reload comes to take it off)
  name: '📚 Study time: started while the board is taking the student to the class step, it ends on Learn from your mistakes with no notice left',
  async run(t) {
    const { alex } = await school(t);
    const go = { cm: true, u: LP1, p: 'read', at: NOW, s: NOW - 60e3, lock: true, until: NOW + 50 * 60e3 };
    await t.seed({ 'live/4ESOA': { go } });
    const p = await (await t.device(alex, { now: NOW })).open('today.html');
    await p.locator('#el-go-move').waitFor({ timeout: 10000 }).catch(() => {});
    await t.seed({ 'live/4ESOA': { go: Object.assign({}, go, { at: NOW + 500, study: { s: go.s, at: NOW + 500, k: 'mistakes' } }) } });
    await t.sleep(6000);
    t.ok(/today\.html#mistakes/.test(p.url()), 'the student did not end on Learn from your mistakes: ' + p.url());
    t.ok(!(await p.locator('#el-go-move').count()), 'the "Your teacher is taking you to" notice stays over the board');
  },
}, {
  // Roger, 4 Dec 2026: "I want to be able to send my student to learn from my mistakes during class mode": one button in 📋 Today
  name: '📚 Study time: 🔁 Send them to Learn from your mistakes in 📋 Today sends the class there in one click and goes on today\'s class',
  async run(t) {
    const { roger } = await school(t);
    const day = '2026-11-25', IT = 'note:📚 Study time: 🔁 Learn from your mistakes';
    await t.seed({ ['ls/' + LS4]: { planEdits: { '4ESOA': { agenda: JSON.stringify({ days: { [day]: ['4eso/ls2-getting-started#read'] } }) } } } });
    const q = await (await t.device(roger, { now: NOW })).open(LP1 + '?elcm=4ESOA.' + (NOW + 50 * 60e3) + '.g');
    const b = q.locator('#el-cmag [data-mx]');
    await b.first().waitFor({ timeout: 20000 }).catch(() => {});
    t.ok(await b.count() === 1, '📋 Today has no 🔁 Send them to Learn from your mistakes button: ' + JSON.stringify(await q.locator('#el-cmag').innerText().catch(() => '')));
    if (!(await b.count())) return;
    const s0 = await q.evaluate(() => JSON.parse(sessionStorage.getItem('el_cm')).s);
    await t.seed({ 'live/4ESOA': { go: { cm: true, u: LP1, p: 'read', at: NOW, s: s0, lock: true, until: NOW + 50 * 60e3 } } });
    await b.first().click();
    const live = await t.until(() => t.read('live/4ESOA'), (x) => x && x.go && x.go.study && x.go.study.k === 'mistakes', 15000);
    t.ok(live && live.go && live.go.study && live.go.study.k === 'mistakes' && live.go.cm, 'the button did not send the students to Learn from your mistakes (live/4ESOA.go.study): ' + JSON.stringify(live && live.go));
    const ls = await t.until(() => t.read('ls/' + LS4), (x) => { try { return JSON.parse(x.planEdits['4ESOA'].agenda).days[day].includes(IT); } catch (e) { return false; } }, 15000);
    let ag = null; try { ag = JSON.parse(ls.planEdits['4ESOA'].agenda); } catch (e) {}
    t.ok(ag && (ag.days[day] || []).includes(IT), 'Learn from your mistakes did not go on today\'s class on the Time plan: ' + JSON.stringify(ag && ag.days[day]));
    const end = q.locator('#el-cmag [data-std]');
    await end.first().waitFor({ timeout: 10000 }).catch(() => {});
    t.ok(await end.count() === 1 && !(await q.locator('#el-cmag [data-mx]').count()), 'while they are there, ✕ End study time should show instead of the button');
  },
}];
