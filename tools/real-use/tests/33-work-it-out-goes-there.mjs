// 🙌 Work it out together from 📋 Today takes the class to the step first (Roger, 4 Dec 2026, 2ESO B: "class mode grammar I like... not
// working"): pressed while the class tab was on the LS home, the slides opened over it but the students stayed on the LS home and never
// got the grammar boxes (they follow the slides only on the step's own page). Now the class tab goes to the step, the students are
// sent there, and then the slides open.
import { school, NOW, LS2 } from './world.mjs';
const P2 = (n) => '2eso/ls2-' + n;
export default [{
  name: '🙌 Work it out together in 📋 Today takes the class to the step, then opens the slides',
  async run(t) {
    const { roger } = await school(t);
    const day = '2026-11-25';
    await t.seed({ ['ls/' + LS2]: { status: 'open', groups: ['2ESOA', '2ESOB'],
      open: { '2ESOB': ['getting-started', 'book', 'what-are-they-doing', 'now-or-usually', 'likes-and-screen-tips', 'sample-exam', 'free-time-vlog', 'live-show-project', 'write-your-vlog-script'].map(P2) },
      secLocked: { '2ESOB': { '2eso__ls2-likes-and-screen-tips': ['recall', 'vocab', 'again', 'shadow', 'mixed', 'write', 'speak', 'talk'] } },
      secOpened: { '2ESOB': { '2eso__ls2-likes-and-screen-tips': ['grammar', 'listen'] } },
      planEdits: { '2ESOB': { agenda: JSON.stringify({ days: { [day]: ['note:🎬 Shadowing with the whole class', '2eso/ls2-likes-and-screen-tips#grammar', '2eso/ls2-write-your-vlog-script#vocab', 'note:Grammar or vocabular games'] } }) } } } });
    const q = await (await t.device(roger, { now: NOW })).open('2eso/free-time-live/index.html?elcm=2ESOB.' + (NOW + 50 * 60e3) + '.g');
    const btn = q.locator('#el-cmag button.crt[data-c]');
    await btn.first().waitFor({ timeout: 20000 }).catch(() => {});
    t.ok(await btn.count() > 0, '📋 Today shows no 🙌 Work it out together: ' + JSON.stringify(await q.locator('#el-cmag').innerText().catch(() => '')));
    if (!(await btn.count())) return;
    await btn.first().click();
    // the page's clock stands still in these tests: move it on, as time passes in class, so the class tab sends where it is (a second after it arrives)
    let n = 0;
    const live = await t.until(async () => { await q.clock.setFixedTime(new Date(NOW + (++n) * 700)).catch(() => {}); return t.read('live/2ESOB'); }, (x) => x && x.go && /likes-and-screen-tips/.test(x.go.u || '') && x.rt, 30000);
    t.ok(/likes-and-screen-tips\.html/.test(q.url()), 'the class tab did not go to the grammar step: ' + q.url());
    t.ok(live && live.go && /likes-and-screen-tips/.test(live.go.u || '') && live.go.p === 'grammar', 'the students were not sent to the grammar step (live/2ESOB.go): ' + JSON.stringify(live && live.go && { u: live.go.u, p: live.go.p }));
    t.ok(live && live.rt && live.rt.p === 'grammar' && /likes-and-screen-tips/.test(live.rt.u || ''), 'the slides did not open for the class (live/2ESOB.rt): ' + JSON.stringify(live && live.rt && { u: live.rt.u, p: live.rt.p }));
    t.ok(await q.locator('#el-correct').count() === 1, 'the 🙌 slides are not on the class tab');
  },
}];
