// 🕵️ Code Breakers board (Roger, 11–12 Nov 2026: "can we make a game like a blooket, hackers like?"), codebreakers.html: the teacher's
// screen on the projector. The rules are in cb.js. ?lp=<course>-ls<n>-lp<n> (or ?deck=<one of its games>): the round uses both games of
// that learning path, no theory. ?game=<deck id>: that one game alone (Roger, 16 Nov 2026: "make grammar and vocabulary games as hackers too
// … so I choose hackers or Kahoot"; the class game board asks 🎮 Quiz or 🕵️ Code Breakers and comes here with &g=<group>&go=1, which opens
// the lobby for that group at once). The teacher chooses the group and the time (5, 8, 10 or 15 minutes; + 2 min and ■ End while it runs).
// 🔒 One game per group (Roger, 16 Nov 2026: the board showed the quiz while the Chromebooks showed Code Breakers): live/{group} is the
// game of the board that started last. Each board checks it when it picks a game up again after a reload and once per heartbeat (one read):
// if a newer game took the group (the other board, another tab or computer), this board stops at once and never writes to it again.
// 🧩 Which grammar? (Roger, 16 Nov 2026; host.js asks it before the group): &tp=deck.1.2,deck2.3 keeps only the questions of those grammar
// points; the other games' points come in as 🔁 review (cb.rv, cb.tp to the players) and are saved with this game's grammar results (d, dp).
//   live/{group} = {on, game:true, mode:"cb", deck, title, sid, at, phase: lobby | play | end, cp (at the end: the class's % right),
//                   cb:{decks:[vocab id, grammar id] (or one game), rv, tp, wd:[the vocabulary game for the passwords of a grammar game alone], lp, end (ms), pl:{pid: {nm, av, e, s, ws, c, sh, n, r}}, hr:{pid_k: {f, t, ok, blk, n, at}}}}
// pl = the players (pid = ELCB.pid(email), never the email): name, animal, bits earned (e) and bits now (s), their 3 password words (ws) and
// the clue of the one they chose (c, never the word), firewall until (sh), answered (n) and right (r). hr = every hack, judged here: the
// board alone reads the passwords (in the players' answers docs). Published at most every 4 s (a hack at once): the Firestore reads stay low.
// At the end the board saves the results as two class game results, one per game (vocabulary, grammar), so 📊 Results, the 🧩📚 circles,
// 🎓 My progress and the LS mark read them like any other game: gameResults/{group}_{sid} (vocabulary) and {group}_{sid+1} (grammar) with
// mode "cb" and cb:true (each student's % is over the questions THEY answered: stu[].a), and myGames/{email}.games[same key] with of = a.
// Right answers are +1 term point each, as in the class game.
// 🧑‍💻 Hacker avatars (cb-av.js, Roger 13 Nov 2026): the board reads the group's cbAv docs when the round starts (one query), shows each
// player's hacker (pl[pid].hv) and, at the end, gives each student their XP, crate and badges (cbAv/{email}, same batch as the results) and
// tells their Chromebook what they won (cb.rw[pid]).
// 🚀 Space rescue (sr.js, Roger 17 Nov 2026: a third choice next to 🎮 Quiz and 🕵️ Code Breakers): spacerescue.html runs this same board
// with body.sr: cb.th = "sr", no passwords, hacks or hacker avatars; the bits are the rocket's fuel, pl[pid].rs = the planets (astronauts)
// it reached, cb.t0 = when the oxygen (the time) started. The results are the same Code Breakers results, with th: "sr".
import {initializeApp,getApps} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import * as S from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {CONFIG,TEACHERS} from "../../shared/js/el-firebase.js";
import {cmAfter} from "./cm-after.js";
import {isGuest,guestCode,guestClear,guestStart,guestKeep,guestStop,guestKick,guestListen,guestName,guestBox,GUEST_CSS} from "./guests.js";   // 🎟 guests with a code (9 Dec 2026)

