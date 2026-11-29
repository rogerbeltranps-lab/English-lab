// The teacher's corrections, where the student did the work (Roger, 31 Oct 2026: "when you correct it students get a notification and
// see the correction in that tab of the learning path"). The teacher's answer to a hand-in is results/{activity}.replies[step]: written
// on the dashboard (💬 Answer, or the feedback of a 🤖 Marking sheet) or by tools/marking/marks.mjs. On every page that loads
// el-cloud.js a student gets a card, once per new answer, with a link to that step's tab of the learning path (page.html#step: el-cloud
// opens the tab); also the corrections without a level of everything else they write (results.fbSig[step]). On the learning path itself the answer sits at the top of the step's tab, always. Levels are never shown to the
// student (students are not told which steps are assessed); "corrected" is said when the step has a teacher level, "answered" when not.
// The answers the student has seen are students/{uid}.fbSeen["activity|step"] = a short signature of the text, so a new or changed
// answer brings the card back. "Later" hides it until the browser is closed. On the learning path the step's levels are also sent to
// the page as the "el-levels" event (a teacher-marked writing panel turns them into its points, ls2-engine.js).
const sig=t=>{let h=5381;for(const ch of String(t))h=(h*33+ch.codePointAt(0))>>>0;return h.toString(36)};
const css=s=>window.CSS&&CSS.escape?CSS.escape(s):s.replace(/[^\w-]/g,"\\$&");

// list() → [{activity, replies, answers, levels}] (the student's results), seen() → fbSeen, save({key: sig}), here = this page's activity id or
// null, root = the site root URL, en = the route reads English, name(activity, step) → the step's name or null.
// A writing correction (el-marking.js fbText: the comment, "✗ their words → right — why" lines, "✅ " + the corrected text with the
// changes in *…*) as the student's own text as handed in with the mistakes underlined in red (orig, when the page has it: Roger, 2 Nov
// 2026: "they should see the original text and the corrections with a table: mistakes, corrections and why"), the table of mistakes
// and the corrected text with the changes in bold; any other answer as plain text.
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const ROW=/^✗ ([\s\S]+?) → ([\s\S]+?)(?: — ([\s\S]*))?$/;
// the original text with each mistake ("their words" of a row, first time it appears and not inside another one) underlined in red
function marked(orig,rows){const rs=[];for(const l of rows){const w=(ROW.exec(l)||[])[1];if(!w)continue;let i=orig.indexOf(w);
    while(i>=0&&rs.some(r=>i<r[1]&&i+w.length>r[0]))i=orig.indexOf(w,i+1);if(i>=0)rs.push([i,i+w.length])}
  rs.sort((a,b)=>a[0]-b[0]);let h="",at=0;
  for(const [a,b] of rs){h+=esc(orig.slice(at,a))+'<span style="color:#b91c1c;text-decoration:underline wavy #ef4444;text-underline-offset:3px">'+esc(orig.slice(a,b))+'</span>';at=b}
  return h+esc(orig.slice(at))}
export function writing(el,text,T,orig){const ls=String(text).split("\n"),rows=ls.filter(l=>l.startsWith("✗ ")),fixed=ls.find(l=>l.startsWith("✅ "));
  const tips=ls.filter(l=>l.startsWith("➜ "));
  // 🎲 Surprise questions (el-marking.js sqText): the sentence, then "➜ Things to improve" as a list; never a mark or a level
  if(tips.length&&!rows.length&&!fixed){const note=ls.filter(l=>!l.startsWith("➜ ")).join("\n").trim();el.style.whiteSpace="normal";
    el.innerHTML=(note?'<p style="margin:0 0 8px;white-space:pre-wrap">👍 '+esc(note)+'</p>':"")+'<b style="display:block;margin-bottom:4px">'+T("➜ Coses per millorar","➜ Things to improve")+'</b><ul style="margin:0;padding-left:20px">'
      +tips.map(l=>'<li style="margin:2px 0">'+esc(l.slice(2))+'</li>').join("")+'</ul>';return}
  if(!rows.length&&!fixed){el.textContent=text;return}
  const note=ls.filter(l=>!l.startsWith("✗ ")&&!l.startsWith("✅ ")).join("\n").trim(),td="padding:6px 8px;border-top:1px solid #bbf7d0;vertical-align:top;text-align:left";
  el.style.whiteSpace="normal";
  el.innerHTML=(note?'<p style="margin:0 0 10px;white-space:pre-wrap">'+esc(note)+'</p>':"")
    +(orig&&String(orig).trim()?'<b style="display:block;margin-bottom:4px">'+T("📝 El teu text, tal com l’has entregat","📝 Your text, as you handed it in")+'</b><p style="margin:0 0 12px;padding:10px 12px;background:#fff;border-radius:10px;white-space:pre-wrap">'+marked(String(orig),rows)+'</p>':"")
    +(rows.length?'<div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;margin:0 0 12px;background:#fff;font-size:14px"><thead><tr>'
      +[T("Errada","Mistake"),T("Correcció","Correction"),T("Per què","Why")].map(h=>'<th style="'+td+';border-top:0;color:#166534">'+h+'</th>').join("")+'</tr></thead><tbody>'
      +rows.map(l=>{const m=ROW.exec(l)||[null,l.slice(2),"",""];
        return '<tr><td style="'+td+';color:#b91c1c"><s>'+esc(m[1])+'</s></td><td style="'+td+';color:#15803d;font-weight:600">'+esc(m[2])+'</td><td style="'+td+'">'+esc(m[3]||"")+'</td></tr>'}).join("")
      +'</tbody></table></div>':"")
    +(fixed?'<b style="display:block;margin-bottom:4px">'+T("✅ El teu text corregit","✅ Your text, corrected")+'</b><p style="margin:0;padding:10px 12px;background:#fff;border-radius:10px;white-space:pre-wrap">'
      +esc(fixed.slice(2)).replace(/\*([^*\n]+)\*/g,'<b style="color:#15803d;text-decoration:underline">$1</b>')+'</p>':"")}

