// 🔒 The web exam stays hidden until ▶ Start (Roger, 5 Dec 2026: "build it"; docs/REQUIREMENTS.md § 6.8): data/exam.js is public on the
// site, so its papers (texts, questions, writing task) and the listening's words are encrypted (tools/web-exam/lock.mjs), and the key
// (examSeal/{key}) is given only to the students of a group whose exam has started. Here the 4 ESO LS2 exam is served locked, as a new
// exam's file is built, with an invented key.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { school, NOW, LS4 } from './world.mjs';
import { lockExam, newLockKey } from '../../web-exam/lock.mjs';

const EXAM = '4eso/seasons-and-celebrations/exam.html', KEY = 'ls2Exam4ESO';
function lockedFile(root) {
  const c = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, '4eso/seasons-and-celebrations/data/exam.js'), 'utf8'), c);
  const X = c.window.EL_EXAM, k = newLockKey();
  // a sentence of the Core A reading text: it must never be on the page, or in the file, before ▶ Start
  const words = String(X.papers['core-A'].text).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(3, 11).join(' ');
  return { k, words, body: 'window.EL_EXAM = ' + JSON.stringify(lockExam(X, k)) + ';\n' };
}
async function serveLocked(d, L) { await d.ctx.route('**/seasons-and-celebrations/data/exam.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: L.body })); }
// what the student's own browser gets when it asks the database for the key
const askKey = (p) => p.evaluate(async (key) => { const F = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');
  try { const s = await F.getDoc(F.doc(window.ELCloud.db, 'examSeal', key)); return s.exists() ? 'read' : 'none'; } catch (e) { return String(e.code || e.message); } }, KEY);
const papers = (p) => p.evaluate(() => !!(window.EL_EXAM && window.EL_EXAM.papers));

export default [
  { name: '🔒 Exam locked until ▶ Start: before it, no question on the page and the database refuses the key; at ▶ Start the exam opens', async run(t) {
    const L = lockedFile(t.ROOT);
    t.ok(!L.body.includes(L.words), 'the locked file still has the reading text in it');
    const at = new Date(NOW).toISOString();
    const { alex } = await school(t, { extra: {
      ['examSeal/' + KEY]: { ls: LS4, k: L.k },
      ['live/4ESOA']: { exam: { on: true, href: EXAM, ls: LS4, only: null, at: NOW, go: null } },
    } });
    await (await t.adminApp()).db.doc('ls/' + LS4).set({ webExam: { '4ESOA': { open: true, mode: true, go: null, only: null, at } } }, { merge: true });
    const d = await t.device(alex, { now: NOW, size: t.CHROMEBOOK_FULL }); await serveLocked(d, L);
    const p = await d.open(EXAM);
    await p.waitForSelector('#wxRead', { timeout: 20000 });
    t.ok(!(await papers(p)), 'the page had the exam papers before ▶ Start');
    t.ok(/44 questions/.test(await p.locator('#exam').innerText()), 'the rules screen does not say how many questions the exam has (44)');
    t.ok(!(await p.content()).includes(L.words), 'the reading text is on the page before ▶ Start');
    t.ok(/permission/i.test(await askKey(p)), 'the database gave a student the key before ▶ Start');
    // the rules, then full screen and wait (exam mode is on)
    await p.check('#wxRead'); await p.click('#wxStart');
    await p.waitForSelector('#wxWait', { timeout: 10000 });
    t.ok(!(await papers(p)), 'the papers opened while the student was still waiting for ▶ Start');
    // Roger presses ▶ Start (the dashboard writes go on the LS and on live/{group})
    const { db } = await t.adminApp();
    await db.doc('ls/' + LS4).set({ webExam: { '4ESOA': { go: Date.now() } } }, { merge: true });
    await db.doc('live/4ESOA').set({ exam: { go: Date.now() } }, { merge: true });
    await p.waitForSelector('.wx-run #wxTabs', { timeout: 20000 }).catch(() => {});
    t.ok(await p.locator('.wx-run #wxTabs').count() > 0, 'the exam did not start for the student after ▶ Start');
    t.ok(await papers(p), 'the papers did not open after ▶ Start');
    t.ok(/read/.test(await askKey(p)), 'the student could not read the key after ▶ Start');
    t.ok((await p.locator('.wx-run .wx-q').count()) > 0, 'the exam started with no questions on screen');
    const s = (await t.until(() => t.read(`students/${alex.uid}/exams/${KEY}`), (x) => x && x.started, 12000)) || {};
    t.ok(/^core-/.test(s.paper || '') && s.order && (s.order.listening || []).length > 0, 'the started exam was not saved with its Core paper and questions (' + s.paper + ')');
  } },

  { name: '🔒 Exam locked: without exam mode the open exam starts at once; another group and a make-up not for you get no key; Roger\'s preview opens', async run(t) {
    const L = lockedFile(t.ROOT);
    const { alex, roger } = await school(t, { extra: { ['examSeal/' + KEY]: { ls: LS4, k: L.k } } });
    const bea = await t.user({ uid: 'u-bea', email: 'bea.prova@ietramuntana.cat', name: 'Bea Prova' });
    await t.seed({ 'roster/bea.prova@ietramuntana.cat': { group: '4ESOB', first: 'Bea', surname1: 'Prova' }, 'students/u-bea': { group: '4ESOB', name: 'Bea Prova', email: bea.email } });
    const { db } = await t.adminApp();
    await db.doc('ls/' + LS4).set({ webExam: { '4ESOA': { open: true, at: new Date(NOW).toISOString() } } }, { merge: true });
    // 4 ESO A's exam is open (no exam mode): Alex starts it and sees the questions
    const da = await t.device(alex, { now: NOW, size: t.CHROMEBOOK_FULL }); await serveLocked(da, L);
    const p = await da.open(EXAM);
    await p.waitForSelector('#wxRead', { timeout: 20000 });
    await p.check('#wxRead'); await p.click('#wxStart');
    await p.waitForSelector('.wx-run #wxTabs', { timeout: 20000 }).catch(() => {});
    t.ok(await p.locator('.wx-run .wx-q').count() > 0, 'the open exam (no exam mode) did not start with its questions');
    // Bea is in 4 ESO B, whose exam is not open: no key, even while 4 ESO A is doing it
    const db2 = await t.device(bea, { now: NOW }); await serveLocked(db2, L);
    const q = await db2.open(EXAM);
    await q.getByText('The exam is not open yet').waitFor({ timeout: 20000 }).catch(() => {});
    t.ok(/permission/i.test(await askKey(q)), 'a student of another group read the key while 4 ESO A was doing the exam');
    t.ok(!(await papers(q)), 'the page of a student of another group opened the papers');
    // a make-up for some students only: Alex, not on the list, gets no key
    await db.doc('ls/' + LS4).set({ webExam: { '4ESOA': { open: true, only: ['someone.else@ietramuntana.cat'] } } }, { merge: true });
    t.ok(/permission/i.test(await askKey(p)), 'a student not on a make-up\'s list read the key');
    // Roger's preview on the exam page opens every paper
    const dr = await t.device(roger, { now: NOW }); await serveLocked(dr, L);
    const r = await dr.open(EXAM);
    await r.waitForSelector('[data-p="core-A"]', { timeout: 20000 }).catch(() => {});
    t.ok(await r.locator('[data-p]').count() === 6, 'Roger\'s preview does not offer the six papers');
    await r.click('[data-p="core-A"]').catch(() => {});
    await r.waitForSelector('.wx-run #wxTabs', { timeout: 10000 }).catch(() => {});
    t.ok(await papers(r), 'Roger\'s preview did not open the locked papers');
  } },
];
