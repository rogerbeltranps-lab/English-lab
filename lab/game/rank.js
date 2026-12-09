// 🏆 Rankings in the class games (Roger, 9 Dec 2026: "vull ranking generals i per nivells als games"): on the board (projector) of the
// 🎮 Quiz, 🕵️ Code Breakers and 🚀 Space rescue, the end screen has three views, chosen on a switch over the podium:
//   🏅 Whole class: the podium of this game, as before.
//   🎚 By level: one card per level (Starter · Base · Core · Plus · Pro) with its top 3 in this game, so every level has its own winners.
//   🏆 This term: the group's points this term (class games + 🔁 Learn from your mistakes + 🧠 Flashcards, the same total as the students'
//      🏆 badge and the +0.5 bonus), the whole class (top 10) and the top 3 of each level.
// Code Breakers and Space rescue also have All · Starter · Base… chips over their live ranking, to show one level's race on the projector.
// Only students of the student list count (H.names: testers never), names as the board already shows them (first name + initial).
// Levels and the mistakes and flashcards points come from the dashboard's copy in this browser (IndexedDB el-teacher, no reads); on a
// computer where the dashboard was never opened, once per tab and group: the group's student documents and their levels (two reads per student).
(function(){
  const LV=[["beginners","Starter"],["insecure","Base"],["safe","Core"],["daring","Plus"],["native","Pro"]];
  const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const medal=["🥇","🥈","🥉"];
  const R={g:"",lv:{},extra:{},ok:false,busy:null};   // lv {email: level id}, extra {email: mistakes + flashcards points this term}
  const copy=()=>new Promise(ok=>{try{const r=indexedDB.open("el-teacher");r.onupgradeneeded=()=>{try{r.transaction.abort()}catch(e){}ok(null)};r.onerror=()=>ok(null);
    r.onsuccess=()=>{const d=r.result;try{const q=d.transaction("kv").objectStore("kv").get("el_t_cache_v1");q.onsuccess=()=>{ok(q.result&&q.result.raw||null);d.close()};q.onerror=()=>{ok(null);d.close()}}catch(e){ok(null);d.close()}}}catch(e){ok(null)}});
  // the LS a level is read from: the newest LS of the course (one level per student per course, the same in every LS)
  const lsOf=course=>{const L=(window.EL_LS||[]).filter(x=>x.course===course&&!x.personal);return (L[L.length-1]||{}).id||""};
  const levelOf=(lv,ls)=>{try{return lv&&window.elRouteOf?(elRouteOf(lv,ls)||{}).level||"":""}catch(e){return ""}};
  const extraOf=(st,term)=>(st&&st.mist&&window.elMxPts?elMxPts(st.mist,term):0)+(st&&st.fcd&&window.elFcPts?elFcPts(st.fcd,term):0);
  // load(g, course, term, fs) once per group: fs = {S, db} (the Firestore functions of the page) for the reads when there is no copy
  function load(g,course,term,fs){if(R.g===g&&(R.ok||R.busy))return R.busy||Promise.resolve(R);
    Object.assign(R,{g,lv:{},extra:{},ok:false});const ls=lsOf(course);
    R.busy=(async()=>{const raw=await copy();let got=false;
      if(raw&&raw.st){Object.values(raw.st).forEach(s=>{const e=String(s.email||"").toLowerCase();if(!e)return;const r=(raw.ro||{})[e];if((r?r.group:s.group)!==g)return;
        got=true;R.lv[e]=levelOf((raw.lv||{})[s.uid],ls);R.extra[e]=extraOf(s,term)})}
      if(!got&&fs&&fs.S&&fs.db){const k="el_rank_"+g;let c=null;try{c=JSON.parse(sessionStorage.getItem(k)||"null")}catch(e){}
        if(!c)try{const {S,db}=fs;c={lv:{},st:{}};const q=await S.getDocs(S.query(S.collection(db,"students"),S.where("group","==",g)));
          await Promise.all(q.docs.map(async d=>{const s=d.data(),e=String(s.email||"").toLowerCase();if(!e)return;c.st[e]={mist:s.mist||null,fcd:s.fcd||null};
            try{const o={};(await S.getDocs(S.collection(db,"students",d.id,"levels"))).forEach(x=>o[x.id]=x.data());c.lv[e]=levelOf(o,ls)}catch(x){}}));
          try{sessionStorage.setItem(k,JSON.stringify(c))}catch(e){}}catch(e){console.warn("ranking",e);c=null}
        if(c){R.lv=c.lv||{};Object.entries(c.st||{}).forEach(([e,s])=>R.extra[e]=extraOf(s,term))}}
      R.ok=true;R.busy=null;return R})();
    return R.busy}
  const lvName=id=>(LV.find(x=>x[0]===id)||[])[1]||"";
  // a level's list from [{em, nm, n}] (n = this game's or the term's score), best first, only scores above 0
  const byLevel=list=>LV.map(([id,name])=>({id,name,rows:list.filter(x=>R.lv[x.em]===id&&x.n>0).sort((a,b)=>b.n-a.n||String(a.nm).localeCompare(String(b.nm)))})).filter(x=>x.rows.length);
  // places with ties: the same score shares a place
  const places=rows=>{let p=0,last=null;return rows.map((r,i)=>{if(r.n!==last){p=i+1;last=r.n}return p})};
  const row=(r,p,unit,mx)=>`<div class="rkrow"><span class="rkp">${p<=3?medal[p-1]:p}</span><span class="rknm">${esc(r.nm)}</span>${mx?`<span class="rkbar"><i style="width:${Math.round(r.n/mx*100)}%"></i></span>`:""}<span class="rkn">${r.n}${unit?" "+unit:""}</span></div>`;
  const card=(lv,unit,n)=>{const rows=lv.rows.slice(0,n||3),pl=places(lv.rows);return `<div class="rkcard rk-${lv.id} slidein"><h3>${esc(lv.name)}</h3>${rows.map((r,i)=>row(r,pl[i],unit)).join("")}</div>`};
  const wait=()=>`<p class="rkmsg">Loading the levels…</p>`;
  // 🎚 By level: this game's scores
  function levels(list,unit){if(!R.ok)return wait();const L=byLevel(list);
    return L.length?`<div class="rkgrid n${L.length}">${L.map(l=>card(l,unit,3)).join("")}</div>`:`<p class="rkmsg">No levels to show yet: the students of this game have no level, or no right answers.</p>`}
  // 🏆 This term: game points (pts {email: n}, as the board keeps them up to date) + mistakes + flashcards, students of the list only
  function term(names,pts,termId){if(!R.ok)return wait();
    const list=Object.keys(names).map(em=>({em,nm:names[em],n:(+pts[em]||0)+(+R.extra[em]||0)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n||String(a.nm).localeCompare(String(b.nm)));
    if(!list.length)return `<p class="rkmsg">No points yet this term.</p>`;
    const top=list.slice(0,10),pl=places(list),mx=list[0].n,L=byLevel(list),tn=window.elTermName?elTermName(termId):"This term";
    return `<div class="rkterm"><div class="rkcard rkall slidein"><h3>🏆 ${esc(tn)} · whole class</h3>${top.map((r,i)=>row(r,pl[i],"pts",mx)).join("")}${list.length>10?`<p class="rkmore">+ ${list.length-10} more</p>`:""}</div>
      ${L.length?`<div class="rkgrid side n${L.length}">${L.map(l=>card(l,"pts",3)).join("")}</div>`:""}</div>
      <p class="rkfoot">Points this term: 🎮 class games + 🔁 Learn from your mistakes + 🧠 Flashcards. The best student with every activity done gets +${window.elNum?elNum(window.EL_POINTS_BONUS||.5,"en"):"0.5"} on the term mark.</p>`}
  // the switch over the podium (view: "all" | "lv" | "term")
  const tabs=view=>`<div class="rktabs">${[["all","🏅 Whole class"],["lv","🎚 By level"],["term","🏆 This term"]].map(([k,t])=>`<button class="rktab${view===k?" on":""}" data-do="rkview" data-v="${k}">${t}</button>`).join("")}</div>`;
  // the live ranking's chips (Code Breakers, Space rescue): the levels that have players
  const chips=(ems,cur)=>{if(!R.ok)return "";const has=LV.filter(([id])=>ems.some(e=>R.lv[e]===id));if(!has.length)return "";
    return `<span class="rkchips">${[["","All"]].concat(has).map(([id,n])=>`<button class="rkchip${(cur||"")===id?" on":""}" data-do="rklv" data-l="${id}">${esc(n)}</button>`).join("")}</span>`};
  const css=`.rktabs{display:flex;justify-content:center;gap:.4em;margin:.7em 0 .2em;flex-wrap:wrap}
.rktab,.rkchip{border:0;border-radius:999px;padding:.4em 1em;font:inherit;font-weight:700;background:rgba(255,255,255,.16);color:#fff;cursor:pointer}
.rktab.on,.rkchip.on{background:var(--gold,#ffc83d);color:var(--ink,#1d1640)}
.rkchips{display:inline-flex;gap:.3em;flex-wrap:wrap;margin-left:.6em;vertical-align:middle}.rkchip{padding:.25em .8em;font-size:.85em}
.rkgrid{display:grid;gap:.8em;margin:1em auto 0;max-width:72em;grid-template-columns:repeat(auto-fit,minmax(14em,1fr))}
.rkgrid.n1{max-width:24em}.rkgrid.n2{max-width:44em}
.rkcard{background:#fff;color:var(--ink,#1d1640);border-radius:16px;padding:.7em 1em;text-align:left;box-shadow:inset 0 -5px 0 rgba(0,0,0,.12)}
.rkcard h3{margin:0 0 .4em;font-size:1.15em;display:flex;align-items:center;gap:.4em}
.rkcard h3::before{content:"";width:.75em;height:.75em;border-radius:50%;background:var(--lc,#6a2fd1)}
.rkall h3::before{display:none}
.rk-beginners{--lc:#16a34a}.rk-insecure{--lc:#0891b2}.rk-safe{--lc:#2563eb}.rk-daring{--lc:#7c3aed}.rk-native{--lc:#db2777}
.rkrow{display:flex;align-items:center;gap:.55em;padding:.22em 0;font-size:1.1em}.rkrow+.rkrow{border-top:1px solid #eee}
.rkp{width:1.6em;text-align:center;font-weight:800}.rknm{flex:1 1 auto;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rkn{font-weight:800;white-space:nowrap}.rkbar{flex:0 0 28%;height:.6em;border-radius:99px;background:#eee;overflow:hidden}.rkbar i{display:block;height:100%;background:var(--gold,#ffc83d)}
.rkterm{display:flex;gap:1em;justify-content:center;align-items:flex-start;margin:1em auto 0;max-width:80em;flex-wrap:wrap}
.rkterm .rkall{flex:1 1 26em;max-width:34em}.rkterm .rkall .rkrow{font-size:1em;padding:.12em 0}.rkgrid.side{flex:1 1 26em;margin:0;max-width:40em;grid-template-columns:repeat(auto-fit,minmax(12em,1fr))}
.rkgrid.side .rkrow{font-size:1em}.rkmore,.rkfoot,.rkmsg{opacity:.85;margin:.6em auto 0;text-align:center}.rkmore{color:var(--muted,#6b6290);margin:.3em 0 0}
.rkfoot{font-size:.9em;max-width:60em}.rkmsg{font-size:1.15em;margin:2em auto}`;
  const st=document.createElement("style");st.textContent=css;(document.head||document.documentElement).append(st);
  window.ELRank={load,levels,term,tabs,chips,lvOf:em=>R.lv[em]||"",ready:g=>R.ok&&(!g||R.g===g),name:lvName,reset:()=>{R.g="";R.ok=false;R.busy=null}};
})();