// 📐 Term 2 (Roger, 24 Nov 2026: "feedback will have NA to AE"): a correction given on or after EL_LV_FROM (el-points.js) shows its degree
// first, in a coloured box: the English criteria's levels of that step (results.levels[step]), averaged; transversal criteria left out.
// English names carry the Catalan in brackets; Catalan only for Starter. Corrections before that day keep no level, as before.
const LVM=window.EL_DEGREE_MARK||{NA:4,AS:6,AN:8,AE:10},LVN={NA:["No assoliment","Not satisfactory"],AS:["Assoliment satisfactori","Satisfactory"],AN:["Assoliment notable","Very good"],AE:["Assoliment excel·lent","Excellent"]},
  LVC={NA:"#fee2e2;color:#991b1b",AS:"#dcfce7;color:#166534",AN:"#dbeafe;color:#1e40af",AE:"#ede9fe;color:#5b21b6"};
function lvOf(r,step){const from=window.EL_LV_FROM||"2026-11-30",at=String(((r.marked||{})[step])||((r.fbAt||{})[step])||"").slice(0,10);if(!at||at<from)return null;
  const ls=Object.entries((r.levels||{})[step]||{}).filter(([c,l])=>!/^(CC|CD|CPSAA|CE)\s?\d/.test(c)&&LVM[l]).map(([,l])=>LVM[l]);if(!ls.length)return null;
  const m=ls.reduce((a,b)=>a+b,0)/ls.length;return m<5?"NA":m<7?"AS":m<9?"AN":"AE"}
export const lvBox=(lv,en)=>lv?'<span class="el-lv" style="display:inline-block;margin:0 0 6px;padding:3px 10px;border-radius:10px;font-weight:800;font-size:14px;background:'+LVC[lv]+'">'+(en?LVN[lv][1]+" ("+LVN[lv][0]+")":LVN[lv][0])+'</span>':"";
// Every answer and correction in the student's results: [{a (catalogue activity), r (the result), step, text, lv, k ("activity|step"), v (the
// text's signature, as fbSeen keeps it), corr (a correction, not only an answer)}]. Also the 📬 list (el-notify.js).
export function corrList(rs,cat){const items=[];
  for(const r of rs){const a=cat.find(x=>x.id===r.activity);if(!a)continue;
    // Claude's answer to the student's comment (answers[step].t, tools/marking/marks.mjs answer) comes first, then the correction of the work.
    // An answer whose at is still to come is not shown yet (Roger, 17 Nov 2026: answers go out from 8:00 to 18:00, 2 hours after the comment).
    for(const step of new Set([...Object.keys(r.replies||{}),...Object.keys(r.answers||{})])){
      const an=(r.answers||{})[step]||{},text=[!(Date.parse(an.at)>Date.now())&&an.t,(r.replies||{})[step]].filter(t=>t&&String(t).trim()).join("\n\n");
      if(text)items.push({a,r,step,text,lv:lvOf(r,step),k:a.id+"|"+step,v:sig(text),corr:!!((r.levels||{})[step]&&Object.keys(r.levels[step]).length)||(!!(r.fbSig||{})[step]&&step!=="reflect")})}}
  return items}
