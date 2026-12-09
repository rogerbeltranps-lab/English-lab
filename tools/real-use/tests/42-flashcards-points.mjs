// 🧠 Flashcards give points (Roger, 8 Dec 2026: "flashcards should also give points"; he chose "Flashcards give points too": "Each day with
// flashcards studied is +1 point (max 1 a day)"), and the 📬 nudges them now and then (Roger, 8 Dec 2026: "every now an then I want
// notifications telling students to learn from ur mistake to gain points! … and the same with flashcards"): a day studied is +1 in the 🏆 of
// the bar, once a day, saved in the student's own students/{uid}.fcd; every Monday the 📬 has 🔁 Fix your mistakes and win points!, every
// Thursday 🧠 Study your flashcards today (not once a card was studied that day), and no other day.
import { school, NOW } from './world.mjs';
const pill = (p) => p.locator('#el-cloud-bar .elcb-pts b').innerText().catch(() => '');
const MON = Date.parse('2026-11-30T10:00:00+01:00'), THU = Date.parse('2026-11-26T10:00:00+01:00');
// n cards studied (as 03-flashcards.mjs), whether the page opens on Choose an LS or straight on the LS
async function study(p, n) {
  await p.waitForSelector('[data-fd="ls"], .elfd-main[data-fd="study"]', { timeout: 15000 });
  if (await p.locator('[data-fd="ls"]').count()) await p.click('[data-fd="ls"] >> nth=0');
  await p.click('.elfd-main[data-fd="study"]');
  for (let i = 0; i < n; i++) {
    if (await p.$('#elfdIn')) { await p.fill('#elfdIn', 'zzz'); await p.click('[data-fd="check"]'); }
    else await p.click('[data-fd="show"]');
    await p.click('[data-fd="ans"][data-v="3"]');
  }
  await p.click('.elfd-x[data-fd="close"]');
}
async function bell(p) {
  const b = p.locator('#el-nbell > button');
  await b.waitFor({ timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1500);
  for (let i = 0; i < 4; i++) {   // the board's own cards (OK) first, as 08-publish.mjs
    await p.waitForTimeout(800);
    const ok = p.locator('button:visible', { hasText: /^\W*OK\W*$/ }).first();
    if (!(await ok.count())) break;
    await ok.click().catch(() => {});
  }
  await b.click().catch(() => {});
  await p.locator('#el-npanel:not([hidden])').waitFor({ timeout: 5000 }).catch(() => {});
  return p.locator('#el-npanel').innerText().catch(() => '');
}

export default [{
  name: 'Flashcards points: a day studied is +1 in the 🏆 of the bar, only once a day, and saved in the student\'s own doc',
  async run(t) {
    const { alex } = await school(t);
    await t.seed({ 'points/alex.sample@ietramuntana.cat': { t2: 5 } });
    const p = await (await t.device(alex, { now: NOW })).open('lab/practice.html#deck');
    await t.until(() => pill(p), (x) => x === '5', 15000).catch(() => {});
    t.ok(await pill(p) === '5', `the 🏆 in the bar does not show the 5 class game points before studying (it shows "${await pill(p)}")`);
    await study(p, 3);
    await t.until(() => pill(p), (x) => x === '6', 8000).catch(() => {});
    t.ok(await pill(p) === '6', `the 🏆 in the bar did not go up to 6 after studying flashcards today (it shows "${await pill(p)}")`);
    const me = await t.until(() => t.read('students/u-alex'), (d) => d && d.fcd, 8000).catch(() => null);
    t.ok(me && /2026-11-25/.test(me.fcd || ''), 'the day studied was not saved in the student\'s own document (fcd)');
    await study(p, 2);
    await t.sleep(1200);
    t.ok(await pill(p) === '6', `a second session on the same day gave another point (the 🏆 shows "${await pill(p)}")`);
    const b = await (await t.device(alex, { now: NOW + 3600e3 })).open('today.html#progress');
    await t.until(() => b.locator('.mkpts').innerText().catch(() => ''), (x) => /🧠 1/.test(x), 15000).catch(() => {});
    t.ok(/🧠 1/.test(await b.locator('.mkpts').innerText().catch(() => '')), 'My progress does not count the day of flashcards in the points line');
  },
}, {
  name: '📬 Nudges: Monday says fix your mistakes for points, Thursday study your flashcards (not once studied), other days nothing',
  async run(t) {
    const { alex } = await school(t);
    const mon = await (await t.device(alex, { now: MON })).open('today.html');
    const m = await bell(mon);
    t.ok(/Fix your mistakes and win points/.test(m), `on a Monday the 📬 has no "Fix your mistakes and win points!" (it shows: ${m.slice(0, 200)})`);
    const thu = await (await t.device(alex, { now: THU })).open('today.html');
    const th = await bell(thu);
    t.ok(/Study your flashcards today/.test(th), `on a Thursday the 📬 has no "Study your flashcards today" (it shows: ${th.slice(0, 200)})`);
    t.ok(!/Fix your mistakes and win points/.test(th), 'on a Thursday the 📬 also has the Monday nudge');
    const thd = await t.device(alex, { now: THU });
    const fc = await thd.open('lab/practice.html#deck');
    await study(fc, 1);
    const th2 = await bell(await thd.open('today.html'));
    t.ok(!/Study your flashcards today/.test(th2), 'on a Thursday the 📬 still says study your flashcards after a card was studied that day');
    const wed = await bell(await (await t.device(alex, { now: NOW })).open('today.html'));
    t.ok(!/Fix your mistakes and win points|Study your flashcards today/.test(wed), 'on a Wednesday the 📬 has a points nudge');
  },
}];