const G=window.ELGame,CB=window.ELCB,AV=window.ELCBAV,X=window.ELSR,{esc,md}=G,$=s=>document.querySelector(s);
const SR=document.body.classList.contains("sr")&&!!X,NAME=SR?"🚀 Space rescue":"🕵️ Code Breakers",EMO=SR?"🚀":"🕵️";
const app=getApps()[0]||initializeApp(CONFIG),auth=A.getAuth(app),db=S.getFirestore(app);
const app$=$("#app");G.bg();
const CA=cmAfter({S,db});   // 🎓 Class mode / 🏁 End the class on the end screen (cm-after.js)
const URLP=new URLSearchParams(location.search);
const BACK=(()=>{const lp=u=>{try{const x=new URL(u,location.href);return x.origin===location.origin&&!/\/lab\/game\//.test(x.pathname)&&!/\/teacher\.html$/.test(x.pathname)?x.pathname+x.search:""}catch(e){return ""}};
  let b=lp(URLP.get("from")||"")||lp(document.referrer);try{if(b)sessionStorage.setItem("elCbBack",b);else b=sessionStorage.getItem("elCbBack")||""}catch(e){}return b})();
// the class tab's class mode (sessionStorage el_cm), only while it lasts: checked every time, not once when the board opened (17 Nov 2026,
// 2 ESO A: class mode ended at 13:00 with the class time while the game ran, and 🎓 then took the tab back to the page out of class mode)
const CMT0=(()=>{try{return JSON.parse(sessionStorage.getItem("el_cm")||"null")}catch(e){return null}})(),cmt=()=>CMT0&&CMT0.g&&Date.now()<CMT0.until?CMT0:null;
const MINS=[5,8,10,15];
const ss={get(){try{return JSON.parse(sessionStorage.getItem(SR?"elSR":"elCB")||"null")}catch(e){return null}},set(v){try{sessionStorage.setItem(SR?"elSR":"elCB",JSON.stringify(v))}catch(e){}}};

// the learning path: its two games (decks/index.js, same course, LS and learning path)
function lpGames(key,deck,only){const L=window.EL_GAMES||[];if(only){const o=L.find(x=>x.id===only);return o?[o]:[]}let d=deck&&L.find(x=>x.id===deck);
  if(!d&&key)d=L.find(x=>x.id.startsWith(key+"-"));if(!d)return [];
  return L.filter(x=>x.course===d.course&&x.ls===d.ls&&x.lp===d.lp).sort((a,b)=>(a.kind==="vocab"?0:1)-(b.kind==="vocab"?0:1))}
const lpKeyOf=d=>d.id.replace(/-(vocab|grammar)$/,"");

// "deck.1.2,deck2.3" → {deck:[1,2], deck2:[3]}
const tpOf=v=>{if(!v)return null;const o={};String(v).split(",").forEach(x=>{const [id,...ks]=x.split(".");if(/^[\w-]+$/.test(id||"")){const a=ks.map(Number).filter(k=>k>0);if(a.length)o[id]=a}});return Object.keys(o).length?o:null};
const tpStr=o=>o?Object.entries(o).map(([id,ks])=>id+"."+ks.join(".")).join(","):"";
const H={user:null,teacher:false,tp:tpOf(URLP.get("tp")),rn:+URLP.get("rn")||0,rs:+URLP.get("rs")||0,games:lpGames(URLP.get("lp"),URLP.get("deck"),URLP.get("game")),L:null,g:"",sid:0,phase:"pick",end:0,mins:8,hr:{},names:{},pts:{},players:{},gn:{},guest:"",
  feed:[],lx:{},err:"",term:elTerm(),av:{},rw:{},ups:[]};
const saved=ss.get();
const idsOf=gs=>gs.map(d=>d.id).join(",");
const savedGames=s=>s.ids?s.ids.split(",").map(id=>(window.EL_GAMES||[]).find(x=>x.id===id)).filter(Boolean):lpGames(s.lp);
if(saved&&saved.sid&&Date.now()-saved.sid<4*3600e3&&(!H.games.length||idsOf(H.games)===idsOf(savedGames(saved))&&(!URLP.get("tp")||URLP.get("tp")===(saved.tp||"")))){H.games=savedGames(saved);H.tp=tpOf(saved.tp);H.rn=+saved.rn||0;H.rs=+saved.rs||0;Object.assign(H,{g:saved.g,sid:saved.sid,phase:saved.phase,end:saved.end,t0:+saved.t0||0,mins:saved.mins||8,hr:saved.hr||{},guest:saved.guest||""})}
const keep=()=>ss.set(H.sid?{ids:idsOf(H.games),tp:tpStr(H.tp),rn:H.rn,rs:H.rs,g:H.g,sid:H.sid,phase:H.phase,end:H.end,t0:H.t0||0,mins:H.mins,hr:H.hr,guest:H.guest}:null);
// one game alone (?game=): its name; the vocabulary game of its learning path gives the passwords when it is a grammar game
const one=()=>H.games.length===1;
// the 🔁 review games: the grammar games of the ticked points that are not this round's
const rvIds=()=>H.tp?Object.keys(H.tp).filter(id=>!H.games.some(d=>d.id===id)):[];
// the passwords of a grammar game alone come from its learning path's vocabulary game; a learning path with no vocabulary game (2 ESO LP4,
// Roger 4 Dec 2026: "they cant hack": no passwords, so nobody could be hacked) takes the newest vocabulary game of its LS, else of its course
const wordDecks=()=>{if(H.games.some(d=>d.kind==="vocab")||!H.games.length)return [];const g=H.games[0],own=lpGames(lpKeyOf(g)).filter(d=>d.kind==="vocab");if(own.length)return own.map(d=>d.id);
  const V=(window.EL_GAMES||[]).filter(d=>d.course===g.course&&d.kind==="vocab").sort((a,b)=>(a.ls+" "+a.lp).localeCompare(b.ls+" "+b.lp,"en",{numeric:true})),ls=V.filter(d=>d.ls===g.ls);
  return (ls.length?ls:V).slice(-1).map(d=>d.id)};
const meta=()=>H.games[0]||{};
const lpName=()=>meta().lp||"";
const gameName=()=>one()?elGameName(H.games[0]):lpName();
const title=()=>NAME+" · "+(gameName()||"");
const groupName=g=>((window.EL_GROUPS||[]).find(x=>x.id===g)||{}).name||g;
const nameOf=em=>H.names[em]||(isGuest(em)?guestName(H.gn,em):em.split("@")[0]);
const FB={S,db};   // 🎟 guests.js
const lsId=()=>{const m=meta(),nm=String(m.ls||"").replace(/^[^·]*·\s*/,"").trim().toLowerCase();
  const l=(window.EL_LS||[]).find(x=>x.course===m.course&&x.title.replace(/^[^·]*·\s*/,"").trim().toLowerCase()===nm);return l?l.id:""};
const left=()=>Math.max(0,H.end-Date.now());
const fmt=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};

/* ---------- players, bits and hacks ---------- */
const byPid=()=>{const m={};Object.keys(H.players).forEach(em=>m[CB.pid(em)]=em);return m};
function pl(){const out={};Object.entries(H.players).forEach(([em,p])=>{const c=p.cb||{},w=(H.L&&H.L.words||[]).find(z=>z.w===c.pw);
  const lk=AV.look(H.av[em],c.wear),hv={r:lk.r};["v","p","pt","fx"].forEach(k=>{if(lk[k])hv[k]=lk[k]});
  out[CB.pid(em)]={nm:nameOf(em),av:CB.avatar(em),hv,e:+c.e||0,ws:Array.isArray(c.ws)?c.ws.slice(0,3):[],c:w?w.c:"",sh:+c.sh||0,n:+c.n||0,r:+c.r||0,pw:!!c.pw}});
  Object.keys(out).forEach(id=>out[id].s=CB.score(id,out,H.hr));
  if(SR)Object.entries(H.players).forEach(([em,p])=>{const o=out[CB.pid(em)];delete o.hv;delete o.ws;o.rs=Math.max(+(p.cb||{}).rs||0,X.reached(o.s))});return out}
// every new hack attempt (cb.h in the players' docs), oldest first: right password and no firewall → steals ELCB.HACK of the target's bits
function judge(){const P=byPid(),todo=[];
  Object.entries(H.players).forEach(([em,p])=>{const h=(p.cb||{}).h||{},f=CB.pid(em);Object.entries(h).forEach(([k,v])=>{const id=f+"_"+k;if(!H.hr[id]&&v&&v.t)todo.push({id,f,...v})})});
  if(!todo.length)return false;todo.sort((a,b)=>(+a.at||0)-(+b.at||0));
  todo.forEach(t=>{const at=+t.at||Date.now(),fN0=nameOf(P[t.f]||""),tN0=nameOf(P[t.t]||"");
    // 🤝 no ganging up (cb.js guard): the target was tried less than 1 min ago (2 after a hack that worked), or the same hacker twice in a row
    if(CB.guard(t.t,H.hr,at)>at||CB.lastTarget(t.f,H.hr)===t.t){H.hr[t.id]={f:t.f,t:t.t,ok:false,blk:true,pr:true,n:0,at};
      say(`✋ <b>${esc(tN0)}</b> is protected for now: <b>${esc(fN0)}</b> must choose someone else`,"miss");return}
    const tem=P[t.t],tc=tem&&(H.players[tem].cb||{}),P0=pl(),ok=!!tc&&!!tc.pw&&t.g===tc.pw,blk=ok&&+tc.sh>at;
    const n=ok&&!blk?Math.max(0,Math.round(CB.score(t.t,P0,H.hr)*CB.HACK)):0;
    H.hr[t.id]={f:t.f,t:t.t,ok:ok&&!blk,blk,n,at};
    const fN=nameOf(P[t.f]||""),tN=nameOf(tem||"");
    say(ok&&!blk?(n?`🔓 <b>${esc(fN)}</b> hacked <b>${esc(tN)}</b>: ${n} bits!`:`🔓 <b>${esc(fN)}</b> cracked <b>${esc(tN)}</b>'s password, but they had no bits`):blk?`🛡️ <b>${esc(tN)}</b>'s firewall stopped <b>${esc(fN)}</b>`:`🔒 <b>${esc(fN)}</b> tried to hack <b>${esc(tN)}</b>: wrong password`,ok&&!blk?"hack":"miss");
    G.fx(ok&&!blk&&n?"reveal":"tap")});
  keep();return true}
function feedFiles(){Object.entries(H.players).forEach(([em,p])=>{const l=(p.cb||{}).lx;if(!l||!l.at||(H.lx[em]||0)>=l.at)return;const first=H.lx[em]===undefined;H.lx[em]=l.at;if(first&&Date.now()-l.at>8e3)return;
  const n=`<b>${esc(nameOf(em))}</b>`;
  if(SR){const P=X.PLANETS[(+l.pl||0)-1];if(P)say(`🧑‍🚀 ${n} reached <b>${esc(P.n)}</b> and rescued an astronaut!`,"hack");
    if(l.k==="turbo")say(`🚀 ${n} found a turbo: +${l.n} fuel!`,"good");else if(l.k==="meteor")say(`☄️ A meteor hit ${n}: −${l.n} fuel`,"bad");else if(l.k==="tank"&&l.n>=60)say(`🛢️ ${n} found a big tank: +${l.n} fuel`,"good");return}
  if(l.k==="double")say(`⚡ ${n} doubled their bits: +${l.n}!`,"good");else if(l.k==="virus")say(`🦠 ${n} caught a virus: −${l.n}`,"bad");
  else if(l.k==="shield")say(`🛡️ ${n} turned on a firewall`,"shield");else if(l.k==="bits"&&l.n>=60)say(`💾 ${n} found ${l.n} bits!`,"good")})}
function say(h,k){H.feed.unshift({h,k,at:Date.now()});H.feed=H.feed.slice(0,8)}

/* ---------- Firebase ---------- */
let ansStop=null,gStop=null,pubT=0,pubAt=0,beat=0,quiet=false;
function publish(soon){
  if(!H.g||!H.sid||quiet)return;clearTimeout(pubT);const wait=soon?250:Math.max(0,4000-(Date.now()-pubAt));
  pubT=setTimeout(()=>{if(!H.g||!H.sid||quiet)return;pubAt=Date.now();const P=pl();Object.values(P).forEach(p=>delete p.pw);
    const D=S.deleteField(),data={on:true,game:true,mode:"cb",deck:location.pathname,title:title(),sid:H.sid,phase:H.phase,i:0,qn:0,qt:0,keys:{},at:S.serverTimestamp(),
      cb:{...(SR?{th:"sr",t0:H.t0||0}:{}),decks:H.games.map(d=>d.id),...(H.tp?{rv:rvIds(),tp:H.tp,rn:H.rn,rs:H.rs}:{}),wd:wordDecks(),lp:lpName(),end:H.end,pl:P,hr:H.hr,rw:H.phase==="end"?H.rw:{}},q:D,th:D,ok:D,nt:D,offBy:D,cp:H.phase==="end"&&H.cp!=null?H.cp:D};
    S.setDoc(S.doc(db,"live",H.g),data,{mergeFields:Object.keys(data)}).catch(e=>{console.warn("live",e);H.err="⚠ The students can't see the game: "+e.message;draw()})},wait)}
function liveOff(g,by){if(g)S.setDoc(S.doc(db,"live",g),Object.assign({on:false,at:S.serverTimestamp()},by?{offBy:by}:{}),{merge:true}).catch(e=>console.warn("live",e))}
addEventListener("pagehide",()=>{if(H.g&&H.sid&&H.teacher)liveOff(H.g,H.sid)});
// 🔒 a newer game on this group (started by another board): this board stops and never writes to live/{group} again (one read)
// The students' answers docs say it first (no extra reads): a newer game than ours → stop; an older one written after ours started (another
// board wrote live/{group} over ours) → ours is published again (at most every 5 s).
let reAt=0;
function otherGame(qs){let newer=false,older=false;qs.forEach(d=>{const x=d.data(),s=+x.sid||0,at=x.at&&x.at.toMillis?x.at.toMillis():0;if(s>H.sid)newer=true;else if(s&&s<H.sid&&at>H.sid+3000)older=true});
  if(newer){stepAside();return true}if(older&&Date.now()-reAt>5000){reAt=Date.now();publish(true)}return false}
// offBy: the game whose board was closed or reloaded (pagehide) turned live/{group} off; if that was this board while a newer game was on,
// the newer game is turned on again (the newer board's writes remove offBy, so a game that really ended stays off)
async function taken(){if(!H.g||!H.sid)return false;try{const r=S.doc(db,"live",H.g),d=await S.getDoc(r),x=d.exists()?d.data():null;CA.see(H.g,x);if(!(x&&+x.sid>H.sid))return false;
  if(x.on===false&&+x.offBy===H.sid)await S.setDoc(r,{on:true,offBy:S.deleteField(),at:S.serverTimestamp()},{merge:true});return true}catch(e){console.warn("live",e);return false}}
async function stepAside(){if(!H.g||!H.sid||quiet)return;const gn=groupName(H.g);quiet=true;clearTimeout(pubT);clearInterval(beat);if(ansStop)ansStop();ansStop=null;G.music("");
  if(H.phase==="play"){H.phase="end";H.end=Math.min(H.end,Date.now())}if(H.phase==="end")await saveResults().catch(e=>console.warn("results",e));   // what they answered still counts
  Object.assign(H,{g:"",sid:0,phase:"pick",end:0,hr:{},players:{},feed:[],guest:""});keep();H.note=`⏹ ${gn} is playing another game now (started on another screen), so this board stopped.`;draw()}
async function startGroup(){
  if(await taken())return stepAside();
  const g=H.g;H.err="";H.players={};
  try{const [ro,pt]=await Promise.all([S.getDocs(S.query(S.collection(db,"roster"),S.where("group","==",g))),S.getDocs(S.collection(db,"points"))]);
    const names={},keys=new Set();ro.forEach(d=>{const x=d.data();keys.add(d.id);names[d.id]=(x.first||d.id.split("@")[0])+(x.surname1?" "+x.surname1[0]+".":"")});
    const pts={};pt.forEach(d=>{if(keys.has(d.id))pts[d.id]=+d.data()[H.term]||0});Object.assign(H,{names,pts})}
  catch(e){console.warn("game",e);H.err="⚠ Could not read the group: "+e.message}
  // the group's hackers (one query: a read per student who has played before)
  if(!SR)try{const av={};(await S.getDocs(S.query(S.collection(db,"cbAv"),S.where("group","==",g)))).forEach(d=>av[d.id]=d.data());H.av=av}catch(e){console.warn("hackers",e);H.av={}}
  if(gStop)gStop();H.gn={};gStop=guestListen(FB,g,o=>{H.gn=o;publish();draw()});
  if(ansStop)ansStop();
  ansStop=S.onSnapshot(S.collection(db,"live",g,"answers"),qs=>{if(otherGame(qs))return;const before=Object.keys(H.players).length,P={};
    qs.forEach(d=>{const x=d.data();if(x.sid===H.sid)P[d.id]={a:x.a||{},cb:x.cb||{}}});H.players=P;
    if(H.phase==="lobby"&&Object.keys(P).length>before)G.fx("join");
    const hacked=judge();feedFiles();publish(hacked);draw()},e=>{console.warn("answers",e);H.err="⚠ Could not read the answers: "+e.message;draw()});
  clearInterval(beat);beat=setInterval(async()=>{if(await taken())return stepAside();publish()},30e3);publish(true);draw()}

/* ---------- the round ---------- */
async function startGame(g){quiet=false;H.note="";H.rk="";H.rkl="";try{sessionStorage.removeItem("elGame")}catch(e){}   // the class game board's game in this tab is over
  H.g=g;H.sid=Date.now();H.phase="lobby";H.end=0;H.t0=0;H.hr={};H.feed=[];H.lx={};H.cp=null;H.rw={};H.ups=[];savedSid=0;if(H.guest)guestKeep(FB,g,H.sid,H.guest);else guestClear(FB,g);keep();G.music(SR?"spaceLobby":"lobby");await startGroup()}
function go(){H.phase="play";H.t0=Date.now();H.end=H.t0+H.mins*60e3;keep();G.music(SR?"spaceThink":"think");G.fx("next");publish(true);draw()}
function more(){H.end=Math.max(H.end,Date.now())+2*60e3;keep();publish(true);draw()}
function finish(){if(H.phase!=="play")return;H.phase="end";H.end=Math.min(H.end,Date.now());const t=totals();H.cp=t.n?Math.round(t.r/t.n*100):null;
  keep();G.music("");G.fx("drum");setTimeout(()=>{G.fx("fanfare");G.confetti()},1700);publish(true);saveResults();draw()}
// ■ End and Finish also send a group in class mode back to the class (cmBack, as 🎓 Back to class mode; Roger, 16 Nov 2026: "students
// couldn't leave the game once finished"); not ▶ Play again (again: the next round starts at once)
function endGame(again){const g=H.g;if(H.phase==="play")finish();if(!again){guestStop(FB,g,H.guest);H.guest=""}if(gStop)gStop();gStop=null;if(again)liveOff(g);else if(g)S.setDoc(S.doc(db,"live",g),{on:false,cmBack:Date.now(),at:S.serverTimestamp()},{merge:true}).catch(e=>console.warn("live",e));if(ansStop)ansStop();ansStop=null;clearInterval(beat);G.music("");
  Object.assign(H,{g:"",sid:0,phase:"pick",end:0,hr:{},players:{},feed:[]});keep();draw()}
setInterval(()=>{if(H.phase==="play"&&H.end&&Date.now()>=H.end)finish();else if(H.phase==="play")drawTime()},500);

// the answers, checked here again from what each student tapped or wrote (first try of each question)
function marks(){const out={};if(!H.L)return out;
  Object.entries(H.players).forEach(([em,p])=>{const m={};Object.entries(p.a||{}).forEach(([k,v])=>{const q=H.L.byKey[k];if(q)m[k]={q,v,ok:CB.isRight(q,v)}});out[em]=m});return out}
function totals(){const M=marks();let n=0,r=0;Object.entries(M).forEach(([em,m])=>{if(!H.names[em])return;Object.values(m).forEach(x=>{n++;if(x.ok)r++})});return {n,r}}
let savedSid=0;
async function saveResults(){
  if(!H.g||!H.sid||savedSid===H.sid||!H.L)return;savedSid=H.sid;const M=Object.fromEntries(Object.entries(marks()).filter(([e])=>!isGuest(e))),m=meta()   // 🎟 guests: never saved, no points,d=new Date(H.sid);
  const day=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const w=S.writeBatch(db),now=S.serverTimestamp(),mine={};
  // 🔁 the review questions of 🧩 Which grammar? go with this round's grammar game, numbered after its own (n), with their game and point (d, dp)
  const gGame=H.games.length===1?H.games[0]:H.games.find(z=>z.kind!=="vocab"),off=gGame&&H.L.decks[gGame.id]?H.L.decks[gGame.id].nmax:0;let rn=off;
  const rvQs=rvIds().flatMap(id=>((H.L.decks[id]||{}).qs||[]).map(q=>Object.assign({},q,{n:++rn,d:id,dp:q.p,p:""})));
  H.games.forEach((gm,gi)=>{const dk=H.L.decks[gm.id];if(!dk)return;const all=gm===gGame?dk.qs.concat(rvQs):dk.qs;
    const qs=all.filter(q=>Object.values(M).some(x=>x[q.key]));if(!qs.length)return;
    const said=x=>String(x.v).slice(0,80),okText=q=>CB.plain(q.write?q.write[0]:q.options[0]).slice(0,80);
    const stu=Object.entries(M).map(([e,x])=>{const mineQ=qs.filter(q=>x[q.key]);if(!mineQ.length)return null;const ans={};mineQ.forEach(q=>ans[q.n]=said(x[q.key]));
      return {e,r:mineQ.filter(q=>x[q.key].ok).length,a:mineQ.length,miss:mineQ.filter(q=>!x[q.key].ok).map(q=>q.n),ans}}).filter(Boolean);
    const key=H.g+"_"+(H.sid+gi);
    const doc={group:H.g,course:gm.course||"",deck:gm.id,title:dk.title,kind:gm.kind||dk.kind,ls:gm.ls||"",lp:gm.lp||"",mode:"cb",cb:true,...(SR?{th:"sr"}:{}),sid:H.sid+gi,day,term:H.term,at:now,
      qn:all.length,done:qs.length,qs:qs.map(q=>{const all=Object.values(M).map(x=>x[q.key]).filter(Boolean);return Object.assign({n:q.n,q:CB.plain(q.q).slice(0,160),ok:okText(q),right:all.filter(z=>z.ok).length,of:all.length},q.d?{d:q.d}:{})}),nts:[],stu,...(H.tp&&gm===gGame?{tp:H.tp}:{})};
    w.set(S.doc(db,"gameResults",key),doc);
    stu.forEach(x=>{const pn={},px={},miss=x.miss.map(n=>{const q=qs.find(z=>z.n===n);return Object.assign({n,q:CB.plain(q.q).slice(0,160),a:x.ans[n]||"",ok:okText(q),p:q.p||""},q.d?{d:q.d,dp:q.dp||""}:{})});
      qs.filter(q=>M[x.e][q.key]).forEach(q=>{if(q.d){if(q.dp)(px[q.d]=px[q.d]||{})[q.dp]=(px[q.d][q.dp]||0)+1}else if(q.p)pn[q.p]=(pn[q.p]||0)+1});
      (mine[x.e]=mine[x.e]||{})[key]={deck:gm.id,title:dk.title,kind:doc.kind,ls:lsId(),lp:doc.lp,day,sid:H.sid+gi,r:x.r,of:x.a,pn,miss,mode:"cb",...(SR?{th:"sr"}:{}),...(Object.keys(px).length?{px}:{})}})});
  Object.entries(mine).forEach(([e,games])=>w.set(S.doc(db,"myGames",e),{games,updated:now},{merge:true}));
  // +1 term point per right answer (the same points as the class game); the group's best over the student list only
  const right={};Object.entries(M).forEach(([e,x])=>{const r=Object.values(x).filter(z=>z.ok).length;if(r)right[e]=r});
  Object.entries(right).forEach(([e,r])=>{H.pts[e]=(H.pts[e]||0)+r;w.set(S.doc(db,"points",e),{[H.term]:S.increment(r),updated:now},{merge:true})});
  hackers(w,M,now);
  if(Object.keys(right).length)w.set(S.doc(db,"teams",H.g),{best:{[H.term]:Math.max(0,...Object.keys(H.names).map(e=>H.pts[e]||0))},updated:now},{merge:true});
  try{["vocab","grammar"].forEach(k=>sessionStorage.removeItem("el_gp_"+H.g+"_"+k))}catch(e){}   // 📊 the class game board's ticks read this group's results again
  try{await w.commit()}catch(e){savedSid=0;console.warn("results",e);H.err="⚠ Results not saved: "+e.message;draw()}
}

// 🧑‍💻 each student's XP, crate and badges (cb-av.js award), saved in the same batch; their Chromebook shows what they won (cb.rw)
function hackers(w,M,now){if(SR){H.rw={};H.ups=[];publish(true);return}const R=rankList(),rw={},ups=[];
  Object.entries(H.players).forEach(([em,p])=>{if(isGuest(em))return;const c=p.cb||{},id=CB.pid(em),m=M[em]||{},n=Object.keys(m).length,r=Object.values(m).filter(z=>z.ok).length;
    const hr=Object.values(H.hr),place=R.findIndex(z=>z.id===id)+1;
    const A=AV.award(H.av[em],{n,r,place,players:R.length,bs:+c.bs||0,hk:hr.filter(h=>h.f===id&&h.ok).length,bl:hr.filter(h=>h.t===id&&h.blk&&!h.pr).length,group:H.g});
    const wear=c.wear&&typeof c.wear==="object"?AV.look(H.av[em],c.wear):null;
    if(A){if(wear&&!A.rw.g)["v","p","pt","fx"].forEach(k=>A.doc.on[k]=wear[k]||"");
      A.doc.at=now;w.set(S.doc(db,"cbAv",em),A.doc,{merge:true});H.av[em]=Object.assign({},H.av[em],A.doc);rw[id]=A.rw;
      if(A.rw.r1>A.rw.r0){const P=pl()[id]||{};ups.push({nm:nameOf(em),r:A.rw.r1,lk:Object.assign({a:P.av},P.hv)})}}
    else if(wear){const on={};["v","p","pt","fx"].forEach(k=>on[k]=wear[k]||"");w.set(S.doc(db,"cbAv",em),{on,group:H.g,at:now},{merge:true});H.av[em]=Object.assign({},H.av[em],{on})}});
  H.rw=rw;H.ups=ups;ups.forEach(u=>say(`⭐ <b>${esc(u.nm)}</b> is now a <b>${esc(AV.RANKS[u.r-1].n)}</b>!`,"hack"));publish(true)}

/* ---------- 🎓 Class mode / 🏁 End the class after the game (cm-after.js; Roger, 17 Nov 2026) ---------- */
// the class tab itself (sessionStorage el_cm) goes back to its page as before; any other board: cm-after.js. The results are saved first.
let cmBusy="";
async function afterGame(kind){const g=H.g;if(!g||cmBusy)return;
  if(kind==="cm"&&cmt()&&cmt().g===g)return backToClass();
  cmBusy=kind;lastEnd="";draw();if(H.phase==="play")finish();
  try{await saveResults()}catch(e){console.warn("results",e)}
  guestStop(FB,g,H.guest);H.guest="";
  quiet=true;clearTimeout(pubT);if(ansStop)ansStop();ansStop=null;clearInterval(beat);G.music("");Object.assign(H,{g:"",sid:0,phase:"pick",end:0,hr:{},players:{},feed:[]});keep();
  try{await(kind==="cm"?CA.toClass(g):CA.endClass(g))}catch(e){cmBusy="";quiet=false;H.err="⚠ Not saved: "+e.message;draw()}}

/* ---------- 🎓 back to class mode (as the class game board) ---------- */
async function backToClass(){const g=cmt()&&cmt().g;if(!g)return;const playing=H.sid&&H.g===g;if(H.phase==="play")finish();await saveResults();
  if(playing)try{await S.setDoc(S.doc(db,"live",g),{cmBack:Date.now(),on:false,at:S.serverTimestamp()},{merge:true})}catch(e){H.err="⚠ The students were not sent back: "+e.message;draw();return}
  let x=null;try{x=JSON.parse(sessionStorage.getItem("el_cm_last")||"null")}catch(e){}
  Object.assign(H,{g:"",sid:0,phase:"pick"});keep();
  const u=x&&x.u?new URL("../../"+x.u,location.href):new URL(BACK||"../../teacher.html",location.href);if(x&&x.p)u.hash=x.p;location.href=u.href}

/* ---------- screens ---------- */
// also before a game starts (choose a game, choose the group): the class tab just goes back to its page (Roger, 1 Dec 2026: "Here I
// should see go back to Class Mode", on Code Breakers' start screen)
const back=()=>cmt()&&(!H.sid||cmt().g===H.g)?`<button class="btn cm" data-do="cmback">🎓 Back to class mode</button> `:BACK?`<a class="btn ghost" href="${esc(BACK)}">← Learning Path</a> `:"";
function top(){return `<div class="top"><span class="pill">📡 ${esc(groupName(H.g))}</span><span class="pill">${EMO} ${Object.keys(H.players).length}</span><span class="pill lpn">${esc(gameName())}</span><span class="sp"></span>
  ${H.err?`<span class="pill" style="background:#b3261e">${esc(H.err)}</span>`:""}<button class="btn ghost" data-do="mute" title="Music and sounds (M)">${G.sound()?"🔊":"🔇"}</button>
  ${H.phase==="play"?`<button class="btn ghost" data-do="more" title="Two more minutes">${SR?"🫧 ":""}+2 min</button>`:""}${H.phase!=="end"?back():""}<button class="btn ghost" data-do="end">${Date.now()-endArm<3000?(H.phase==="play"?"Tap again: end now":"Tap again to close"):"■ End"}</button></div>`}
function rankList(){const P=pl(),E={};Object.keys(H.players).forEach(em=>E[CB.pid(em)]=em);return Object.entries(P).map(([id,p])=>({id,...p,em:E[id]||""})).sort((a,b)=>b.s-a.s||a.nm.localeCompare(b.nm))}
// 🏆 rankings (rank.js; Roger, 9 Dec 2026: "vull ranking generals i per nivells als games"): the end screen's 🏅 / 🎚 / 🏆 switch (H.rk) and the
// live ranking's level chips (H.rkl: one level's race on the projector; "" = everyone). The levels load the first time they are needed.
// 🎟 ✕ beside a guest on the lobby list: take them out
const gx=p=>isGuest(p.em)?`<button class="gkx" data-do="gkick" data-e="${esc(p.em)}" title="Take this guest out of the game" aria-label="Take ${esc(p.nm)} out">✕</button>`:"";
const rkCourse=()=>((window.EL_GROUPS||[]).find(x=>x.id===H.g)||{}).course;
let rkAsk="";const rkNeed=()=>{if(window.ELRank&&!ELRank.ready(H.g)&&rkAsk!==H.g&&(rkAsk=H.g))ELRank.load(H.g,rkCourse(),H.term,{S,db}).then(()=>{lastEnd="";draw()})};
const rkUnit=()=>SR?"⛽":"bits";
const rkChips=R=>{if(!window.ELRank)return "";rkNeed();return ELRank.chips(R.map(p=>p.em).filter(e=>H.names[e]),H.rkl)};
function rkEnd(R){const v=H.rk||"all";if(!window.ELRank)return {v:"all",tabs:"",html:""};if(v!=="all")rkNeed();
  return {v,tabs:ELRank.tabs(v),html:v==="lv"?ELRank.levels(R.filter(p=>H.names[p.em]).map(p=>({em:p.em,nm:p.nm,n:p.s})),rkUnit()):v==="term"?ELRank.term(H.names,H.pts,H.term):""}}
function draw(){
  if(!H.user){app$.innerHTML=`<div class="center"><div class="card msg pop"><h2>${NAME}</h2><p>This is the teacher's board. Sign in with the teacher's account.</p><p><button class="btn go" data-do="signin">Sign in with Google</button></p></div></div>`;return}
  if(!H.teacher){app$.innerHTML=`<div class="center"><div class="card msg pop"><h2>${NAME}</h2><p>This is the teacher's board. When your teacher starts the game, it opens by itself on your screen.</p><p><a class="btn go" href="play.html">Go to the game screen</a></p></div></div>`;return}
  if(!H.games.length){   // choose a learning path
    const L=window.EL_GAMES||[],lps=[];L.forEach(d=>{const k=lpKeyOf(d);if(!/-lp[1-3]$/.test(k))return;if(!lps.some(x=>x.k===k))lps.push({k,d})});
    const by=c=>lps.filter(x=>x.d.course===c).sort((a,b)=>(a.d.ls+a.d.lp).localeCompare(b.d.ls+b.d.lp,"en",{numeric:true}));
    // each learning path: 📚 its vocabulary game, 🧩 its grammar game, or both in one round (Roger, 16 Nov 2026: any game as Code Breakers)
    const opts=x=>lpGames(x.k).map(d=>`<button class="btn cbone" data-do="game" data-id="${esc(d.id)}">${d.kind==="vocab"?"📚 Vocabulary":"🧩 Grammar"}</button>`).join("")+`<button class="btn cbone" data-do="lp" data-k="${esc(x.k)}">📚 + 🧩 Both</button>`;
    app$.innerHTML=`<div class="center"><div><h1 class="logo pop">${NAME}</h1><p class="sub">Choose a game: the vocabulary, the grammar or both of a learning path, each student at their own pace.</p>
      <div class="courses">${["2eso","4eso"].map(c=>`<section class="course"><h2>${c==="2eso"?"2 ESO":"4 ESO"}</h2><div class="picks">${by(c).map(x=>`<div class="cblp"><span class="e">${EMO}</span><span class="nm">${esc(x.d.lp)}<br><small style="opacity:.7">${esc(x.d.ls)}</small></span><span class="cbopts">${opts(x)}</span></div>`).join("")}</div></section>`).join("")}</div>
      <p>${back()}<a class="btn ghost" href="${SR?"codebreakers.html":"spacerescue.html"}">${SR?"🕵️ Code Breakers":"🚀 Space rescue"}</a> <a class="btn ghost" href="host.html">🎮 Class games</a> <a class="btn ghost" href="../../teacher.html">← Dashboard</a></p></div></div>`;return}
  if(!H.L){app$.innerHTML=`<div class="center"><p>Loading the questions…</p></div>`;return}
  if(H.phase==="pick"||!H.g){const gs=(window.EL_GROUPS||[]).filter(g=>g.course===meta().course),n=H.L.pool.length,nx=H.L.pool.filter(q=>q.extra).length;
    const quiz=one()?`<a class="btn ghost" href="host.html?deck=${encodeURIComponent(H.games[0].id)}${BACK?"&from="+encodeURIComponent(BACK):""}">🎮 Play it as a quiz instead</a> `:"";
    app$.innerHTML=`<div class="center"><div><h1 class="logo pop">${NAME}</h1>${H.note?`<p class="card msg cbnote pop">${esc(H.note)}</p>`:""}<p class="sub"><b>${esc(gameName())}</b> · ${esc(meta().ls||"")}<br>${one()?"":H.games.map(d=>esc(d.title)).join(" + ")+" · "}${n} questions${nx?` (${nx} new ones first)`:""}${H.tp?` · ✅ only the points you ticked${rvIds().length?", with 🔁 review":""}`:""} · no theory</p>
      <p class="sub">${SR?"Each student answers at their own pace. A right answer opens a cargo pod (⛽ fuel, 🛢️ big tank, 🚀 turbo or ☄️ meteor) that flies their rocket from planet to planet: each planet they reach rescues an astronaut. The time is their 🫧 oxygen. Only the % right counts for their marks."
        :"Each student answers at their own pace. A right answer opens a file: 💾 bits, ⚡ double, 🛡️ firewall, 🦠 virus or 💻 hack (steal bits by cracking a player's password). Only the % right counts for their marks."}</p>
      <div class="picks">${gs.map(g=>`<button class="btn go deckbtn" data-do="group" data-g="${g.id}">▶ ${esc(g.name)}</button>`).join("")}</div>
      <p>${back()}${quiz}<button class="btn ghost" data-do="lps">← Other games</button> <a class="btn ghost" href="host.html">🎮 Class games</a></p></div></div>`;return}
  const R=rankList();
  if(SR)return drawSR(R);
  if(H.phase==="lobby"){
    app$.innerHTML=top()+`<div class="main"><div class="center" style="padding:0"><div style="width:100%"><h1 class="logo pop">🕵️ Code Breakers</h1>
      <div class="join"><div class="card">💻 Sign in on your Chromebook and <b>choose your secret password</b>.</div><div class="count">🕵️ ${R.length} player${R.length===1?"":"s"}</div></div>
      <div class="cbmins"><span>⏱ Time:</span>${MINS.map(m=>`<button class="btn${m===H.mins?" go":" ghost"}" data-do="mins" data-m="${m}">${m} min</button>`).join("")}<button class="btn go" data-do="go" style="font-size:1.2em">Start ▶</button></div>
      ${guestBox(H.guest,esc)}
      <div class="names">${R.map(p=>`<span class="cbnm">${AV.svg(Object.assign({a:p.av},p.hv),{mini:true,size:34})} ${esc(p.nm)} ${p.pw?"🔒":"<small>…</small>"}${gx(p)}</span>`).join("")||'<span style="background:none;color:#fff;box-shadow:none;opacity:.8">Waiting for students…</span>'}</div></div></div></div>`;return}
  const t=totals(),RL=H.rkl&&window.ELRank?R.filter(p=>ELRank.lvOf(p.em)===H.rkl):R,mx=Math.max(1,...RL.map(p=>p.s));
  const rows=RL.slice(0,12).map((p,k)=>`<div class="cbrow"><span class="rk">${k+1}</span><span class="av">${AV.svg(Object.assign({a:p.av},p.hv),{mini:true,size:44})}</span><span class="nm">${esc(p.nm)}${p.sh>Date.now()?" 🛡️":""}</span><span class="trk"><i style="width:${Math.round(p.s/mx*100)}%"></i></span><span class="bt">${p.s}</span></div>`).join("");
  // the end screen is drawn once (late saves from the Chromebooks would restart the podium's animation); again only if the numbers change
  if(H.phase==="end"){const ek=H.sid+":"+R.map(p=>p.id+":"+p.s+":"+(p.hv&&p.hv.r)).join(",")+":"+t.n+":"+H.err+":"+endArm+":"+H.ups.length+":"+(H.rk||"")+":"+(window.ELRank&&ELRank.ready(H.g));if(ek===lastEnd&&app$.querySelector(".rktabs,.cbpod"))return;lastEnd=ek;
    const pod=[R[1],R[0],R[2]],cls=["p2","p1","p3"],medal=["🥈","🥇","🥉"],rk=rkEnd(R);
    app$.innerHTML=top()+`<div class="main"><div class="center" style="padding:0"><div style="width:100%">
      <div style="display:flex;align-items:center;justify-content:center;gap:28px;flex-wrap:wrap">${t.n?G.ring(t.r/t.n*100,"the class got right","150px"):""}<div><h1 class="logo pop" style="margin:0">⏱ Time's up!</h1><p class="sub">${t.n} answers · ${t.r} right · every right answer is +1 point</p></div></div>
      ${rk.tabs}${rk.v!=="all"?rk.html:`<div class="podium cbpod"${R.length?"":" hidden"}>${pod.map((x,k)=>x?`<div class="${cls[k]} slidein" style="animation-delay:${[.8,1.6,0][k]}s"><span class="nm"><span class="cbpav">${AV.svg(Object.assign({a:x.av},x.hv),{mini:true,size:k===1?72:60})}</span>${esc(x.nm)}<br><span class="sc">💾 ${x.s} bits</span></span><span class="blk">${medal[k]}</span></div>`:"<div></div>").join("")}</div>`}
      ${H.ups.length&&rk.v==="all"?`<div class="cbups">${H.ups.map(u=>`<span class="cbup pop">${AV.svg(u.lk,{mini:true,size:40})} ⭐ <b>${esc(u.nm)}</b> → ${esc(AV.RANKS[u.r-1].n)}</span>`).join("")}</div>`:""}
      <p><button class="btn go" data-do="finish">Finish</button> <button class="btn ghost" data-do="again">Play again</button> <a class="btn ghost" href="results.html?g=${encodeURIComponent(H.g)}" target="_blank" rel="noopener">📊 Results</a></p><p class="cmafter">${CA.btns(H.g,cmBusy)}</p></div></div></div>`;return}
  app$.innerHTML=top()+`<div class="main cbplay"><div class="cbhead"><div class="cbtime${left()<30e3?" low":""}" id="cbtime">⏱ ${fmt(left())}</div>
      <div class="cbstat"><b>${t.n}</b> answers · <b>${t.n?Math.round(t.r/t.n*100):0} %</b> right${rkChips(R)}</div></div>
    <div class="cbcols"><div class="card cbrank">${rows||'<p class="muted">Nobody has bits yet…</p>'}</div>
      <div class="cbfeed">${H.feed.map((f,i)=>`<div class="cbev ${f.k}${i===0&&Date.now()-f.at<3000?" pop":""}">${f.h}</div>`).join("")||'<div class="cbev">💻 Hacks, viruses and firewalls show up here.</div>'}</div></div></div>`;
}
function drawTime(){const e=$("#cbtime");if(e){e.textContent=(SR?"🫧 ":"⏱ ")+fmt(left());e.classList.toggle("low",left()<30e3)}
  const o=$("#srox");if(o)o.style.width=oxy()+"%"}
// 🚀 Space rescue's board: the lobby (rockets on the launch pad), the race (oxygen, each rocket on its way past the planets, the news) and
// the end (podium, the astronauts the class rescued)
const oxy=()=>{const t=Math.max(1,H.end-(H.t0||H.end-H.mins*60e3));return Math.max(0,Math.min(100,left()/t*100))};
const rescued=R=>R.reduce((t,p)=>t+(p.rs||0),0);
function drawSR(R){const rkt=(p,s)=>X.rocket(p.av,{size:s});
  if(H.phase==="lobby"){
    app$.innerHTML=top()+`<div class="main"><div class="center" style="padding:0"><div style="width:100%"><h1 class="logo pop">🚀 Space rescue</h1>
      <div class="join"><div class="card">💻 Sign in on your Chromebook: <b>your rocket is on the launch pad</b>.</div><div class="count">🚀 ${R.length} rocket${R.length===1?"":"s"}</div></div>
      <p class="sub srstory">Astronauts are stranded on the planets. Answer right to fuel your rocket and rescue them before the oxygen runs out!</p>
      <div class="cbmins"><span>🫧 Oxygen:</span>${MINS.map(m=>`<button class="btn${m===H.mins?" go":" ghost"}" data-do="mins" data-m="${m}">${m} min</button>`).join("")}<button class="btn go" data-do="go" style="font-size:1.2em">Launch 🚀</button></div>
      ${guestBox(H.guest,esc)}
      <div class="names srpad">${R.map(p=>`<span class="cbnm">${rkt(p,34)} ${esc(p.nm)}${gx(p)}</span>`).join("")||'<span style="background:none;color:#fff;box-shadow:none;opacity:.8">Waiting for students…</span>'}</div></div></div></div>`;return}
  const t=totals(),res=rescued(R);
  if(H.phase==="end"){const ek=H.sid+":"+R.map(p=>p.id+":"+p.s+":"+p.rs).join(",")+":"+t.n+":"+H.err+":"+endArm+":"+(H.rk||"")+":"+(window.ELRank&&ELRank.ready(H.g));if(ek===lastEnd&&app$.querySelector(".rktabs,.cbpod"))return;lastEnd=ek;
    const pod=[R[1],R[0],R[2]],cls=["p2","p1","p3"],medal=["🥈","🥇","🥉"],rk=rkEnd(R);
    app$.innerHTML=top()+`<div class="main"><div class="center" style="padding:0"><div style="width:100%">
      <div style="display:flex;align-items:center;justify-content:center;gap:28px;flex-wrap:wrap">${t.n?G.ring(t.r/t.n*100,"the class got right","150px"):""}<div><h1 class="logo pop" style="margin:0">🫧 Out of oxygen!</h1><p class="sub">🧑‍🚀 The class rescued <b>${res}</b> astronaut${res===1?"":"s"} · ${t.n} answers · ${t.r} right · every right answer is +1 point</p></div></div>
      ${rk.tabs}${rk.v!=="all"?rk.html:`<div class="podium cbpod"${R.length?"":" hidden"}>${pod.map((x,k)=>x?`<div class="${cls[k]} slidein" style="animation-delay:${[.8,1.6,0][k]}s"><span class="nm"><span class="cbpav">${rkt(x,k===1?76:62)}</span>${esc(x.nm)}<br><span class="sc">⛽ ${x.s} · 🧑‍🚀 ${x.rs}</span></span><span class="blk">${medal[k]}</span></div>`:"<div></div>").join("")}</div>`}
      <p><button class="btn go" data-do="finish">Finish</button> <button class="btn ghost" data-do="again">Play again</button> <a class="btn ghost" href="results.html?g=${encodeURIComponent(H.g)}" target="_blank" rel="noopener">📊 Results</a></p><p class="cmafter">${CA.btns(H.g,cmBusy)}</p></div></div></div>`;return}
  // the race: every rocket on the same map as the Chromebooks' strip (Earth, then one equal step per planet)
  const at=f=>X.pos(f).toFixed(1);
  const marks=`<span class="srpm" style="left:0">${X.planet(X.EARTH,30)}<small>Earth</small></span>`+X.PLANETS.map((p,i)=>`<span class="srpm" style="left:${X.stop(i).toFixed(1)}%" title="${esc(p.n)}">${X.planet(p,30)}<small>${esc(p.n)}</small></span>`).join("");
  const RL=H.rkl&&window.ELRank?R.filter(p=>ELRank.lvOf(p.em)===H.rkl):R;
  const rows=RL.slice(0,12).map((p,k)=>`<div class="srrow"><span class="rk">${k+1}</span><span class="nm">${esc(p.nm)}</span><span class="srtrk">${X.PLANETS.map((q,i)=>`<i class="srdot${p.s>=q.at||i<p.rs?" ok":""}" style="left:${X.stop(i).toFixed(1)}%"></i>`).join("")}<span class="srgo" style="left:${at(p.s)}%">${X.rocket(p.av,{size:40,flame:true,cls:"side"})}</span></span><span class="bt">⛽ ${p.s}</span><span class="rs">${p.rs?"🧑‍🚀 "+p.rs:""}</span></div>`).join("");
  app$.innerHTML=top()+`<div class="main cbplay srplay"><div class="cbhead"><div class="srox"><div class="cbtime${left()<30e3?" low":""}" id="cbtime">🫧 ${fmt(left())}</div><span class="srbar" title="Oxygen"><i id="srox" style="width:${oxy()}%"></i></span><small class="srlab">Oxygen</small></div>
      <div class="cbstat">🧑‍🚀 <b>${res}</b> rescued · <b>${t.n}</b> answers · <b>${t.n?Math.round(t.r/t.n*100):0} %</b> right${rkChips(R)}</div></div>
    <div class="cbcols"><div class="card cbrank srmap"><div class="srrow srhead"><span></span><span class="nm"></span><span class="srtrk">${marks}</span><span></span><span></span></div>${rows||'<p class="muted">The rockets are getting ready…</p>'}${RL.length>12?`<p class="muted srmore">+ ${RL.length-12} more rockets</p>`:""}</div>
      <div class="cbfeed">${H.feed.map((f,i)=>`<div class="cbev ${f.k}${i===0&&Date.now()-f.at<3000?" pop":""}">${f.h}</div>`).join("")||'<div class="cbev">🧑‍🚀 Rescues, turbos and meteors show up here.</div>'}</div></div></div>`}

let endArm=0,lastEnd="";
app$.addEventListener("click",async e=>{const b=e.target.closest("[data-do]");if(!b)return;const d=b.dataset.do;
  if(d==="signin"){try{const p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});await A.signInWithPopup(auth,p)}catch(x){console.warn("sign in",x)}}
  if(d==="game"||d==="lp"||d==="lps"){H.tp=null;H.rn=H.rs=0}
  if(d==="game"){H.games=lpGames("","",b.dataset.id);history.replaceState(null,"","?game="+encodeURIComponent(b.dataset.id));H.L=null;draw();await loadLP();draw()}
  if(d==="lp"){H.games=lpGames(b.dataset.k);history.replaceState(null,"","?lp="+encodeURIComponent(b.dataset.k));H.L=null;draw();await loadLP();draw()}
  if(d==="lps"){H.games=[];H.L=null;history.replaceState(null,"",location.pathname);draw()}
  if(d==="group")startGame(b.dataset.g);
  if(d==="mins"){H.mins=+b.dataset.m;keep();draw()}
  if(d==="go")go();
  if(d==="more")more();
  if(d==="mute"){G.sound(!G.sound());draw()}
  if(d==="end"){if(Date.now()-endArm<3000){endArm=0;if(H.phase==="play")finish();else endGame()}else{endArm=Date.now();draw();setTimeout(draw,3100)}}
  if(d==="finish")endGame();
  if(d==="again"){const g=H.g;endGame(true);startGame(g)}
  if(d==="rkview"){H.rk=b.dataset.v;lastEnd="";draw()}
  if(d==="rklv"){H.rkl=b.dataset.l||"";draw()}
  if(d==="guests"&&H.g&&H.sid&&!H.guest){b.disabled=true;try{H.guest=await guestCode(FB);keep();draw();await guestStart(FB,H.g,H.sid,H.guest)}catch(x){H.guest="";keep();H.err="⚠ Guests can't join: "+x.message}draw()}
  if(d==="gkick"){const id=b.dataset.e;guestKick(FB,H.g,id).catch(x=>{H.err="⚠ "+x.message;draw()});delete H.players[id];draw()}
  if(d==="cmback")backToClass();
  if(d==="cmclass")afterGame("cm");
  if(d==="cmendclass")afterGame("end");
});
addEventListener("keydown",e=>{if(e.key==="m"||e.key==="M"){G.sound(!G.sound());draw()}});
async function loadLP(){if(!H.games.length)return;const L=await CB.load(H.games.map(d=>d.id),wordDecks(),{rv:rvIds(),tp:H.tp,n:H.rn,seed:H.rs});L.byKey={};L.pool.forEach(q=>L.byKey[q.key]=q);H.L=L}

