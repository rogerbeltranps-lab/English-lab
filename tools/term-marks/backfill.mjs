// 📌 Term marks: load the term marks Roger already sent to ESFERA as saved versions (Roger, 14 Dec 2026: "all the term reports and
// changes I made, where did they get the info? Why isn't it clear to understand in the tables…"). docs/REQUIREMENTS.md § 3
// "📆 Term and year marks"; AGENTS.md "Term marks: where each one comes from".
//   node tools/term-marks/backfill.mjs <ESFERA pdf>…            dry run: which student gets which saved mark; nothing is written
//   node tools/term-marks/backfill.mjs <ESFERA pdf>… --apply    writes them (only on Roger's "apply")
// Each PDF is one 🖨 PDF for ESFERA the dashboard printed (PRIVATE: project files › alumnes/esfera/, never the repo); its date comes
// from the file name, "(30-11-2026)". It becomes one termMarks doc per group, id {group}_t{n}_import_{yyyymmdd} (running it again
// overwrites the same doc, never a second one), src "import", with each student's term mark and competence marks only: the
// PDF has no pieces, so 📌 Saved versions shows what changed per competence, not per piece.
// Sign-in: FIREBASE_SERVICE_ACCOUNT, else the Firebase CLI login. It prints names: never paste its output in a PR.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {execFileSync} from "node:child_process";

const PROJECT="english-lab-ietm",ARGS=process.argv.slice(2),FILES=ARGS.filter(a=>!a.startsWith("--")),APPLY=ARGS.includes("--apply");
if(!FILES.length){console.error("Usage: node tools/term-marks/backfill.mjs <ESFERA pdf>… [--apply]");process.exit(2)}
const TN={"1r":1,"2n":2,"3r":3},LV="(NA|AS|AN|AE) (?:No assoliment|Satisfactori|Notable|Excel·lent)\\s+(\\d+(?:\\.\\d+)?)";
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").split(/\s+/).filter(Boolean).join(" ");
// one PDF → [{g, n, name, m, c:{"2":6.5,…}}]
function parse(file){
  const txt=execFileSync("pdftotext",["-layout",file,"-"],{encoding:"utf8",maxBuffer:1<<28}),out=[];let g="",n=0,cur=null,want=false;
  for(const line of txt.split("\n")){
    const h=line.match(/^\s*(\d)ESO ([AB]) · English · (1r|2n|3r) trimestre/);
    if(h){g=h[1]+"ESO"+h[2];n=TN[h[3]];want=true;continue}
    if(want&&line.trim()){want=false;const nm=line.trim();
      if(/^[^\d\s].*, .+$/.test(nm)&&!/Competències/.test(nm)){cur={g,n,name:nm,m:null,c:{}};out.push(cur);continue}}
    if(!cur)continue;
    let x=line.match(new RegExp("^\\s+\\S+\\s+CE(\\d+)\\b.*?"+LV));if(x){cur.c[x[1]]=+x[3];continue}
    x=line.match(new RegExp("^Nota (?:del (?:1r|2n|3r) trimestre|final).*?"+LV));if(x)cur.m=+x[2];
  }
  return out.filter(s=>s.m!=null);
}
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
const fsv=x=>x==null?{nullValue:null}:typeof x==="string"?{stringValue:x}:typeof x==="number"?(Number.isInteger(x)?{integerValue:String(x)}:{doubleValue:x}):typeof x==="boolean"?{booleanValue:x}
  :Array.isArray(x)?{arrayValue:{values:x.map(fsv)}}:{mapValue:{fields:Object.fromEntries(Object.entries(x).map(([k,v])=>[k,fsv(v)]))}};
async function list(coll){const out=[];let t="";do{const j=await api("GET",DOCS+coll+"?pageSize=300"+(t?"&pageToken="+t:""));(j?.documents||[]).forEach(d=>out.push([d.name.split("/").pop(),doc(d)]));t=j?.nextPageToken||""}while(t);return out}

const roster=await list("roster"),studs=await list("students");
const uidOf=email=>{const e=String(email||"").toLowerCase(),s=studs.find(([,d])=>String(d.email||"").toLowerCase()===e);return s?s[0]:""};
const rname=ro=>norm([ro.surname1,ro.surname2].filter(Boolean).join(" ")+" "+(ro.first||""));
const docs={},bad=[];
for(const f of FILES){
  const d=(path.basename(f).match(/\((\d\d)-(\d\d)-(\d{4})\)/)||[]);if(!d[0]){console.error("No date like (30-11-2026) in "+f);process.exit(2)}
  const at=`${d[3]}-${d[2]}-${d[1]}`,rows=parse(f);
  for(const r of rows){
    const [sur,first]=r.name.split(", "),w=norm(sur+" "+first),hits=roster.filter(([,ro])=>ro.group===r.g&&rname(ro)===w);
    const hit=hits.length===1?hits[0]:null,uid=hit&&uidOf(hit[1].email||hit[0]);
    if(!uid){bad.push(`${at} ${r.g} · ${r.name}: ${hits.length>1?"fits "+hits.length+" students":!hit?"not on the student list":"never signed in"}`);continue}
    const id=`${r.g}_t${r.n}_import_${at.replace(/-/g,"")}`;
    (docs[id]=docs[id]||{g:r.g,n:r.n,at,src:"import",s:{}}).s[uid]={m:r.m,c:r.c,name:r.name};
  }
}
console.log(`📌 Term marks from ESFERA PDFs · ${APPLY?"APPLYING":"dry run (nothing is written)"}\n`);
for(const [id,v] of Object.entries(docs).sort()){
  console.log(`== ${id} · ${Object.keys(v.s).length} students ==`);
  Object.values(v.s).sort((a,b)=>a.name.localeCompare(b.name,"ca")).forEach(r=>console.log(`  ${r.name}: ${r.m} · ${Object.entries(r.c).map(([k,m])=>"CE"+k+" "+m).join(" · ")}`));
}
if(bad.length)console.log("\n⚠️ Not loaded (nothing written for them):\n  "+bad.join("\n  "));
if(!APPLY){console.log("\nDry run only. Roger says \"apply\" → run again with --apply.");process.exit(0)}
for(const [id,v] of Object.entries(docs)){
  Object.values(v.s).forEach(r=>delete r.name);
  await api("PATCH",DOCS+"termMarks/"+id,{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fsv(x)]))});
  console.log("✓ written termMarks/"+id);
}
