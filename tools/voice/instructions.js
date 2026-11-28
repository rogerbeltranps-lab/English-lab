/* Collects every instruction line of the learning paths (.instruction: a step's intro under its title, Your task, the how-to line of each
   card) into tools/voice/instructions.json, for the small 🔊 of shared/js/el-read-aloud.js (Roger, 28 Nov 2026: "the idea of reading the
   instructions could be available for everybody with kokoro"). Each page is opened in a headless browser at every route (Starter, Base,
   Core, Plus, Pro), since many lines are written by the page itself and change by route; the key and the words said come from
   el-read-aloud.js (ELRead.ikey / ELRead.isay), so they always match what the page finds. A line written in Catalan (by its words) is
   marked lang 'ca'. Exams, sample exams, recall checkpoints and LS1 (My Real Routine) are left out.
   Run from the repo root: node tools/voice/instructions.js  (then venv/bin/python tools/voice/instructions.py <onnx> <voices>). */
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const ROUTES = ['beginners', 'insecure', 'safe', 'daring', 'native'];
const pages = [];
for (const c of ['2eso', '4eso']) for (const d of fs.readdirSync(path.join(ROOT, c))) {
  const dir = path.join(ROOT, c, d);
  if (d === 'my-real-routine' || !fs.existsSync(path.join(dir, 'ls2-engine.js'))) continue;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html') && !/exam|checkpoint/i.test(f))) {
    if (fs.readFileSync(path.join(dir, f), 'utf8').includes('ls2-engine.js')) pages.push(c + '/' + d + '/' + f);
  }
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
// Catalan or English: by the words of the line (Base sees a few task lines in Catalan too, so the route alone can't tell)
const count = (s, re) => (s.match(re) || []).length;
const isCa = s => count(s, /[àèéíòóúïç·]|\b[ldsn]'|\b(i|el|la|les|els|amb|per|que|una|uns|teu|teva|on|quin|quan|què|del|dels|als|digues|escriu|respon|fes|llegeix|escolta|tria|si|és|són)\b/gi) >
  count(s, /\b(the|and|you|your|with|to|of|is|are|what|write|read|then|it|in|a|an|for|this|that|on)\b/gi);
(async () => {
  await new Promise(ok => server.listen(0, ok));
  const url = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'); const b = await chromium.launch();
  const got = new Map();   // key -> {key, say, routes:Set, src}
  for (const p of pages) {
    const ctx = await b.newContext(); const pg = await ctx.newPage();
    // no Firebase in a harvest: the page draws itself from the browser copy, as for a visitor
    await ctx.route(/googleapis|gstatic|firebase/, r => r.abort());
    await pg.goto(url + p); await pg.waitForTimeout(1200);
    const key = await pg.evaluate(() => window.LP && LP.key);
    for (const lv of ROUTES) {
      if (key) await pg.evaluate(([k, l]) => localStorage.setItem(k + 'Level', l), [key, lv]);
      await pg.reload(); await pg.waitForFunction(() => window.ELRead && ELRead.ikey, null, { timeout: 8000 }).catch(() => {});
      await pg.waitForTimeout(900);
      const lines = await pg.evaluate(() => window.ELRead && ELRead.ikey ? [...document.querySelectorAll('.instruction')].filter(e => !e.closest('.reading')).map(e => ({ key: ELRead.ikey(e), say: ELRead.isay(e) })).filter(x => x.say) : []);
      for (const x of lines) { const o = got.get(x.key) || { key: x.key, say: x.say, routes: new Set(), src: p }; o.routes.add(lv); got.set(x.key, o); }
    }
    await ctx.close();
  }
  await b.close(); server.close();
  const list = [...got.values()].map(o => ({ key: o.key, say: o.say, lang: isCa(o.say) ? 'ca' : 'en', src: o.src }));
  fs.writeFileSync(path.join(__dirname, 'instructions.json'), JSON.stringify(list, null, 1));
  console.log('pages', pages.length, 'lines', list.length, 'en', list.filter(x => x.lang === 'en').length, 'ca', list.filter(x => x.lang === 'ca').length, 'chars', list.reduce((a, x) => a + x.say.length, 0));
})();
