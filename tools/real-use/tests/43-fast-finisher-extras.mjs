// ⚡ Activities for fast finishers (Roger, 9 Dec 2026: "I want to add activities for fast finishers, so that they do that when they say
// i've finished, and then the book, learn from my mistakes, flashcards, and games (as a default)"). Roger picks them in 📋 Today's ⚡ For
// fast finishers; the class tab names them on live/{group}.go.fx. A student who has finished today's class work gets them first on the
// ⚡ Finished early? card, before the pending tasks, the book, 🔁 Learn from your mistakes, 🧠 Flashcards and 🎲 Games.
import { school, NOW, LS4, OPEN4 } from './world.mjs';
const OPEN = OPEN4.concat(['4eso/ls2-party-project']);
const LP1 = '4eso/seasons-and-celebrations/getting-started.html', BOOK = '4eso/seasons-and-celebrations/book.html';
const LP4 = '4eso/seasons-and-celebrations/plan-the-day.html';

async function card(t, fx) {
  const { alex } = await school(t);
  const until = NOW + 50 * 60e3;
  const p = await (await t.device(alex, { now: NOW })).open(LP1);
  await t.seed({ 'live/4ESOA': { go: { cm: true, u: LP1, p: 'read', pn: 'Reading', t: 'LP1 Getting started', at: NOW, s: NOW - 60e3, lock: true, until, ff: [BOOK], fx } } });
  const fr = () => p.frames().find((f) => /getting-started\.html/.test(f.url())) || p.mainFrame();
  await t.until(() => fr().locator('#el-lock [data-ff]').count().catch(() => 0), (n) => n > 0, 20000);
  const f = fr();
  await f.locator('#el-lock [data-ff]').first().click();
  await t.until(() => f.locator('#el-ff .bd').innerText().catch(() => ''), (x) => x && !/One moment/.test(x), 20000);
  return { p, f, text: await f.locator('#el-ff').innerText().catch(() => '') };
}

