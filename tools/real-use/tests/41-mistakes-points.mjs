// 🏆 Learn from your mistakes gives points (Roger, 8 Dec 2026: "I want Learn from your mistakes to give points and together with the games
// (vocab and grammar) can sum up to 0,5 extra points … I want the points to be here so that students can see them"; he chose "+1 per fix,
// max 10 a day"). A mistake fixed right says 🏆 +1 point, the 🏆 in the bottom bar adds it to the class game points of the term, the fix day
// is saved in the student's own students/{uid}.mist, and once 10 mistakes were fixed in a day the next one gives no point.
import { school, AFTERNOON, LS4, ALEX_WORK } from './world.mjs';
const RES = 'students/u-alex/results/4eso__ls2-celebrations-around-the-world';
const TEXT = 'Last year my family celebrate the Chinese New Year at home. We cooked dumplings. It was amazing.';
const REPLY = 'Good work!\n✗ my family celebrate → my family celebrated — Past simple: add -ed.\n✅ Last year my family *celebrated* the Chinese New Year at home. We cooked dumplings. It was amazing.';

async function setUp(t, mist) {
  const st = JSON.parse(ALEX_WORK.ls2Celebrations4ESO);
  st.steps = { write: { f: [{ v: TEXT }] } };
  const { alex } = await school(t, { work: Object.assign({}, ALEX_WORK, { ls2Celebrations4ESO: JSON.stringify(st) }) });
  await t.seed({
    [RES]: { ls: LS4, activity: '4eso/ls2-celebrations-around-the-world', replies: { write: REPLY }, fbAt: { write: '2026-11-24T16:00:00.000Z' } },
    'points/alex.sample@ietramuntana.cat': { t2: 5 },
    ...(mist ? { 'students/u-alex': { group: '4ESOA', name: 'Alex Sample', email: alex.email, mist } } : {}),
  });
  const p = await (await t.device(alex, { now: AFTERNOON })).open('today.html#mistakes');
  return p;
}
const pill = (p) => p.locator('#el-cloud-bar .elcb-pts b').innerText().catch(() => '');
async function fixOne(t, p) {
  const go = p.locator('button.mxc[data-k="w"]');
  await go.waitFor({ timeout: 15000 }).catch(() => {});
  await t.until(() => go.isEnabled().catch(() => false), (x) => x, 10000).catch(() => {});
  t.ok(await go.isEnabled().catch(() => false), 'Learn from your mistakes has no writing mistake to practise');
  await go.click();
  await p.locator('#mxin').waitFor({ timeout: 8000 }).catch(() => {});
  await p.fill('#mxin', 'Last year my family celebrated the Chinese New Year at home.');
  await p.click('#mxq form.fxform button[type="submit"]');
  await p.locator('#mxq .mxfb.ok').waitFor({ timeout: 5000 }).catch(() => {});
  t.ok(await p.locator('#mxq .mxfb.ok').count() === 1, 'fixing the mistake was not counted as right');
}

export default [{
  name: 'Mistakes points: a fix is +1 point, and the 🏆 in the bar shows the game points plus the mistakes fixed',
  async run(t) {
    const p = await setUp(t);
    await t.until(() => pill(p), (x) => x === '5', 15000).catch(() => {});
    t.ok(await pill(p) === '5', `the 🏆 in the bar does not show the 5 class game points before any fix (it shows "${await pill(p)}")`);
    await fixOne(t, p);
    t.ok(/\+1/.test(await p.locator('#mxq .mxfb.ok .mxpt').innerText().catch(() => '')), 'a fixed mistake does not say 🏆 +1 point');
    await t.until(() => pill(p), (x) => x === '6', 8000).catch(() => {});
    t.ok(await pill(p) === '6', `the 🏆 in the bar did not go up to 6 after the fix (it shows "${await pill(p)}")`);
    const me = await t.until(() => t.read('students/u-alex'), (d) => d && d.mist && Object.keys(d.mist).length, 8000).catch(() => null);
    t.ok(me && Object.values(me.mist).some((v) => /2026-11-25/.test(v)), 'the fix day was not saved in the student\'s own document (mist)');
  },
}, {
  name: 'Mistakes points: after 10 fixes in a day, the next fix gives no point and says so',
  async run(t) {
    const mist = Object.fromEntries(Array.from({ length: 10 }, (_, i) => ['old' + i, '2026-11-25']));
    const p = await setUp(t, mist);
    await t.until(() => pill(p), (x) => x === '15', 15000).catch(() => {});
    t.ok(await pill(p) === '15', `the 🏆 in the bar does not show 5 game points + 10 mistakes fixed today (it shows "${await pill(p)}")`);
    await fixOne(t, p);
    t.ok(await p.locator('#mxq .mxfb.ok .mxpt').count() === 0, 'an 11th fix in a day still says 🏆 +1 point');
    t.ok(/10/.test(await p.locator('#mxq .mxfb.ok').innerText().catch(() => '')), 'an 11th fix in a day does not say the 10 points of the day are reached');
    await t.sleep(1500);
    t.ok(await pill(p) === '15', `the 🏆 in the bar went past the 10 mistake points of the day (it shows "${await pill(p)}")`);
  },
}];
