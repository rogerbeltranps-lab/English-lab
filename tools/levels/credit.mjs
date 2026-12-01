// 📐 The level of an auto-checked step counts tries (Roger, 30 Nov 2026: "go ahead with 1 and correct the marks done"; docs/REQUIREMENTS.md § 8 📐).
// The pages work out state.cr[step] themselves from now on (ls2-engine.js credit()). This tool works it out for the steps checked BEFORE that,
// from what the students' progress already keeps, and saves it in their progress copy (students/{uid}/progress/{ls}.data[LP key]):
//   node tools/levels/credit.mjs            dry run: how many steps change and how the levels move (NA · AS · AN · AE); nothing is written
//   node tools/levels/credit.mjs --apply    writes them (only on Roger's "apply"); a copy of every document it changes goes to --backup first
//   --since=YYYY-MM-DD   only steps last checked from that day (default 2026-11-23: the tabs that can count in 📐 levels from 30 Nov)
//   --backup=<dir>       where the copies go (default /mnt/project-files/alumnes/levels-credit-backup/)
// For each step: state.items[id_route] (the first check of each counted question), state.ans[id] (each question's answer now: ok, and its
// wrong checks: tries[prefix + position]). Right at the first check = 1; wrong first, right now: 1 wrong check = ½, 2 or more = 0;
// wrong now = 0. What it cannot know exactly: a reading or listening question (choose an option) kept no count of wrong picks, so a
// wrong first pick that is right now counts ½. A step already with state.cr (checked on the new pages) is left as it is.
// Never pastes names: it prints only counts. Sign-in: FIREBASE_SERVICE_ACCOUNT, else the Firebase CLI login (as tools/inclusion/apply.mjs).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import {fileURLToPath} from "node:url";

const PROJECT="english-lab-ietm",ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"../.."),ARGS=process.argv.slice(2);
const APPLY=ARGS.includes("--apply"),opt=n=>{const a=ARGS.find(x=>x.startsWith("--"+n+"="));return a?a.slice(n.length+3):null};
const SINCE=opt("since")||"2026-11-23",BACKUP=opt("backup")||"/mnt/project-files/alumnes/levels-credit-backup";
const LSS={"4eso-seasons-and-celebrations":"4eso/seasons-and-celebrations","2eso-free-time-live":"2eso/free-time-live"};
const CRED=w=>!w?1:w===1?0.5:0,LV=p=>p>=9?"AE":p>=7?"AN":p>=5?"AS":"NA",qid=it=>String(it&&(it.id||it.q)||"");

// every learning path's data by its key (the native route's panels too)
const DATA={};
for(const dir of Object.values(LSS)){const dd=path.join(ROOT,dir,"data");
  for(const f of fs.readdirSync(dd).filter(f=>f.endsWith(".js"))){const ctx={console};ctx.window=ctx;vm.createContext(ctx);
    try{vm.runInContext(fs.readFileSync(path.join(dd,f),"utf8"),ctx);const nf=path.join(dd,"native",f);if(ctx.LP&&fs.existsSync(nf))vm.runInContext(fs.readFileSync(nf,"utf8"),ctx)}catch(e){continue}
    if(ctx.LP&&ctx.LP.key&&Array.isArray(ctx.LP.panels))DATA[ctx.LP.key]=ctx.LP}}

