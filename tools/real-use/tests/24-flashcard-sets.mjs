// ☑ Several flashcard sets together, and 📣 sets sent to the class (Roger, 30 Nov 2026: "I want students to be able to choose some set to
// study at the same time. And actually I want to be able to push them and make them study sets myself during class mode"; "the teacher
// opens their flashcards, they don't see the level and then all the LS and sets in it appear. I select the sets and make them study, if I
// select a deck that a level doesn't have it's okay they don't do it").
import { school, NOW, LS4 } from './world.mjs';
const LP1 = '4eso/seasons-and-celebrations/getting-started.html';
const tagsOf = async (p, n) => { const out = new Set();   // the parts of the cards a session shows (Good on each)
  for (let i = 0; i < n; i++) {
    const tag = await p.locator('.elfd-full .elfd-tag').first().innerText().catch(() => ''); if (!tag) break;
    out.add(tag.split(' · ').slice(1).join(' · ').trim());
    if (await p.$('#elfdIn')) { await p.fill('#elfdIn', 'zzz'); await p.click('[data-fd="check"]'); }
    else if (await p.$('.elfd-opts button')) await p.click('.elfd-opts button >> nth=0');
    else await p.click('[data-fd="show"]');
    await p.click('[data-fd="ans"][data-v="3"]');
  }
  return out; };

