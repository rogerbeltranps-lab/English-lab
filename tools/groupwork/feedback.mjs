// 👫 Beltran's feedback on the group drafts (Roger, 1 Dec 2026: he chose "Feedback only, no mark" for ✍️ Our group letter draft).
// Part of the weekday marking run ("English Lab: mark and correct", 17:43), after the learning path corrections:
//   node tools/groupwork/feedback.mjs sheet                      the drafts to correct: 40+ words and changed since their last feedback.
//        Groups as codes (G-…), every student's name inside the text as [Name n]; the answer format is at the end. Read-only.
//   node tools/groupwork/feedback.mjs apply <answer file> [--apply] [--now]
//        saves groupDrafts/{id}.fb = {t, ca, rows:[{m,c,y}], corr, sig, at, go}: a short comment, at most 8 mistakes (mistake · correction ·
//        why) and the whole text corrected. No level, no mark (a draft). Students see it from go = the next weekday 17:00 (corrAt), as every
//        correction; --now only when Roger asks. Without --apply it only prints what would change.
// The sheet's map (which code is which draft, and the masked names) stays in the scratch file below, never in the repo or the answer.
// Needs firebase-admin (npm i --no-save firebase-admin@12.7.0) and FIREBASE_SERVICE_ACCOUNT, as apply.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { corrAt, whenText } from '../problems/reply-time.mjs';
import { nameWords, mask, unmask } from '../anon/anon.mjs';
const require = createRequire(import.meta.url);
const [CMD, FILE] = process.argv.slice(2), APPLY = process.argv.includes('--apply'), NOW = process.argv.includes('--now');
const MAP = path.join(os.tmpdir(), 'el-groupdraft-feedback-map.json');
const TASKS = { 'ls2Show2ESO-script': 'The script of a live vlog from a free-time place in our town (2 ESO, A1+ to A2): 6 parts (hello and where we are; live now with the Present Continuous; usually with the Present Simple; facts; likes with love / like / hate + -ing; tips with You should… / Don\'t… and goodbye). Each member writes the part they say, often starting with their name. A group draft: several students wrote it together.',
  'ls2Party4ESO-letter': 'A formal letter to the head teacher, Ms Puig, asking for permission to hold the group\'s celebration party at school and explaining what they have planned (greeting, why we are writing, the plan, what we ask for, closing). 80–150 words. A group draft: several students wrote it together.' };
