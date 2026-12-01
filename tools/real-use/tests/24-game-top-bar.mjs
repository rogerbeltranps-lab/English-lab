// 📌 The class game's top bar stays whole on the screen (Roger, 30 Nov 2026: "when students play the game at the top of the screen they
// dont see all the buttons well", 4ESO's Code Breakers closing game). When a screen of the game was taller than the Chromebook's (a
// zoomed-in page, a phone), pressing a button scrolled the whole page and the top bar (name, bits, time, ⚠️, 🔊) slid half off the top;
// on a phone the bar ran past the right edge. The robot plays a Code Breakers round on a zoomed-in Chromebook and on a phone.
import { school } from './world.mjs';

const GAME = 'lab/game/play.html?g=4ESOA&ca=0';
// every button and pill of the top bar is inside the screen
const barWhole = (p) => p.evaluate(() => {
  const t = document.querySelector('.top'); if (!t) return 'no top bar';
  const bad = [...t.querySelectorAll('.pill,.btn')].filter((e) => { const r = e.getBoundingClientRect();
    return r.width > 0 && (r.top < -1 || r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1); })
    .map((e) => e.textContent.trim().slice(0, 12));
  const sy = document.scrollingElement.scrollTop;
  return bad.length ? 'cut off: ' + bad.join(', ') : sy ? 'the page scrolled ' + sy + ' px' : '';
});

async function play(t, alex, size) {
  const sid = Date.now();
  await t.seed({
    'live/4ESOA': { game: true, on: true, at: sid, sid, mode: 'cb', phase: 'play', title: '🕵️ Code Breakers · LP4 · Grammar · Future plans',
      cb: { decks: ['2eso-ls2-lp3-grammar'], wd: ['2eso-ls2-lp3-vocab'], end: sid + 10 * 60e3, pl: {} } },
    'live/4ESOA/answers/alex.sample@ietramuntana.cat': { sid, a: {}, cb: { pw: 'plan', ws: ['plan', 'meet'] } },
  });
  const d = await t.device(alex, { size });
  // the robot knows the answers: it keeps the questions the player loads (window.ELCB.load), the first option of each being the right one
  await d.ctx.addInitScript(() => { let v; Object.defineProperty(window, 'ELCB', { configurable: true, get() { return v; },
    set(x) { v = x; const l = x.load; x.load = async (...a) => { const r = await l(...a); window.__ruPool = r.pool; return r; }; } }); });
  const p = await d.open(GAME, { wait: 'none' });
  // in class the game is in full screen (a tap on its cover); the robot's browser has no real full screen, so the page is told it is in one
  await p.evaluate(() => { Object.defineProperty(Document.prototype, 'fullscreenElement', { configurable: true, get() { return document.documentElement; } });
    const c = document.getElementById('el-fs'); if (c) c.remove(); });
  await p.waitForSelector('.tile, #cbwa', { timeout: 20000 });
  const q = await barWhole(p);
  t.ok(!q, `${size.name}: on a question the game's top bar is not whole (${q})`);
  // the right answer, so the files open; then open one and look at the bar with ▶ Next question in focus
  const right = await p.evaluate(() => { const L = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, ''), card = L(document.querySelector('.qcard').textContent);
    // several questions share their text ("Which sentence is correct?"): the one on screen is the one whose options are the tiles shown
    const tiles = [...document.querySelectorAll('.tile')].map((b) => L(b.textContent)).sort().join('|');
    const same = (window.__ruPool || []).filter((x) => L(x.q) === card);
    const q = same.find((x) => x.write ? !tiles : (x.options || []).map(L).sort().join('|') === tiles) || same[0]; if (!q) return null;
    return q.write ? { write: q.write[0] } : { tile: [...document.querySelectorAll('.tile')].findIndex((b) => L(b.textContent) === L(q.options[0])) }; });
  t.ok(right && (right.write || right.tile >= 0), `${size.name}: the robot could not find the right answer of the question on screen`);
  if (!right || !(right.write || right.tile >= 0)) return;
  if (right.write) { await p.fill('#cbwa', right.write); await p.click('.cbw .btn', { timeout: 15000 }); }
  else await p.click('.tile >> nth=' + right.tile, { timeout: 15000 });
  await p.waitForTimeout(800);
  const f = await p.$('button.cbfile');
  t.ok(!!f, `${size.name}: a right answer did not open the files`);
  if (!f) return;
  await f.click(); await p.waitForSelector('.cbmain [data-cb="next"]', { timeout: 10000 });
  await p.focus('.cbmain [data-cb="next"]'); await p.waitForTimeout(300);
  const a = await barWhole(p);
  t.ok(!a, `${size.name}: after opening a file the game's top bar is not whole (${a})`);
}

export default [{
  name: 'Class game: the top bar (name, bits, time, ⚠️, 🔊) stays whole on a zoomed-in Chromebook and on a phone',
  async run(t) {
    const { alex } = await school(t);
    // a Chromebook at 200 % zoom (1366 × 640 → 683 × 320), where the file screen is taller than the screen
    await play(t, alex, { name: 'chromebook-zoomed', width: 683, height: 320, chromeos: true });
    await play(t, alex, { name: 'phone', width: 390, height: 844, phone: true });
  },
}];
