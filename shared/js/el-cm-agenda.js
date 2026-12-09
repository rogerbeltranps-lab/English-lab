// 📋 Today's agenda in class mode (Roger, 7 Nov 2026: "in class mode, I should have the day of the agenda so that I can click it and
// students can see it on the board"; then "I wanted fixed not floating" and "we don't need this menu in class mode so we can put today's
// tasks there": it is docked in the left side menu, in place of its buttons (the class tab never shows them, el-catalog.js); only a
// narrow window or a phone, with no side menu, gets it floating above the chip). The class tab (el-cloud.js
// cmTeacher) gets a 📋 Today button on its chip that shows or hides it: a panel with the group's
// class day from the Time plan agenda (ls/{ls}.planEdits[group].agenda, the same list as the dashboard's day card, in the same order, with
// the minutes). It opens by itself when class mode starts, so the projector shows the plan for the class. A click on a tab or a learning
// path takes the class tab there and the students follow (class mode); a learning path or tab still locked for the group opens first.
// 🎮 a game opens the game board in this class tab (students join it as usual; 🎓 Back to class mode on the board comes back); 🎬 Shadowing plays the unit's video over the class tab (the
// students stay where they are); other notes are only shown. Reads: the course's LS documents, once per page (the cached ls/{id} read),
// and only while the panel is open. No writes, except opening a locked learning path or tab.
// Several steps at once and the end of the class (Roger, 12 Nov 2026: "In class mode, let me enable more than one SLP at once since there are
// times where students need to navigate them. And me and they should only see the SLP planned for the class. And I can have a button to add
// other SLP so that students can do. And in the class mode I can touch a SLP I say that that's for homework. When I finish the class mode, a
// window should pop up and let me say the SLP FINISHED and the ones to continue next class. On class mode I also need to say that an activity
// is for next class"). On today's class day each step has:
//   🔓  students may work on it now too (the class tab's own step always is): plan() gives the class tab (el-cloud.js cmTeacher) the steps
//       that are open (ps) and today's planned steps (vis), which it writes on live/{group}.go; students move between the 🔓 steps and see
//       only today's steps on a learning path page (the class tab too). Kept for this class mode in this browser tab (sessionStorage el_cm_en).
//   ⋯   🏠 Homework for next class (the same homework as the Time plan's 🏠 switch: ls/{ls}.homework[group][id] = {text, by, set, tabs, next})
//       and ⏭ Next class (the step moves to the group's next class day on the Time plan agenda).
// ➕ Add a step puts any tab of the course's LSs on today's agenda (from a later day it moves; the path and tab open for the group) and 🔓 on.
// wrapUp() is the window ⏹ Stop opens: ✔ Finished (ticked on the Time plan, teacherPlan/{group}.ticks "ls|@day#item"), ⏭ Next class or 🏠
// Homework for each step of today. Every change reads the LS document first (the dashboard may have changed the agenda) and writes it once.
import {readingOf,openCorrect} from "../correct/open.js";
import * as PERF from "./el-class-perf.js";
// ✉️ in the end-of-class window: on unless the teacher took it off last time (this computer)
const mailOn=()=>{try{return localStorage.getItem("el_cm_mail")!=="0"}catch(e){return true}};
const mailSet=v=>{try{localStorage.setItem("el_cm_mail",v?"1":"0")}catch(e){}};
const K="el_cm_ag";
const E=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const SHD="note:🎬 Shadowing with the whole class";
// 📚 Study time (Roger, 29 Nov 2026): the Time plan's items "note:📚 Study time: 🧠 Flashcards" (teacher.html STUDY): k = the place
const STUDY=[["mistakes","🔁 Learn from your mistakes"],["practice","🎯 General practice"],["flash","🧠 Flashcards"],["mock","📝 Mock exams"]];
const STD="note:📚 Study time: ",stdIt=k=>{const z=STUDY.find(y=>y[0]===k);return z?STD+z[1]:""},stdK=it=>{const z=STUDY.find(y=>STD+y[1]===it);return z?z[0]:""};
const today0=()=>window.ELWeek&&ELWeek.today?ELWeek.today():window.EL_TODAY||new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Madrid"});
// 🧪 Try class mode (C.dry) after the group's class of the day has ended, or on a day with no class: "today" is the next class day, the one
// the dashboard's 🧪 Try opens (Roger, 1 Dec 2026, trying 4ESO B's next class at night: "now I should see the self-assessment activity
// ready for later and start the presentation", but 📋 Today showed the class that was over). Nothing is saved in a try.
const today=()=>{const t=today0();if(C&&C.dry&&C.day)return C.day;   // 🧪 the day Roger chose in the try window
  if(!C||!C.dry||!window.elClassStart||!window.ELWeek||!ELWeek.classDays)return t;
  const s=elClassStart(C.g,t),len=+((window.EL_TIMETABLE||{}).len)||60;if(s&&Date.now()<s+len*60e3)return t;
  return ELWeek.classDays(C.g,ELWeek.add(t,1),ELWeek.add(t,70))[0]||t};
const dLab=d=>{const x=new Date(d+"T12:00");return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][x.getDay()]+" "+x.getDate()+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][x.getMonth()]};
const isGame=p=>/^game:/.test(p||"");
export const wanted=()=>{try{return sessionStorage.getItem(K)==="1"}catch(e){return false}};
const want=v=>{try{sessionStorage.setItem(K,v?"1":"0")}catch(e){}document.documentElement.classList.toggle("elcmag",!!v)};   // closed: the class tab's menu comes back (el-catalog.js)

let C=null,box=null,vid=null;
// 📽 a class slide deck over the class tab (✕ Close or Esc comes back); the class mode bar stays under it
function slOpen(href){const o=document.getElementById("el-cmsl");if(o)o.remove();const f=document.createElement("div");f.id="el-cmsl";
  // ✕ Close sits on its own bar above the deck, never over the deck's own buttons (Roger, 1 Dec 2026: "close is hiding full screen")
  f.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#0f2a3a;display:flex;flex-direction:column";
  f.innerHTML=`<div style="flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 10px;font:600 14px system-ui,sans-serif;color:#fff">📽 Presentation · class mode goes on underneath<button type="button" style="font:700 14px system-ui,sans-serif;padding:5px 14px;border-radius:10px;border:0;background:#fff;color:#0f172a;cursor:pointer">✕ Close</button></div><iframe title="Presentation" style="flex:1 1 auto;width:100%;min-height:0;border:0;background:#fff"></iframe>`;
  const close=()=>{f.remove();removeEventListener("keydown",k)},k=e=>{if(e.key==="Escape")close()};
  // the deck's own ← (Back to Practise) comes back to class mode here (Roger, 1 Dec 2026: "it should be back to classmode")
  const fr=f.querySelector("iframe");fr.src=new URL(href,C.root).href;fr.onload=()=>{try{fr.contentDocument.querySelectorAll("a.back-lab").forEach(a=>{a.title="Back to class mode";a.setAttribute("aria-label","Back to class mode");a.removeAttribute("href");a.style.cursor="pointer";a.onclick=e=>{e.preventDefault();close()}});fr.contentWindow.focus()}catch(e){}};f.querySelector("button").onclick=close;addEventListener("keydown",k);document.body.append(f)}
function load(src,has){return has()?Promise.resolve():new Promise(r=>{const s=document.createElement("script");s.src=new URL(src,C.root).href;s.onload=s.onerror=r;document.head.append(s)})}
const byId=id=>(window.EL_CATALOG||[]).find(a=>a.id===id);
const secs=a=>((window.EL_SECTIONS||{})[a.id]||[]);
const gameOf=id=>(window.EL_GAMES||[]).find(g=>g.id===id);
// ONE grammar game and ONE vocabulary game per LS (Roger, 16 Nov 2026): a learning path's game on the Time plan opens the LS game
// (🧩 Grammar · LSn / 📚 Vocabulary · LSn: Quiz or 🕵️ Code Breakers, then the points to tick), as on teacher.html
const gKind=g=>g.kind||(/-vocab$/.test(g.id)?"vocab":"grammar");
const gLsId=g=>{const nm=String(g.ls||"").replace(/^[^·]*·\s*/,"").trim().toLowerCase(),l=(window.EL_LS||[]).find(x=>x.course===g.course&&x.title.replace(/^[^·]*·\s*/,"").trim().toLowerCase()===nm);return l?l.id:""};
const lsgQ=id=>{const g=gameOf(id),ls=g&&(g.lp||g.kind==="theme")?gLsId(g):"";return ls?"&ls="+encodeURIComponent(ls)+"&kind="+gKind(g):""};
function itName(a,p){if(/^game:cb-/.test(p)){const g=(window.EL_GAMES||[]).find(z=>z.id.startsWith(p.slice(8)+"-"));return "🕵️ "+(g&&g.lp?String(g.lp).split(" · ")[0]+" · ":"")+"Code Breakers"}if(isGame(p)){const g=gameOf(p.slice(5));return g&&g.lp?(gKind(g)==="vocab"?"📚 Vocabulary":"🧩 Grammar")+" · "+String(g.ls||"").split(" · ")[0]:(g&&/^\p{Extended_Pictographic}/u.test(g.title)?"":"🎮 ")+String(g?g.title:p.slice(5))}const z=secs(a).find(q=>q[0]===p);return z?z[1]:p}
// the day's items as the dashboard shows them: [{a (learning path or null), its}]; a day reordered by hand (ag.man[day]) keeps its order,
// any other day groups each learning path's tabs; a learning path's tabs always follow the path's order (teacher.html agRuns, agTabOrder)
function runs(ag,d){const its=((ag.days||{})[d]||[]).filter(it=>it!=="self"),man=!!(ag.man||{})[d],gs=[];
  const ord=(a,it)=>{const p=it.slice(it.indexOf("#")+1),i=[...secs(a).map(z=>z[0])].indexOf(p);return isGame(p)?500:i<0?99:i};
  const isTab=it=>{const i=it.indexOf("#");return !/^note:/.test(it)&&i>0&&i<it.length-1&&!isGame(it.slice(i+1))};
  const out=its.slice(),by={};out.forEach((it,i)=>{if(isTab(it))(by[it.split("#")[0]]=by[it.split("#")[0]]||[]).push(i)});
  Object.entries(by).forEach(([id,pos])=>{const a=byId(id);if(!a)return;pos.map(i=>out[i]).sort((p,q)=>ord(a,p)-ord(a,q)).forEach((it,j)=>{out[pos[j]]=it})});
  out.forEach(it=>{if(it==="exam")return;const id=/^note:/.test(it)?"":it.split("#")[0],g=id&&(man?[gs[gs.length-1]]:gs).find(z=>z&&z.id===id);if(g)g.its.push(it);else gs.push({id,a:id?byId(id):null,its:[it]})});
  if(!man)gs.forEach(g=>{if(g.a)g.its.sort((p,q)=>ord(g.a,p)-ord(g.a,q))});
  return gs.filter(g=>!g.id||g.a)}
// the course's LSs from LS2 on (LS1 keeps its old plan) with the group's agenda: [{ls, ag}]
async function agendas(){const course=((window.EL_GROUPS||[]).find(x=>x.id===C.g)||{}).course||(C.g.match(/^\d+eso/i)||[""])[0].toLowerCase();
  const ls=(window.EL_LS||[]).filter(l=>l.course===course&&!/-my-real-routine$/.test(l.id));
  const out=await Promise.all(ls.map(async l=>{try{const info=await C.lsInfo(l.id);const ag=window.elAgendaOf&&elAgendaOf(info,C.g);return ag?{ls:l,info,ag}:null}catch(e){return null}}));
  return out.filter(Boolean)}
// the class day to show: today, else the next day with something on the agenda
function pickDay(list){const t=today(),has=(x,d)=>((x.ag.days||{})[d]||[]).some(it=>it!=="self")||x.ag.exam===d;
  if(list.some(x=>has(x,t)))return t;
  return list.flatMap(x=>Object.keys(x.ag.days||{}).concat(x.ag.exam?[x.ag.exam]:[]).filter(d=>d>t&&has(x,d))).sort()[0]||t}

// 🖨 Print session with nothing on today's plan (Roger, 23 Nov 2026: "didn't I have a print button?", on an exam day): the tab the class
// is on, as one agenda item ("<lp id>#<tab>", or the whole learning path when no tab is active); [] when this page is not a learning path
function hereTab(){const a=(window.EL_CATALOG||[]).find(z=>z.path&&new URL(z.path,C.root).pathname===location.pathname);if(!a)return [];
  const t=document.querySelector(".tab.active[data-panel]");return [a.id+"#"+(t&&secs(a).some(([p])=>p===t.dataset.panel)?t.dataset.panel:"")]}
