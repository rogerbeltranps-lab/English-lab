// 📥 Back from a report opened in the Inbox goes back to the Inbox (Roger, 8 Dec 2026: "aquí anar endarrera t'hauria de portar a
// l'inbox"): Roger opens 📥 Inbox, scrolls, opens a problem report from the list and presses the browser's Back (or swipes back on his
// phone): he is on the Inbox list again, scrolled where he was, never on Home. ‹ Inbox at the top of the page does the same, and a
// later Back then leaves the Inbox (it does not open the report again). Back with a window open only closes the window.
import { school, NOW } from './world.mjs';
import { CHROMEBOOK, PHONE } from '../lib.mjs';
const SHOT = process.env.SHOTS || '';

export default [{
  name: '📥 Back from a report opened in the Inbox lands on the Inbox list (where it was scrolled), not on Home',
  async run(t) {
    const { alex, roger } = await school(t);
    const docs = {};
    for (let i = 1; i <= 14; i++) docs[`problems/p${i}`] = { uid: alex.uid, group: '4ESOA', route: 'safe', kind: 'other', text: `Problem number ${i}: the page does not work.`,
      page: 'today.html', title: 'My dashboard', created: new Date(NOW - i * 3600e3).toISOString(), auto: { status: 'you', note: 'Not a bug.', reply: 'Try again now.', reply2: 'Torna-ho a provar.' } };
    await t.seed(docs);
    for (const size of [CHROMEBOOK, PHONE]) {
      const d = await t.device(roger, { size, now: NOW });
      const q = await d.open('teacher.html');
      await q.waitForSelector('#tabs [data-do]', { state: 'attached', timeout: 25000 }).catch(() => {});
      await q.waitForTimeout(1500);
      const toInbox = () => q.evaluate(() => { const a = [...document.querySelectorAll('#tabs [data-do],#tabs a')].find((x) => /Inbox/.test(x.textContent)); if (a) a.click(); return !!a; });
      t.ok(await toInbox(), `${size.name}: the side menu has no 📥 Inbox (the test could not start)`);
      await q.waitForSelector('#inbox .ibrow', { timeout: 15000 }).catch(() => {});
      t.ok(await q.locator('#inbox .ibrow').count() >= 14, `${size.name}: the Inbox should list the 14 problem reports`);
      await q.evaluate(() => scrollTo(0, 400)); await q.waitForTimeout(200);
      const y0 = await q.evaluate(() => scrollY);
      await q.locator('#inbox .ibrow').nth(8).click();
      await q.waitForSelector('#probs .pbl', { timeout: 10000 }).catch(() => {});
      t.ok(await q.locator('#probs .pbl').count(), `${size.name}: a line of the Inbox should open its report`);
      const crumb = await q.locator('#main .crumb a.back').first().innerText().catch(() => '');
      t.ok(/Inbox/.test(crumb), `${size.name}: with the report open, the link at the top should say ‹ Inbox (it says "${crumb}")`);
      if (SHOT) await q.screenshot({ path: `${SHOT}/inbox-back-open-${size.name}.png` });
      await q.goBack(); await q.waitForTimeout(800);
      t.ok(await q.locator('#inbox .ibrow').count(), `${size.name}: Back from the report should show the Inbox list (it showed: ${(await q.innerText('#main').catch(() => '')).slice(0, 80)})`);
      const y1 = await q.evaluate(() => scrollY);
      t.ok(Math.abs(y1 - y0) < 40, `${size.name}: Back should keep the list where it was scrolled (${y0}px), not at ${y1}px`);
      if (SHOT) await q.screenshot({ path: `${SHOT}/inbox-back-list-${size.name}.png` });
      // ‹ Inbox at the top of the page, then Back leaves the Inbox instead of opening the report again
      await q.locator('#inbox .ibrow').nth(2).click();
      await q.waitForSelector('#probs .pbl', { timeout: 10000 }).catch(() => {});
      await q.locator('#main .crumb a.back').first().click(); await q.waitForTimeout(800);
      t.ok(await q.locator('#inbox .ibrow').count(), `${size.name}: ‹ Inbox at the top should go back to the Inbox list`);
      await q.goBack(); await q.waitForTimeout(800);
      t.ok(!(await q.locator('#probs .pbl').count()), `${size.name}: Back after ‹ Inbox should not open the report again`);
      // Back with a window open closes the window and stays on the report
      await toInbox(); await q.waitForSelector('#inbox .ibrow', { timeout: 10000 }).catch(() => {});
      await q.locator('#inbox .ibrow').first().click(); await q.waitForSelector('#probs [data-do="pbmsg"]', { timeout: 10000 }).catch(() => {});
      await q.click('#probs [data-do="pbmsg"]'); await q.waitForTimeout(400);
      t.ok(await q.evaluate(() => document.querySelector('#dlg').open), `${size.name}: ↩ Answer should open its window (the test could not go on)`);
      await q.goBack(); await q.waitForTimeout(700);
      t.ok(!(await q.evaluate(() => document.querySelector('#dlg').open)) && await q.locator('#probs .pbl').count(), `${size.name}: Back with the answer window open should only close the window and stay on the report`);
      await q.goBack(); await q.waitForTimeout(700);
      t.ok(await q.locator('#inbox .ibrow').count(), `${size.name}: the next Back should go to the Inbox list`);
      await d.ctx.close().catch(() => {});
    }
  },
}];
