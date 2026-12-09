// 🎟 Guests in a class game (Roger, 9 Dec 2026: "es possible jugar a un joc amb invitats ni que no tinguin usuari, amb un codi o algo?";
// he chose "Yes, guests on the podium too"). People with no English Lab account (visitors, families, another class) join the game on
// the projector with a code and a nickname. The board (host.js: 🎮 Quiz; cb-host.js: 🕵️ Code Breakers and 🚀 Space rescue) turns it on
// with 🎟 Let guests join in the lobby:
//   guestCodes/{code} = {g, sid, at}                 the 5-digit code → the group (a guest can only get one code, never list them)
//   live/{group}.guest = {code, sid, out:[uids]}      the code that works now; out = guests the teacher took out of the game
//   live/{group}/guests/{uid} = {code, nm, at}        each guest's nickname (uid = their anonymous Firebase sign-in, kept for the tab)
//   live/{group}/answers/guest_{uid}                  their answers, the same shape as a student's (firestore.rules: their own)
// The guest's device (join.html → play.html?guest=1) signs in anonymously in its own Firebase app ("el-guest"), so a student signed in on
// the same browser stays signed in. Guests see the game, answer, appear in the counts and on the podium with 🎟, and that is all: never a
// point, the term bonus, a game result (gameResults, myGames), a hacker (cbAv), the rankings by level or term, attendance or full screen.
// The code stops working when the board ends the game (■ End, Finish, 🏁): live.guest goes and guestCodes/{code} is deleted. ▶ Play again
// keeps the same code, so the guests stay in. No reads for the students; the board listens to live/{group}/guests (one read per guest).
export const isGuest=id=>/^guest_/.test(String(id||""));
export const GUEST_URL=()=>new URL("../../join/",location.href).href;   // the short address on the projector: …/English-lab/join/

// a new code that no game uses now (5 digits, never starting with 0, so it reads well on the projector)
async function freeCode(S,db){for(let k=0;k<8;k++){const c=String(10000+Math.floor(Math.random()*90000));
  try{const d=await S.getDoc(S.doc(db,"guestCodes",c));if(!d.exists()||Date.now()-((d.data().at&&d.data().at.toMillis?d.data().at.toMillis():0))>12*3600e3)return c}catch(e){return c}}
  return String(10000+Math.floor(Math.random()*90000))}
// a new code: the board keeps it (H.guest) before it is written, so nothing it writes meanwhile can take it away
export const guestCode=({S,db})=>freeCode(S,db);
// turn guests on for this group's game
export async function guestStart({S,db},g,sid,code){const at=S.serverTimestamp(),b=S.writeBatch(db);
  b.set(S.doc(db,"guestCodes",code),{g,sid,at});
  b.set(S.doc(db,"live",g),{guest:{code,sid,out:[]}},{merge:true});
  await b.commit();return code}
// a new game with no guests: a code an older game left behind (a board that was closed) never lets guests into it
export function guestClear({S,db},g){if(g)S.setDoc(S.doc(db,"live",g),{guest:S.deleteField()},{merge:true}).catch(e=>console.warn("guests",e))}
// keep the guests of the last game in the next one (▶ Play again): the code points at the new game, the ones taken out stay out
export function guestKeep({S,db},g,sid,code){if(!g||!code)return;
  S.setDoc(S.doc(db,"guestCodes",code),{g,sid,at:S.serverTimestamp()}).catch(e=>console.warn("guests",e));
  S.setDoc(S.doc(db,"live",g),{guest:{code,sid}},{merge:true}).catch(e=>console.warn("guests",e))}
// the game is over: the code stops working (guests already in see "The game is over")
export function guestStop({S,db},g,code){if(!g)return;
  S.setDoc(S.doc(db,"live",g),{guest:S.deleteField()},{merge:true}).catch(e=>console.warn("guests",e));
  if(code)S.deleteDoc(S.doc(db,"guestCodes",code)).catch(e=>console.warn("guests",e))}
// take one guest out (a rude nickname): they can't come back with this code
export async function guestKick({S,db},g,id){const uid=String(id).replace(/^guest_/,"");if(!g||!uid)return;
  await S.setDoc(S.doc(db,"live",g),{guest:{out:S.arrayUnion(uid)}},{merge:true});
  await Promise.all([S.deleteDoc(S.doc(db,"live",g,"guests",uid)),S.deleteDoc(S.doc(db,"live",g,"answers","guest_"+uid))]).catch(e=>console.warn("guests",e))}