function hereIs(a,p){if(!a)return false;const u=new URL(a.path,C.root);if(u.pathname!==location.pathname)return false;
  if(!p)return true;const t=document.querySelector(".tab.active[data-panel]");return !!t&&t.dataset.panel===p}

const CSS=`#el-cmag{position:fixed;left:12px;bottom:68px;z-index:2147481400;width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 96px);overflow:auto;
  background:#fff;border:2px solid #4338ca;border-radius:16px;box-shadow:0 10px 30px rgba(30,27,75,.3);font:600 16px system-ui,sans-serif;color:#1e1b4b;padding:12px 14px}
#el-cmag .hd{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:6px}#el-cmag .hd b{font-size:20px}#el-cmag .hd small{color:#4338ca;font-weight:700}
#el-cmag .hd .x{margin-left:auto;border:0;background:#eef2ff;color:#3730a3;border-radius:999px;width:30px;height:30px;font-size:16px;cursor:pointer}
#el-cmag .pr{display:block;width:100%;margin:0 0 8px;padding:5px 10px;border:1.5px solid #c7d2fe;border-radius:999px;background:#fff;color:#3730a3;font:700 14px system-ui,sans-serif;cursor:pointer}#el-cmag .pr:hover{border-color:#4338ca}
#el-cmag .tot{color:#1d4ed8;font-size:14px;margin:0 0 8px}#el-cmag .tot.over{color:#b91c1c}
#el-cmag .lp{display:flex;align-items:center;gap:8px;margin:10px 2px 4px;font-weight:800;font-size:17px}#el-cmag .lp small{margin-left:auto;color:#1d4ed8;font-weight:700;font-size:14px}
#el-cmag .it{display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin:5px 0;padding:8px 12px;border:1.5px solid #c7d2fe;border-radius:14px;background:#eef2ff;color:#1e1b4b;font:600 16px system-ui,sans-serif;cursor:pointer}
#el-cmag .it:hover{border-color:#4338ca;background:#e0e7ff}#el-cmag .it .go{margin-left:auto;color:#4338ca;font-weight:800;white-space:nowrap}
#el-cmag .crt{display:block;margin:-2px 0 6px auto;padding:3px 10px;border:1.5px solid #86efac;border-radius:999px;background:#f0fdf4;color:#166534;font:700 13px system-ui,sans-serif;cursor:pointer}#el-cmag .crt:hover{border-color:#16a34a}
#el-cmag.dock .crt{font-size:12px;padding:2px 8px}
#el-cmag .shmap{display:block;width:100%;margin:0 0 8px;padding:7px 10px;border:1.5px solid #d9b26a;border-radius:999px;background:#fdf2d6;color:#7c4a03;font:800 14px system-ui,sans-serif;cursor:pointer}#el-cmag .shmap:hover{border-color:#b45309}#el-cmag .shrep{border-color:#93c5fd;background:#eff6ff;color:#1e3a8a}#el-cmag .shrep.on{background:#1e3a8a;color:#fff;border-color:#1e3a8a}#el-cmag .shself{border-color:#a5b4fc;background:#eef2ff;color:#3730a3}#el-cmag .shself.on{background:#4338ca;color:#fff;border-color:#4338ca}
#el-cmag .tbs{display:flex;gap:6px;margin:0 0 8px}#el-cmag .tbs button{flex:1;padding:6px 8px;border:1.5px solid #c7d2fe;border-radius:999px;background:#fff;color:#3730a3;font:700 14px system-ui,sans-serif;cursor:pointer}#el-cmag .tbs button.on{background:#3730a3;color:#fff;border-color:#3730a3}#el-cmag .pt{margin:14px 2px 0;padding-bottom:2px;font:700 15px Georgia,serif;color:#4a2f0e;border-bottom:1px dashed #d9c294}
#el-cmag .it.nt{background:#fef9c3;border-color:#fde047;cursor:default}#el-cmag .it.std{background:#ccfbf1;border-color:#5eead4;color:#134e4a}#el-cmag .it.std.now{background:#0f766e;border-color:#0f766e;color:#fff}#el-cmag .chip.std{background:#ccfbf1;border-color:#5eead4;color:#134e4a}#el-cmag .chip.std:hover{border-color:#0f766e}#el-cmag .shstd.on{background:#0f766e;color:#fff;border-color:#0f766e}#el-cmag .shmx{border-color:#5eead4;background:#f0fdfa;color:#115e59}#el-cmag .shmx:hover{background:#ccfbf1}#el-cmag .it.shd{background:#f3e8ff;border-color:#d8b4fe;color:#5b21b6;cursor:pointer}
#el-cmag .it.ex{background:#fee2e2;border-color:#fca5a5;cursor:default}#el-cmag button.it.ex{cursor:pointer}#el-cmag .it.now{background:#4338ca;border-color:#4338ca;color:#fff}#el-cmag .it.now .go{color:#fff}
#el-cmag .m{flex:none;border:1.5px solid #60a5fa;border-radius:999px;padding:1px 9px;font-size:14px;color:#1d4ed8;background:#fff}
#el-cmag .it.now .m{border-color:#fff}#el-cmag .msg{color:#64748b;font-weight:500;margin:6px 2px}#el-cmag .err{color:#b91c1c}
#el-cmag.dock{position:static;width:auto;max-height:none;overflow:visible;flex:none;box-shadow:none;border-width:1.5px;border-radius:14px;padding:10px;font-size:14px;margin:0}
#el-cmag.dock .hd b{font-size:15px}#el-cmag.dock .hd .x{width:26px;height:26px;font-size:13px}#el-cmag.dock .tot{font-size:12.5px;margin-bottom:4px}
#el-cmag.dock .lp{font-size:14px;margin:8px 0 2px;flex-wrap:wrap;gap:2px 6px}#el-cmag.dock .lp small{font-size:12px;margin-left:0}
#el-cmag.dock .it{font-size:14px;padding:6px 8px;gap:6px;margin:4px 0;border-radius:11px;flex-wrap:wrap;line-height:1.25}#el-cmag.dock .it .go{font-size:12.5px}
#el-cmag.dock .hd{flex-wrap:nowrap;gap:6px;margin-bottom:2px}#el-cmag.dock .hd b{font-size:14px;white-space:nowrap}#el-cmag.dock .hd .x{flex:none}
#el-cmag.dock .it{flex-wrap:nowrap}#el-cmag.dock .it>span:not(.m):not(.go){flex:1;min-width:0}#el-cmag.dock .it .go{margin-left:0}
#el-cmag.dock .m{order:3;font-size:11px;padding:0 5px;white-space:nowrap}#el-cmag.dock .msg{font-size:13px}#el-cmag.dock .hd small,#el-cmag.dock .gt{display:none}
.elrail:has(#el-cmag),aside.side:has(#el-cmag){padding-bottom:76px!important;overflow-y:auto}
.elrail:has(#el-cmag) .elside,.elrail:has(#el-cmag) .eln,aside.side:has(#el-cmag) .nvs{display:none!important}
#el-cmvid{position:fixed;inset:0;z-index:2147481600;background:rgba(15,23,42,.92);display:grid;place-items:center;padding:20px}
#el-cmvid video{max-width:100%;max-height:calc(100vh - 90px);border-radius:12px;background:#000}
#el-cmvid button{position:absolute;top:14px;right:16px;border:0;border-radius:999px;padding:8px 16px;background:#fff;color:#1e1b4b;font:800 15px system-ui,sans-serif;cursor:pointer}
#el-cmag .row{display:flex;align-items:stretch;gap:5px;margin:5px 0}#el-cmag .row>.it{flex:1;min-width:0;margin:0}
#el-cmag .en,#el-cmag .mo{flex:none;width:36px;border:1.5px solid #c7d2fe;border-radius:12px;background:#fff;color:#94a3b8;font:800 16px system-ui,sans-serif;cursor:pointer;padding:0;filter:grayscale(1);opacity:.75}
#el-cmag .en.on{background:#dcfce7;border-color:#22c55e;filter:none;opacity:1}#el-cmag .en.me{background:#e0e7ff;border-color:#4338ca;filter:none;opacity:1;cursor:default}
#el-cmag .mo{filter:none;opacity:1;color:#3730a3}#el-cmag .mo.on{background:#4338ca;color:#fff;border-color:#4338ca}
#el-cmag .hwb{font-style:normal;margin-left:4px}
#el-cmag .acts{display:flex;flex-wrap:wrap;gap:5px;margin:-1px 0 8px 41px}#el-cmag .acts button{border:1.5px solid #c7d2fe;border-radius:999px;background:#fff;color:#3730a3;font:700 13px system-ui,sans-serif;padding:5px 10px;cursor:pointer}
#el-cmag .acts button.on{background:#fef3c7;border-color:#f59e0b;color:#92400e}#el-cmag .acts button:hover{border-color:#4338ca}
#el-cmag .tools{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}#el-cmag .tools button{flex:1 1 auto;min-width:0;max-width:100%;padding:6px 8px;border:1.5px solid #c7d2fe;border-radius:999px;background:#fff;color:#3730a3;font:800 13px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
#el-cmag .tools button.on{background:#dcfce7;border-color:#22c55e;color:#166534}#el-cmag .tools button:hover{border-color:#4338ca}
#el-cmag .ffx{margin:14px 0 4px;padding:8px 10px 10px;border:1.5px solid #fde047;border-radius:14px;background:#fffbeb}#el-cmag .ffh{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;font-weight:800;color:#713f12}#el-cmag .ffh small{font-weight:600;font-size:12.5px;color:#92400e}
#el-cmag .ffi{display:flex;align-items:center;gap:8px;margin:6px 0;padding:6px 10px;border:1.5px solid #fde68a;border-radius:12px;background:#fff;font-size:15px;color:#422006}#el-cmag .ffi span{flex:1;min-width:0}#el-cmag .ffi b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#f59e0b;color:#fff;font-size:12.5px;margin-right:4px}
#el-cmag .ffi button{border:0;background:#fef3c7;color:#92400e;border-radius:999px;width:28px;height:28px;cursor:pointer;font-weight:800}#el-cmag .ffn,#el-cmag .ffd{margin:6px 2px 0;font-size:13px;color:#92400e;font-weight:500}
#el-cmag .ffa{display:block;width:100%;margin:6px 0 0;padding:6px 10px;border:1.5px dashed #f59e0b;border-radius:999px;background:#fff;color:#92400e;font:800 14px system-ui,sans-serif;cursor:pointer}#el-cmag .ffa:hover{background:#fef3c7}
#el-cmag .hint{margin:0 0 6px;font-size:13px;color:#166534;font-weight:700}#el-cmag .ok{margin:4px 2px 8px;padding:6px 10px;border-radius:10px;background:#dcfce7;color:#166534;font-size:13px;font-weight:700}
#el-cmag .ok.err{background:#fee2e2;color:#991b1b}
#el-cmag details{margin:6px 0;border:1.5px solid #e0e7ff;border-radius:12px;padding:4px 8px}#el-cmag summary{cursor:pointer;font-weight:800;padding:4px 0;list-style-position:inside}
#el-cmag summary small{color:#64748b;font-weight:600}#el-cmag .chips{display:flex;flex-wrap:wrap;gap:5px;padding:4px 0 6px}
#el-cmag .chip{border:1.5px solid #c7d2fe;border-radius:999px;background:#eef2ff;color:#1e1b4b;font:700 13px system-ui,sans-serif;padding:5px 10px;cursor:pointer}
#el-cmag .chip:hover{border-color:#4338ca;background:#e0e7ff}#el-cmag .chip.shd{background:#f3e8ff;border-color:#d8b4fe;color:#5b21b6}#el-cmag .chip.shd:hover{border-color:#7c3aed}#el-cmag .chip.shd span{color:#7c3aed}#el-cmag .chip.done{background:#f1f5f9;border-color:#e2e8f0;color:#64748b;cursor:default}
#el-cmag .back{border:0;background:none;color:#4338ca;font:800 14px system-ui,sans-serif;cursor:pointer;padding:2px 0;margin:0 0 6px}
#el-cmag.dock .row .it{flex-wrap:wrap;gap:2px 6px;padding:5px 7px}#el-cmag.dock .row .it>span:not(.m):not(.go){flex:1 1 100%}#el-cmag.dock .row .it .m{order:3}#el-cmag.dock .row .it .go{order:4;margin-left:auto}
#el-cmag.dock .en,#el-cmag.dock .mo{width:30px;font-size:14px;border-radius:10px}#el-cmag.dock .acts{margin-left:35px}#el-cmag.dock .acts button{font-size:12px;padding:4px 8px}
#el-cmag.dock .tools button{font-size:12px;padding:5px 6px}#el-cmag.dock .hint,#el-cmag.dock .ok{font-size:12px}#el-cmag.dock .chip{font-size:12px;padding:4px 8px}
#el-cmwrap{position:fixed;inset:0;z-index:2147483100;background:rgba(15,23,42,.55);display:grid;place-items:center;padding:16px;font:600 15px system-ui,sans-serif;color:#1e1b4b}
#el-cmwrap .bx{background:#fff;border-radius:18px;box-shadow:0 20px 50px rgba(15,23,42,.4);width:min(720px,100%);max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden}
#el-cmwrap .hd{padding:16px 20px 10px;border-bottom:1.5px solid #e0e7ff}#el-cmwrap h2{margin:0 0 4px;font-size:21px;color:#1e1b4b}#el-cmwrap .hd p{margin:0;color:#475569;font-weight:500;font-size:14px}
#el-cmwrap .ls{overflow:auto;padding:8px 20px 12px}#el-cmwrap .lp{margin:12px 0 4px;font-weight:800;color:#3730a3;font-size:15px}
#el-cmwrap .r{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #f1f5f9}#el-cmwrap .r .n{flex:1;min-width:0}
#el-cmwrap .seg{display:flex;flex:none;border:1.5px solid #c7d2fe;border-radius:999px;overflow:hidden}
#el-cmwrap .seg button{border:0;border-left:1.5px solid #c7d2fe;background:#fff;color:#334155;font:700 13.5px system-ui,sans-serif;padding:7px 12px;cursor:pointer;white-space:nowrap}
#el-cmwrap .seg button:first-child{border-left:0}#el-cmwrap .seg button:hover{background:#eef2ff}
#el-cmwrap .seg button.on[data-v=done]{background:#16a34a;color:#fff}#el-cmwrap .seg button.on[data-v=next]{background:#2563eb;color:#fff}#el-cmwrap .seg button.on[data-v=hw]{background:#d97706;color:#fff}
#el-cmwrap .ft{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center;padding:12px 20px;border-top:1.5px solid #e0e7ff;background:#f8fafc}
#el-cmwrap .ft button{border:1.5px solid #c7d2fe;border-radius:999px;background:#fff;color:#3730a3;font:800 14px system-ui,sans-serif;padding:9px 16px;cursor:pointer}
#el-cmwrap .ft button.go{background:#4338ca;border-color:#4338ca;color:#fff}#el-cmwrap .ft .m{margin-right:auto;color:#475569;font-size:13px}#el-cmwrap .ft .m.err{color:#b91c1c}
#el-cmwrap button:disabled{opacity:.6;cursor:default}
#el-cmwrap .ml{display:block;padding:10px 20px;border-top:1.5px solid #e0e7ff;font-size:14px;cursor:pointer;line-height:1.35}#el-cmwrap .ml input{width:17px;height:17px;vertical-align:-3px;margin-right:4px}
#el-cmwrap .ml small{color:#64748b;font-weight:500}#el-cmwrap .ft .m.ok{color:#166534;font-weight:800}
@media (max-width:640px){#el-cmwrap .r{flex-wrap:wrap}#el-cmwrap .seg{width:100%}#el-cmwrap .seg button{flex:1;padding:7px 4px}}`;