const LSOF = { 'ls2Party4ESO-letter': '4eso-seasons-and-celebrations', 'ls2Show2ESO-script': '2eso-free-time-live' };
const LVN = { native: 'Pro', daring: 'Plus', safe: 'Core', insecure: 'Base', beginners: 'Starter' };
const words = (t) => (String(t || '').match(/[A-Za-zÀ-ÿ’']+/g) || []).length;
const sigOf = (t) => { let h = 5381; for (const ch of String(t)) h = (h * 33 + ch.codePointAt(0)) >>> 0; return h.toString(36); };
if (!['sheet', 'apply'].includes(CMD)) { console.error('Usage: node tools/groupwork/feedback.mjs sheet | apply <answer file> [--apply] [--now]'); process.exit(2); }

const admin = require('firebase-admin');
const sa = process.env.FIREBASE_SERVICE_ACCOUNT.trim().replace(/^['"]|['"]$/g, '');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(sa.startsWith('{') ? sa : Buffer.from(sa, 'base64').toString('utf8'))) });
const db = admin.firestore();

if (CMD === 'sheet') {
  const all = (await db.collection('groupDrafts').get()).docs.map((d) => ({ id: d.id, ...d.data() }));
  const todo = all.filter((d) => (d.members || []).length && words(d.text) >= 40 && (!d.fb || d.fb.sig !== sigOf(d.text)));
  if (!todo.length) { console.log('No group drafts to correct.'); fs.writeFileSync(MAP, '{}'); process.exit(0); }
  const rosters = {}, map = {}, out = ['EL GROUP DRAFTS · CORRECTIONS, NO LEVEL', 'Correct each group draft as Roger, first person, never signed, never mentioning AI. A short, kind comment on the draft as a whole (one thing done well, one or two to improve next), then at most 8 mistakes and the whole text corrected, changing only the mistakes. Made-up facts never count; only the English. Formal English is expected (gonna, wanna, Hi, Thanks a lot are mistakes here). No level, no mark: it is a draft. Comment in English; also give it in Catalan (CA:) when the group has a Starter.', ''];
  for (const [i, d] of todo.entries()) {
    if (!rosters[d.group]) rosters[d.group] = (await db.collection('roster').where('group', '==', d.group).get()).docs.map((x) => ({ email: x.id, ...x.data() }));
    const ro = rosters[d.group], code = 'G-' + (i + 1), m = {};
    const levels = await Promise.all((d.members || []).map(async (e) => { const s = (await db.collection('students').where('email', '==', e).limit(1).get()).docs[0];
      if (!s) return 'Base'; const L = (await db.collection(`students/${s.id}/levels`).get()).docs.map((x) => ({ id: x.id, ...x.data() })).filter((x) => x.level && x.by !== 'student');
      const lv = L.find((x) => x.id === LSOF[d.act]) || L.find((x) => x.id.startsWith(String(d.group).slice(0, 1) + 'eso')) || {}; return LVN[lv.level] || 'Base'; }));
    map[code] = { id: d.id, sig: sigOf(d.text), m, starter: levels.includes('Starter') };
    out.push(`### ${code} · ${d.group.replace(/^(\d)ESO/, '$1 ESO ')} · levels in the group: ${levels.join(', ')}`, 'Task: ' + (TASKS[d.act] || d.act), 'Text:', mask(d.text, nameWords(ro), m), '');
  }
  out.push('ANSWER FORMAT (strict). Reply with ONLY these lines, in one code block:', 'EL-GROUPDRAFT v1', '### <code>', 'COMMENT: <one paragraph>', 'CA: <the comment in Catalan, only for a group with a Starter>',
    'MISTAKE: <words as written> => <correction> => <why, short>   (0 to 8 lines)', 'CORRECTED:', '<the whole text corrected, as many lines as it needs>', '(repeat ### for every code above)', 'END');
  fs.writeFileSync(MAP, JSON.stringify(map));
  console.log(out.join('\n'));
  process.exit(0);
}

// apply
const map = JSON.parse(fs.readFileSync(MAP, 'utf8')), txt = fs.readFileSync(FILE, 'utf8').replace(/```\w*/g, '');
if (!/EL-GROUPDRAFT v1/.test(txt)) { console.error('Not an EL-GROUPDRAFT v1 answer.'); process.exit(2); }
const GO = NOW ? new Date().toISOString() : new Date(corrAt()).toISOString();
let bad = 0, n = 0;
for (const part of txt.split(/^### /m).slice(1)) {
  const code = part.split(/\s/)[0], e = map[code]; if (!e) { console.log('✗ ' + code + ': not in the last sheet'); bad++; continue; }
  const lines = part.replace(/\nEND\s*$/, '').split('\n'), un = (s) => unmask(String(s || '').trim(), e.m);
  const get = (k) => un((lines.find((l) => l.startsWith(k + ':')) || '').slice(k.length + 1));
  const rows = lines.filter((l) => l.startsWith('MISTAKE:')).slice(0, 8).map((l) => { const [m, c, y] = l.slice(8).split('=>').map(un); return { m, c, y }; }).filter((r) => r.m && r.c);
  const ci = lines.findIndex((l) => l.startsWith('CORRECTED:')), corr = un(ci >= 0 ? lines.slice(ci + 1).join('\n').replace(/\nEND[\s\S]*$/, '') : '');
  const fb = { t: get('COMMENT'), ca: e.starter ? get('CA') : '', rows, corr, sig: e.sig, go: GO };
  const all = [fb.t, fb.ca, corr, ...rows.flatMap((r) => [r.m, r.c, r.y])].join('\n');
  const why = !fb.t ? 'no comment' : !corr ? 'no corrected text' : /\b(AI|A\.I\.|Claude|Gemini|ChatGPT|intel·ligència artificial)\b/i.test(all) ? 'mentions AI' : /\[Name \d+\]/.test(fb.t + fb.ca) ? 'a name in the comment' : '';
  if (why) { console.log('✗ ' + code + ': ' + why); bad++; continue; }
  console.log(`${APPLY ? '✓' : '·'} ${code}: comment ${fb.t.length} chars, ${rows.length} mistakes, corrected text ${words(corr)} words`);
  if (APPLY) { await db.doc('groupDrafts/' + e.id).set({ fb: { ...fb, at: admin.firestore.FieldValue.serverTimestamp() } }, { merge: true }); n++; }
}
console.log(APPLY ? `\n${n} group drafts corrected; students see them ${GO > new Date().toISOString() ? 'from ' + whenText(Date.parse(GO)) : 'now'}.` : '\nDry run: nothing written. Add --apply.');
process.exit(bad ? 1 : 0);
