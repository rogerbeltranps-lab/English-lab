// 📒 Gradebook: how an LS is marked from LS3 on (Roger, 18 Dec 2026, thread "Rebuild the gradebook like Proposta v6").
// LS1 and LS2 keep today's system (Roger, 18 Dec 2026: "Les regles noves les farem per a la Ls3 per no liar el sistema").
// The maths only, no page and no data reads: gradebook.html draws it, and the dashboard will.
//
// An LS of the new kind has EL_GRADING[ls].model === "trend" and no learning paths: its activities are records in
// window.EL_ACTIVITIES[ls] = [{
//   id:"a01" (stable, never reused: the catalog id and the progress key), order:1 (design order), stage:1|2,
//   type:"activity"|"exam"|"fp", title, titleCa, sum, sumCa (one line on what is in it),
//   skill:"L"|"R"|"S"|"W"|"G"|"V", crit:["4.1"] | ["CG1"] (the criteria it gives evidence for; an exam section or a final product row may list several),
//   size:1|2|3 (auto-checked 1 · hand-in with a level 2 · exam section or final product row 3),
//   level:"tries"|"handin"|"rubric"|"none", obj:"O1" (optional), cambridge:"mc-cloze"|"open-cloze"|"word-formation"|"kwt" (optional),
//   page (its html path; null for exam and final product rows), steps ([[key,title]] of its hand-ins), routes (levels it exists for; [] = all)
// }]. No dates in the record: each group's date comes from the Time plan (class day, then `order`).
//
// The rules (Roger, 18 Dec 2026):
// - No percentages by type (exam 35 · final product 25 · daily work 40 are gone): the mark is the trend of each competence, the four
//   communicative ones (CE2 Listening, CE3 Speaking, CE4 Reading, CE5 Writing) and the two own ones, 🧩 CG Grammar and 🔤 CV Vocabulary
//   (doc "Competències de Gramàtica i Vocabulari", approved 18 Dec 2026). The trend is elTrend (el-trend.js): newer and bigger pieces weigh more.
// - An activity not done once its two weeks have passed counts NA in the trend ("penalitza no fer les activitats tant a la tendència com al bonus"),
//   and a student with work missing gets no ⭐ bonus. Within its two weeks it is left out.
// - Ceiling by work done: under 90 % of the activities due done → at most AS; under 95 % → at most AN.
// - The term mark = the competences' trends, each weighted by how much it was worked (the sizes of its pieces), CG and CV together at most
//   a third. (Claude's recommendation, 18 Dec 2026; Roger may change it.)
// - No recall checkpoints. Flashcards and Learn from your mistakes give points for the bonus but are not evidence.
window.EL_GB={num:{NA:4,AS:6,AN:8,AE:10},ceil:[[0.9,"AS",6.9],[0.95,"AN",8.9]],gvMax:1/3};
window.EL_GB_COMPS=[
  {k:"CE2",ico:"🎧",name:"Listening",nameCa:"Comprensió oral"},
  {k:"CE3",ico:"🗣",name:"Speaking",nameCa:"Expressió oral"},
  {k:"CE4",ico:"📖",name:"Reading",nameCa:"Comprensió escrita"},
  {k:"CE5",ico:"✍️",name:"Writing",nameCa:"Expressió escrita"},
  {k:"CG",ico:"🧩",name:"Grammar",nameCa:"Gramàtica",own:true},
  {k:"CV",ico:"🔤",name:"Vocabulary",nameCa:"Vocabulari",own:true}];
