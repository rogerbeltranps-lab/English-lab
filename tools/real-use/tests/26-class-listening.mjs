// 🎧 Class listening (Roger, 30 Nov 2026: "I'll do the listening together so that they cant play the audio on their laptops only me.
// ( I want the option to allow them if I want with a button)"): the 4 ESO LP4 Listening (Plan the day, student council meeting) is
// marked together: true. A student's player is greyed out and can't play; Roger's page plays it and has 🔓 Let them play it per group,
// which unlocks the student's page there and then (live/{group}.lis), and 🔒 Lock it again locks it again.
import { school, NOW } from './world.mjs';
const LP4 = '4eso/seasons-and-celebrations/plan-the-day.html';
const toListen = (p) => p.evaluate(() => { const t = document.querySelector('.tab[data-panel="listen"]'); if (t) t.click(); });
const locked = (p) => p.evaluate(() => { const c = document.querySelector('#listen .el-tg'); return c ? c.classList.contains('el-tg-lock') : null; });
const tryPlay = (p) => p.evaluate(async () => { const a = document.querySelector('#listen .el-tg audio'); if (!a) return 'none'; a.muted = true;
  try { await a.play(); } catch (e) {} await new Promise((r) => setTimeout(r, 400)); const playing = !a.paused; a.pause(); return playing; });

export default [{
  name: 'Class listening: students can\'t play it, Roger can, and 🔓 Let them play it / 🔒 Lock it again work at once',
  async run(t) {
    const { alex, roger } = await school(t);
    const s = await (await t.device(alex, { now: NOW })).open(LP4);
    await toListen(s);
    t.ok(await locked(s) === true, 'the student\'s Listening player is not locked (it should be greyed out: only the teacher plays it)');
    t.ok(/listening together in class|fem junts a classe/i.test(await s.innerText('#listen')), 'the student sees no note saying the listening is done together in class');
    t.ok(await tryPlay(s) === false, 'the student could play the class listening on their Chromebook');
    t.ok(await s.locator('#listen .el-tg-bar').count() === 0, 'the student sees the teacher\'s 🔓 Let them play it bar');

    const r = await (await t.device(roger, { now: NOW })).open(LP4);
    await toListen(r);
    t.ok(await locked(r) === false, 'Roger\'s own page has the class listening locked (it should play on his screen)');
    const btn = r.locator('#listen .el-tg-bar button[data-g="4ESOA"]');
    await btn.waitFor({ timeout: 10000 }).catch(() => {});
    await t.until(() => btn.isDisabled().catch(() => true), (d) => d === false, 8000);
    t.ok(/Let them play it/.test(await btn.innerText().catch(() => '')), 'Roger has no "🔓 Let them play it" button for 4ESO A on the listening');
    if (!(await btn.count())) return;
    await btn.click();
    const lis = await t.until(() => t.read('live/4ESOA'), (d) => d && d.lis && Object.keys(d.lis).length, 8000);
    t.ok(lis && lis.lis && Object.keys(lis.lis).length === 1, '🔓 Let them play it did not save the unlock for 4ESO A');
    t.ok(await t.until(() => locked(s), (v) => v === false, 10000) === false, 'after 🔓 Let them play it the student\'s player is still locked');
    t.ok(await tryPlay(s) === true, 'after 🔓 Let them play it the student still can\'t play the listening');
    await t.until(() => btn.innerText().catch(() => ''), (x) => /Lock it again/.test(x), 8000);
    t.ok(/Lock it again/.test(await btn.innerText()), 'Roger\'s button does not change to "🔒 Lock it again" once the group can play it');
    await btn.click();
    t.ok(await t.until(() => locked(s), (v) => v === true, 10000) === true, 'after 🔒 Lock it again the student\'s player is not locked again');
  },
}];