const tests = [{
  name: '⚡ I\'ve finished: the teacher\'s extra activities come first, the default list waits for them',
  async run(t) {
    const { p, f, text } = await card(t, [{ u: LP4, p: 'listen', n: 'LP4 · Listening' }]);
    const fx = f.locator('#el-ff button[data-ffk="fx"]');
    t.ok(await fx.count() === 1, 'the ⚡ card gives no button for the teacher\'s extra activity: ' + JSON.stringify(text));
    t.ok(text.indexOf('Extra activities') > -1 && text.indexOf('Extra activities') < text.indexOf('pending tasks'), 'the extra activities are not the first option: ' + JSON.stringify(text));
    for (const k of ['todo', 'book', 'mist', 'flash', 'games'])
      t.ok(!(await f.locator(`#el-ff button[data-ffk="${k}"]`).count()), `the ⚡ card offers "${k}" before the extra activity is done: ` + JSON.stringify(text));
    await fx.click();
    await t.until(() => p.frames().some((x) => /plan-the-day\.html/.test(x.url())), (x) => x, 20000);
    t.ok(p.frames().some((x) => /plan-the-day\.html/.test(x.url())), 'the extra activity button did not open it: ' + p.frames().map((x) => x.url()).join(' '));
  },
}, {
  name: '⚡ I\'ve finished: with no extra activities, the default list (pending tasks, book, Learn from your mistakes, Flashcards)',
  async run(t) {
    const { p, f, text } = await card(t, []);
    for (const k of ['todo', 'book', 'mist', 'flash'])
      t.ok(await f.locator(`#el-ff button[data-ffk="${k}"]`).count() > 0, `the ⚡ card has no "${k}" button: ` + JSON.stringify(text));
    t.ok(!(await f.locator('#el-ff button[data-ffk="games"]').count()), 'the ⚡ card offers the games while tasks are still pending: ' + JSON.stringify(text));
    t.ok(!/Extra activities/.test(text), 'the card shows an extra activities row with none set: ' + JSON.stringify(text));
    await f.locator('#el-ff button[data-ffk="mist"]').click();
    await t.until(() => p.frames().some((x) => /today\.html/.test(x.url())), (x) => x, 20000);
    const u = (p.frames().find((x) => /today\.html/.test(x.url())) || { url: () => '' }).url();
    t.ok(/#mistakes/.test(u), 'Learn from your mistakes did not open the board\'s 🔁 page: ' + u);
  },
}];

// Roger's side: 📋 Today › ⚡ For fast finishers › ＋ Add an activity for fast finishers saves it on the day (ag.ffx, apart from the class's
// steps) and the class tab names it to the students (live/{group}.go.fx)
const teacher = {
  name: '⚡ Roger adds an activity for fast finishers in 📋 Today: saved on the day, sent to the students, never a class step',
  async run(t) {
    const { roger } = await school(t);
    const day = '2026-11-25';
    await t.seed({ ['ls/' + LS4]: { status: 'open', groups: ['4ESOA', '4ESOB'], open: { '4ESOA': OPEN, '4ESOB': OPEN },
      planEdits: { '4ESOA': { agenda: JSON.stringify({ days: { [day]: ['4eso/ls2-party-project#day1'] } }) } } } });
    const q = await (await t.device(roger, { now: NOW })).open('4eso/seasons-and-celebrations/party-project.html?elcm=4ESOA.' + (NOW + 50 * 60e3) + '.g');
    let n = 0;
    const tick = () => q.clock.setFixedTime(new Date(NOW + (++n) * 700)).catch(() => {});
    await t.until(async () => { await tick(); return q.locator('#el-cmchip [data-ag]').count(); }, (x) => x > 0, 20000);
    // 📋 Today can redraw (or close and open) while class mode settles: open it again if it went away.
    const box = async () => {
      if (!(await q.locator('#el-cmag [data-ffa]').count())) await q.locator('#el-cmchip [data-ag]').first().click({ timeout: 3000 }).catch(() => {});
      return q.locator('#el-cmag [data-ffa]').count();
    };
    await t.until(async () => { await tick(); return box(); }, (x) => x > 0, 30000);
    const txt = await t.until(() => q.locator('#el-cmag').first().innerText({ timeout: 2000 }).catch(() => ''), (x) => /For fast finishers/.test(x), 20000);
    t.ok(/For fast finishers/.test(txt || ''), '📋 Today has no ⚡ For fast finishers box');
    await t.until(async () => { await box(); return q.locator('#el-cmag [data-ffa]').first().click({ timeout: 2000 }).then(() => 1, () => 0); }, (x) => x === 1, 20000);
    await t.until(() => q.locator('#el-cmag [data-ffp]').count(), (x) => x > 0, 20000);
    const det = q.locator('#el-cmag details', { hasText: 'Plan the day' }).first();
    if (await det.count()) { await det.locator('summary').click().catch(() => {}); }
    const pick = (await det.count()) ? det.locator('[data-ffp]', { hasText: 'Listening' }).first() : q.locator('#el-cmag [data-ffp]').first();
    await pick.click();
    const ls = await t.until(() => t.read('ls/' + LS4), (x) => x && /"ffx"/.test((((x.planEdits || {})['4ESOA'] || {}).agenda) || ''), 20000);
    const ag = JSON.parse(((ls && ls.planEdits && ls.planEdits['4ESOA']) || {}).agenda || '{"days":{}}');
    t.ok(((ag.ffx || {})[day] || []).length === 1, 'the activity is not saved for fast finishers on the day: ' + JSON.stringify(ag));
    t.ok(JSON.stringify(ag.days[day]) === JSON.stringify(['4eso/ls2-party-project#day1']), 'the class\'s own steps changed: ' + JSON.stringify(ag.days));
    const live = await t.until(async () => { await tick(); return t.read('live/4ESOA'); }, (x) => x && x.go && (x.go.fx || []).length === 1, 30000);
    t.ok(live && live.go && (live.go.fx || []).length === 1 && /\.html$/.test(live.go.fx[0].u), 'the class tab did not send the activity to the students: ' + JSON.stringify(live && live.go && live.go.fx));
  },
};

export default tests.concat([teacher]);
