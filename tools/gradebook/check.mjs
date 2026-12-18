// 📒 Gradebook maths from LS3 (shared/js/el-gradebook.js): trend per competence, missing work = NA, ceiling by work done, no bonus with work missing.
// node tools/gradebook/check.mjs · no browser, no data
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.window = globalThis;
window.elDegree = m => { if (m == null) return null; const x = Math.round(m * 10) / 10; return x < 5 ? 'NA' : x < 7 ? 'AS' : x < 9 ? 'AN' : 'AE' };
for (const f of ['el-trend.js', 'el-gradebook.js']) (0, eval)(fs.readFileSync(path.join(ROOT, 'shared/js', f), 'utf8'));
const bad = [], ok = (name, c) => { if (!c) bad.push(name) };
const REF = '2026-12-18';
const A = (id, crit, size, date = '2026-12-10') => ({ id, crit, size, date, type: 'activity', level: 'handin' });
// 20 activities, two per competence-ish
const acts = []; const crits = ['2.2', '3.2', '4.1', '5.1', 'CG1', 'CV1'];
for (let i = 0; i < 20; i++) acts.push(A('a' + String(i + 1).padStart(2, '0'), [crits[i % 6]], 1 + (i % 2)));
const all = lv => Object.fromEntries(acts.map(a => [a.id, { lv }]));
// everything AE, all done: AE, the bonus is added (capped at 10)
let r = elGbStudent(acts, all('AE'), { ref: REF, bonus: 0.5 });
ok('all AE → AE and mark 10', r.level === 'AE' && r.mark === 10 && r.pct === 1 && !r.ceil);
// the good student who doesn't work: AE in what they do, 3 of 20 missing (85 %) → at most AS, no bonus
let c = all('AE'); ['a01', 'a02', 'a03'].forEach(k => c[k] = { miss: true });
r = elGbStudent(acts, c, { ref: REF, bonus: 0.5 });
ok('85 % done → ceiling AS, no bonus (got ' + r.level + ' ' + r.mark + ')', r.ceil && r.ceil.level === 'AS' && r.level === 'AS' && r.bonus === 0);
ok('missing work counts NA in the trend', r.comps.CE2.pieces.some(p => p.v === 4));
// 1 of 20 missing (95 %): no ceiling; 2 missing (90 %): at most AN
c = all('AE'); c.a01 = { miss: true }; r = elGbStudent(acts, c, { ref: REF });
ok('95 % done → no ceiling', !r.ceil);
c.a07 = { miss: true }; r = elGbStudent(acts, c, { ref: REF });
ok('90 % done → ceiling AN (got ' + r.level + ')', r.ceil && r.ceil.level === 'AN' && r.mark <= 8.9);
// work still inside its two weeks is left out
c = all('AN'); c.a01 = { wait: true }; r = elGbStudent(acts, c, { ref: REF });
ok('waiting work is left out', r.due === 19 && r.pct === 1);
// CG + CV together never more than a third
const gv = acts.map(a => Object.assign({}, a, { crit: [a.id === 'a01' ? '2.2' : 'CG1'] }));
r = elGbStudent(gv, all('AN'), { ref: REF });
ok('CG + CV at most a third', Math.abs(r.comps.CG.share - 1 / 3) < 1e-9);
// the competences and the four own criteria with their indicators in both languages
for (const k of ['CG1', 'CG2', 'CV1', 'CV2']) for (const f of ['ind', 'indCa']) for (const l of ['NA', 'AS', 'AN', 'AE'])
  if (!String((EL_GB_OWN[k] || {})[f]?.[l] || '').trim()) bad.push(`EL_GB_OWN.${k}.${f}.${l} is missing`);
ok('criterion → competence', elGbComp('2.2') === 'CE2' && elGbComp('CV2') === 'CV' && elGbComp('6.2') === null && elGbComp('CPSAA 1') === null);
if (bad.length) { console.error('FAILED\n' + bad.join('\n')); process.exit(1) }
console.log('OK: gradebook from LS3 (trend per competence, missing = NA, ceiling 90 % / 95 %, no bonus with work missing, CG + CV ≤ a third).');
