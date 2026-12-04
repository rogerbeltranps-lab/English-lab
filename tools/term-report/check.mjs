// 📄 Check: reports build themselves and a step that was never unlocked never counts (Roger, 26–27 Nov 2026; docs/REQUIREMENTS.md § 3
// "Term report"). Free, no database, invented students only.   node tools/term-report/check.mjs
import fs from "node:fs";import path from "node:path";import vm from "node:vm";import {fileURLToPath} from "node:url";
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"../.."),bad=[],ok=(c,m)=>{if(!c)bad.push(m)};
const W={console,EL_TODAY:"2026-11-27"};W.window=W;vm.createContext(W);
for(const f of ["el-catalog.js","el-sections.js","el-criteria.js","el-plan.js","el-week.js","el-points.js","el-grading.js","el-term-report.js"])vm.runInContext(fs.readFileSync(path.join(ROOT,"shared/js",f),"utf8"),W,{filename:f});
const LS="4eso-seasons-and-celebrations",C=W.EL_TREP.t1["4eso"],G="4ESOA";
// the Time plan: only the Reading tab of Celebrations was taught (20 Nov); Getting started's Speaking tab is still locked
const info={status:"open",planEdits:{[G]:{agenda:JSON.stringify({days:{"2026-11-04":["4eso/ls2-celebrations-around-the-world#read"],"2026-12-02":["4eso/ls2-getting-started#speak"]}})}}};
const GS=JSON.stringify({done:{words:true},doneAt:{words:"2026-10-28T10:00:00Z"}});
const pg={[LS]:{ls2GettingStarted4ESO:GS,ls2Celebrations4ESO:JSON.stringify({done:{read:true},doneAt:{read:"2026-11-05T10:00:00Z"},last:{read:{score:4,max:5}}})}};
const taught=W.elTrepTaught(G,()=>info,"2026-11-21");
ok(taught("ls2Celebrations4ESO","read")===true,"a tab on a past class day must count as taught");
ok(taught("ls2GettingStarted4ESO","speak")===false,"a tab planned for a later class must not count as taught");
const speak={src:[{d:"ls2GettingStarted4ESO",ps:["speak"]}]};
ok(W.elTrepPct(speak,{pg,taught}).pct===null,"a locked step counted in a point's % (must be left out, not 0)");
ok(W.elTrepPct(speak,{pg}).pct===0,"without the Time plan test, a step not done is 0");
const ctx={course:"4eso",group:G,lang:"en",pg,rs:{},games:[],taught,infoOf:()=>info,term:{from:"",to:"2026-11-20",deadline:"2026-11-27"}};
const R=W.elTrepBuild(C,ctx);
ok(R.pts.length===C.lss.reduce((n,l)=>n+l.pts.length,0),"one line per point");
ok(R.time.due===1&&R.time.done===1&&R.time.inWeek===100&&R.time.profile==="steady","timing: only the taught tab is due ("+JSON.stringify(R.time)+")");
ok(R.pts.some(p=>p.pct===80),"the Reading's latest score reaches its point");
ok(!/Sample|Exemple/.test(R.comment)&&R.comment.length>20,"the comment is written and has no name");
// a saved draft line is kept while its % is the same, replaced when the % moves
const prev={pts:R.pts.map(p=>({pct:p.pct,line:"SAVED"}))};
ok(W.elTrepBuild(C,Object.assign({},ctx,{prev})).pts.every(p=>p.line==="SAVED"),"a saved line must stay while its % is the same");
const pg2={[LS]:{ls2GettingStarted4ESO:GS,ls2Celebrations4ESO:JSON.stringify({done:{read:true},doneAt:{read:"2026-11-05T10:00:00Z"},last:{read:{score:5,max:5}}})}};
ok(W.elTrepBuild(C,Object.assign({},ctx,{pg:pg2,prev})).pts.some(p=>p.pct===100&&p.line!=="SAVED"),"a line must be written again when its % changes");
// problem report, 2ESOB, 27 Nov 2026 ("El shadowing ho vaig fer be i m'has posat una mitjana que no va acorde amb el que he fet"): LP2 Speaking
// and all of LP3 still locked, so only LP1 Speaking (not done) and LP2 shadowing (done) count
const sh=W.EL_TREP.t1["2eso"].lss[1].pts.find(p=>/shadowing/i.test(p.en));
const pgS={x:{ls2GettingStarted2ESO:JSON.stringify({done:{}}),ls2Doing2ESO:JSON.stringify({done:{shadow:true}}),ls2NowUsually2ESO:JSON.stringify({done:{}})}};
const T2={ls2GettingStarted2ESO:new Set(["speak"]),ls2Doing2ESO:new Set(["shadow"])};
ok(W.elTrepPct(sh,{pg:pgS,due:k=>T2[k]||new Set()}).pct===50,"2ESOB shadowing: locked steps must be left out (want 50)");
ok(W.elTrepPct(sh,{pg:pgS,taught:(k,id)=>!!(T2[k]&&T2[k].has(id))}).pct===50,"2ESOB shadowing with elTrepTaught's form (want 50)");
ok(W.elTrepPct(sh,{pg:pgS}).pct===17,"without the group's agenda every step counts (want 17)");
ok(W.elTrepPct(sh,{pg:pgS,due:()=>new Set()}).pct===null,"nothing taught yet: no %");
// 🧩 the daily work speaks only for the criteria of the steps taught (Roger, 29 Nov 2026: a 2ESOA student had Excellent in 4.2 in Term 1
// from "Check the source", a path the group had not done yet). Only Celebrations' Reading tab is taught here.
{const g=W.EL_GRADING[LS],all=W.elGvShares(g),cut=W.elGvShares(g,G,()=>info,"2026-11-21");
  ok(all["4.2"]>0,"without a group every daily-work step gives its criteria (4.2 expected)");
  ok(!cut["4.2"],"4.2 must not get a share of the daily work when none of its steps were taught ("+JSON.stringify(cut)+")");
  ok(Object.values(cut).reduce((n,v)=>n+v,0)<Object.values(all).reduce((n,v)=>n+v,0),"steps not taught must leave the shares");
  ok(JSON.stringify(W.elGvShares(g,G,()=>({status:"open"}),"2026-11-21"))===JSON.stringify(all),"a group with no agenda keeps every step")}
