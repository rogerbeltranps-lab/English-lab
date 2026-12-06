// 🤝 Inclusion: tick many students at once from a private list (Roger, 28 Nov 2026: "since you already know the students with the
// characteristics, you can tick them already"). docs/REQUIREMENTS.md § 8 "Inclusion"; AGENTS.md "Inclusion".
//   node tools/inclusion/apply.mjs <ticks.json>            dry run: who would get which profiles and adaptations; nothing is written
//   node tools/inclusion/apply.mjs <ticks.json> --apply    writes them (only on Roger's "apply")
//   --force   also changes a student Roger has already set on the dashboard (without it they are left as they are)
// ticks.json is PRIVATE (it holds names and needs: it lives in project files › alumnes/psi/, never in the repo):
//   [{ "who": "surname first-name words, enough to find one student on the student list", "p": ["cur","dil"],     ← EL_INC_PROFILES keys
//      "set": {"lvl":"2s"}, "off": ["net"], "note": "only the teacher reads it" }]
// Each student's adaptations are what their profiles bring (elIncFrom, with Roger's own table settings/inclusion.map when he has one),
// plus "set", minus "off". Saved exactly as the dashboard saves them: roster/{email}.inc = plain switches, no plan or need named (the
// student's pages read it); settings/inclusion.p[email] = profiles and .n[email] = note, which only the teacher can read.
// Sign-in: FIREBASE_SERVICE_ACCOUNT, else the Firebase CLI login (as tools/marking/marks.mjs). It prints names: never paste its output in a PR.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import {fileURLToPath} from "node:url";

const PROJECT="english-lab-ietm",ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"../.."),ARGS=process.argv.slice(2);
const FILE=ARGS.find(a=>!a.startsWith("--")),APPLY=ARGS.includes("--apply"),FORCE=ARGS.includes("--force");
if(!FILE){console.error("Usage: node tools/inclusion/apply.mjs <ticks.json> [--apply] [--force]");process.exit(2)}
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
for(const f of ["el-catalog.js","el-inclusion.js"])vm.runInContext(fs.readFileSync(path.join(ROOT,"shared/js",f),"utf8"),ctx,{filename:f});
const W=ctx.window,PK=W.EL_INC_PROFILES.map(p=>p[0]),AK=W.EL_INC_ADAPT.map(a=>a[0]);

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
  if(!j.access_token)throw new Error("Token: "+JSON.stringify(j));return j.access_token;
}
const TOKEN=await token(),DOCS="https://firestore.googleapis.com/v1/projects/"+PROJECT+"/databases/(default)/documents/";
async function api(method,url,body){
  const r=await fetch(url,{method,headers:{authorization:"Bearer "+TOKEN,"content-type":"application/json"},body:body&&JSON.stringify(body)});
  if(r.status===404)return null;const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(method+" "+url.split("?")[0]+": "+(j.error?.message||r.status));return j;
}
const plain=v=>v==null?null:"stringValue" in v?v.stringValue:"integerValue" in v?+v.integerValue:"doubleValue" in v?v.doubleValue:"booleanValue" in v?v.booleanValue
  :"timestampValue" in v?v.timestampValue:"nullValue" in v?null:"mapValue" in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,plain(x)]))
  :"arrayValue" in v?(v.arrayValue.values||[]).map(plain):null;
const doc=d=>d?Object.fromEntries(Object.entries(d.fields||{}).map(([k,x])=>[k,plain(x)])):null;
const fsv=x=>x==null?{nullValue:null}:typeof x==="string"?{stringValue:x}:typeof x==="number"?{integerValue:String(x)}:typeof x==="boolean"?{booleanValue:x}
  :Array.isArray(x)?{arrayValue:{values:x.map(fsv)}}:{mapValue:{fields:Object.fromEntries(Object.entries(x).map(([k,v])=>[k,fsv(v)]))}};
async function list(coll){const out=[];let t="";do{const j=await api("GET",DOCS+coll+"?pageSize=300"+(t?"&pageToken="+t:""));(j?.documents||[]).forEach(d=>out.push([d.name.split("/").pop(),doc(d)]));t=j?.nextPageToken||""}while(t);return out}

