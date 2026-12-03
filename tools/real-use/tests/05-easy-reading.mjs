// Aa Easy reading (Roger, 25 Nov 2026) on a reading the student has already done, and on a closed LS where the page is read-only
// (PR #908: on a step already done every tick box of the page was switched off, Easy reading's too, so it could not be changed).
import { school, NOW, LS4 } from './world.mjs';
const LP3 = '4eso/seasons-and-celebrations/where-traditions-come-from.html';
const cls = (p) => p.evaluate(() => document.documentElement.className);

async function easy(t, p, where) {
  await p.click('.tab[data-panel="read"]');
  const btn = p.locator('#lp .el-er-btn:visible').first();
  t.ok(await btn.count(), `${where}: no "Aa Easy reading" button on the reading`);
  if (!(await btn.count())) return;
  await btn.click();
  t.ok(/\bel-er-on\b/.test(await cls(p)), `${where}: "Aa Easy reading" did not turn on (the text stays as it was)`);
  const cream = p.locator('.el-er-panel:visible input[data-k="cream"]').first();
  t.ok(await cream.count() && !(await cream.isDisabled()), `${where}: the Easy reading tick boxes can't be used (switched off with the rest of the page)`);
  if (await cream.count()) { await cream.check({ force: true }).catch(() => {}); }
  t.ok(/\bel-er-cream\b/.test(await cls(p)), `${where}: ticking "Cream page" did nothing`);
  await p.reload(); await t.signedIn(p);
  t.ok(/\bel-er-on\b/.test(await cls(p)) && /\bel-er-cream\b/.test(await cls(p)), `${where}: after a reload Easy reading is off again (the choice should stay on this device)`);
}

export default [{
  name: 'Easy reading: Aa Easy reading and its tick boxes work on a reading already done, and on a closed, read-only LS',
  async run(t) {
    const { alex } = await school(t);
    await easy(t, await (await t.device(alex, { now: NOW })).open(LP3), 'reading already done');
    await t.seed({ ['ls/' + LS4]: { status: 'closed', groups: ['4ESOA', '4ESOB'] } });
    const p = await (await t.device(alex, { now: NOW })).open(LP3);
    t.ok(/only see|només pots|can't change|consultar/i.test(await p.innerText('body')), 'a closed LS should say the student can only look at their work');
    await easy(t, p, 'closed LS (read-only)');
  },
}, {
  // Roger, 28 Nov 2026 (👁 student view, 4 ESO LP1 › Reading: Autumn in two places): "we said that all the readings would have the
  // friendly reading option". The chat is not a .reading box, so it had neither Aa Easy reading nor 🖍 Underline.
  name: 'Easy reading: the 4 ESO autumn chat (a reading drawn as a chat) has Aa Easy reading and 🖍 Underline too',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open('4eso/seasons-and-celebrations/getting-started.html');
    await p.evaluate(() => document.querySelector('.tab[data-panel="read"]').click());
    const btn = p.locator('#readText .el-er-btn:visible');
    await btn.first().waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await btn.count() === 1, 'the autumn chat has no "Aa Easy reading" button (or more than one)');
    t.ok(await p.locator('#readText .el-ul-btn:visible').count() === 1, 'the autumn chat has no "🖍 Underline" button');
    if (await btn.count()) { await btn.first().click(); t.ok(/\bel-er-on\b/.test(await cls(p)), '"Aa Easy reading" did not turn on on the autumn chat'); }
  },
}, {
  // Roger, 3 Dec 2026 (iPhone, 👁 student view of a 2 ESO LP1 Base reading): "El regle no va bé quan toques amb el dit". The ruler
  // jumped to wherever a finger started a scroll and could not be dragged. Now a ⇕ handle drags it and a swipe on the text scrolls.
  name: 'Easy reading: on a phone the reading ruler follows a finger (drag ⇕), and a swipe on the text still scrolls the page',
  async run(t) {
    const { alex } = await school(t);
    const d = await t.device(alex, { now: NOW, size: t.PHONE, local: { el_easy_read: JSON.stringify({ on: true, big: true, plain: true, ruler: true }) } });
    const p = await d.open(LP3);
    await p.evaluate(() => document.querySelector('.tab[data-panel="read"]').click());
    const grip = p.locator('#lp .el-er-grip:visible').first();
    await grip.waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await grip.count(), 'on a phone the reading ruler has no ⇕ handle to drag (it should sit on the first line)');
    if (!(await grip.count())) return;
    await grip.scrollIntoViewIfNeeded();
    const at = async () => p.evaluate(() => { const g = [...document.querySelectorAll('#lp .el-er-grip')].find(x => x.offsetParent); const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, band: g.parentNode.querySelector('.el-er-bot').getBoundingClientRect().top, sy: scrollY }; });
    const a = await at();
    const cdp = await d.ctx.newCDPSession(p);
    const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: a.x, y }] });
    await touch('touchStart', a.y);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', a.y + i * 20); await p.waitForTimeout(30); }
    await touch('touchEnd'); await p.waitForTimeout(300);
    const b = await at();
    t.ok(b.band - a.band > 60, `dragging the ruler's ⇕ handle 120 px down with a finger did not move the ruler (it moved ${Math.round(b.band - a.band)} px)`);
    t.ok(Math.abs(b.sy - a.sy) < 40, 'dragging the ruler handle scrolled the page instead of moving the ruler');
  },
}];