// the board's list of guests' nicknames: {guest_<uid>: nickname}
export function guestListen({S,db},g,on){return S.onSnapshot(S.collection(db,"live",g,"guests"),qs=>{const o={};qs.forEach(d=>{o["guest_"+d.id]=String(d.data().nm||"Guest").slice(0,16)});on(o)},e=>console.warn("guests",e))}
export const guestName=(gn,id)=>"🎟 "+((gn||{})[id]||"Guest");

// the lobby's box: a button to turn it on, then the code, the QR code and the address, big enough to read from the back of the class
export function guestBox(code,esc){
  if(!code)return `<p class="gst"><button class="btn ghost" data-do="guests" title="People with no English Lab account join with a code and a nickname. They get no points and nothing of theirs is saved.">🎟 Let guests join</button></p>`;
  const url=GUEST_URL(),full=url+"?c="+code;let qr="";
  try{const q=window.qrcode(0,"M");q.addData(full);q.make();qr=q.createSvgTag({cellSize:5,margin:2,scalable:true,alt:"QR code to join"})}catch(e){console.warn("qr",e)}
  return `<div class="gst on pop"><div class="gqr">${qr}</div><div class="gtx"><b>🎟 Guests</b><span class="gurl">${esc(url.replace(/^https?:\/\//,""))}</span><span class="gcode">${esc(code)}</span><small>Scan the code or open the address, type the number and a nickname. No account needed · no points.</small></div></div>`}
// the nickname of a guest on the lobby list, with ✕ to take them out
export const guestChip=(id,nm,esc,fresh)=>`<span class="gchip${fresh?" pop":""}">${esc(nm)}<button data-do="gkick" data-e="${esc(id)}" title="Take this guest out of the game" aria-label="Take ${esc(nm)} out">✕</button></span>`;
export const GUEST_CSS=`.gst{margin:.6em auto 0}.gst.on{display:inline-flex;align-items:center;gap:18px;background:#fff;color:var(--ink,#241a3d);border-radius:20px;padding:10px 20px 10px 10px;box-shadow:0 6px 0 rgba(0,0,0,.18);text-align:left}
.gst .gqr svg{width:clamp(120px,17vh,190px);height:auto;display:block}.gst .gtx{display:flex;flex-direction:column;gap:2px}.gst .gtx b{font-size:1.1em;color:#5b21b6}
.gst .gurl{font-weight:700;font-size:clamp(16px,2vw,24px)}.gst .gcode{font-size:clamp(40px,7vh,72px);font-weight:700;letter-spacing:.12em;line-height:1.05;color:#3d1d8f}.gst small{max-width:22em;opacity:.8;font-size:14px}
.gchip{display:inline-flex;align-items:center;gap:.3em}.gchip button{border:0;background:rgba(0,0,0,.12);color:inherit;border-radius:999px;width:1.4em;height:1.4em;font:inherit;font-size:.75em;cursor:pointer;line-height:1}`;
// the nickname a guest types (join/index.html): 2 to 16 letters, no e-mail address, no rude word (English, Catalan, Spanish). Returns why
// it can't be used, or "" when it is fine. The teacher can still take a guest out with ✕ on the lobby list.
// strong words anywhere in the name; the others only as a whole word (so Penelope, Dickens or Pollastre are fine)
const RUDE_IN=/(fuck|shit|bitch|cunt|nigg|whore|slut|asshole|wank|porn|nazi|hitler|gilipoll|subnormal|mierda|joder|follar|collons|cojon)/i;
const RUDE_W=new Set("sex sexy dick cock pussy fag bastard merda puta puto putes putas polla cony cono cabron cabro imbecil idiota maricon marica culo cul pene tonto tonta caca cagar hostia ass butt boobs penis vagina".split(" "));
export function nickOk(nm){nm=String(nm||"").replace(/\s+/g," ").trim();
  if(nm.length<2)return "Your nickname needs at least 2 letters.";
  if(nm.length>16)return "Your nickname can have 16 letters at most.";
  if(/@|https?:|www\./i.test(nm))return "Just a nickname, please: no e-mail or web address.";
  if(!/\p{L}/u.test(nm))return "Your nickname needs some letters.";
  const plain=nm.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  if(RUDE_IN.test(plain.replace(/[^a-z]/g,""))||plain.split(/[^a-z]+/).some(w=>RUDE_W.has(w)))return "Choose another nickname, please.";
  return ""}