const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").split(/\s+/).filter(Boolean);
const ticks=JSON.parse(fs.readFileSync(FILE,"utf8")),roster=await list("roster"),set=doc(await api("GET",DOCS+"settings/inclusion"))||{};
const P=Object.assign({},set.p),N=Object.assign({},set.n),GR=W.EL_GROUPS.map(g=>g.id);
const words=ro=>new Set(norm([ro.first,ro.surname1,ro.surname2,ro.name].join(" ")));
const nameOf=ro=>[ro.surname1,ro.surname2].filter(Boolean).join(" ")+", "+(ro.first||"");
const todo=[],skip=[],bad=[];
for(const t of ticks){
  const w=norm(t.who),hits=roster.filter(([,ro])=>GR.includes(ro.group)&&w.length&&w.every(x=>words(ro).has(x)));
  const p=W.elIncProfiles((t.p||[]).filter(k=>PK.includes(k))),unk=(t.p||[]).filter(k=>!PK.includes(k));
  if(hits.length!==1||unk.length){bad.push(`${t.who}: ${unk.length?"unknown profile "+unk.join(", "):hits.length?"fits "+hits.length+" students: "+hits.map(h=>nameOf(h[1])).join(" / "):"not on the student list of your groups"}`);continue}
  const [id,ro]=hits[0];
  if(!FORCE&&(ro.inc||P[id])){skip.push(`${ro.group} · ${nameOf(ro)}: already set on the dashboard, left as it is`);continue}
  const a=Object.assign(W.elIncFrom(p,set.map),t.set||{});(t.off||[]).forEach(k=>{delete a[k]});
  todo.push({id,ro,p,inc:W.elIncClean(a),note:String(t.note||"").slice(0,200)});
}
todo.sort((x,y)=>GR.indexOf(x.ro.group)-GR.indexOf(y.ro.group)||nameOf(x.ro).localeCompare(nameOf(y.ro),"ca"));
const pn=k=>W.EL_INC_PROFILES.find(p=>p[0]===k)[2],an=inc=>AK.filter(k=>inc&&inc[k]).map(k=>{const a=W.EL_INC_ADAPT.find(x=>x[0]===k);return a[1]+" "+a[2]+(k==="lvl"?" ("+W.EL_INC_LVL.find(l=>l[0]===inc.lvl)[1]+")":"")}).join(" · ")||"no adaptation";
console.log(`🤝 Inclusion · ${APPLY?"APPLYING":"dry run (nothing is written)"} · ${todo.length} students\n`);
let g="";for(const t of todo){if(t.ro.group!==g){g=t.ro.group;console.log(`\n== ${g} ==`)}
  console.log(`${nameOf(t.ro)}\n   has: ${t.p.map(pn).join(" + ")||"–"}\n   the site does: ${an(t.inc)}${t.note?"\n   note: "+t.note:""}`)}
const cnt=k=>todo.filter(t=>t.inc&&t.inc[k]).length;
console.log(`\nTotals: ${todo.length} students · ${["cur","met","nou","seg"].map(k=>todo.filter(t=>t.p.includes(k)).length+" "+pn(k)).join(" · ")}\n        🎯 only the four skills ${cnt("four")} · 🛟 safety net ${cnt("net")} · ⏳ more time ${cnt("time")} · Aa easy reading ${cnt("easy")} · ✍️ spelling doesn't count ${cnt("spell")}`);
if(skip.length)console.log("\nLeft as they are:\n  "+skip.join("\n  "));
if(bad.length)console.log("\n⚠️ Not found or not clear (nothing written for them):\n  "+bad.join("\n  "));
if(!APPLY){console.log("\nDry run only. Roger says \"apply\" → run again with --apply.");process.exit(0)}
for(const t of todo){
  await api("PATCH",DOCS+"roster/"+encodeURIComponent(t.id)+"?currentDocument.exists=true&updateMask.fieldPaths=inc",{fields:t.inc?{inc:fsv(t.inc)}:{}});
  if(t.p.length)P[t.id]=t.p;else delete P[t.id];if(t.note)N[t.id]=t.note;else delete N[t.id];
}
// updated: the dashboard compares it with its copy of the student list and reads the list again when the ticks are newer (incStale)
await api("PATCH",DOCS+"settings/inclusion?updateMask.fieldPaths=p&updateMask.fieldPaths=n&updateMask.fieldPaths=updated",{fields:{p:fsv(P),n:fsv(N),updated:{timestampValue:new Date().toISOString()}}});
console.log(`\nSaved: ${todo.length} students (roster/{email}.inc and settings/inclusion). Roger: hard reload the dashboard.`);
