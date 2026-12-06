// 🤝 Inclusion rules that change a term mark (shared/js/el-inclusion.js), checked without a browser or data:
//   🧭 Tends to helps (Roger, 2 Dec 2026: "the tendency should help students with PSI"; he chose "Yes, every PSI student"):
//      the better of today's mark and the "tends to" mark, never lower than today's; every PSI (curricular, methodological, newcomer) brings it.
//   🛟 Safety net and 🤏 Almost there keep working as before.
// node tools/inclusion/check.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
globalThis.window = globalThis;
(0, eval)(fs.readFileSync(path.join(ROOT, 'shared/js/el-inclusion.js'), 'utf8'));
let n = 0; const bad = [], eq = (name, got, want) => { n++; if (got !== want) bad.push(`${name}: wanted ${want}, got ${got}`) };
const B = { best: true };
eq('trend higher counts', elIncBest(3.6, B, 5.2), 5.2);
eq('trend lower never lowers', elIncBest(6.2, B, 5.8), 6.2);
eq('no trend yet', elIncBest(4.1, B, undefined), 4.1);
eq('no mark stays empty', elIncBest(null, B, 6), null);
eq('without the adaptation', elIncBest(3.6, { four: true }, 5.2), 3.6);
for (const p of ['cur', 'met', 'nou']) eq(`${p} brings Tends to helps`, !!elIncFrom([p]).best, true);
for (const p of ['seg', 'dis', 'tdah', 'nb']) eq(`${p} alone doesn't`, !!elIncFrom([p]).best, false);
eq('kept when saved', !!(elIncClean({ best: true }) || {}).best, true);
eq('never shown to students (not official)', !!EL_INC_SHOW.best, false);
eq('safety net', elIncNet(4.2, { net: true }, 0), 5);
eq('curricular is also methodological', elIncProfiles(['cur', 'dil']).join(), 'cur,met,dil');
eq('methodological stays only methodological', elIncProfiles(['met']).join(), 'met');
eq('curricular brings Almost there', !!elIncFrom(elIncProfiles(['cur'])).near, true);
eq('curricular reads as one plan', elIncPlanKeys(elIncProfiles(['cur'])).join(), 'cm');
eq('almost there', elIncNearOk(4.8, { near: true }, 8, 2, true), true);
if (bad.length) { console.error('FAILED\n' + bad.join('\n')); process.exit(1) }
console.log('OK: 🧭 Tends to helps, 🛟 safety net and 🤏 almost there (' + n + ' cases).');