// ctx: {db, doc, setDoc, getDoc, getDocs, collection, query, where, deleteField, serverTimestamp, lsInfo, root, g (group id), gname,
//   s (when this class mode started), token() (the teacher's idToken, for the school mail script), tester(email)}
export function setup(ctx){C=ctx;enLoad();liveSync();crResume()}
// 🙌 Work it out together takes the class to its tab first (Roger, 4 Dec 2026, 2ESO B: "class mode grammar I like... not working": 🙌 was
// pressed in 📋 Today while the class tab was on the LS home, so the slides opened over it and the students, still on the LS home, never
// got the boxes: they only follow the slides on the step's own page). On another page or tab, the class tab goes to the step as a click
// on it does (go: the students follow), and the slides open once it is there, a moment later so the students arrive first. The step is
// kept in sessionStorage el_cm_cr across the page change, for 30 s.
const CR_K="el_cm_cr",CR_WAIT=2500;
const crShow=y=>{const r=readingOf(y.a.path,y.p);if(r)openCorrect(C.root,Object.assign({tab:y.p,g:C.dry?"":C.g},r))};
async function crGo(y,b){if(hereIs(y.a,y.p))return crShow(y);
  try{sessionStorage.setItem(CR_K,JSON.stringify({u:y.a.path,p:y.p,at:Date.now()}))}catch(e){}
  await go(y,b);
  if(new URL(y.a.path,C.root).pathname===location.pathname){try{sessionStorage.removeItem(CR_K)}catch(e){}if(hereIs(y.a,y.p))setTimeout(()=>{if(hereIs(y.a,y.p))crShow(y)},CR_WAIT)}}
function crResume(){let o=null;try{o=JSON.parse(sessionStorage.getItem(CR_K)||"null")}catch(e){}if(!o||!o.u||!o.p)return;
  if(Date.now()-o.at>30000||new URL(o.u,C.root).pathname!==location.pathname){if(Date.now()-o.at>30000)try{sessionStorage.removeItem(CR_K)}catch(e){}return}
  try{sessionStorage.removeItem(CR_K)}catch(e){}
  const y={a:{path:o.u},p:o.p},t0=Date.now(),iv=setInterval(()=>{if(hereIs(y.a,y.p)){clearInterval(iv);setTimeout(()=>{if(hereIs(y.a,y.p))crShow(y)},CR_WAIT)}else if(Date.now()-t0>15000)clearInterval(iv)},300)}
// 🧑‍🎓 / 📚 what the students are really in (problem: 2ESO B, 3 Dec 2026, "my students aren't being pulled in": Self study had been switched
// on 7 s after class mode started, and a class tab that no longer had it in its sessionStorage showed 🧑‍🎓 Self study, not ✕ End self study,
// so nothing on screen said the students were let go). The class tab reads live/{group}.go once and its buttons follow it. One read.
function liveSync(){if(!C||!C.s||!C.db||!C.getDoc)return;const s=String(C.s);
  C.getDoc(C.doc(C.db,"live",C.g)).then(d=>{const g=(d&&d.exists&&d.exists()&&d.data().go)||{};
    try{if(g.self&&String(g.self.s)===s)sessionStorage.setItem(SELF_K,s);else if(sessionStorage.getItem(SELF_K)===s)sessionStorage.removeItem(SELF_K);
      if(g.study&&String(g.study.s)===s&&g.study.k)sessionStorage.setItem(STUDY_K,s+"|"+g.study.k)}catch(e){}
    if(box)draw()}).catch(e=>console.warn("class mode state",e))}
export function isOpen(){return !!box}
export function close(){if(box){box.remove();box=null}clearInterval(placeT);want(false)}
// the scripts and the agendas, also with the panel closed: the class tab needs today's steps for live/{group}.go (plan)
let ready=null;
const scripts=()=>Promise.all([load("shared/js/el-sections.js",()=>window.EL_SECTIONS),load("shared/js/el-plan.js",()=>window.EL_PLAN),load("shared/js/el-week.js",()=>window.ELWeek),load("lab/game/decks/index.js",()=>window.EL_GAMES),load("shared/js/el-grading.js",()=>window.EL_GRADING)]);
export function init(){return ready||(ready=(async()=>{await scripts();L=await agendas();await bookOpen();await ffxOpen()})().catch(e=>{ready=null;throw e}))}
// ⚡ I've finished (Roger, 12 Nov 2026: fast finishers go on with "the book section"): the 📖 Book learning path of each LS with steps
// today. Class mode opens it for the group (rules level, so the answers save; ensureOpen, once) and names it on live/{group}.go.ff; the
// students' ⚡ I've finished (el-cloud.js ffGo) opens its next chapter for a student who has done today's open steps. Its chapters keep
// their Time plan days for everyone else (🏫 until then).
const bookOf=x=>(window.EL_CATALOG||[]).find(a=>a.ls===x.ls.id&&/\/book\.html$/.test(a.path||""));
const todayLs=()=>{const t=today();return (L||[]).filter(x=>((x.ag.days||{})[t]||[]).some(it=>it!=="self"&&!/^note:/.test(it)&&it.indexOf("#")>0))};
async function bookOpen(){for(const x of todayLs()){const a=bookOf(x);if(a&&window.elLpOpen&&!elLpOpen(a,x.info,C.g,true))try{await ensureOpen(x,a,"")}catch(e){console.warn("book",e)}}}
// ⚡ Activities for fast finishers (Roger, 9 Dec 2026: "I want to add activities for fast finishers, so that they do that when they say
// i've finished, and then the book, learn from my mistakes, flashcards, and games (as a default)"): 📋 Today has a ⚡ For fast finishers box
// where Roger picks any tab of the course's LSs for that class day. They are kept on the LS's agenda, apart from the class's own steps
// (ag.ffx = {day: ["path id#tab", …]}), so they are never ✅ To do, homework, ticked or in the marks. Class mode opens them for the group
// (ffxOpen, like the book, so the answers save) and names them on live/{group}.go.fx = [{u, p, n}]; the students' ⚡ I've finished (el-cloud.js
// ffGo) gives them first, once today's class work is done, then the default list.
const ffxOf=(x,d)=>((x.ag.ffx||{})[d]||[]).map(String);
function ffxItems(day){if(!L)return [];const d=day||today();
  return L.flatMap(x=>ffxOf(x,d).map(it=>{const i=it.indexOf("#");if(i<0)return null;const a=byId(it.slice(0,i));return a?{x,it,a,p:it.slice(i+1)}:null}).filter(Boolean))}
async function ffxOpen(){for(const z of ffxItems())try{await ensureOpen(z.x,z.a,z.p)}catch(e){console.warn("fast finishers",e)}}
// 🔓 the steps students may work on now (as well as the class tab's own step), for this class mode in this browser tab
const EN_K="el_cm_en";let EN=new Set();
function enLoad(){try{const o=JSON.parse(sessionStorage.getItem(EN_K)||"null");EN=new Set(o&&o.s===C.s&&Array.isArray(o.en)?o.en:[])}catch(e){EN=new Set()}}
function enSave(){try{sessionStorage.setItem(EN_K,JSON.stringify({s:C.s,en:[...EN]}))}catch(e){}}
// today's steps on the agenda (learning path tabs, whole paths, games): [{x (the LS: {ls, info, ag}), it, a, p}]
function todayItems(day){if(!L)return [];const t=day||today();   // in the panel's order; day: another class day (wrapUp after the bell) (runs: each path's tabs together, its games after them)
  return L.flatMap(x=>runs(x.ag,t).flatMap(g=>g.its).map(String).filter(it=>it!=="self"&&it!=="exam"&&!/^note:/.test(it)).map(it=>{const i=it.indexOf("#");if(i<0)return null;
    const a=byId(it.slice(0,i));return a?{x,it,a,p:it.slice(i+1)}:null}).filter(Boolean))}
const lpLab=(x,a)=>(x.ag.lab||{})[a.id]||(window.elLpLabel?elLpLabel(a):a.title);
const lpShort=(x,a)=>{const l=String(lpLab(x,a));return (l.match(/^LP\d+/)||[l])[0]};
const stepName=z=>z.p?itName(z.a,z.p):lpLab(z.x,z.a);
// what the class tab writes on live/{group}.go: vis = today's steps ("path#tab", "path#" = the whole page), ps = the 🔓 ones [{u, p, n}]
export function plan(){if(!L)return null;const its=todayItems().filter(z=>!isGame(z.p));
  const ff=todayLs().map(x=>[x,bookOf(x)]).filter(([x,a])=>a&&window.elLpOpen&&elLpOpen(a,x.info,C.g,true)).map(([,a])=>a.path);
  const fx=ffxItems().map(z=>({u:z.a.path,p:z.p,n:lpShort(z.x,z.a)+(z.p?" · "+itName(z.a,z.p):"")}));
  return {vis:its.map(z=>z.a.path+"#"+z.p),ps:its.filter(z=>EN.has(z.it)).map(z=>({u:z.a.path,p:z.p,n:lpShort(z.x,z.a)+(z.p?" · "+itName(z.a,z.p):"")})),ff,fx}}
