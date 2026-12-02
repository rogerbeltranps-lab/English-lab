// 🌙 Dark mode for students (Roger, 2 Dec 2026: "make a darkmode avaliable for students so that they see the color better than using
// thier chormebooks to do that"). A student in a 👫 group presses 🌙 in the bottom-right bar: the page turns dark (html.el-dark), the
// soft colours of each student's part of the group box and its legend stay there, the choice is kept after a reload, and ☀️ turns it off.
import { school, NOW, OPEN4, LS4 } from './world.mjs';
const PAGE = '4eso/seasons-and-celebrations/party-project.html', ACT = 'ls2Party4ESO-letter';
const OPEN = OPEN4.concat(['4eso/ls2-party-project']);

export default [{
  name: '🌙 A student turns on dark mode from the bar; the group box keeps its colours and legend, and the choice stays after a reload',
  async run(t) {
    const { alex } = await school(t, { extra: { ['ls/' + LS4]: { status: 'open', groups: ['4ESOA', '4ESOB'], open: { '4ESOA': OPEN, '4ESOB': OPEN } } } });
    const jana = await t.user({ uid: 'u-jana', email: 'jana.prova@ietramuntana.cat', name: 'Jana Prova' });
    const txt = 'Dear Ms Puig, we are writing to propose a Holi party. Yours sincerely, Jana';
    const i = txt.indexOf('Yours');
    await t.seed({
      'roster/jana.prova@ietramuntana.cat': { group: '4ESOA', first: 'Jana', surname1: 'Prova' },
      'students/u-jana': { group: '4ESOA', name: 'Jana Prova', email: jana.email }, ['students/u-jana/levels/' + LS4]: { level: 'insecure' },
      ['groupDrafts/' + ACT + '__4ESOA__1']: { act: ACT, group: '4ESOA', n: 1, name: 'Group 1', members: [alex.email, jana.email], names: ['Alex', 'Jana'],
        text: txt, v: 1, w: [alex.email, jana.email], r: '0:' + i + ',1:' + (txt.length - i) },
    });
    const p = await (await t.device(alex, { now: NOW })).open(PAGE);
    await p.evaluate(() => document.querySelector('.tab[data-panel="letterDraft"]').click());
    await p.waitForSelector('#el-dark-btn', { timeout: 20000 }).catch(() => {});
    t.ok(await p.locator('#el-dark-btn').count(), 'the 🌙 Dark mode button is not in the student\'s bar');
    t.ok(!(await p.evaluate(() => document.documentElement.classList.contains('el-dark'))), 'the page was dark before the student chose it');
    await p.evaluate(() => document.getElementById('el-dark-btn').click());
    t.ok(await p.evaluate(() => document.documentElement.classList.contains('el-dark') && getComputedStyle(document.documentElement).filter.includes('invert')),
      'pressing 🌙 did not turn the page dark');
    t.ok(/Light mode|Mode clar/.test(await p.getAttribute('#el-dark-btn', 'aria-label')), 'the button did not change to ☀️ Light mode');
    await p.waitForFunction(() => document.querySelectorAll('#letterDraftHl span').length >= 2, null, { timeout: 20000 }).catch(() => {});
    const look = await p.evaluate(() => ({ spans: [...new Set([...document.querySelectorAll('#letterDraftHl span')].map((x) => x.style.background))].length,
      who: document.getElementById('letterDraftWho').innerText }));
    t.ok(look.spans === 2 && /Alex/.test(look.who) && /Jana/.test(look.who), 'in dark mode the group box lost its colours or its legend: ' + JSON.stringify(look));
    if (process.env.SHOTS) await p.evaluate(() => document.getElementById('letterDraftWho').scrollIntoView({ block: 'start' }));
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/dark-group-box.png' }).catch(() => {});
    // a reload (or another page) opens dark straight away
    await p.reload();
    t.ok(await p.evaluate(() => document.documentElement.classList.contains('el-dark')), 'dark mode was not kept after a reload');
    await p.waitForSelector('#el-dark-btn', { timeout: 20000 }).catch(() => {});
    await p.evaluate(() => document.getElementById('el-dark-btn').click());
    t.ok(!(await p.evaluate(() => document.documentElement.classList.contains('el-dark'))), '☀️ did not turn dark mode off');
  },
}];
