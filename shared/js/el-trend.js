// 🧭 "Tends to" (Roger, 29 Nov 2026: "hi ha un numero de mitjana que al final ens diu que tendeix a AN… les ultimes activitats demostrades
// (incloent els examens) son les que ponderen més"; he approved the recommendations of the doc "How we assess: levels, trends and
// indicators"). The maths only: no page, no data. A TRIAL shown beside today's marks on the teacher's dashboard (teacher.html trendBox);
// no mark of the website uses it yet.
//
// A piece of evidence = {v (the number of its level, 0–10), t (its day "YYYY-MM-DD" or a time in ms), s (its size: 1 an auto-checked step,
// 2 a hand-in judged with the indicator or a recall checkpoint, 3 an exam section or a final product row), tool (true for a grammar or
// vocabulary line feeding a criterion)}.
// Weight of a piece = s × 2^(−age ÷ half), age in school weeks before the reference day (holidays and weekends do not count): this week
// counts in full, six school weeks ago half, twelve a quarter; old work never drops to zero.
// Safety rules: fewer than `min` pieces = "first evidence" (the plain average, no arrow); with `min` or more, no piece weighs more than
// `cap` of the criterion; the tool pieces together never more than `third`, and never alone (a criterion needs a real task or exam section).
// The level is the one MOST OF THE WEIGHT shows, not the level of the average (Roger, 30 Nov 2026, on a student with four NA reading pieces
// and one old AE whose average, 5.5, said "tends to AS": "it makes no sense"; he chose "The level most recent work shows"): the pieces in the
// order of their levels, the level where half of the weight is reached wins (a level holding more than half always wins; exactly half and
// half = the level of the average between the two). `mark` is the weighted average (`avg`) kept inside that level's band, so the number and
// the level always agree; `by` = the share of the weight each level holds. With fewer than `min` pieces, or `mean: true` (a grammar or
// vocabulary topic: tries at the same thing), it stays the average.
// The arrow compares the weighted average with the plain average of the same pieces: more than `arrow` above = improving, below = dropping.
window.EL_TREND={half:6,cap:0.4,min:3,arrow:0.4,third:1/3};
(function(){
  const ORD=["NA","AS","AN","AE"],BAND={NA:[0,4.9],AS:[5,6.9],AN:[7,8.9],AE:[9,10]};
  const dayOf=t=>{if(!t)return null;if(typeof t==="string")return /^\d{4}-\d\d-\d\d/.test(t)?t.slice(0,10):null;const d=new Date(t);if(isNaN(d))return null;
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
  const off=d=>{const T=window.EL_TIMETABLE;return !!T&&(T.off||[]).some(o=>Array.isArray(o)?o[0]<=d&&d<=o[1]:o===d)};
  // school weeks from one day to another (0 when `to` is not after `from`): the school days in between ÷ 5
  const weeks=(from,to)=>{from=dayOf(from);to=dayOf(to);if(!from||!to||to<=from)return 0;let n=0;const d=new Date(from+"T12:00:00"),e=new Date(to+"T12:00:00");
    for(let i=0;i<800&&d<e;i++){d.setDate(d.getDate()+1);const wd=d.getDay();if(wd!==0&&wd!==6&&!off(dayOf(d)))n++}return n/5};
  // shares that add up to 1 with none above cap (the rest keep their proportions)
  function capShares(ws,cap){const tot=ws.reduce((a,b)=>a+b,0);if(!tot)return ws.map(()=>0);let sh=ws.map(w=>w/tot);const fixed=new Set();
    for(let k=0;k<ws.length;k++){const over=sh.map((x,i)=>!fixed.has(i)&&x>cap+1e-9?i:-1).filter(i=>i>=0);if(!over.length)break;over.forEach(i=>fixed.add(i));
      const left=1-cap*fixed.size,rest=ws.reduce((a,w,i)=>fixed.has(i)?a:a+w,0);if(left<=0||!rest){sh=ws.map((w,i)=>fixed.has(i)?1/fixed.size:0);break}
      sh=ws.map((w,i)=>fixed.has(i)?cap:w/rest*left)}
    return sh}
  // the trend of some pieces on a reference day: {n, mark, plain, level, first, arrow ("up" | "down" | "flat" | null), pieces: [{…piece, age, share}]}
  // (null with no pieces, or with tool pieces only)
  window.elTrend=function(pieces,ref,o){o=Object.assign({},window.EL_TREND,o);const P=(pieces||[]).filter(p=>p&&p.v!=null&&!isNaN(p.v));
    const real=P.filter(p=>!p.tool);if(!real.length)return null;ref=dayOf(ref)||dayOf(Date.now());
    const raw=P.map(p=>(+p.s||1)*Math.pow(2,-weeks(p.t,ref)/o.half)),plain=P.reduce((a,p)=>a+p.v,0)/P.length,first=real.length<o.min;
    let sh=first?P.map(()=>1/P.length):capShares(raw,o.cap);
    // the grammar and vocabulary lines together: at most a third
    const ti=P.map((p,i)=>p.tool?i:-1).filter(i=>i>=0),ts=ti.reduce((a,i)=>a+sh[i],0);
    if(ti.length&&ts>o.third+1e-9){const rs=1-ts;sh=sh.map((x,i)=>P[i].tool?x/ts*o.third:rs?x/rs*(1-o.third):0)}
    const avg=P.reduce((a,p,i)=>a+p.v*sh[i],0),d=avg-plain;let mark=avg,by=null;
    if(!first&&!o.mean&&window.elDegree){by={NA:0,AS:0,AN:0,AE:0};P.forEach((p,i)=>{const l=elDegree(p.v);if(by[l]!=null)by[l]+=sh[i]});
      let cum=0,lo=null,hi=null;for(const l of ORD){if(lo!=null){if(by[l]>1e-9){hi=l;break}continue}cum+=by[l];if(cum>=0.5-1e-9){lo=l;if(cum>0.5+1e-9){hi=l;break}}}
      if(lo)mark=Math.min(BAND[hi||lo][1],Math.max(BAND[lo][0],avg))}
    return {n:real.length,mark,avg,by,plain,first,level:window.elDegree?elDegree(mark):null,arrow:first?null:d>o.arrow?"up":d<-o.arrow?"down":"flat",
      pieces:P.map((p,i)=>Object.assign({},p,{age:weeks(p.t,ref),share:sh[i]})).sort((a,b)=>String(dayOf(b.t)||"").localeCompare(String(dayOf(a.t)||"")))}};
  // a grammar or vocabulary line: per topic the trend of its tries (newer weigh more), then the plain average of the topics taught so far
  // topics = {key: {name, pieces: [{v, t, s}]}} → {mark, level, topics: [{key, name, mark, level, n}]} (null with no topic)
  window.elTrendLine=function(topics,ref){const ts=Object.entries(topics||{}).map(([key,x])=>{const r=elTrend(x.pieces,ref,{min:2,cap:1,mean:true});return r?{key,name:x.name,mark:r.mark,level:r.level,n:r.n,last:r.pieces[0]&&r.pieces[0].t}:null}).filter(Boolean);
    if(!ts.length)return null;const mark=ts.reduce((a,x)=>a+x.mark,0)/ts.length;return {mark,level:window.elDegree?elDegree(mark):null,topics:ts.sort((a,b)=>a.mark-b.mark)}};
  window.elSchoolWeeks=weeks;window.elTrendDay=dayOf;
})();
