// 📐 The level of an auto-checked step counts tries (Roger, 30 Nov 2026; REQUIREMENTS § 8 📐). Offline check of ls2-engine.js credit():
// on 4 ESO LS2 Plan the day › Grammar (Core), a question right at its first check = 1, one wrong check then right = ½;
// the latest score (state.last) and the first try (state.tries) stay as they were. Usage: node tools/levels/tries.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'), PAGE=process.argv[2]||'4eso/seasons-and-celebrations/plan-the-day.html';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1366,height:640}});
await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='el.local')return r.fulfill({status:404,body:''});const f=path.join(ROOT,decodeURIComponent(u.pathname));
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({status:200,body:fs.readFileSync(f),contentType:T[path.extname(f)]||'application/octet-stream'})});
const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://el.local/'+PAGE); const key=await p.evaluate(()=>LP.key);
await p.evaluate(k=>localStorage.setItem(k+'Level','safe'),key); await p.reload(); await p.waitForTimeout(800);
// answers by question text from LP data
const res=await p.evaluate(async()=>{
  const all=[];(function walk(o){if(!o||typeof o!=='object')return;if(Array.isArray(o))return o.forEach(walk);if(typeof o.q==='string'&&Array.isArray(o.a))all.push(o);Object.values(o).forEach(walk)})(LP);
  const norm=s=>String(s).replace(/<[^>]+>/g,'').replace(/_+/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  const btns=[...document.querySelectorAll('button[data-one]')]; const pres=[...new Set(btns.map(x=>x.dataset.one))];
  for(const pre of pres){ if(pre==='vp')continue; const mine=btns.filter(x=>x.dataset.one===pre); const out=[];
  for(const bt of mine){const i=bt.dataset.i, inp=document.getElementById(pre+i); if(!inp||inp.type==='radio'){continue}
    let row=inp.parentElement;while(row&&norm(row.textContent).replace('✓ check','').length<15)row=row.parentElement; const txt=norm(row.textContent); const it=all.find(x=>{const q=norm(x.q);return q.length>8&&txt.includes(q.slice(0,Math.min(25,q.length)))});
    if(it&&!/\s/.test(it.a[0])&&!/Your turn/.test(it.q))out.push({i,pre,ans:it.a[0],q:it.q});}
  if(out.length>=4){const sec=document.getElementById(pre+out[0].i).closest('section.panel');return {key:LP.key,out,sec:sec&&sec.id}} }
  return {key:LP.key,out:[]};
});
await p.click(`.tab[data-panel="${res.sec}"]`);await p.waitForTimeout(300);
const typ=async(pre,i,v)=>{await p.fill('#'+pre+i,v);await p.click(`button[data-one="${pre}"][data-i="${i}"]`);await p.waitForTimeout(150)};
const Q=res.out.filter(x=>x.ans);
if(Q.length<4){console.log('not enough');process.exit(1)}
const a=Q[3],c=Q[0];   // two counted questions of the Core grammar step (1 and 10)
await typ(a.pre,a.i,a.ans);                       // right first: 1
await typ(c.pre,c.i,'zzqq');await typ(c.pre,c.i,c.ans); // one wrong: 0.5
const st=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),res.key);
const fail=[];const cr=(st.cr||{}).grammar||{},L=(st.last||{}).grammar||{},F=(st.tries||{}).grammar||{};
if(cr.score!==1.5)fail.push('credit '+cr.score+' (want 1.5: 1 + half)');
if(L.score!==2)fail.push('latest score '+L.score+' (want 2: unchanged statistic)');
if(F.score!==1)fail.push('first try '+F.score+' (want 1: unchanged statistic)');
await p.reload();await p.waitForTimeout(800);await p.click(`.tab[data-panel="${res.sec}"]`);await p.waitForTimeout(300);
const st2=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),res.key);if(((st2.cr||{}).grammar||{}).score!==1.5)fail.push('credit lost after a reload');
if(errs.length)fail.push('page errors: '+errs.join(' | '));
await b.close();
if(fail.length){console.error('✗ '+fail.join('\n✗ '));process.exit(1)}console.log('✓ credit 1.5 (1 + ½), latest score 2 and first try 1 unchanged');
