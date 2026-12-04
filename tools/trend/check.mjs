// 🧭 "Tends to" maths (shared/js/el-trend.js): the level that holds most of the weight wins, not the level of the average
// (Roger, 30 Nov 2026, on a student with four NA reading pieces and one older AE whose average said AS: "it makes no sense").
// node tools/trend/check.mjs · no browser, no data
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.window = globalThis;
window.elDegree = m => { if (m == null) return null; const x = Math.round(m * 10) / 10; return x < 5 ? 'NA' : x < 7 ? 'AS' : x < 9 ? 'AN' : 'AE' };   // as el-grading.js
(0, eval)(fs.readFileSync(path.join(ROOT, 'shared/js/el-trend.js'), 'utf8'));
const REF = '2026-11-20', P = (v, s, t, tool) => ({ v, s, t, tool: !!tool }), bad = [];
const want = (name, pieces, level, test, o) => { const r = elTrend(pieces, REF, o); if (!r || r.level !== level || window.elDegree(r.mark) !== level || (test && !test(r))) bad.push(`${name}: wanted ${level}, got ${r ? r.level + ' ' + r.mark.toFixed(2) + ' (average ' + r.avg.toFixed(2) + ')' : 'nothing'}`) };
// the case Roger showed: the newest exam section NA, three pieces not handed in, a vocabulary line AS and an older exam section AE
want('four NA pieces and one older AE', [P(4, 3, '2026-11-20'), P(4, 1, '2026-11-20'), P(4, 1, '2026-11-20'), P(6, 1, '2026-11-20', true), P(4, 1, '2026-11-17'), P(10, 3, '2026-10-23')], 'NA', r => r.avg >= 5 && r.mark <= 4.9 && r.by.NA > 0.5);
want('three new AE and two old NA', [P(10, 1, '2026-11-20'), P(10, 1, '2026-11-19'), P(10, 1, '2026-11-18'), P(4, 1, '2026-10-01'), P(4, 1, '2026-10-02')], 'AE', r => r.mark >= 9);
want('AS, AN, AN, AE', [P(6, 1, '2026-11-20'), P(8, 1, '2026-11-19'), P(8, 1, '2026-11-18'), P(10, 1, '2026-11-18')], 'AN', r => Math.abs(r.mark - r.avg) < 1e-9);
want('half NA, half AE', [P(4, 1, REF), P(4, 1, REF), P(10, 1, REF), P(10, 1, REF)], 'AN');
want('half NA, half AS', [P(4, 1, REF), P(4, 1, REF), P(6, 1, REF), P(6, 1, REF)], 'AS');
want('first evidence keeps the plain average', [P(4, 1, REF), P(10, 1, REF)], 'AN', r => r.first && !r.by);
want('a grammar or vocabulary topic keeps the average', [P(4, 1, REF), P(10, 1, REF), P(10, 1, REF)], 'AN', r => !r.by, { mean: true });
want('all the same level', [P(8, 1, REF), P(8, 1, REF), P(8, 1, REF)], 'AN', r => r.mark === 8);
// 🔤 Vocabulary and 🧩 Grammar are two internal competences: each needs its four indicators in English and in Catalan
for (const k of ['V', 'G']) { const I = (window.EL_TREND_LINES || {})[k]; for (const l of ['NA', 'AS', 'AN', 'AE']) for (const f of ['ind', 'indCa']) if (!I || !I[f] || !String(I[f][l] || '').trim()) bad.push(`EL_TREND_LINES.${k}.${f}.${l} is missing`) }
if (bad.length) { console.error('FAILED\n' + bad.join('\n')); process.exit(1) }
console.log('OK: the level that holds most of the weight wins (8 cases); vocabulary and grammar have their four indicators in both languages.');
