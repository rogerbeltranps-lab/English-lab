// 🤝 Inclusion: switch ONE adaptation on for every student whose plan is one of some profiles, keeping every other switch as it is
// (Roger, 2 Dec 2026: "the tendency should help students with PSI"; he chose "Yes, every PSI student": 🧭 Tends to helps for every PSI).
// docs/REQUIREMENTS.md § 8 "Inclusion"; AGENTS.md "Inclusion". apply.mjs instead works out ALL the switches again from the profiles.
//   node tools/inclusion/add.mjs                               dry run: --key=best --plans=cur,met,nou (who would get it); nothing is written
//   node tools/inclusion/add.mjs --apply                       writes roster/{email}.inc (only on Roger's "apply") and settings/inclusion.updated
//   --key=<adaptation> --plans=<profiles>                      another adaptation or other profiles (EL_INC_ADAPT / EL_INC_PROFILES keys)
// It prints names: never paste its output in a PR. Sign-in as apply.mjs.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import {fileURLToPath} from "node:url";

const PROJECT="english-lab-ietm",ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"../.."),ARGS=process.argv.slice(2);
const APPLY=ARGS.includes("--apply"),KEY=(ARGS.find(a=>a.startsWith("--key="))||"--key=best").slice(6),PLANS=(ARGS.find(a=>a.startsWith("--plans="))||"--plans=cur,met,nou").slice(8).split(",");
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

const W2=W;if(!AK.includes(KEY)||KEY==="lvl"){console.error("Unknown adaptation: "+KEY);process.exit(2)}
const nameOf=ro=>[ro.surname1,ro.surname2].filter(Boolean).join(" ")+", "+(ro.first||"");
const roster=await list("roster"),set=doc(await api("GET",DOCS+"settings/inclusion"))||{},P=set.p||{},GR=W2.EL_GROUPS.map(g=>g.id);
const a=W2.EL_INC_ADAPT.find(x=>x[0]===KEY),todo=[],has=[];
for(const [id,ro] of roster){if(!GR.includes(ro.group)||!(P[id]||[]).some(p=>PLANS.includes(p)))continue;(ro.inc&&ro.inc[KEY]?has:todo).push([id,ro])}
todo.sort((x,y)=>GR.indexOf(x[1].group)-GR.indexOf(y[1].group)||nameOf(x[1]).localeCompare(nameOf(y[1]),"ca"));
console.log(`🤝 Inclusion · ${APPLY?"APPLYING":"dry run (nothing is written)"} · switch on ${a[1]} ${a[2]} for every student with ${PLANS.join(" / ")}\n`);
let g="";for(const [,ro] of todo){if(ro.group!==g){g=ro.group;console.log(`== ${g} ==`)}console.log("  "+nameOf(ro))}
console.log(`\n${todo.length} to switch on · ${has.length} already have it.`);
if(!APPLY){console.log("\nDry run only. Roger says \"apply\" → run again with --apply.");process.exit(0)}
for(const [id,ro] of todo){const inc=W2.elIncClean(Object.assign({},ro.inc,{[KEY]:true}));
  await api("PATCH",DOCS+"roster/"+encodeURIComponent(id)+"?currentDocument.exists=true&updateMask.fieldPaths=inc",{fields:{inc:fsv(inc)}})}
await api("PATCH",DOCS+"settings/inclusion?updateMask.fieldPaths=updated",{fields:{updated:{timestampValue:new Date().toISOString()}}});
console.log(`\nSaved: ${todo.length} students (roster/{email}.inc). Roger: hard reload the dashboard.`);