export async function corrections({list,seen,save,here,root,en,name}){
  let rs,was;try{[rs,was]=await Promise.all([list(),seen()]);was=was||{}}catch(e){console.warn("corrections",e);return}
  const cat=window.EL_CATALOG||[],T=(ca,e)=>en?e:ca;
  const items=corrList(rs,cat);
  // on the learning path: the answers in their tabs, and the levels for the page
  const mine=rs.find(r=>r.activity===here);
  if(mine&&mine.levels)dispatchEvent(new CustomEvent("el-levels",{detail:{levels:mine.levels}}));
  if(mine)dispatchEvent(new CustomEvent("el-result",{detail:{result:mine}}));   // a writing the teacher sent back opens again (ls2-engine.js)
  const shown={};
  for(const it of items.filter(x=>x.a.id===here)){
    const put=()=>{const p=document.querySelector("section.panel#"+css(it.step))||document.getElementById(it.step);if(!p)return false;
      let b=p.querySelector(":scope>.el-correction");if(!b){b=document.createElement("div");b.className="el-correction";const h=p.querySelector(":scope>.panel-head");h?h.after(b):p.prepend(b)}
      b.style.cssText="margin:0 0 14px;padding:12px 14px;border:2px solid #16a34a;border-radius:14px;background:#f0fdf4;color:#0f172a;font:15px/1.5 system-ui,sans-serif";
      b.innerHTML='<b style="display:block;margin-bottom:4px"></b>'+lvBox(it.lv,en)+'<div style="white-space:pre-wrap"></div>';
      b.querySelector("b").textContent=it.corr?T("✏️ La correcció del professor","✏️ Your teacher’s correction"):T("💬 La resposta del professor","💬 Your teacher’s answer");
      writing(b.querySelector("div"),it.text,T,window.elHandedText&&window.elHandedText(it.step));return true};
    if(put())shown[it.k]=it.v;else{let n=0;const t=setInterval(()=>{if(put()||++n>40)clearInterval(t)},250)}   // the page may still be drawing its tabs
  }
  if(Object.keys(shown).length){Promise.resolve(save(shown)).catch(e=>console.warn("corrections",e));dispatchEvent(new CustomEvent("el-fb-seen",{detail:shown}))}   // the 📬 (el-notify.js) too
  let later={};try{later=JSON.parse(sessionStorage.getItem("el_corr_later")||"{}")}catch(e){}
  const todo=items.filter(x=>!shown[x.k]&&was[x.k]!==x.v&&later[x.k]!==x.v);
  if(!todo.length)return;
  const show=()=>{
    const c=document.createElement("div");c.id="el-corrections";c.setAttribute("role","status");
    c.style.cssText="position:fixed;top:16px;left:50%;transform:translateX(-50%);width:min(460px,calc(100vw - 24px));box-sizing:border-box;z-index:10004;background:#fff;color:#0f172a;border:2px solid #16a34a;border-radius:16px;box-shadow:0 10px 30px #0003;padding:14px 16px;font:15px/1.45 system-ui,sans-serif;max-height:80vh;overflow:auto";
    const any=todo.some(x=>x.corr);
    c.innerHTML='<b style="display:block;font-size:17px;margin-bottom:4px"></b><p style="margin:0 0 8px"></p><ul style="margin:0 0 10px;padding-left:20px"></ul><small style="display:block;color:#64748b;margin-bottom:10px"></small>'
      +'<button type="button" style="border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:6px 16px;font:inherit;cursor:pointer"></button>';
    c.querySelector("b").textContent=any?T("✏️ El professor t’ha corregit feina","✏️ Your teacher has corrected your work"):T("💬 El professor t’ha respost","💬 Your teacher has answered you");
    c.querySelector("p").textContent=T("Obre-la per llegir què has fet bé i què pots millorar:","Open it to read what you did well and what to improve:");
    c.querySelector("small").textContent=T("Del teu professor","From your teacher");
    const ul=c.querySelector("ul");
    for(const it of todo.slice(0,6)){const li=document.createElement("li"),l=document.createElement("a");
      l.textContent=it.a.title.replace(/:.*$/,"")+" · "+(name(it.a.id,it.step)||({write:T("Escriptura","Writing"),speak:"Speaking",talk:"Talk",reflect:T("Reflexió","Reflection")})[it.step]||it.step)+" →";l.href=new URL(it.a.path,root).href+"#"+encodeURIComponent(it.step);
      l.style.cssText="color:#0f766e;font-weight:600";
      l.onclick=ev=>{ev.preventDefault();c.remove();Promise.resolve(save({[it.k]:it.v})).catch(e=>console.warn("corrections",e)).then(()=>{
        const u=new URL(l.href);if(u.pathname===location.pathname){history.replaceState(null,"",u.href);location.reload()}else location.href=u.href})};
      li.append(l);ul.append(li)}
    if(todo.length>6){const li=document.createElement("li");li.textContent=T("… i "+(todo.length-6)+" més","… and "+(todo.length-6)+" more");ul.append(li)}
    const b=c.querySelector("button");b.textContent=T("Més tard","Later");
    b.onclick=()=>{c.remove();todo.forEach(x=>later[x.k]=x.v);try{sessionStorage.setItem("el_corr_later",JSON.stringify(later))}catch(e){}};
    document.body.append(c)};
  // one card at a time: after the problem-report answers, the level card and the exam card
  const wait=()=>document.getElementById("el-reply")||document.getElementById("el-announce")||document.getElementById("el-level-notice")||document.getElementById("el-exam-notice")?setTimeout(wait,600):show();
  wait();
}