// a term with no text: the points come from the class games played that term
const auto=W.elTrepWorked("t2","4eso",[{title:"Grammar · Something new",ls:LS,of:10,r:7,day:"2026-12-03"},{title:"Vocabulary · Old",ls:LS,of:10,r:7,day:"2026-11-03"}]);
ok(auto&&auto.auto&&auto.lss[0].pts.length===1&&/Something new/.test(auto.lss[0].pts[0].en),"term 2 points from that term's class games only");
// the comment names exams by their level, never their numbers or questions, and every English sentence has its Catalan (Roger, 28 Nov 2026)
const rsX={"4eso-my-real-routine/assessment":{sections:{a:{score:58,max:100}}},[LS+"/assessment"]:{progress:{gv:6.2,other:6},sections:{a:{score:84,max:100}},report:{questions:[{ok:false,part:"Reading",text:"SECRET QUESTION",mine:"x",right:"y"}]}}};
const RX=W.elTrepBuild(C,Object.assign({},ctx,{rs:rsX}));
ok(/Satisfactory \(Assoliment satisfactori\)/.test(RX.comment)&&/Very good \(Assoliment notable\)/.test(RX.comment),"the comment must name the exams' levels: "+RX.comment);
ok(!/\d+[.,]\d|\d+ ?%|SECRET/.test(RX.comment),"the comment must have no exam numbers, %, or exam questions: "+RX.comment);
ok(typeof RX.commentCa==="string"&&/Assoliment satisfactori/.test(RX.commentCa)&&/Assoliment notable/.test(RX.commentCa)&&!/ exam /.test(RX.commentCa),"an English report must carry its comment in Catalan: "+RX.commentCa);
ok(RX.pts.every(p=>typeof p.ca==="string"&&p.ca.length>3),"every point line must have its Catalan");
ok(/^Your everyday work/.test(RX.comment)&&RX.comment.indexOf("exam")>RX.comment.indexOf("everyday work"),"the comment opens with everyday work, the exam comes after: "+RX.comment);
// a closing sentence from the bank, a teacher's, not a friend's (Roger, 28 Nov 2026)
// a bank sentence with this term's words filled in ({tw} this term, {nx} next term…: elTrepWords)
const fill=(x,scope,L)=>{const w=W.elTrepWords(scope,L);return x.replace(/\{(\w+)\}/g,(m,k)=>w[k]!=null?w[k]:m)};
{const E=["endProud","endEffort","endFresh","endBelieve","endThanks"].map(k=>W.EL_TREP_BANK[k]);ok(E.some(b=>RX.comment.endsWith(fill(b.en,"t1","en"))),"the comment ends with a closing sentence: "+RX.comment);
 ok(E.some(b=>RX.commentCa.endsWith(fill(b.ca,"t1","ca"))),"the Catalan comment ends the same way: "+RX.commentCa);}
