// 👫 Load a set of groups Roger already made (a private list in project files) into 👥 Students › 👫 Groups, and optionally use it for a
// group activity (one shared box per group). Roger, 1 Dec 2026: "the groups can be selected from a place where the teachers do them";
// docs/REQUIREMENTS.md § 5 "Group work"; AGENTS.md "Group work".
//   node tools/groupwork/apply.mjs <groups.md> <set id> "<set name>" [--use <act>] [--apply]
// groups.md is PRIVATE (names; it lives in project files › alumnes/, never in the repo): a "## 4ESO A" heading per class, then one line per
// group: "1. **🕎 Hanukkah**: First Surname (🧭 Leader) · First Surname (…) · …". Each person is matched to the student list (roster) of
// that class by their words; a name that matches nobody or more than one student stops the run. Without --apply it only prints.
// Writes workGroups/{class}.sets[set id] (and .use[act]) and, with --use, groupDrafts/{act}__{class}__{n} = {act, group, n, name, members,
// names, set, made}, keeping any text already written. Needs firebase-admin (npm i --no-save firebase-admin@12.7.0) and FIREBASE_SERVICE_ACCOUNT.
// It prints names: never paste its output in a PR.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const A = process.argv.slice(2), APPLY = A.includes('--apply'), ui = A.indexOf('--use'), ACT = ui >= 0 ? A[ui + 1] : null;
const [FILE, SID, SNAME] = A.filter((a, i) => !a.startsWith('--') && i !== ui + 1);
if (!FILE || !SID || !SNAME) { console.error('Usage: node tools/groupwork/apply.mjs <groups.md> <set id> "<set name>" [--use <act>] [--apply]'); process.exit(2); }
const admin = require('firebase-admin');
const sa = process.env.FIREBASE_SERVICE_ACCOUNT.trim().replace(/^['"]|['"]$/g, '');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(sa.startsWith('{') ? sa : Buffer.from(sa, 'base64').toString('utf8'))) });
const db = admin.firestore();
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean);

const classes = {}; let cur = null;
for (const line of fs.readFileSync(FILE, 'utf8').split('\n')) {
  const h = line.match(/^##\s+(\d)\s*ESO\s*([AB])\b/i); if (h) { cur = h[1] + 'ESO' + h[2].toUpperCase(); classes[cur] = []; continue; }
  const g = line.match(/^\d+\.\s+\*\*(.+?)\*\*:\s*(.+)$/); if (!g || !cur) continue;
  classes[cur].push({ name: g[1].trim(), people: g[2].split('·').map((x) => x.replace(/\(.*?\)/g, '').trim()).filter(Boolean) });
}
let bad = 0;
for (const [gid, groups] of Object.entries(classes)) {
  const ro = (await db.collection('roster').where('group', '==', gid).get()).docs.map((d) => Object.assign({ email: d.id }, d.data()));
  const out = groups.map((g) => ({ name: g.name, m: g.people.map((p) => {
    const w = norm(p), hit = ro.filter((r) => { const all = norm([r.first, r.surname1, r.surname2].join(' ')); return w.every((x) => all.includes(x)); });
    if (hit.length !== 1) { bad++; console.log(`  ✗ ${gid} ${g.name}: "${p}" matches ${hit.length} students`); return null; }
    return hit[0].email; }).filter(Boolean), names: g.people.map((p) => p.split(' ')[0]) }));
  console.log(`${gid}: ${out.length} groups, ${out.reduce((n, g) => n + g.m.length, 0)} students` + out.map((g, i) => `\n  ${i + 1}. ${g.name}: ${g.m.length}`).join(''));
  if (!APPLY || bad) continue;
  const now = Date.now(), ref = db.doc('workGroups/' + gid), old = (await ref.get()).data() || {};
  const sets = Object.assign({}, old.sets || {}, { [SID]: { name: SNAME, how: 'saved', size: 0, made: now, groups: out.map((g) => ({ name: g.name, m: g.m })) } });
  const use = Object.assign({}, old.use || {}, ACT ? { [ACT]: SID } : {});
  await ref.set({ sets, use, updated: now });
  if (ACT) for (const [i, g] of out.entries()) {
    const d = db.doc(`groupDrafts/${ACT}__${gid}__${i + 1}`), ex = (await d.get()).exists;
    const firsts = g.m.map((e) => (ro.find((r) => r.email === e) || {}).first || e.split('.')[0]);
    await d.set(Object.assign({ act: ACT, group: gid, n: i + 1, name: g.name, members: g.m, names: firsts, set: SID, made: now }, ex ? {} : { text: '', v: 0, w: [] }), { merge: true });
  }
  console.log(`  ✓ written for ${gid}`);
}
if (bad) { console.log(`\n${bad} names did not match one student: nothing written. Fix the list and run again.`); process.exit(1); }
if (!APPLY) console.log('\nDry run: nothing written. Add --apply (only on Roger\'s "apply").');
process.exit(0);
