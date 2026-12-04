// ⚡ I've finished: pending tasks too, first (Roger, 4 Dec 2026: "after the finish the task earlier (I have finished) I want them to be
// able to do pending task too (the first option)"). A student who has finished today's class work and has not read the whole book used
// to get only 📖 the book; their ✅ pending tasks waited until the book was read. Now the ⚡ Finished early? card offers the pending
// tasks first, with the book beside them, and the games only when nothing is pending.
import { school, NOW } from './world.mjs';
const LP1 = '4eso/seasons-and-celebrations/getting-started.html', BOOK = '4eso/seasons-and-celebrations/book.html';

export default [{
  name: '⚡ I\'ve finished: the pending tasks come first, with the book beside them, before the whole book is read',
  async run(t) {
    const { alex } = await school(t);
    const until = NOW + 50 * 60e3;
    const p = await (await t.device(alex, { now: NOW })).open(LP1);
    // class mode on LP1's Reading (Alex did it already), with the book offered for fast finishers (go.ff)
    await t.seed({ 'live/4ESOA': { go: { cm: true, u: LP1, p: 'read', pn: 'Reading', t: 'LP1 Getting started', at: NOW, s: NOW - 60e3, lock: true, until, ff: [BOOK] } } });
    const fr = () => p.frames().find((f) => /getting-started\.html/.test(f.url())) || p.mainFrame();
    await t.until(() => fr().locator('#el-lock [data-ff]').count().catch(() => 0), (n) => n > 0, 20000);
    const f = fr();
    t.ok(await f.locator('#el-lock [data-ff]').count() > 0, 'in class mode the bar has no ⚡ I\'ve finished');
    await f.locator('#el-lock [data-ff]').first().click();
    await t.until(() => f.locator('#el-ff .bd').innerText().catch(() => ''), (x) => x && !/One moment/.test(x), 20000);
    const card = await f.locator('#el-ff').innerText().catch(() => '');
    const todo = f.locator('#el-ff button[data-ffk="todo"]'), book = f.locator('#el-ff button[data-ffk="book"]'), games = f.locator('#el-ff button[data-ffk="games"]');
    t.ok(await todo.count() > 0, 'the ⚡ card gives no button for the pending tasks while the book is not read: ' + JSON.stringify(card));
    t.ok(await book.count() > 0, 'the ⚡ card no longer offers the book beside the pending tasks: ' + JSON.stringify(card));
    t.ok(!(await games.count()), 'the ⚡ card offers the games while tasks are still pending: ' + JSON.stringify(card));
    t.ok(card.indexOf('pending tasks') > -1 && card.indexOf('pending tasks') < card.indexOf('Read the book'), 'the pending tasks are not the first option: ' + JSON.stringify(card));
    // a pending task opens (LP3's Listening chart, ✅ To do in the world)
    await todo.first().click();
    await t.until(() => p.frames().some((x) => /where-traditions-come-from\.html/.test(x.url())), (x) => x, 20000);
    t.ok(p.frames().some((x) => /where-traditions-come-from\.html/.test(x.url())), 'the pending task button did not open the task: ' + p.frames().map((x) => x.url()).join(' '));
  },
}];