ok(!/[{}]/.test(RX.comment+RX.commentCa),"no {placeholder} left in a comment: "+RX.comment);
// 📄 Term 1, Term 2, Term 3 and the final report of the year (Roger, 28 Nov 2026: "I should have a 1st term, 2n term, 3rd term and final mark
// report option (with all the competences of the school year")
{const w1=W.elTrepWords("t1","en"),w3=W.elTrepWords("t3","en"),wy=W.elTrepWords("y","ca");
 ok(w1.tw==="this term"&&w1.Nx==="Next term"&&w3.Nx==="Next year"&&wy.tw==="aquest curs"&&wy.Anx==="El curs vinent","the term words: "+JSON.stringify([w1,w3,wy]));
 ok(W.elTrepWords("t2","en","2027-02-26","2027-02-22").by==="before Friday"&&W.elTrepWords("t2","ca","2027-02-26","2027-01-10").by==="abans del 26 de febrer"&&W.elTrepWords("t2","en").by==="before the end of the term","the deadline words");}
const G2=[{title:"Grammar · Something new",ls:LS,of:10,r:7,day:"2026-12-03"}];
const Z2=W.elTrepScope("t2","4eso",G2,"2026-12-10"),ZY=W.elTrepScope("y","4eso",G2,"2026-12-10"),ZE=W.elTrepScope("t3","4eso",[],"2026-12-10");
ok(Z2.C&&Z2.C.lss.length===1&&Z2.term.from==="2026-11-20"&&Z2.term.to==="2026-12-10"&&Z2.lss.includes("4eso-my-real-routine")&&!Z2.exams.includes("4eso-my-real-routine"),"term 2 scope: "+JSON.stringify(Z2));
ok(ZE.C&&ZE.C.lss.length===0,"a term with no games still gets a report (marks, competences, daily work)");
ok(ZY.C.year&&ZY.C.lss.some(l=>l.pts.some(p=>/Something new/.test(p.en)))&&ZY.C.lss[0].pts.length===C.lss[0].pts.length&&ZY.term.from==="2026-11-20"&&ZY.exams.length>=2,"the year: every term's points; when the work was done counts from term 2");
// term 2: only the tabs taught in term 2 count in the daily work, and the comment talks about it
{const inf2={status:"open",planEdits:{[G]:{agenda:JSON.stringify({days:{"2026-11-04":["4eso/ls2-celebrations-around-the-world#read"],"2026-12-02":["4eso/ls2-getting-started#speak"]}})}}};
 const ctx2=Object.assign({},ctx,{scope:"t2",lss:Z2.lss,exams:Z2.exams,term:Z2.term,games:G2,rs:{[LS+"/assessment"]:{progress:{gv:3}}},infoOf:()=>inf2,taught:W.elTrepTaught(G,()=>inf2,"2026-12-11")});
 const R2=W.elTrepBuild(Z2.C,ctx2);ok(R2.time.due===1&&R2.time.done===0,"term 2 daily work counts only the term's tabs: "+JSON.stringify(R2.time));
 ok(!/[{}]/.test(R2.comment+R2.commentCa)&&/this term/.test(R2.comment)&&!/LS1/.test(R2.comment),"term 2 comment: "+R2.comment);
 const RY=W.elTrepBuild(ZY.C,Object.assign({},ctx2,{scope:"y",lss:ZY.lss,exams:ZY.exams,term:ZY.term,rs:rsX}));
 ok(/this school year/.test(RY.comment)&&/Next year/.test(RY.comment)&&/El curs vinent|el curs vinent/.test(RY.commentCa)&&!/[{}]/.test(RY.comment),"the final report's comment talks about the year: "+RY.comment);
 ok(RY.pts.length===ZY.C.lss.reduce((n,l)=>n+l.pts.length,0)&&W.elTrepPoints(ZY.C).every(l=>l.pts.every(p=>p.en&&!p.src)),"the year: one line per point; saved points keep only their words");}