// The two own competences of the department (not official: codes CG and CV, never CE1–CE10). The knowledge of each course is the course's
// column of Roger's vertical maps (Drive › 01_General › 05_Grammar and lexicon by level), on the student's route bank.
window.EL_GB_OWN={
  CG1:{name:"Control",nameCa:"Control",text:"Recognise and form the structures of the course in controlled tasks (choose, complete, transform), in a text or a sentence.",
    textCa:"Reconèixer i formar les estructures del curs en tasques controlades (triar, completar, transformar), dins d’un text o d’una frase.",
    ind:{NA:"Forms some of the structures correctly (fewer than half), mostly choosing from options.",AS:"Forms the structures correctly half the time or more, with a model at hand.",
      AN:"Forms the structures correctly 7 times in 10, without a model.",AE:"Forms the structures correctly 9 times in 10, transformations too."},
    indCa:{NA:"Forma algunes estructures correctament (menys de la meitat), sobretot triant entre opcions.",AS:"Forma les estructures correctament la meitat de les vegades o més, amb un model a la vista.",
      AN:"Forma les estructures correctament 7 de cada 10 vegades, sense model.",AE:"Forma les estructures correctament 9 de cada 10 vegades, transformacions incloses."}},
  CG2:{name:"Use",nameCa:"Ús",text:"Use the structures of the course in own texts, written and spoken, so that mistakes do not stop the message being understood.",
    textCa:"Fer servir les estructures del curs en textos propis, escrits i orals, de manera que els errors no impedeixin entendre el missatge.",
    ind:{NA:"Uses few of the structures; mistakes often hide the message.",AS:"Uses the main structures in learnt phrases; the message is understood.",
      AN:"Uses the structures correctly in most own sentences (7 in 10).",AE:"Uses a range of structures accurately (9 in 10); mistakes are rare."},
    indCa:{NA:"Fa servir poques estructures; els errors sovint amaguen el missatge.",AS:"Fa servir les estructures principals en frases apreses; el missatge s’entén.",
      AN:"Fa servir les estructures correctament en la majoria de frases pròpies (7 de cada 10).",AE:"Fa servir una varietat d’estructures amb precisió (9 de cada 10); els errors són poc freqüents."}},
  CV1:{name:"Knowledge",nameCa:"Coneixement",text:"Recognise the meaning and form of the vocabulary of the course (words, chunks, collocations, phrasal verbs) in texts and controlled tasks.",
    textCa:"Reconèixer el significat i la forma del lèxic del curs (paraules, chunks, col·locacions, phrasal verbs) en textos i tasques controlades.",
    ind:{NA:"Recognises some words, mostly with options or pictures (fewer than half).",AS:"Recognises half or more of the core words.",
      AN:"Recognises most words (7 in 10), collocations and expressions too.",AE:"Recognises nearly all words (9 in 10) and works out new ones from context or word parts."},
    indCa:{NA:"Reconeix algunes paraules, sobretot amb opcions o imatges (menys de la meitat).",AS:"Reconeix la meitat o més de les paraules clau.",
      AN:"Reconeix la majoria de paraules (7 de cada 10), col·locacions i expressions incloses.",AE:"Reconeix gairebé totes les paraules (9 de cada 10) i en dedueix de noves pel context o per com estan formades."}},
  CV2:{name:"Use",nameCa:"Ús",text:"Use the productive vocabulary of the course in own texts, written and spoken, with the right word and combination.",
    textCa:"Fer servir el lèxic productiu del curs en textos propis, escrits i orals, amb la paraula i la combinació adequades.",
    ind:{NA:"Uses few words of the course, often the wrong one or a Catalan one.",AS:"Uses the most frequent words and chunks in learnt phrases.",
      AN:"Uses most of the productive words (7 in 10) with the right partner word or preposition.",AE:"Uses the words precisely and with variety (9 in 10), suited to the register."},
    indCa:{NA:"Fa servir poques paraules del curs, sovint l’equivocada o en català.",AS:"Fa servir les paraules i els chunks més freqüents en frases apreses.",
      AN:"Fa servir la majoria de paraules productives (7 de cada 10) amb la paraula o la preposició que les acompanya.",AE:"Fa servir les paraules amb precisió i varietat (9 de cada 10), adequades al registre."}}};
(function(){
  // the competence a criterion belongs to: "2.2" → CE2, "CG1" → CG; null for one the gradebook doesn't mark (CE1, CE6–CE10, transversal)
  const compOf=c=>{c=String(c||"");if(/^C[GV]\d/.test(c))return c.slice(0,2);const m=c.match(/^([2-5])\./);return m?"CE"+m[1]:null};
  window.elGbComp=compOf;
  // one student's term in an LS of the new kind.
  // acts = the records taught to the group in the term, each with .date (its class day); cells = {id: {lv:"AN"} | {miss:true} | {wait:true}}
  // (no entry = nothing to count yet); o = {ref (reference day), bonus (the ⭐ bonus the student would get with nothing missing)}
  // → {comps:{CE2:{mark,level,first,arrow,pieces,w}}, due, done, pct, base, ceil:{level,max}|null, bonus, mark, level, missing:[ids]}
  window.elGbStudent=function(acts,cells,o){o=o||{};const G=window.EL_GB,P={},missing=[];let due=0,done=0;
    (acts||[]).forEach(a=>{const x=(cells||{})[a.id];if(!x||x.wait||a.level==="none")return;due++;if(x.miss)missing.push(a.id);else done++;
      const v=x.miss?G.num.NA:G.num[x.lv];if(v==null)return;
      [...new Set((a.crit||[]).map(compOf).filter(Boolean))].forEach(k=>(P[k]=P[k]||[]).push({v,t:a.date,s:+a.size||1,id:a.id,miss:!!x.miss}))});
    const comps={};EL_GB_COMPS.forEach(c=>{const p=P[c.k];if(!p)return;const r=elTrend(p,o.ref);if(r)comps[c.k]=Object.assign(r,{w:p.reduce((s,q)=>s+q.s,0)})});
    // the competences weighted by how much each was worked; CG + CV together at most a third
    const ce=EL_GB_COMPS.filter(c=>!c.own&&comps[c.k]),own=EL_GB_COMPS.filter(c=>c.own&&comps[c.k]);
    const cw=ce.reduce((s,c)=>s+comps[c.k].w,0);let ow=own.reduce((s,c)=>s+comps[c.k].w,0),f=1;
    if(ow&&cw&&ow/(ow+cw)>G.gvMax){f=cw*G.gvMax/(1-G.gvMax)/ow;ow*=f}
    const W=cw+ow;let base=null;
    if(W){base=0;EL_GB_COMPS.forEach(c=>{const r=comps[c.k];if(!r)return;r.share=(c.own?r.w*f:r.w)/W;base+=r.mark*r.share})}
    const pct=due?done/due:null;let ceil=null;
    if(pct!=null)for(const [lim,level,max] of G.ceil)if(pct<lim-1e-9){ceil={level,max,lim};break}
    const bonus=missing.length?0:(+o.bonus||0);let mark=base==null?null:Math.min(10,base+bonus);
    if(mark!=null&&ceil&&mark>ceil.max)mark=ceil.max;
    return {comps,due,done,pct,base,ceil,bonus,mark,level:mark==null?null:window.elDegree?elDegree(mark):null,missing}};
})();