export default [{
  name: '☑ A student ticks two parts of an LS and studies them together: only cards of those two parts come',
  async run(t) {
    const { alex } = await school(t);
    const p = await (await t.device(alex, { now: NOW })).open('lab/practice.html#deck');
    await p.waitForSelector('[data-fd="ls"]', { timeout: 20000 });
    await p.click('[data-fd="ls"] >> nth=0');
    const ticks = p.locator('.elfd-tick');
    t.ok(await ticks.count() >= 2, 'the LS page has no ＋ tick on its parts (found ' + await ticks.count() + ')');
    if (await ticks.count() < 2) return;
    const names = [await ticks.nth(0).getAttribute('data-p'), await ticks.nth(1).getAttribute('data-p')];
    await ticks.nth(0).click(); await ticks.nth(1).click();
    const bar = await p.locator('.elfd-selbar').innerText().catch(() => '');
    t.ok(/2 parts/.test(bar), 'after ticking two parts the bar does not say "2 parts": ' + JSON.stringify(bar));
    t.ok(!/Make .* study them/.test(bar), 'a student sees the teacher\'s 📣 button: ' + JSON.stringify(bar));
    await p.click('[data-fd="selgo"]');
    await p.waitForSelector('.elfd-full', { timeout: 5000 });
    const top = await p.locator('.elfd-top .nm').innerText().catch(() => '');
    t.ok(/2 parts/.test(top), 'the study screen does not say it is the 2 parts chosen: ' + JSON.stringify(top));
    const seen = await tagsOf(p, 8);
    const other = [...seen].filter((x) => !names.includes(x));
    t.ok(seen.size > 0 && !other.length, `the session showed cards from other parts: ${JSON.stringify([...seen])} (chosen: ${JSON.stringify(names)})`);
  },
}, {
  name: '📣 In class mode Roger opens 🧠 Flashcards on every level, ticks a part and sends it: the student is taken there and studies it',
  async run(t) {
    const { alex, roger } = await school(t);
    const until = NOW + 50 * 60e3;
    // class mode already running for 4ESO A from this tab (its first move wrote go: the class step)
    await t.seed({ 'live/4ESOA': { go: { cm: true, u: LP1, p: 'read', pn: 'Reading', t: 'LP1 Getting started', at: NOW, s: NOW, lock: true, until } } });
    // the class tab is on the class step; 📋 Today's 🧠 Send flashcard sets opens his Flashcards in the same tab (Roger, 30 Nov: "will i have acces from class mode?")
    const q = await (await t.device(roger, { now: NOW })).open(`${LP1}?elcm=4ESOA.${until}.g`);
    const fcs = await q.waitForSelector('[data-fcs]', { timeout: 30000 }).catch(() => null);
    t.ok(!!fcs, '📋 Today on the class tab has no 🧠 Send flashcard sets button');
    if (fcs) await fcs.click(); else await q.goto(q.url().replace(/[^/]*$/, '').replace(/4eso\/.*$/, '') + 'lab/practice.html#deck');
    await q.waitForSelector('[data-fd="ls"]', { timeout: 30000 });
    const lv = await q.locator('.levels .lv.on').innerText().catch(() => '');
    t.ok(/All levels/.test(lv), 'the teacher\'s Flashcards in class mode do not open on All levels: ' + JSON.stringify(lv));
    await q.locator('[data-fd="ls"]', { hasText: 'Seasons' }).first().click();
    const tick = q.locator('.elfd-tick').first();
    const part = await tick.getAttribute('data-p').catch(() => '');
    await tick.click();
    const send = q.locator('[data-fd="selpush"]');
    t.ok(await send.count() === 1 && /4ESO A|4 ESO A/.test(await send.innerText()), 'no 📣 Make 4ESO A study them button in class mode: ' + JSON.stringify(await q.locator('.elfd-selbar').innerText().catch(() => '')));
    if (!(await send.count())) return;
    await send.click();
    const live = await t.until(() => t.read('live/4ESOA'), (d) => d && d.go && d.go.study && d.go.study.fc, 15000);
    const st = live && live.go && live.go.study;
    t.ok(st && st.k === 'flash' && st.fc && st.fc.sets.length > 0, 'the sets were not sent to live/4ESOA.go.study: ' + JSON.stringify(st));
    t.ok(st && st.fc && st.fc.nm === part, `the sets were sent with the name ${JSON.stringify(st && st.fc && st.fc.nm)}, not the part ticked ${JSON.stringify(part)}`);
    await q.waitForSelector('.elfd-push', { timeout: 5000 }).catch(() => {});
    t.ok(/is studying/.test(await q.locator('.elfd-push').innerText().catch(() => '')), 'Roger\'s page does not say the class is studying the part sent');
    if (!st) return;

    // the student, on the class step, is taken to 🧠 Flashcards and the session of that part starts by itself
    const p = await (await t.device(alex, { now: NOW + 5000 })).open(LP1);
    await p.waitForURL(/lab\/practice\.html.*#deck/, { timeout: 25000 }).catch(() => {});
    t.ok(/#deck/.test(p.url()), 'the student was not taken to 🧠 Flashcards: ' + p.url());
    await p.waitForSelector('.elfd-full', { timeout: 25000 }).catch(() => {});
    const top = await p.locator('.elfd-top .nm').innerText().catch(() => '');
    t.ok(/teacher/i.test(top), 'the teacher\'s cards did not start by themselves: ' + JSON.stringify(top) + ' · ' + (await p.locator('body').innerText().catch(() => '')).slice(0, 300));
    const bar = await p.locator('#el-study').innerText().catch(() => '');
    t.ok(/Flashcards/.test(bar), 'no 📚 Study time bar on the student\'s page: ' + JSON.stringify(bar));
    // locked like a class game (Roger, 30 Nov 2026: "they cant have any option but do what I say"): no ✕ Close, Esc does nothing, no menu
    t.ok(!(await p.locator('.elfd-full [data-fd="close"], .elfd-full [data-fd="statsnow"]').count()), 'the student can close the teacher\'s session');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    t.ok(await p.locator('.elfd-full').count(), 'Esc took the student out of the teacher\'s session');

    // ✕ End study time on Roger's page clears it
    await q.click('[data-fd="pushend"]');
    const off = await t.until(() => t.read('live/4ESOA'), (d) => d && d.go && !d.go.study, 15000);
    t.ok(off && off.go && !off.go.study, 'Roger\'s ✕ End study time did not end it: ' + JSON.stringify(off && off.go && off.go.study));
    await p.waitForFunction(() => !document.querySelector('.elfd-full'), null, { timeout: 15000 }).catch(() => {});
    t.ok(!(await p.locator('.elfd-full').count()), 'the student stayed locked in the session after ✕ End study time');
    void LS4;
  },
}];