// 📚 the everyday-work sentence says the level of the 📚 Everyday work mark the report shows, never the points' average (Roger, 30 Nov 2026:
// "no em quadren els comentaris amb les notes": a 4ESOA report said No assoliment for an everyday work of 4 / 4, its points being mostly
// the LS1 exam and a final product not handed in); a final product is never the point to work on or to practise in 🎯 Practise
{const rsF=Object.assign({},rsX,{[LS+"/assessment"]:Object.assign({},rsX[LS+"/assessment"],{progress:{gv:10,other:10}}),"4eso/final-product":{score:0,max:10,feedback:"Final mark: 0 / 10\n\nNo presentat. You didn't hand in your final product video."}});
 const RF=W.elTrepBuild(C,Object.assign({},ctx,{rs:rsF}));
 ok(/^Your everyday work this term [^.]*showed Excellent \(Assoliment excel·lent\)/.test(RF.comment),"everyday work 10 / 10 must read Excellent: "+RF.comment);
 ok(/^La teva feina de cada dia [^.]*Assoliment excel·lent/.test(RF.commentCa),"…and in Catalan: "+RF.commentCa);
 ok(/^Your everyday work [^.]*Satisfactory/.test(RX.comment),"everyday work 6.2 must read Satisfactory: "+RX.comment);
 ok(!/final product.{0,30}(work on|Practise)|Practise.{0,20}final product/i.test(RF.comment)&&!/producte final.{0,30}(treballar|Practica)/i.test(RF.commentCa),"a final product is never the point to work on or practise: "+RF.comment);
 ok(/You didn't hand in the LS1 final product, so it counts 0 in your LS1 mark\./.test(RF.comment)&&/No vas entregar el producte final de la LS1/.test(RF.commentCa),"a final product not handed in is said once: "+RF.comment);
 const fpI=new Set(C.lss.flatMap(l=>l.pts).map((p,i)=>p.src.every(s=>s.fp)?i:-1).filter(i=>i>=0));
 ok(![...RF.strong,...RF.work].some(i=>fpI.has(i)),"a final product point is never in What you know well / What to work on");
 const RN=W.elTrepBuild(C,Object.assign({},ctx,{rs:{}}));ok(!/everyday work/.test(RN.comment),"no everyday work mark yet: no everyday-work sentence: "+RN.comment);}
const RC=W.elTrepBuild(C,Object.assign({},ctx,{rs:rsX,lang:"ca"}));ok(RC.commentCa===RC.comment,"a Catalan report's Catalan comment is the comment itself");
// term 1: the comment never says when the activities were done (Roger, 28 Nov 2026: "not in this ones because I was building the web"); from term 2 it does
{const TS=["onTime","notOnTime","lastMin"].map(k=>W.EL_TREP_BANK[k]),has=(c,l)=>TS.some(b=>c.includes(b[l].split(/[:{,]/)[0]));
 for(const r of [R,RX,RC])ok(!has(r.comment,r.lang)&&!has(r.commentCa,"ca"),"a term 1 comment talks about when the activities were done: "+r.comment);
 const R2=W.elTrepBuild(Object.assign({},C,{timing:true}),Object.assign({},ctx,{rs:rsX}));ok(R2.time.profile==="none"||has(R2.comment,"en"),"from term 2 the comment must say when the activities were done ("+R2.time.profile+"): "+R2.comment);}
// Firestore takes no array straight inside another array (🔄 Rebuild failed with "Nested arrays are not supported", 28 Nov 2026)
const nested=(v,inArr)=>Array.isArray(v)?(inArr||v.some(x=>nested(x,true))):v&&typeof v==="object"?Object.values(v).some(x=>nested(x,false)):false;
for(const [n,r] of [["English",RX],["Catalan",RC],["first",R]])ok(!nested(r,false),`the ${n} report holds an array inside an array (Firestore refuses to save it): `+JSON.stringify(r.time&&r.time.weeks));
ok(RX.time.weeks.length&&RX.time.weeks.every(w=>typeof w.d==="string"&&typeof w.n==="number"),"each week is {d, n}: "+JSON.stringify(RX.time.weeks));
{const old={time:{weeks:[["2026-10-26",5],["2026-11-02",0]]},pts:[{pct:50}]},sf=W.elTrepSafe(old);
 ok(!nested(sf,false)&&sf.time.weeks[0].d==="2026-10-26"&&sf.time.weeks[0].n===5,"elTrepSafe turns an old saved report's [monday, n] weeks into {d, n}: "+JSON.stringify(sf));
 ok(JSON.stringify(W.elTrepWeeks(old))===JSON.stringify(W.elTrepWeeks(sf)),"elTrepWeeks reads old and new weeks the same");}
// 📋 How I'm working (Roger, 28 Nov 2026): the students' table has the report's numbers and one row per tab taught, never a locked one
{const T=W.elTrepTabs([LS],ctx);ok(T.due===R.time.due&&T.done===R.time.done&&T.inWeek===R.time.inWeek&&T.profile===R.time.profile,"the table's numbers must be the report's");
 ok(T.rows.length===1&&T.rows[0].a.id==="4eso/ls2-celebrations-around-the-world"&&T.rows[0].tab==="read"&&T.rows[0].day==="2026-11-04"&&T.rows[0].done&&T.rows[0].at==="2026-11-05","one row: the Reading taught on 4 Nov, done on 5 Nov ("+JSON.stringify(T.rows.map(r=>[r.a.id,r.tab,r.day,r.at]))+")");}
if(bad.length){console.error("✗ Term report:\n  "+bad.join("\n  "));process.exit(1)}
console.log("✓ Term report: built live, locked steps never count, saved lines kept while unchanged");
