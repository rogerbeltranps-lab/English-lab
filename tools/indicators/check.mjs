// 📏 Every criterion an LS assesses has its indicators (Roger, 29 Nov 2026: "m'agradaria que afegissis els indicadors utilitzats, en català,
// per tant la web ha d'estar preparada per fer-los ja des del moment que incorpora una LS"). The 🖨 PDF for ESFERA (teacher.html esfMake),
// the 📄 Term report and 🧩 My competences show, under each criterion, the sentence of the level the student reached: EL_GRADING[ls].ind
// (English) and .indCa (Catalan), four levels each (NA · AS · AN · AE). This check fails when an LS on the site (an EL_GRADING entry)
// assesses an English criterion (x.y) with no four-level ind or indCa: add them in shared/js/el-grading.js (from the LS's indicators.md)
// in the same PR as the LS. Transversal criteria (CC, CD, CPSAA…) are not in the English mark and are not checked.
//   node tools/indicators/check.mjs
import fs from "node:fs";import path from "node:path";import vm from "node:vm";import {fileURLToPath} from "node:url";
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"../..");
const w={console};w.window=w;vm.createContext(w);
for(const f of ["el-catalog.js","el-sections.js","el-criteria.js","el-plan.js","el-week.js","el-points.js","el-grading.js","el-fp-rubrics.js"])
  vm.runInContext(fs.readFileSync(path.join(ROOT,"shared/js",f),"utf8"),w,{filename:f});
// the same functions the dashboard (and, later, the LS template importer) uses: shared/js/el-grading.js elLsCriteria / elIndicatorGaps
const G=w.EL_GRADING||{};let bad=0;
for(const [ls,g] of Object.entries(G)){if(!g||!g.blocks)continue;const cs=w.elLsCriteria(ls),miss=w.elIndicatorGaps(ls).map(x=>x.c+" ("+x.miss.join(", ")+")");
  console.log((miss.length?"✗ ":"✓ ")+ls+": "+cs.length+" criteria"+(miss.length?" · no indicators: "+miss.join(" · "):""));bad+=miss.length}
if(bad){console.log("\n"+bad+" criteria have no four-level indicators. Add them to shared/js/el-grading.js (ind and indCa) from the LS's indicators.md.");process.exit(1)}
console.log("\nEvery criterion of every LS has its indicators in English and Catalan.");
