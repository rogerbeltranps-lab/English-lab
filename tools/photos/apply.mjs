// 📷 Class photos on the student cards (Roger, 29 Nov 2026: "these are my students (not all of them though) cut the images and add the
// photo in the students card"). Uploads the faces cut out of last year's class photos to teacherPhotos/{group} = {p:{email: data URL}, at},
// which only the teacher can read (firestore.rules); teacher.html shows them on 👥 Class list, the student's page and ⚙️ Details.
//   node tools/photos/apply.mjs <photos.json>            dry run: how many photos per group, which emails are not on the student list
//   node tools/photos/apply.mjs <photos.json> --apply    writes them (only on Roger's "apply"); each group's document is replaced whole
// photos.json and the pictures are PRIVATE (photos of minors): they live in project files › alumnes/orles/, never in the repo.
//   [{ "email": "…@ietramuntana.cat", "group": "4ESOA", "file": "crops/….jpg" }]   file = a JPEG next to photos.json
// Sign-in: FIREBASE_SERVICE_ACCOUNT, else the Firebase CLI login (as tools/inclusion/apply.mjs). It prints emails: never paste its output in a PR.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

const PROJECT="english-lab-ietm",ARGS=process.argv.slice(2),FILE=ARGS.find(a=>!a.startsWith("--")),APPLY=ARGS.includes("--apply");
if(!FILE){console.error("Usage: node tools/photos/apply.mjs <photos.json> [--apply]");process.exit(2)}
const GROUPS=["2ESOA","2ESOB","4ESOA","4ESOB"],MAX=900*1024;   // a Firestore document holds 1 MiB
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
const fsv=x=>typeof x==="string"?{stringValue:x}:{mapValue:{fields:Object.fromEntries(Object.entries(x).map(([k,v])=>[k,fsv(v)]))}};
async function list(coll){const out=[];let t="";do{const j=await api("GET",DOCS+coll+"?pageSize=300"+(t?"&pageToken="+t:""));(j?.documents||[]).forEach(d=>out.push([d.name.split("/").pop(),doc(d)]));t=j?.nextPageToken||""}while(t);return out}

const items=JSON.parse(fs.readFileSync(FILE,"utf8")),dir=path.dirname(path.resolve(FILE));
const roster=new Map((await list("roster")).map(([id,d])=>[id.toLowerCase(),d])),by={},bad=[];
for(const it of items){const e=String(it.email||"").toLowerCase(),ro=roster.get(e),f=path.join(dir,it.file||"");
  if(!ro){bad.push(e+": not on the student list");continue}
  if(ro.group!==it.group){bad.push(`${e}: on the list in ${ro.group}, not ${it.group} (saved under ${ro.group})`)}
  if(!GROUPS.includes(ro.group)){bad.push(e+": unknown group "+ro.group);continue}
  if(!fs.existsSync(f)){bad.push(e+": no picture "+it.file);continue}
  const b=fs.readFileSync(f);if(b[0]!==0xff||b[1]!==0xd8){bad.push(e+": not a JPEG "+it.file);continue}
  (by[ro.group]=by[ro.group]||{})[e]="data:image/jpeg;base64,"+b.toString("base64")}
const noPic=[...roster].filter(([e,d])=>GROUPS.includes(d.group)&&!Object.values(by).some(m=>e in m));
for(const g of GROUPS){const m=by[g]||{},size=Buffer.byteLength(JSON.stringify(m));
  console.log(`${g}: ${Object.keys(m).length} photos (${Math.round(size/1024)} KB)${size>MAX?" ✗ TOO BIG for one document":""}`)}
if(bad.length)console.log("\nLeft out or moved:\n  "+bad.join("\n  "));
console.log(`\nStudents on the list with no photo: ${noPic.length}`);
if(Object.values(by).some(m=>Buffer.byteLength(JSON.stringify(m))>MAX)){console.error("A group is too big: nothing written.");process.exit(1)}
if(!APPLY){console.log("\nDry run: nothing written. Add --apply (Roger's \"apply\") to save.");process.exit(0)}
for(const g of Object.keys(by)){
  await api("PATCH",DOCS+"teacherPhotos/"+g,{fields:{p:fsv(by[g]),at:{timestampValue:new Date().toISOString()}}});
  console.log("✓ saved teacherPhotos/"+g)}