async function token(){
  const sa=process.env.FIREBASE_SERVICE_ACCOUNT;
  if(sa){const t=sa.trim().replace(/^['"]|['"]$/g,""),k=JSON.parse(t.startsWith("{")?t:Buffer.from(t,"base64").toString("utf8")),
    now=Math.floor(Date.now()/1000),b=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
    const un=b({alg:"RS256",typ:"JWT"})+"."+b({iss:k.client_email,scope:"https://www.googleapis.com/auth/datastore",aud:"https://oauth2.googleapis.com/token",iat:now,exp:now+3600});
    const jwt=un+"."+crypto.createSign("RSA-SHA256").update(un).sign(k.private_key).toString("base64url");
    const j=await (await fetch("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion:jwt})})).json();
    if(!j.access_token)throw new Error("Service account token: "+JSON.stringify(j));return j.access_token}
  const f=path.join(process.env.XDG_CONFIG_HOME||path.join(os.homedir(),".config"),"configstore","firebase-tools.json");
  const rt=fs.existsSync(f)&&JSON.parse(fs.readFileSync(f,"utf8")).tokens?.refresh_token;
  if(!rt)throw new Error("No FIREBASE_SERVICE_ACCOUNT and not signed in to the Firebase CLI.");
  const j=await (await fetch("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({grant_type:"refresh_token",refresh_token:rt,
    client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com",client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi"})})).json();   // the Firebase CLI's public client
  if(!j.access_token)throw new Error("Token: "+JSON.stringify(j));return j.access_token}
const TOK=await token(),BASE=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
async function api(u,o={}){const r=await fetch(u,Object.assign({},o,{headers:{Authorization:"Bearer "+TOK,"Content-Type":"application/json"}}));
  if(!r.ok){const t=await r.text();if(r.status===404)return null;throw new Error(r.status+" "+t.slice(0,300))}return r.json()}
const strOf=v=>v&&v.stringValue!=null?v.stringValue:null;

// one learning path's state → the steps it would change
function work(lpKey,state){
  const LP=DATA[lpKey],out=[];if(!LP||!state||!state.items)return out;
  for(const [rk,R] of Object.entries(state.items)){
    if(!R||!R.per||!Array.isArray(R.q))continue;const m=/^(.*)_(beginners|insecure|safe|daring|native)$/.exec(rk);if(!m)continue;
    const id=m[1],level=m[2],k=id==="vocab"?"practice":id,L=(state.last||{})[k]||(state.tries||{})[k];
    if(!L||!(+L.max>0)||(state.cr&&state.cr[k]))continue;
    if(String(L.date||"").slice(0,10)<SINCE)continue;
    let p=LP.panels.find(x=>x.id===id);if(level==="native"&&LP.native&&LP.native[id])p=Object.assign({},p,LP.native[id]);
    const src=p&&(id==="vocab"?p.practice:p.items);if(!Array.isArray(src)){out.push({k,skip:"no data"});continue}
    const A=state.ans&&state.ans[id],useA=A&&Array.isArray(A.q)&&(!A.l||A.l===level);
    const tr={};if(useA)Object.entries(A.tries||{}).forEach(([x,n])=>{const mm=/^(.*?)(\d+)$/.exec(x);if(mm)tr[+mm[2]]=Math.max(tr[+mm[2]]||0,+n||0)});
    let s=0,mc=0;const C={w:{},f:{}};
    R.q.forEach((q,j)=>{const it=src[q];if(!it)return;const key=qid(it),pos=useA?A.q.indexOf(key):-1;
      const okNow=pos>=0&&Array.isArray(A.ok)?!!A.ok[pos]:!!R.ok[j];
      if(R.ok[j]){C.f[key]=1;if(okNow)s+=1;return}
      const w=Math.max(1,pos>=0?tr[pos]||0:0);C.w[key]=w;if(okNow){C.f[key]=1;s+=CRED(w);if(!(pos>=0&&tr[pos]))mc++}});
    s=Math.min(s,+L.score||0);   // never above the latest score (a step started again keeps its old first check in state.items)
    const before=LV(L.score/L.max*10),after=LV(s/L.max*10);
    out.push({k,cr:Object.assign(C,{score:s,max:+L.max,level,date:L.date,old:1}),before,after,diff:L.score-s,guess:mc});
  }
  return out;
}

const studs=[];let pt="";do{const j=await api(`${BASE}/students?pageSize=300&mask.fieldPaths=group${pt?"&pageToken="+pt:""}`);(j&&j.documents||[]).forEach(d=>studs.push({uid:d.name.split("/").pop(),group:strOf((d.fields||{}).group)}));pt=j&&j.nextPageToken}while(pt);
const T30={};const T={docs:0,steps:0,changed:0,moves:{},byGroup:{},guess:0,skip:0},writes=[];
for(const s of studs){for(const ls of Object.keys(LSS)){
  const d=await api(`${BASE}/students/${s.uid}/progress/${ls}`);if(!d)continue;const data=((d.fields||{}).data||{}).mapValue;const F=(data&&data.fields)||{};
  const upd={};
  for(const [key,v] of Object.entries(F)){const raw=strOf(v);if(!raw||!DATA[key])continue;let st;try{st=JSON.parse(raw)}catch(e){continue}
    const res=work(key,st);if(!res.length)continue;let any=false;
    res.forEach(r=>{if(r.skip){T.skip++;return}T.steps++;st.cr=st.cr||{};st.cr[r.k]=r.cr;any=true;T.guess+=r.guess;
      if(String(r.cr.date||"")>="2026-11-30"){const m2=r.before+" → "+r.after;T30[m2]=(T30[m2]||0)+1}
      if(r.before!==r.after){T.changed++;const mv=r.before+" → "+r.after;T.moves[mv]=(T.moves[mv]||0)+1;const g=s.group||"?";T.byGroup[g]=(T.byGroup[g]||0)+1}});
    if(any)upd[key]=JSON.stringify(st)}
  if(Object.keys(upd).length){T.docs++;writes.push({uid:s.uid,ls,upd,doc:d})}}}
console.log(`Students read: ${studs.length} · progress documents to update: ${T.docs} · steps worked out: ${T.steps} (since ${SINCE})`);
console.log(`Steps whose level changes: ${T.changed}`);Object.entries(T.moves).sort((a,b)=>b[1]-a[1]).forEach(([m,n])=>console.log(`  ${m}: ${n}`));
console.log("Of them, steps last checked from Mon 30 Nov (the ones whose level counts now):",JSON.stringify(T30));
console.log("By group:",JSON.stringify(T.byGroup));
console.log(`Reading/listening questions fixed later with no count of wrong picks (counted ½): ${T.guess} · steps with no data: ${T.skip}`);
if(!APPLY){console.log("Dry run: nothing written. Add --apply on Roger's \"apply\".");process.exit(0)}
fs.mkdirSync(BACKUP,{recursive:true});const stamp=new Date().toISOString().replace(/[:.]/g,"-");
fs.writeFileSync(path.join(BACKUP,`progress-before-${stamp}.json`),JSON.stringify(writes.map(w=>({uid:w.uid,ls:w.ls,doc:w.doc}))));
let n=0;for(const w of writes){const fields={};Object.entries(w.upd).forEach(([k,v])=>fields[k]={stringValue:v});
  const mask=Object.keys(w.upd).map(k=>"updateMask.fieldPaths="+encodeURIComponent("data.`"+k+"`")).join("&");
  await api(`${BASE}/students/${w.uid}/progress/${w.ls}?${mask}&currentDocument.updateTime=${encodeURIComponent(w.doc.updateTime)}`,{method:"PATCH",body:JSON.stringify({fields:{data:{mapValue:{fields}}}})});n++}
console.log(`Written: ${n} documents. Backup: ${BACKUP}`);