A.onAuthStateChanged(auth,async u=>{
  H.user=u;H.teacher=!!u&&TEACHERS.includes((u.email||"").toLowerCase());
  if(H.teacher&&H.games.length&&!H.L){draw();await loadLP()}
  if(H.teacher&&H.L&&H.g&&H.sid){if(H.phase==="lobby")G.music(SR?"spaceLobby":"lobby");else if(H.phase==="play")G.music(SR?"spaceThink":"think");startGroup()}
  // from the class game board's 🕵️ Code Breakers choice (&g=<group>&go=1): the lobby for that group at once, once (the address forgets it)
  else if(H.teacher&&H.L&&!H.sid&&URLP.get("go")==="1"){const g=URLP.get("g")||"",ok=(window.EL_GROUPS||[]).some(x=>x.id===g&&x.course===meta().course);
    URLP.delete("go");URLP.delete("g");history.replaceState(null,"","?"+URLP.toString());if(ok)return startGame(g)}
  draw();
});

{const st=document.createElement("style");st.textContent=GUEST_CSS+`.cbnm .gkx{border:0;background:rgba(0,0,0,.12);color:inherit;border-radius:999px;width:1.4em;height:1.4em;font:inherit;font-size:.75em;cursor:pointer;margin-left:.3em}`;document.head.append(st)}