export const hasToday=()=>todayItems().length>0;
// 🔥 the warm-up's class games (el-warmup.js, Roger 13 Nov 2026): the vocabulary and grammar games of today's learning paths (and any game on
// today), else of the paths on the latest earlier class day of the agenda: {decks: [ids], title}
export function warmDecks(){const G=(window.EL_GAMES||[]).filter(g=>g.kind==="vocab"||g.kind==="grammar"),ids=new Set(),names=new Set();
  const lsName=x=>String(x.ls.title||"").replace(/^\d\s*ESO\s*·\s*/i,"").toLowerCase();
  const add=(x,a)=>{const t=String(a.title||"").split(/[:(]/)[0].trim().toLowerCase(),
    hit=G.filter(g=>g.course===x.ls.course&&String(g.ls||"").toLowerCase().includes(lsName(x))&&t&&String(g.lp||"").split(" · ").slice(1).join(" · ").toLowerCase().startsWith(t));
    hit.forEach(g=>{ids.add(g.id);names.add(g.lp)})};
  const onDay=d=>{(L||[]).forEach(x=>((x.ag.days||{})[d]||[]).map(String).forEach(it=>{const i=it.indexOf("#");if(i<0||/^note:/.test(it))return;const a=byId(it.slice(0,i)),p=it.slice(i+1);
    if(/^game:(?!cb-)/.test(p)){const g=G.find(z=>z.id===p.slice(5));if(g){ids.add(g.id);names.add(g.lp)}}else if(a&&!/\/book\.html$/.test(a.path||""))add(x,a)}))};
  const t=today();onDay(t);
  if(!ids.size){const ds=[...new Set((L||[]).flatMap(x=>Object.keys(x.ag.days||{})))].filter(d=>d<t).sort().reverse();for(const d of ds){onDay(d);if(ids.size)break}}
  // nothing planned yet: the latest learning path with class games of the course's latest LS on the Time plan
  if(!ids.size){for(const x of (L||[]).slice().reverse()){const gs=G.filter(g=>g.course===x.ls.course&&String(g.ls||"").toLowerCase().includes(lsName(x)));
    const lp=gs.map(g=>g.lp).sort((a,b)=>(+(String(b).match(/^LP(\d+)/)||[0,0])[1])-(+(String(a).match(/^LP(\d+)/)||[0,0])[1]))[0];
    if(lp){gs.filter(g=>g.lp===lp).forEach(g=>{ids.add(g.id);names.add(g.lp)});break}}}
  return {decks:[...ids],title:[...names].join(" + ")}}
// 🏠 the homework made for one tab on day d for the next class (the Time plan's 🏠 switch, teacher.html hwNext): [id, homework] or null
const hwOf=x=>(((x.info||{}).homework||{})[C.g])||{};
function hwNext(x,d,it){const i=it.indexOf("#"),aid=it.slice(0,i),p=it.slice(i+1);
  return Object.entries(hwOf(x)).find(([,h])=>h&&h.next&&h.set===d&&h.tabs&&Object.keys(h.tabs).length===1&&String((h.tabs[aid]||[]).join())===p)||null}
const nextDay=d=>window.ELWeek&&ELWeek.classDays?ELWeek.classDays(C.g,ELWeek.add(d,1),ELWeek.add(d,70))[0]||null:null;
// the agenda, as the dashboard keeps it (teacher.html rmIt, addIt, agSave)
const rmIt=(ag,d,it)=>{const a=ag.days[d];if(!a)return;const i=a.indexOf(it);if(i>=0)a.splice(i,1)};
const addIt=(ag,d,it)=>{const a=ag.days[d]=ag.days[d]||[];if(a.includes(it))return;const id=it.split("#")[0],j=a.map(z=>z.split("#")[0]).lastIndexOf(id);if(j>=0)a.splice(j+1,0,it);else a.push(it)};
// an item from day `from` to day `to`, with its minutes, grouping and order switch
function mvIt(ag,from,to,it){rmIt(ag,from,it);addIt(ag,to,it);["min","wk","solo"].forEach(f=>{const m=ag[f];if(!m||!(from+"|"+it in m))return;m[to+"|"+it]=m[from+"|"+it];delete m[from+"|"+it]})}
function tidy(ag){Object.keys(ag.days).forEach(d=>{if(!ag.days[d].some(it=>it!=="self"))delete ag.days[d]});
  ["min","wk","solo"].forEach(f=>{const m=ag[f];if(!m)return;Object.keys(m).forEach(q=>{const i=q.indexOf("|");if(!(ag.days[q.slice(0,i)]||[]).includes(q.slice(i+1)))delete m[q]});if(!Object.keys(m).length)delete ag[f]});
  if(ag.man){Object.keys(ag.man).forEach(d=>{if(!ag.days[d])delete ag.man[d]});if(!Object.keys(ag.man).length)delete ag.man}
  if(ag.ffx){Object.keys(ag.ffx).forEach(d=>{if(!(ag.ffx[d]||[]).length)delete ag.ffx[d]});if(!Object.keys(ag.ffx).length)delete ag.ffx}}
// the LS document read again (the dashboard may have changed it since this page read it), its agenda changed by fn and saved
async function fresh(x){try{const s=await C.getDoc(C.doc(C.db,"ls",x.ls.id));if(!s.exists())return;const d=s.data(),i=x.info;
  ["planEdits","homework","open","locked","lockedKeys","secLocked","secOpened"].forEach(f=>{if(d[f])i[f]=d[f]})}catch(e){console.warn("agenda",e)}}
async function agWrite(x,fn){await fresh(x);const ag=window.elAgendaOf&&elAgendaOf(x.info,C.g);if(!ag)throw new Error("no Time plan for "+C.gname);
  if(fn(ag)===false)return;tidy(ag);const str=JSON.stringify(ag);
  await C.setDoc(C.doc(C.db,"ls",x.ls.id),{planEdits:{[C.g]:{agenda:str}}},{merge:true});
  x.info.planEdits=Object.assign({},x.info.planEdits,{[C.g]:Object.assign({},(x.info.planEdits||{})[C.g],{agenda:str})});x.ag=ag}
// homework of one LS: o = {id: homework or null (taken off)}
async function hwWrite(x,o){const w={};Object.entries(o).forEach(([id,h])=>{w[id]=h?Object.assign({},h,{at:C.serverTimestamp()}):C.deleteField()});
  await C.setDoc(C.doc(C.db,"ls",x.ls.id),{homework:{[C.g]:w}},{merge:true});
  const g=Object.assign({},hwOf(x));Object.entries(o).forEach(([id,h])=>{if(h)g[id]=h;else delete g[id]});x.info.homework=Object.assign({},x.info.homework,{[C.g]:g})}
const hwNew=(x,z,d)=>({text:lpLab(z.x,z.a)+": "+itName(z.a,z.p),by:nextDay(d),set:d,tabs:{[z.a.id]:[z.p]},next:true});
// ✔ ticked on the Time plan for today (teacherPlan/{group}.ticks "ls|@day#item" = the day), and "ls|@day" when the whole day is ticked
async function tickDone(list,day){if(!list.length)return;const t=day||today(),ref=C.doc(C.db,"teacherPlan",C.g);let cur={};
  try{const s=await C.getDoc(ref);cur=(s.exists()&&s.data().ticks)||{}}catch(e){console.warn("ticks",e)}
  const tk={};list.forEach(z=>{tk[z.x.ls.id+"|@"+t+"#"+z.it]=t});
  [...new Set(list.map(z=>z.x))].forEach(x=>{const its=[...((x.ag.days||{})[t]||[]).filter(it=>it!=="self"),...(x.ag.exam===t?["exam"]:[])],
    on=it=>{const k=x.ls.id+"|@"+t+"#"+it;return k in tk?tk[k]:cur[k]},all=its.length>0&&its.every(on),k=x.ls.id+"|@"+t;if(!!cur[k]!==all)tk[k]=all?t:false});
  await C.setDoc(ref,{ticks:tk,updated:C.serverTimestamp()},{merge:true});
  // ✔ Finished is what makes a tab To do for the students who didn't finish it (Roger, 28 Nov 2026: "when I mark them as finish is when
  // student who didnt finish them see that they have tasks to do"; elDueBefore from EL_HAND_TICK): ls/{ls}.done[group] gets it at once,
  // as the dashboard's doneSync would, so students see it without waiting for the dashboard to open
  const dn={};list.forEach(z=>{const it=String(z.it||""),i=it.indexOf("#");if(i<0||/^note:/.test(it)||isGame(it.slice(i+1)))return;(dn[z.x.ls.id]=dn[z.x.ls.id]||{})[it]=t});
  for(const [ls,m] of Object.entries(dn))await C.setDoc(C.doc(C.db,"ls",ls),{done:{[C.g]:m}},{merge:true})}
// a learning path or tab still locked for the group opens (as Start class mode on the dashboard does)
async function ensureOpen(x,a,p){const info=x.info,g=C.g,ref=C.doc(C.db,"ls",a.ls);
  if(window.elLpOpen&&!elLpOpen(a,info,g,true)){const ids=[...(window.EL_CATALOG||[]).filter(y=>y.ls===a.ls&&elLpOpen(y,info,g,true)).map(y=>y.id),a.id],Lk=elLpLocks(a.ls,ids);
    await C.setDoc(ref,{open:{[g]:ids},locked:{[g]:Lk.locked},lockedKeys:{[g]:Lk.lockedKeys}},{merge:true});
    info.open=Object.assign({},info.open,{[g]:ids});info.locked=Object.assign({},info.locked,{[g]:Lk.locked});info.lockedKeys=Object.assign({},info.lockedKeys,{[g]:Lk.lockedKeys})}
  const lk=p&&window.elSecLocked?elSecLocked(a,info,g):[];
  if(p&&lk.includes(p)){const k=a.id.replace("/","__"),rest=lk.filter(z=>z!==p),op=[...new Set([...((((info.secOpened||{})[g]||{})[k])||[]),p])];
    await C.setDoc(ref,{secLocked:{[g]:{[k]:rest}},secOpened:{[g]:{[k]:op}}},{merge:true});
    info.secLocked=Object.assign({},info.secLocked,{[g]:Object.assign({},(info.secLocked||{})[g],{[k]:rest})});
    info.secOpened=Object.assign({},info.secOpened,{[g]:Object.assign({},(info.secOpened||{})[g],{[k]:op})})}}
// docked in the side menu: the LP pages' rail (el-app.js .elrail, redrawn now and then, so it is put back) or the LS home's aside.side;
// only when that menu is shown wide (a computer), else floating
let placeT=null;
function host(){for(const el of document.querySelectorAll(".elrail,aside.side")){if(el.offsetWidth>=200&&getComputedStyle(el).display!=="none")return el}return null}
function place(){if(!box)return;const h=host();
  if(h){if(box.parentElement!==h)h.append(box);box.classList.add("dock")}
  else{box.classList.remove("dock");if(box.parentElement!==document.body)document.body.append(box)}}
export async function open(){if(!C)return;want(true);
  if(!document.getElementById("el-cmag-css")){const st=document.createElement("style");st.id="el-cmag-css";st.textContent=CSS;document.head.append(st)}
  if(!box){box=document.createElement("div");box.id="el-cmag";box.onclick=click;document.body.append(box)}
  place();clearInterval(placeT);placeT=setInterval(place,800);   // the side menu can come or be redrawn after this
  box.innerHTML='<div class="hd"><b>📋 Today</b><button class="x" data-x="1" title="Close">✕</button></div><p class="msg">Loading the agenda…</p>';
  await scripts();
  await draw()}
let L=null,D=null,MO=null,ADD=false,FFA=false,MSG=null;
const msg=()=>MSG?`<p class="ok ${MSG.err?"err":""}">${E(MSG.t)}</p>`:"";
const say=(t,err)=>{MSG={t,err:!!err};clearTimeout(say.k);say.k=setTimeout(()=>{MSG=null;if(box)draw()},err?9000:5000)};
// 🧭 Class steps (Roger, 19 Nov 2026, voyage mockups v11/v14: "in class mode the left column gets two tabs, 📋 Today | 🧭 Class steps"): in
// the courses with the students' voyage map (today.html VOYAGE), every tab of the LS's open learning paths in order, under the ports the
// students see (one per learning path), with ● now on the class tab's step. A click takes the class there, as a step of Today does
// (it opens it for the group first if it is locked). 📋 Today and everything on it stay as they are. Nothing new is read.
// the places of each course's map, in order (el-voyage.js SKINS: 4 ESO the sea ports, 2 ESO the sports events of the reporters' bus tour)
const VOYF={"4eso":[["🏴󠁧󠁢󠁥󠁮󠁧󠁿","England"],["🇺🇸","USA"],["🇮🇳","India"],["🇯🇲","Jamaica"],["🇨🇦","Canada"],["🇸🇱","Sierra Leone"]],
  "2eso":[["🏴󠁧󠁢󠁥󠁮󠁧󠁿","England"],["🏴󠁧󠁢󠁳󠁣󠁴󠁿","Scotland"],["🇺🇸","USA"],["🇨🇦","Canada"],["🇯🇲","Jamaica"],["🇦🇺","Australia"]]},VOY=Object.keys(VOYF);
let TB="today";
const crsC=()=>C?((window.EL_GROUPS||[]).find(x=>x.id===C.g)||{}).course||(String(C.g).match(/^\d+eso/i)||[""])[0].toLowerCase():"",voyC=()=>VOY.includes(crsC());
const tbBar=()=>(voyC()?`<div class="tbs" role="tablist"><button data-tb="today" class="${TB==="today"?"on":""}" role="tab" aria-selected="${TB==="today"}">📋 Today</button><button data-tb="steps" class="${TB==="steps"?"on":""}" role="tab" aria-selected="${TB==="steps"}">🧭 Class steps</button></div>`+`<button class="shmap" data-map="1" title="The class map with the % of students who did each step, full screen on the projector; every student's screen says 👀 Look at the screen">⛵ Show the class map</button>`:"")+selfBtn()+stdBtn()+mxBtn()+fcBtn();
// the LS: the one with steps today, else the one of this page, else the latest with an agenda (C.lsInfo: the page's cached read of the LS)
async function stepsLs(){const t=todayLs()[0];if(t)return t;
  const a=(window.EL_CATALOG||[]).find(z=>z.path&&new URL(z.path,C.root).pathname===location.pathname),y=a&&(L||[]).find(z=>z.ls.id===a.ls);if(y)return y;
  if(a){const l=(window.EL_LS||[]).find(z=>z.id===a.ls);try{if(l)return {ls:l,info:await C.lsInfo(l.id),ag:{}}}catch(e){}}
  return L&&L.length?L[L.length-1]:null}
async function drawSteps(){const x=await stepsLs(),its=[];let body="",pi=-1;if(!box)return;
  const FLAGS=VOYF[crsC()]||VOYF["4eso"];
  if(x){const info=x.info||{};(window.EL_CATALOG||[]).filter(a=>a.ls===x.ls.id&&!a.optional&&!a.manual&&secs(a).length&&(!window.elLpOpen||elLpOpen(a,info,C.g))).forEach(a=>{
    if(!a.checkpoint&&pi<FLAGS.length-1){pi++;body+=`<div class="pt">${FLAGS[pi][0]} ${E(FLAGS[pi][1])}</div>`}
    body+=`<div class="lp">${a.checkpoint?"🛡 ":""}${E(lpLab(x,a))}</div>`;
    const off=window.elSecLocked?elSecLocked(a,info,C.g):[];
    secs(a).forEach(([p,nm])=>{const n=its.push({ls:x,a,p,it:a.id+"#"+p})-1,now=hereIs(a,p),lk=off.includes(p);
      body+=`<button class="it ${now?"now":""}" data-i="${n}" title="Go there: ${E(C.gname)} follows${lk?" (it opens for the group first)":""}"><span>${E(nm)}${lk?" 🔒":""}</span><span class="go ${now?"":"gt"}">${now?"● now":"Go →"}</span></button>`})})}
  box.innerHTML=`<div class="hd"><b>🧭 Class steps</b><small>${E(C.gname)}</small><button class="x" data-x="1" title="Hide (📋 Today on the class mode bar shows it again)">✕</button></div>`+tbBar()+msg()
    +(body||`<p class="msg">No learning paths open for ${E(C.gname)} yet.</p>`);
  box._its=its}
async function draw(){if(!box)return;
  try{L=await agendas()}catch(e){L=[]}
  D=pickDay(L);const t=today(),live=D===t;
  if(ADD)return drawAdd();
  if(FFA)return drawFfAdd();
  if(TB==="steps"&&voyC())return drawSteps();
  const its=[];let body="",tot=0,nTab=0;
  L.forEach(x=>{const ag=x.ag,mn=it=>+((ag.min||{})[D+"|"+it])||0;
    // 📝 the exam day: an LS with a web exam opens it here (exam mode for the group, el-web-exam.js on the class tab; Roger, 17 Nov 2026)
    const xp=(((window.EL_GRADING||{})[x.ls.id]||{}).exam||{}).web;
    if(ag.exam===D)body+=live&&xp&&xp.page?`<button class="it ex" data-ex="${E(xp.page)}" title="Open the exam: every student of ${E(C.gname)} is taken to it and waits for ▶ Start"><span>📝 Exam</span><span class="go gt">Go →</span></button>`:`<div class="it ex">📝 Exam</div>`;
    runs(ag,D).forEach(g=>{
      if(!g.a){g.its.forEach(it=>{const n=its.push({ls:x,it})-1,m=mn(it);tot+=m;const sk=stdK(it);
        if(sk){const now=studyIs()===sk;body+=`<button class="it std ${now?"now":""}" data-i="${n}" title="${now?"Students are there now · click to bring them back to the class":"Take every student of "+E(C.gname)+" there (they stay there until you end it)"}">${m?`<span class="m">${m} min</span>`:""}<span>${E(it.slice(5))}</span><span class="go ${now?"":"gt"}">${now?"● now · ✕ End":"Go →"}</span></button>`;return}
        const sh=it===SHD&&x.ls.shadowing;
        body+=`<${sh?"button":"div"} class="it ${sh?"shd":"nt"}" ${sh?`data-i="${n}" title="Play the unit's shadowing video here (students stay where they are)"`:""}>${m?`<span class="m">${m} min</span>`:""}<span>${E(it.slice(5))}</span>${sh?'<span class="go">▶</span>':""}</${sh?"button":"div"}>`});return}
      const a=g.a,nos=g.its.length===1&&/#$/.test(g.its[0]),lt=g.its.reduce((s,it)=>s+mn(it),0);
      if(!nos)body+=`<div class="lp">${E(lpLab(x,a))}${lt?`<small>⏱ ${lt} min</small>`:""}</div>`;
      // 📽 the path's class slides (EL_SLIDES: the final product decks, LS1 grammar slides; Roger, 1 Dec 2026: "assegura't que es pot accedir
      // al class mode"): opens over the class tab, like 📽 Presentations on the dashboard; the students stay where they are
      (window.EL_SLIDES||[]).filter(z=>z.a===a.id).forEach(z=>{body+=`<button class="crt sl" data-sl="${E(z.href)}" title="Show it on the projector, over this tab (✕ Close comes back; the students stay where they are)">📽 ${E(z.title)}</button>`});
      g.its.forEach(it=>{const p=it.slice(it.indexOf("#")+1),n=its.push({ls:x,it,a,p})-1,m=mn(it),gm=isGame(p),now=!gm&&hereIs(a,p);tot+=m;
        const hw=live&&p&&!gm&&hwNext(x,D,it);
        const cr=readingOf(a.path,p)?`<button class="crt" data-c="${n}" title="${(window.elIsGrammar?elIsGrammar(p):p==="grammar")?"Explain this grammar and work it out with the whole class on the projector: every level at once, sentence by sentence":"Work through this reading with the whole class on the projector: every level at once, question by question"} (the class goes to this step first)">🙌 Work it out together</button>`:"";
        const btn=`<button class="it ${now?"now":""}" data-i="${n}" title="${gm?"Open the game board here (🎓 Back to class mode brings you back)":"Go there: "+E(C.gname)+" follows"}">${m?`<span class="m">${m} min</span>`:""}<span>${E(nos?lpLab(x,a):itName(a,p))}${hw?'<i class="hwb" title="Homework for next class">🏠</i>':""}</span><span class="go ${now||gm?"":"gt"}">${now?"● now":gm?"▶ Play":"Go →"}</span></button>`;
        if(!live||gm){body+=btn+cr;return}
        nTab++;const on=EN.has(it),nd=nextDay(D);
        body+=`<div class="row"><button class="en ${now?"me":on?"on":""}" data-en="${n}" aria-pressed="${now||on}" title="${now?"Your tab: students are always here":on?"Students can work on this step now · click to close it":"Let students work on this step too (they can move between the 🔓 steps)"}">🔓</button>${btn}<button class="mo ${MO===it?"on":""}" data-mo="${n}" title="Homework or next class">⋯</button></div>`;
        if(MO===it)body+=`<div class="acts">${p?`<button data-hw="${n}" class="${hw?"on":""}" title="${hw?"It is homework for "+E(dLab(hw[1].by))+" · click to take it off":"Students do it at home for the next class"}">🏠 ${hw?"Homework ✓":"Homework"}</button>`:""}${nd?`<button data-nx="${n}" title="It moves to the next class on your Time plan">⏭ Next class · ${E(dLab(nd))}</button>`:""}</div>`;body+=cr})})});
  const len=+((window.EL_TIMETABLE||{}).len)||60,tabs=its.filter(z=>z.a&&!isGame(z.p)),allOn=tabs.length>0&&tabs.every(z=>EN.has(z.it)||hereIs(z.a,z.p)),nOn=tabs.filter(z=>EN.has(z.it)&&!hereIs(z.a,z.p)).length;
  box.innerHTML=`<div class="hd"><b>📋 ${live?"Today":"Next class"} · ${E(dLab(D))}</b><small>${E(C.gname)}</small><button class="x" data-x="1" title="Hide (📋 Today on the class mode bar shows it again)">✕</button></div>`+tbBar()
    +`<button class="pr" data-pr="1" title="${its.some(x=>x.a)?"This class on paper, for students without a Chromebook: its tabs and games, per level, with an answer key":"Nothing to print on the plan: prints the tab the class is on, per level, with an answer key"}">🖨 Print session</button>`
    +`<div class="tools">${live&&nTab>1?`<button data-all="1" class="${allOn?"on":""}" title="${allOn?"Back to one step: students follow your tab":"Students can move between all of today's steps"}">🔓 ${allOn?"Only mine":"Open all"}</button>`:""}<button data-agd="1" title="Show today's plan on the projector: what we are going to do in this class">📋 Today's plan</button><button data-wu="1" title="A quick whole-class game with the words and grammar of today’s learning path (hangman, word order…): you tap what the students call out">🔥 Warm-up</button><button data-add="1" title="Put another step on today's class: it opens and students can do it">➕ Add a step</button></div>`
    +(live&&nOn?`<p class="hint">🔓 Students can move between ${nOn+1} steps.</p>`:"")+msg()
    +(tot?`<p class="tot ${tot>len?"over":""}">⏱ ${tot} of ${len} min planned</p>`:"")
    +(body||`<p class="msg">Nothing on the agenda${live?" today":""} for ${E(C.gname)}. Plan it in the dashboard's Time plan, or ➕ add a step.</p>`)
    +ffxBox();
  box._its=its}
// ⚡ For fast finishers, under the day's steps: the activities Roger picked for this class day (✕ takes one off), ＋ to add one, and the
// default list that follows them on the students' ⚡ I've finished card
function ffxBox(){const zs=ffxItems(D);box._ffx=zs;
  return `<div class="ffx"><div class="ffh">⚡ For fast finishers<small>when a student presses ⚡ I've finished</small></div>`
    +(zs.length?zs.map((z,i)=>`<div class="ffi"><span><b>${i+1}</b> ${E(lpShort(z.x,z.a))} · ${E(itName(z.a,z.p))}</span><button type="button" data-ffr="${i}" title="Take it off the fast finishers' list">✕</button></div>`).join("")
      :`<p class="ffn">No extra activities yet: fast finishers go straight to the list below.</p>`)
    +`<button type="button" class="ffa" data-ffa="1" title="Pick any tab of the course's learning paths: fast finishers do it first, after today's class work">＋ Add an activity for fast finishers</button>`
    +`<p class="ffd">Then, as always: ✅ their pending tasks · 📖 the book · 🔁 Learn from your mistakes · 🧠 Flashcards · 🎲 Games (once nothing is pending)</p></div>`}
// ＋ Add an activity for fast finishers: every learning path tab of the course's LSs (the latest LS first)
function drawFfAdd(){const on=new Set(ffxItems(D).map(z=>z.it)),its=[];let body="";const many=L.length>1;
  [...L].reverse().forEach(x=>{const as=(window.EL_CATALOG||[]).filter(a=>a.ls===x.ls.id&&secs(a).length&&!a.checkpoint&&!a.optional&&!/\/book\.html$/.test(a.path||""));if(!as.length)return;
    if(many)body+=`<div class="lp">${E(x.ls.title.replace(/^\dESO · /,""))}</div>`;
    as.forEach(a=>{body+=`<details ${hereIs(a,"")?"open":""}><summary>${E(lpLab(x,a))}</summary><div class="chips">`
      +secs(a).filter(([p])=>!isGame(p)).map(([p,nm])=>{const it=a.id+"#"+p;if(on.has(it))return `<span class="chip done" title="Already on the fast finishers' list">✓ ${E(nm)}</span>`;
        const n=its.push({x,a,p,it})-1;return `<button class="chip" data-ffp="${n}" title="Add it to the fast finishers' list">${E(nm)}</button>`}).join("")+`</div></details>`})});
  box.innerHTML=`<div class="hd"><b>⚡ For fast finishers · ${E(dLab(D))}</b><button class="x" data-x="1" title="Hide">✕</button></div><button class="back" data-back="1">‹ Back to today</button>`+msg()
    +`<p class="msg" style="margin-top:0">Students who finish today's class work do these first, in this order. They are not class work: never To do, homework or marked.</p>`+(body||`<p class="msg">No learning paths found.</p>`);
  box._ffp=its}
// add one to the day's list (opened for the group when it is today, so the answers save), or take one off
function ffxAdd(y,b){if(!y)return;const d=D,live=d===today();return busy(b,async()=>{
  if(live)await ensureOpen(y.x,y.a,y.p);
  await agWrite(y.x,ag=>{const f=ag.ffx=ag.ffx||{},a=f[d]=f[d]||[];if(a.includes(y.it))return false;a.push(y.it)});
  FFA=false;say("⚡ "+lpShort(y.x,y.a)+" · "+itName(y.a,y.p)+" is for fast finishers"+(live?" today":" on "+dLab(d)))})}
function ffxRm(z,b){if(!z)return;const d=D;return busy(b,async()=>{
  await agWrite(z.x,ag=>{const a=(ag.ffx||{})[d];if(!a||!a.includes(z.it))return false;a.splice(a.indexOf(z.it),1)});
  say("⚡ "+itName(z.a,z.p)+" is no longer for fast finishers")})}
// ➕ Add a step: every learning path with tabs of the course's LSs (the latest LS first), the tabs not on today yet
function drawAdd(){const t=today(),on=new Set(todayItems().map(z=>z.it)),its=[];let body="";const many=L.length>1;
  [...L].reverse().forEach(x=>{const as=(window.EL_CATALOG||[]).filter(a=>a.ls===x.ls.id&&secs(a).length&&!a.checkpoint&&!a.optional);if(!as.length)return;
    if(many)body+=`<div class="lp">${E(x.ls.title.replace(/^\dESO · /,""))}</div>`;
    // 🎬 the unit's shadowing video with the whole class (Roger, 13 Nov 2026: "the shadowing of the unit should be on the menu to add steps
    // during class mode"): goes on today's class like the Time plan's 🎬 Shadowing (the note SHD) and plays at once
    if(x.ls.shadowing){const tday=((x.ag.days||{})[t]||[]).includes(SHD),n=its.push({x,shd:true})-1;
      body+=`<div class="chips sh"><button class="chip shd" data-ad="${n}" title="${tday?"Already on today: play it now":"Add it to today's class and play the video now"}">🎬 Shadowing · whole class${tday?" ✓":""} <span>▶</span></button></div>`}
    // 📚 Study time (Roger, 29 Nov 2026): goes on today's class like the Time plan's 📚 Study time and takes the students there at once
    {const td=(x.ag.days||{})[t]||[];body+=`<div class="chips std">`+STUDY.map(([k,nm])=>{const n=its.push({x,std:k})-1,on=td.includes(stdIt(k));
      return `<button class="chip std" data-ad="${n}" title="${on?"Already on today: take the students there now":"Add it to today's class and take the students there now"}">📚 ${E(nm)}${on?" ✓":""}</button>`}).join("")+`</div>`}
    as.forEach(a=>{const shut=window.elLpOpen&&!elLpOpen(a,x.info,C.g,true),here=hereIs(a,"");
      body+=`<details ${here?"open":""}><summary>${E(lpLab(x,a))}${shut?" <small>· not opened yet</small>":""}</summary><div class="chips">`
        +secs(a).map(([p,nm])=>{const it=a.id+"#"+p;if(on.has(it))return `<span class="chip done" title="Already on today">✓ ${E(nm)}</span>`;
          const n=its.push({x,a,p,it})-1;return `<button class="chip" data-ad="${n}" title="Add it to today's class">${E(nm)}</button>`}).join("")+`</div></details>`})});
  box.innerHTML=`<div class="hd"><b>➕ Add a step</b><button class="x" data-x="1" title="Hide">✕</button></div><button class="back" data-back="1">‹ Back to today</button>`+msg()
    +`<p class="msg" style="margin-top:0">It goes on today's class on the Time plan, opens for ${E(C.gname)} and students can do it (🔓).</p>`+(body||`<p class="msg">No learning paths found.</p>`);
  box._add=its}
function click(e){const b=e.target.closest("button");if(!b||!box)return;if(b.dataset.x)return close();if(b.dataset.agd)return agendaOpen();if(b.dataset.map)return mapOpen();if(b.dataset.rep)return repSet(!repIs()).then(draw);if(b.dataset.self)return selfSet(!selfIs()).then(draw);if(b.dataset.std)return studySet(null).then(draw);if(b.dataset.mx){const x=todayLs()[0]||(L&&L.length?L[L.length-1]:null);if(x)return addStep({x,std:"mistakes"},b);return studySet("mistakes").then(()=>{say("📚 Study time: students are going to 🔁 Learn from your mistakes");draw()})}if(b.dataset.fcs){location.href=new URL("lab/practice.html#deck",C.root).href;return}if(b.dataset.tb){TB=b.dataset.tb;ADD=false;FFA=false;MO=null;return draw()}if(b.dataset.wu)return warmOpen();
  if(b.dataset.ex){location.href=new URL(b.dataset.ex,C.root).href;return}
  if(b.dataset.pr){let its=(box._its||[]).filter(x=>x.a).map(x=>x.it);if(!its.length)its=hereTab();   // 🖨 always there (Roger, 23 Nov 2026)
    if(!its.length)return say("Open a learning path tab first: 🖨 Print session prints the tab the class is on when today's plan has none.",true),draw();
    window.open(new URL(elPrintDay(its,C.gname,dLab(D)),C.root).href,"_blank","noopener");return}
  // ✅ Correct together (Roger, 12 Nov 2026): the reading's correction over this tab (shared/correct/open.js); nothing moves for the students
  if(b.dataset.sl)return slOpen(b.dataset.sl);
  if(b.dataset.c!=null){const y=(box._its||[])[+b.dataset.c];if(y&&readingOf(y.a.path,y.p))crGo(y,b);return}
  if(b.dataset.add){ADD=true;MO=null;return draw()}
  if(b.dataset.ffa){FFA=true;MO=null;return draw()}
  if(b.dataset.ffp)return ffxAdd((box._ffp||[])[+b.dataset.ffp],b);
  if(b.dataset.ffr)return ffxRm((box._ffx||[])[+b.dataset.ffr],b);
  if(b.dataset.back){ADD=false;FFA=false;return draw()}
  if(b.dataset.ad)return addStep((box._add||[])[+b.dataset.ad],b);
  if(b.dataset.all){const tabs=(box._its||[]).filter(z=>z.a&&!isGame(z.p)),all=tabs.every(z=>EN.has(z.it)||hereIs(z.a,z.p));tabs.forEach(z=>all?EN.delete(z.it):EN.add(z.it));enSave();return draw()}
  const z=(box._its||[])[+(b.dataset.i||b.dataset.en||b.dataset.mo||b.dataset.hw||b.dataset.nx)];if(!z)return;
  if(b.dataset.en){if(b.classList.contains("me"))return;EN.has(z.it)?EN.delete(z.it):EN.add(z.it);enSave();return draw()}
  if(b.dataset.mo){MO=MO===z.it?null:z.it;return draw()}
  if(b.dataset.hw)return setHw(z,b);
  if(b.dataset.nx)return toNext(z,b);
  const x=z;
  if(x.it===SHD)return play(new URL(x.ls.ls.shadowing,C.root).href);
  if(stdK(x.it)){const k=stdK(x.it);return studySet(studyIs()===k?null:k).then(draw)}
  // the game opens in this class tab (Roger, 9 Nov 2026: "when we play a game I should be able to go to the class mode where I came
  // from"): the board's 🎓 Back to class mode brings the tab back to this page and tab, still in class mode (lab/game/host.js)
  // 🕵️ Code Breakers (Roger, 12 Nov 2026), "game:cb-<lp>": its own board, the same way back to the class
  // (an old item: since 18 Nov 2026 it opens the LS grammar game like the others; 🕵️ is the switch beside Start there, PR #687)
  if(/^game:cb-/.test(x.p)){const id=x.p.slice(8)+"-grammar";location.href=new URL("lab/game/host.html?deck="+encodeURIComponent(id)+lsgQ(id)+"&g="+encodeURIComponent(C.g)+"&from="+encodeURIComponent(location.pathname),C.root).href;return}
  if(isGame(x.p)){location.href=new URL("lab/game/host.html?deck="+encodeURIComponent(x.p.slice(5))+lsgQ(x.p.slice(5))+"&g="+encodeURIComponent(C.g)+"&from="+encodeURIComponent(location.pathname),C.root).href;return}
  go(x,b)}
const busy=async(b,f)=>{b.disabled=true;try{await f()}catch(err){console.warn("class mode",err);say("✗ Not saved: "+(err.code||err.message||err),true)}b.disabled=false;draw()};
// ➕ on today's agenda (taken off a later day where it was planned), open for the group, 🔓 for the students
function addStep(y,b){if(!y)return;const t=today();
  if(y.std){const it=stdIt(y.std);return busy(b,async()=>{
    await agWrite(y.x,ag=>{if((ag.days[t]||[]).includes(it))return false;addIt(ag,t,it)});
    await studySet(y.std);ADD=false;say("📚 Study time: students are going to "+it.slice(STD.length))})}
  if(y.shd){const src=new URL(y.x.ls.shadowing,C.root).href;return busy(b,async()=>{
    await agWrite(y.x,ag=>{if((ag.days[t]||[]).includes(SHD))return false;addIt(ag,t,SHD)});
    ADD=false;say("🎬 Shadowing is on today's class");play(src)})}
  return busy(b,async()=>{await ensureOpen(y.x,y.a,y.p);
  await agWrite(y.x,ag=>{Object.keys(ag.days).forEach(d=>{if(d>t)rmIt(ag,d,y.it)});addIt(ag,t,y.it)});
  EN.add(y.it);enSave();ADD=false;say("➕ "+lpShort(y.x,y.a)+" · "+itName(y.a,y.p)+" is on today: students can do it (🔓)")})}
// ＋ a tab of the page on the class tab that isn't on today's plan (Roger, 4 Dec 2026, 4ESO A in class: "I should be able to add it here"):
// a click on it puts it on today's class exactly as ➕ Add a step does (opened for the group, taken off a later day, 🔓 for the students)
export async function addTab(p){await init();const t=today(),a=(window.EL_CATALOG||[]).find(y=>hereIs(y,"")&&secs(y).some(z=>z[0]===p));if(!a)return false;
  const x=L.find(z=>z.ls.id===a.ls);if(!x)return false;const it=a.id+"#"+p;if(todayItems().some(z=>z.it===it))return true;
  const b={disabled:false};await addStep({x,a,p,it},b);return todayItems().some(z=>z.it===it)}
// 🏠 homework for the next class, or taken off again
function setHw(z,b){const x=z.ls,cur=hwNext(x,D,z.it);return busy(b,async()=>{
  if(cur){await hwWrite(x,{[cur[0]]:null});say("🏠 "+itName(z.a,z.p)+" is no longer homework");return}
  const h=hwNew(x,{x,a:z.a,p:z.p},D);if(!h.by)throw new Error("no later class in the timetable");
  await hwWrite(x,{["h"+Date.now().toString(36)]:h});say("🏠 "+itName(z.a,z.p)+": homework for "+dLab(h.by))})}
// ⏭ to the next class day on the agenda (its homework for next class goes: it is done in class)
function toNext(z,b){const x=z.ls,nd=nextDay(D);if(!nd)return;return busy(b,async()=>{
  await agWrite(x,ag=>{if(!(ag.days[D]||[]).includes(z.it))return false;mvIt(ag,D,nd,z.it)});
  const h=z.p&&hwNext(x,D,z.it);if(h)await hwWrite(x,{[h[0]]:null});
  EN.delete(z.it);enSave();MO=null;say("⏭ "+stepName({x,a:z.a,p:z.p})+" moved to "+dLab(nd))})}
// to a tab or a learning path: opened first if it is still locked for the group (as Start class mode on the dashboard does), then the class
// tab goes there (same page: only the tab changes) and cmTeacher sends it to the students
async function go(x,b){const a=x.a,p=x.p||"";b.disabled=true;
  if(studyIs())await studySet(null);   // 📚 a step of the class ends study time: the students follow the class tab again
  else await selfSet(false);   // 🧑‍🎓 and self study too (3 Dec 2026), written even when this tab lost track of it: the students follow the step
  try{await ensureOpen(x.ls,a,p)}
  catch(err){b.disabled=false;const m=document.createElement("p");m.className="msg err";m.textContent="✗ Could not open it for "+C.gname+": "+(err.code||err.message||err);b.after(m);return}
  // docked, it stays (the class tab has no menu to show in its place, el-catalog.js) and its "now" mark moves; floating, it closes
  if(box&&box.classList.contains("dock"))b.disabled=false;else close();
  const u=new URL(a.path,C.root);
  if(u.pathname===location.pathname){const t=p&&[...document.querySelectorAll(".tab[data-panel]")].find(z=>z.dataset.panel===p);if(t)t.click();else if(!p)window.scrollTo(0,0);return}
  location.href=u.href+(p?"#"+encodeURIComponent(p):"")}
// the video plays over the page with ⛶ Full screen that keeps the list of who left on top (elPlayVideo in el-catalog.js; Roger, 9 Nov 2026)
function play(src){if(window.elPlayVideo){vid=window.elPlayVideo(src);return}if(vid)vid.remove();vid=document.createElement("div");vid.id="el-cmvid";
  vid.innerHTML='<video controls autoplay playsinline></video><button type="button">✕ Close the video</button>';vid.querySelector("video").src=src;
  vid.querySelector("button").onclick=()=>{vid.remove();vid=null};document.body.append(vid)}
// the "now" mark follows the class tab (a tab clicked on the page)
// 🔥 the warm-up game over the class tab (el-warmup.js); also when class mode starts (el-cloud.js cmTeacher)
// ✅ then its last slide, Finish all your activities, tells every student's screen to show their own list (remind); a class with no warm-up game
// gets only that slide when class mode starts (Roger, 21 Nov 2026)
export async function warmOpen(auto){if(!C)return;try{await init()}catch(e){}const w=warmDecks(),only=auto&&!w.decks.length?"rem":"";
  const m=await import(new URL("shared/js/el-warmup.js?v=20261128",C.root).href);return m.open(Object.assign({root:C.root,g:C.g,gname:C.gname,s:C.s,onRemind:remind,onRace:voyC()?mapOpen:null,only},w))}
// live/{group}.go.rem = {s: this class mode, at}: each student in this class mode sees ✅ Finish all your activities once (el-cloud.js
// cmRemind). One write per class; Stop clears it with the rest of go.
export function remind(){if(!C||!C.s)return Promise.resolve();return C.setDoc(C.doc(C.db,"live",C.g),{go:{rem:{s:C.s,at:Date.now()}}},{merge:true})}
// ⛵ Show the class map (Roger, 21 Nov 2026: "In class mode I want to be able to show this to students, when I show it on the panel, they
// see look at the panel"): the class map of the dashboard's group page, full screen over the class tab (the projector), with 🧭 Class steps
// (the % of students who did each step and place; no tap for names here). It is the dashboard's copy in this browser (teacher.html vyMap,
// localStorage el_vymap_<group>, kept each time the group page is drawn): no reads. While it shows, live/{group}.go.look = {s, at} and every
// student's screen in this class mode says 👀 Look at the screen (el-cloud.js cmLook); ✕ Close (or Esc) takes it off. Stop clears it with go.
// 📄 Show draft reports (Roger, 23 Nov 2026: "I will show them the draft in class, I will need a button saying show draft"; "not before"): the
// term reports (today.html#report) are hidden from students until the teacher presses this in class mode. On: live/{group}.go.report = {s, at},
// and every student in this class mode is taken to their own report (el-cloud.js cmReport; the Firestore rules let them read it only then).
// ✕ Hide the draft reports (or ⏹ Stop) takes it off and class mode brings them back. One write each way.
// The button is gone from the class tab (Roger, 29 Nov 2026: "I dont need this"): 📣 Show them the draft on 📄 Term reports does the job.
// repSet stays so ⏹ Stop still clears a go.report left from before.
const REP_K="el_cm_rep",repIs=()=>{try{return !!C&&!!C.s&&sessionStorage.getItem(REP_K)===String(C.s)}catch(e){return false}};
const repBtn=()=>`<button class="shmap shrep${repIs()?" on":""}" data-rep="1" title="${repIs()?"Students go back to the class":"Every student in class mode sees their own draft term report (nobody else's)"}">${repIs()?"✕ Hide the draft reports":"📄 Show draft reports"}</button>`;
function repSet(on){if(!C||!C.s)return Promise.resolve();try{if(on)sessionStorage.setItem(REP_K,String(C.s));else sessionStorage.removeItem(REP_K)}catch(e){}
  // the report the dashboard's 📄 Term reports page showed last (Term 1, 2, 3 or the year: teacher.html, localStorage el_rep_term)
  let k="t1";try{const v=localStorage.getItem("el_rep_term");if(/^(t[123]|y)$/.test(v||""))k=v}catch(e){}
  return C.setDoc(C.doc(C.db,"live",C.g),{go:{report:on?{s:C.s,at:Date.now(),term:k}:null}},{merge:true}).catch(e=>console.warn("draft reports",e))}
// 🧑‍🎓 Self study (Roger, 24 Nov 2026: "in class mode I want to have the option of self study to work on whatever they need to"): on,
// live/{group}.go.self = {s, at}: every student in this class mode is let go to work on their own (el-cloud.js cmSelf: free on the site,
// a bar with ✅ My pending tasks, 📖 the book and 🎲 Games, the To do card opened once). ✕ End self study (or ⏹ Stop) takes it off and class
// mode brings them back to this tab's step. One write each way.
const SELF_K="el_cm_self",selfIs=()=>{try{return !!C&&!!C.s&&sessionStorage.getItem(SELF_K)===String(C.s)}catch(e){return false}};
const selfBtn=()=>`<button class="shmap shself${selfIs()?" on":""}" data-self="1" title="${selfIs()?"Students come back to the class step":"Every student works on their own: pending tasks first, then the book and games"}">${selfIs()?"✕ End self study":"🧑‍🎓 Self study"}</button>`;
function selfSet(on){if(!C||!C.s)return Promise.resolve();try{if(on)sessionStorage.setItem(SELF_K,String(C.s));else sessionStorage.removeItem(SELF_K)}catch(e){}
  const w={self:on?{s:C.s,at:Date.now()}:null};if(on&&studyIs()){w.study=null;try{sessionStorage.removeItem(STUDY_K)}catch(e){}}
  return C.setDoc(C.doc(C.db,"live",C.g),{go:w},{merge:true}).catch(e=>console.warn("self study",e))}
// 📚 Study time (Roger, 29 Nov 2026: "I want to be able to set study time any of the options of the pictures so that when we are in classmode
// sudents are pulled up there"): a 📚 Study time item of 📋 Today (from the Time plan, or ➕ Add a step) writes live/{group}.go.study =
// {s, at, k} (k: mistakes, practice, flash or mock) and every student in this class mode is taken to that page and kept there (el-cloud.js
// cmStudy). The same item again, ✕ End study time, a step of 📋 Today, 🧑‍🎓 Self study or ⏹ Stop takes it off, and class mode brings them
// back to this tab's step. One write each way. Kept in this browser tab as "<class mode start>|<k>" (sessionStorage el_cm_study).
const STUDY_K="el_cm_study",studyIs=()=>{try{const v=String(sessionStorage.getItem(STUDY_K)||""),i=v.indexOf("|");return !!C&&!!C.s&&i>0&&v.slice(0,i)===String(C.s)?v.slice(i+1):""}catch(e){return ""}};
// 🧠 Send flashcard sets (Roger, 30 Nov 2026: "and will i have acces from class mode?"): opens the teacher's 🧠 Flashcards (All levels) in
// this class tab, where the sets he ticks have 📣 Make <group> study them (el-flashdeck.js, lab/practice.html fdPush). Not on that page itself.
const fcBtn=()=>/\/lab\/practice\.html$/.test(location.pathname)&&location.hash==="#deck"?"":`<button class="shmap shfc" data-fcs="1" title="Open 🧠 Flashcards on All levels in this tab: tick sets and press 📣 Make ${E(C&&C.gname||"the class")} study them">🧠 Send flashcard sets</button>`;
// 🔁 Learn from your mistakes in one click (Roger, 4 Dec 2026: "I want to be able to send my student to learn from my mistakes during class
// mode"): the same 📚 Study time as the Time plan's item or ➕ Add a step › 📚 Learn from your mistakes (it goes on today's class and every
// student in this class mode is taken to today.html#mistakes and kept there); hidden while a study time is on (✕ End study time shows then).
const mxBtn=()=>studyIs()?"":`<button class="shmap shmx" data-mx="1" title="Take every student of ${E(C&&C.gname||"the class")} to 🔁 Learn from your mistakes (they stay there until you press ✕ End study time)">🔁 Send them to Learn from your mistakes</button>`;
const stdBtn=()=>{const k=studyIs();return k?`<button class="shmap shstd on" data-std="1" title="Students come back to the class step">✕ End study time · ${E(stdIt(k).slice(STD.length))}</button>`:""};
function studySet(k){if(!C||!C.s)return Promise.resolve();try{if(k)sessionStorage.setItem(STUDY_K,C.s+"|"+k);else sessionStorage.removeItem(STUDY_K)}catch(e){}
  const w={study:k?{s:C.s,at:Date.now(),k}:null};if(k&&selfIs()){w.self=null;try{sessionStorage.removeItem(SELF_K)}catch(e){}}
  return C.setDoc(C.doc(C.db,"live",C.g),{go:w},{merge:true}).catch(e=>console.warn("study time",e))}
let mapBox=null;
const mapCopy=()=>{try{const x=JSON.parse(localStorage.getItem("el_vymap_"+C.g)||"null");return x&&x.V&&x.V.beds?x:null}catch(e){return null}};
const lookSet=on=>C&&C.s?C.setDoc(C.doc(C.db,"live",C.g),{go:{look:on?{s:C.s,at:Date.now()}:null}},{merge:true}).catch(e=>console.warn("look at the screen",e)):null;
// The map box fills the screen under the header and the map and 🧭 Class steps each scroll inside it (Roger, 23 Nov 2026: "aqui no puc fer
// scroll down": .vymap was not part of the flex column, so both grew to their full height past the bottom of the screen).
// o.fin (from the warm-up games, Roger 21 Nov 2026): the header also says "Finish all your activities!" and the button starts the class.
export async function mapOpen(o){o=o||{};if(!C||mapBox)return;const x=mapCopy();
  if(!x&&o.fin)return agendaOpen();
  if(!x){const t=`Open ${E(C.gname)}'s page on the dashboard once first: the map comes from there.`,m=box&&box.querySelector(".shmap");
    if(m)m.insertAdjacentHTML("afterend",`<p class="msg err">${t}</p>`);
    else{const d=document.createElement("div");d.style.cssText="position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147482700;background:#7f1d1d;color:#fff;padding:10px 18px;border-radius:12px;font:700 16px system-ui,sans-serif";d.textContent=t.replace(/&#?\w+;/g,"'");document.body.append(d);setTimeout(()=>d.remove(),6000)}
    return}
  await load("shared/js/el-voyage.js",()=>!!window.elVoyage);if(!window.elVoyage)return;
  if(!document.getElementById("el-cmmap-css")){const st=document.createElement("style");st.id="el-cmmap-css";st.textContent=`
#el-cmmap{position:fixed;inset:0;z-index:2147482600;background:#fbf6ea;display:flex;flex-direction:column;padding:10px 14px 12px;font:16px system-ui,sans-serif}
#el-cmmap .hd{display:flex;align-items:center;gap:12px;margin:0 0 8px}#el-cmmap .hd b{font:700 22px Georgia,serif;color:#4a2f0e}#el-cmmap .hd .fin{font:800 20px system-ui,sans-serif;color:#166534;background:#dcfce7;border-radius:999px;padding:4px 14px}#el-cmmap .hd small{color:#8a5a1f;font-weight:600}
#el-cmmap .hd button{margin-left:auto;padding:7px 16px;border:0;border-radius:999px;background:#4338ca;color:#fff;font:800 15px system-ui,sans-serif;cursor:pointer}
#el-cmmap .vymap{flex:1;min-height:0;display:flex;flex-direction:column}#el-cmmap .vy{margin:0;flex:1;min-height:0;display:flex;flex-direction:column}#el-cmmap .vy-row{height:auto;flex:1;min-height:0}#el-cmmap .vy-go,#el-cmmap .vy-down{display:none}
#el-cmmap .vy-steps{width:min(400px,30vw)}#el-cmmap .vy-steps li.s a{font-size:15px}#el-cmmap .vy-steps .pc{font-size:14px;min-width:52px}#el-cmmap .vy-steps .pt{font-size:15px}`;document.head.append(st)}
  const V=Object.assign({},x.V,{later:new Set(x.V.later||[]),view:"cm:"+C.g,quiet:()=>false});
  const at=new Date(x.at||Date.now()),hm=at.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}),day=at.toDateString()===new Date().toDateString()?hm:dLab(at.toLocaleDateString("en-CA"))+" "+hm;
  mapBox=document.createElement("div");mapBox.id="el-cmmap";
  mapBox.innerHTML=`<div class="hd"><b>⛵ ${E(x.gname||C.gname)}</b>${o.fin?`<span class="fin">✅ Finish all your activities! Every one moves you forward in the race.</span>`:""}<small>· numbers from the dashboard, ${E(day)}</small><button data-close="1">${o.fin?"📋 Today's plan ›":"✕ Close"}</button></div><div class="vymap">${elVoyage.html(V)}</div>`;
  document.body.append(mapBox);mapBox.querySelector("[data-close]").onclick=o.fin?()=>{mapClose();agendaOpen()}:mapClose;addEventListener("keydown",mapKey);addEventListener("pagehide",mapClose,{once:true});
  elVoyage.wire(mapBox.querySelector(".vymap"),V);lookSet(true)}
function mapKey(e){if(e.key==="Escape")mapClose()}
export function mapClose(){if(!mapBox)return;mapBox.remove();mapBox=null;removeEventListener("keydown",mapKey);removeEventListener("pagehide",mapClose);try{window.elVoyage&&elVoyage.SND.stopBg()}catch(e){}lookSet(false)}
// 📋 Today's plan (Roger, 8 Dec 2026: "always at the begining of the class, after we do the saying and the games, I want to explain the
// agenda"): after the warm-up games and ⛵ the race map, its 📋 Today's plan › button (and 📋 Today's plan in 📋 Today, any time) shows on the
// projector, big, what the class is going to do: today's steps of the Time plan in their order (the learning paths' tabs, 🎬 Shadowing,
// 📚 Study time, the closing game), with their minutes when the Time plan has them. Students' screens say 👀 Look at the screen while it
// shows (go.look, as for the map); ▶ Start the class (or Esc) closes it. Nothing is written but go.look; no reads.
let agdBox=null;
function agendaRows(){const t=today(),rows=[];
  (L||[]).forEach(x=>runs(x.ag,t).forEach(g=>g.its.forEach(it=>{it=String(it);if(it==="self"||it==="exam")return;const m=+((x.ag.min||{})[t+"|"+it])||0;
    if(/^note:/.test(it)){rows.push({n:it.slice(5),m});return}
    const i=it.indexOf("#");if(i<0)return;const a=byId(it.slice(0,i)),p=it.slice(i+1);if(!a)return;
    rows.push({n:isGame(p)?itName(a,p):p?lpLab(x,a)+" · "+itName(a,p):lpLab(x,a),m,game:isGame(p)})})));
  if((L||[]).some(x=>x.ag.exam===t))rows.unshift({n:"📝 The exam",m:0});
  return rows.filter(r=>!r.game).concat(rows.filter(r=>r.game))}
export async function agendaOpen(){if(!C||agdBox)return;try{await init()}catch(e){}
  if(!document.getElementById("el-cmagd-css")){const st=document.createElement("style");st.id="el-cmagd-css";st.textContent=`
#el-cmagd{position:fixed;inset:0;z-index:2147482600;background:#fbf6ea;display:flex;flex-direction:column;align-items:center;padding:3vh 4vw;font:16px system-ui,sans-serif;color:#2b1d0e;overflow:auto}
#el-cmagd .hd{display:flex;align-items:center;gap:14px;width:min(1100px,100%);margin:0 0 2vh}#el-cmagd h2{margin:0;font:700 clamp(26px,2.2vw + 10px,46px) Georgia,serif;color:#4a2f0e}#el-cmagd .hd small{color:#8a5a1f;font-weight:700;font-size:clamp(14px,.6vw + 9px,20px)}
#el-cmagd .hd button{margin-left:auto;padding:9px 20px;border:0;border-radius:999px;background:#4338ca;color:#fff;font:800 17px system-ui,sans-serif;cursor:pointer;flex:none}
#el-cmagd ol{list-style:none;margin:0;padding:0;width:min(1100px,100%);counter-reset:agd}#el-cmagd li{counter-increment:agd;display:flex;align-items:center;gap:.7em;background:#fff;border:2px solid #ead9b6;border-radius:16px;padding:.5em .8em;margin:0 0 1.4vh;font:600 clamp(18px,1.3vw + 8px,34px)/1.25 system-ui,sans-serif}
#el-cmagd li::before{content:counter(agd);flex:none;width:1.7em;height:1.7em;border-radius:50%;background:#4a2f0e;color:#fff;display:grid;place-items:center;font-weight:800;font-size:.85em}
#el-cmagd li.done{opacity:.6}#el-cmagd li.done::before{content:"✓";background:#15803d}#el-cmagd li .m{margin-left:auto;flex:none;font-size:.7em;font-weight:700;color:#8a5a1f;background:#fbf0d9;border-radius:999px;padding:.15em .7em}
#el-cmagd .none{font:600 22px system-ui,sans-serif;color:#8a5a1f}`;document.head.append(st)}
  const rows=agendaRows();
  agdBox=document.createElement("div");agdBox.id="el-cmagd";
  agdBox.innerHTML=`<div class="hd"><h2>📋 Today's plan</h2><small>${E(C.gname)} · ${E(dLab(today()))}</small><button data-go="1">▶ Start the class</button></div>`
    +`<ol><li class="done">💬 The saying and 🔥 the warm-up games</li>${rows.map(r=>`<li>${E(r.n)}${r.m?`<span class="m">${r.m} min</span>`:""}</li>`).join("")}</ol>`
    +(rows.length?"":`<p class="none">Nothing else on the Time plan for today.</p>`);
  document.body.append(agdBox);agdBox.querySelector("[data-go]").onclick=agendaClose;addEventListener("keydown",agdKey);addEventListener("pagehide",agendaClose,{once:true});lookSet(true)}
function agdKey(e){if(e.key==="Escape")agendaClose()}
export function agendaClose(){if(!agdBox)return;agdBox.remove();agdBox=null;removeEventListener("keydown",agdKey);removeEventListener("pagehide",agendaClose);lookSet(false)}
export function refresh(){if(box&&L)draw()}

// ⏹ The end of the class: each of today's steps ✔ Finished, ⏭ Next class or 🏠 Homework (Roger, 12 Nov 2026: "When I finish the class mode, a
// window should pop up and let me say the SLP FINISHED and the ones to continue next class"). Resolves "saved", "skipped" (ended without
// saving) or "back" (back to the class, only when canBack). Nothing for today: "none" at once.
// After the bell (Roger, 30 Nov 2026: "when I finished the 4A game it was already 9:30 and couldn't finish the class … be able to finish the
// class and set what we did"): o = {day, later} from the dashboard (✔ Finish the class on Home and on the Time plan, and 🏁 End the class
// at the end of a game, which goes there): the same window for that class day, with class mode already over. 📈 Class performance and its
// emails only for a class finished the same day ("today's class"); students in it = beats since that class's start by the timetable.
export async function wrapUp(canBack,o){o=o||{};try{await init();L=await agendas()}catch(e){return "none"}
  const t=o.day||today(),isT=t===today(),rows=todayItems(t);if(!rows.length)return "none";
  const ctx=C.s?C:Object.assign({},C,{s:(window.elClassStart&&elClassStart(C.g,t))||Date.now()-60*60e3});
  if(!document.getElementById("el-cmag-css")){const st=document.createElement("style");st.id="el-cmag-css";st.textContent=CSS;document.head.append(st)}
  const nd=nextDay(t),ch=rows.map(z=>z.p&&!isGame(z.p)&&hwNext(z.x,t,z.it)?"hw":"done");
  const w=document.createElement("div");w.id="el-cmwrap";let last="";
  const seg=(i,z)=>[["done","✔ Finished"],...(nd?[["next","⏭ Next class"]]:[]),...(z.p&&!isGame(z.p)?[["hw","🏠 Homework"]]:[])].map(([v,l])=>`<button type="button" data-r="${i}" data-v="${v}" class="${ch[i]===v?"on":""}" aria-pressed="${ch[i]===v}">${l}</button>`).join("");
  const body=()=>rows.map((z,i)=>{const lp=z.p?lpLab(z.x,z.a):"",h=lp&&lp!==last?`<div class="lp">${E(lp)}</div>`:"";last=lp||last;
    return h+`<div class="r"><span class="n">${E(z.p?itName(z.a,z.p):lpLab(z.x,z.a))}</span><span class="seg">${seg(i,z)}</span></div>`}).join("");
  w.innerHTML=`<div class="bx" role="dialog" aria-modal="true" aria-labelledby="el-cmwrap-h"><div class="hd"><h2 id="el-cmwrap-h">🎓 End of the class · ${E(C.gname)}${isT?"":" · "+E(dLab(t))}</h2><p>How did ${isT?"today's":E(dLab(t))+"'s"} steps go? ✔ Finished is ticked on your Time plan and goes to ✅ To do for the students who haven't finished it (nothing else does), ⏭ Next class moves it to ${nd?E(dLab(nd)):"the next class"}, 🏠 Homework is for students to finish at home by then.</p></div>`
    +`<div class="ls">${body()}</div>${isT?"":`<p class="ml" style="margin:0;cursor:default">📈 Class performance and its emails are only for a class finished the same day.</p>`}${isT?`<label class="ml"><input type="checkbox" ${mailOn()?"checked":""}> ✉️ Email students their result: below ${PERF.BELOW}% of the ✔ Finished steps “please keep up”, 100% “well done” <small>(only students who were in class mode; everyone's % goes to 📈 Class performance in Students' progress)</small></label>`:""}<div class="ft"><span class="m"></span>${canBack?'<button type="button" data-a="back">↩ Back to class</button>':""}<button type="button" data-a="skip">${o.later?"✕ Close without saving":"End without saving"}</button><button type="button" class="go" data-a="save">✔ Save and end class</button></div></div>`;
  document.body.append(w);
  return new Promise(res=>{const m=w.querySelector(".ft .m"),done=v=>{w.remove();res(v)};
    w.onclick=async e=>{const b=e.target.closest("button");if(!b)return;
      if(b.dataset.r){const i=+b.dataset.r;ch[i]=b.dataset.v;b.parentElement.querySelectorAll("button").forEach(q=>{const on=q===b;q.classList.toggle("on",on);q.setAttribute("aria-pressed",on)});return}
      if(b.dataset.a==="back")return done("back");if(b.dataset.a==="skip")return done("skipped");
      if(b.dataset.a!=="save")return;w.querySelectorAll("button").forEach(q=>q.disabled=true);m.className="m";m.textContent="Saving…";
      try{await saveWrap(rows,ch,t,nd)}
      catch(err){console.warn("class mode",err);m.className="m err";m.textContent="✗ Not saved: "+(err.code||err.message||err);w.querySelectorAll("button").forEach(q=>q.disabled=false);return}
      // 📈 each student's share of the ✔ Finished steps: saved for the dashboard and emailed (el-class-perf.js); the Time plan is saved already
      if(!isT){m.className="m ok";m.textContent="✔ Saved on your Time plan";await new Promise(z=>setTimeout(z,1500));return done("saved")}
      const ml=w.querySelector(".ml input"),mail=!!(ml&&ml.checked);mailSet(mail);if(ml)ml.disabled=true;
      try{const fin=rows.filter((z,i)=>ch[i]==="done"&&z.a&&!isGame(z.p)).map(z=>({a:z.a,p:z.p,it:z.it,n:stepName(z),ag:z.x.ag}));
        const r=await PERF.run(ctx,fin,t,mail,x=>{m.className="m";m.textContent=x});
        if(r.saved){m.className="m ok";m.textContent="✔ Saved"+(r.present?` · ${r.present} in class`+(mail?` · ✉️ ${r.sent} emailed`+(r.failed?` · ✗ ${r.failed} not sent`:""):""):" · nobody was in class mode");
          await new Promise(z=>setTimeout(z,r.failed?6000:2500))}
        done("saved")}
      catch(err){console.warn("class performance",err);m.className="m err";m.textContent="✔ Time plan saved · ✗ class performance not saved: "+(err.code||err.message||err);setTimeout(()=>done("saved"),6000)}}})}
async function saveWrap(rows,ch,t,nd){const xs=[...new Set(rows.map(z=>z.x))];
  for(const x of xs){const mine=rows.map((z,i)=>[z,ch[i]]).filter(([z])=>z.x===x);
    const nx=mine.filter(([,v])=>v==="next").map(([z])=>z.it);
    if(nx.length&&nd)await agWrite(x,ag=>{nx.forEach(it=>mvIt(ag,t,nd,it))});
    const hw={};mine.forEach(([z,v])=>{if(!z.p||isGame(z.p))return;const cur=hwNext(x,t,z.it);if(v==="hw"&&!cur){const h=hwNew(x,z,t);if(h.by)hw["h"+Date.now().toString(36)+Object.keys(hw).length]=h}else if(v!=="hw"&&cur)hw[cur[0]]=null});
    if(Object.keys(hw).length)await hwWrite(x,hw)}
  await tickDone(rows.filter((z,i)=>ch[i]==="done"),t);
  EN.clear();enSave()}
