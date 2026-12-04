// 📱 Me, the students' account sheet on a phone (Roger, 4 Dec 2026, iPhone, circling the account card at the end of the page: "What I
// cercled should be in the bar menu or in a section in a way that makes sense, organize the bottom bar and the icons like the best similar
// webs or apwebs for phones do"). On a phone the card (name, ⚡ mascot, 📓, ⚠️, 💡, 🌙, 📬) is gone from the end of the page; the Me tab
// opens a sheet with all of it, carries the 📬 red number, and a learning path's ⋯ opens the same sheet. ⚠️ in the sheet opens the usual
// Report a problem window, 🌙 is a switch. On a Chromebook the bar is as before. Invented students only.
import { school, NOW } from './world.mjs';
const LP3 = '4eso/seasons-and-celebrations/where-traditions-come-from.html#read';
const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return !!e.offsetParent && r.width > 0 && r.height > 0; }, sel);
const ready = (p) => p.waitForFunction(() => !!window.elPmeOpen && !!document.querySelector('#el-nbell>button'), null, { timeout: 20000 }).catch(() => {});
const quiet = (p) => p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('#el-rem').forEach((x) => x.remove()); });

export default [{
  name: '📱 On a phone the account card is gone: Me opens a sheet with 📬 (its number on the Me tab), 📓, 🌙, ⚠️, 💡 and 🚪; ⋯ on a step opens it too',
  async run(t) {
    const { alex } = await school(t);
    const d = await t.device(alex, { now: NOW, size: t.PHONE });
    const p = await d.open('today.html');
    await ready(p); await quiet(p);
    t.ok(!(await shown(p, '#el-cloud-bar [aria-label="Report a problem"]')) && !(await shown(p, '#el-cloud-bar .elcb-mz')), 'on a phone the account card (⚠️, ⚡ mascot…) still shows at the end of the page');
    t.ok(await shown(p, 'nav.elptabs a[data-me]'), 'on a phone there is no Me tab in the bottom bar');
    // a new notification: its number on the Me tab (as a phone app's badge)
    await p.evaluate(() => { document.querySelector('#el-nbell>button').innerHTML = '📬<b>2</b>'; });
    await p.waitForFunction(() => (document.querySelector('nav.elptabs a[data-me] b') || {}).textContent === '2', null, { timeout: 5000 }).catch(() => {});
    t.ok((await p.$eval('nav.elptabs a[data-me] b', (b) => b.textContent).catch(() => '')) === '2', 'the Me tab does not show the 2 new 📬 notifications');

    await p.click('nav.elptabs a[data-me]');
    t.ok(await shown(p, '#elpme .pmesh'), 'tapping Me did not open the Me sheet');
    t.ok(/today\.html$/.test(p.url()), `tapping Me left the page (${p.url()})`);
    const rows = await p.$$eval('#elpme [data-pk]', (a) => a.map((x) => x.dataset.pk));
    for (const k of ['nbell', 'dark', 'prob', 'idea', 'out']) t.ok(rows.includes(k), `the Me sheet has no "${k}" row (it has: ${rows.join(', ')})`);
    t.ok(!!(await p.$('#elpme .pmemz .elcb-mz')), 'the Me sheet has no mascot with its ⚡ streak');
    t.ok(/Alex/.test(await p.innerText('#elpme .pmeid').catch(() => '')), 'the Me sheet does not say who is signed in');
    t.ok(/2/.test(await p.innerText('#elpme [data-pk="nbell"]').catch(() => '')), 'the 📬 row of the Me sheet does not show the 2 new notifications');
    t.ok(await p.$eval('nav.elptabs a[data-me]', (a) => a.classList.contains('on')), 'the Me tab is not lit while its sheet is open');

    // 🌙 is a switch: on, then off again
    await p.click('#elpme [data-pk="dark"]');
    t.ok(await p.evaluate(() => document.documentElement.classList.contains('el-dark')), 'the 🌙 Dark mode switch of the Me sheet did not turn the page dark');
    t.ok(await p.$eval('#elpme .pmesw', (s) => s.classList.contains('on')), 'the 🌙 switch does not show it is on');
    await p.click('#elpme [data-pk="dark"]');
    t.ok(!(await p.evaluate(() => document.documentElement.classList.contains('el-dark'))), 'the 🌙 switch did not turn dark mode off again');

    // ⚠️ opens the usual Report a problem window; ✕ closes the sheet
    await p.click('#elpme [data-pk="prob"]');
    t.ok(await p.waitForSelector('dialog[open] input[name="el-rep"]', { timeout: 8000 }).then(() => true, () => false), '⚠️ Report a problem in the Me sheet did not open the problem window');
    t.ok(!(await shown(p, '#elpme .pmesh')), 'the Me sheet stayed open over the problem window');
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((x) => x.close()));
    await p.click('nav.elptabs a[data-me]');
    await p.click('#elpme [data-pmx]');
    t.ok(!(await shown(p, '#elpme .pmesh')), '✕ did not close the Me sheet');
    t.ok(!(await p.$eval('nav.elptabs a[data-me]', (a) => a.classList.contains('on'))), 'the Me tab stayed lit after the sheet closed');

    // 📬 from the sheet opens the notifications
    await p.click('nav.elptabs a[data-me]');
    await p.click('#elpme [data-pk="nbell"]');
    t.ok(await p.waitForFunction(() => !document.getElementById('el-npanel').hidden, null, { timeout: 5000 }).then(() => true, () => false), '📬 in the Me sheet did not open the notifications');

    // a learning path's step (no tab bar): ⋯ opens the same sheet
    const q = await d.open(LP3);
    await ready(q); await quiet(q);
    t.ok(!(await shown(q, '#el-cloud-bar [aria-label="Report a problem"]')), 'on a phone the account card still shows at the end of a learning path step');
    await q.click('.elplh .mo');
    t.ok(await shown(q, '#elpme .pmesh'), 'on a learning path step ⋯ did not open the Me sheet');

    // a Chromebook: the bar as before, no sheet
    const c = await (await t.device(alex, { now: NOW })).open('today.html');
    await c.waitForSelector('#el-cloud-bar [aria-label="Report a problem"]', { timeout: 20000 }).catch(() => {});
    t.ok(await shown(c, '#el-cloud-bar [aria-label="Report a problem"]') && await shown(c, '#el-cloud-bar #el-nbell>button'), 'on a Chromebook the bottom-right bar lost its ⚠️ or 📬');
    t.ok(!(await shown(c, 'nav.elptabs')), 'on a Chromebook the phone\'s tab bar shows');
  },
}];
