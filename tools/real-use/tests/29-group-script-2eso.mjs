// 👫 2 ESO's Day 2 of Our Free Time Live! show (Roger, 2 Dec 2026: "I want sth in groups using their laptops"): the group writes its
// vlog script in one shared box, each member on their own Chromebook. A 2 ESO student in a group opens the project page, sees the box with
// the 6 parts of the script above it, writes their part, and it is saved for the whole group; the step counts as done once the script has
// 120 words.
import { school, NOW, LS2 } from './world.mjs';
const PAGE = '2eso/free-time-live/live-show-project.html', ACT = 'ls2Show2ESO-script';

export default [{
  name: '👫 A 2 ESO group writes its vlog script in one shared box (Day 2 of the live show)',
  async run(t) {
    const { pau } = await school(t, { extra: { ['ls/' + LS2]: { status: 'open', groups: ['2ESOA', '2ESOB'], open: { '2ESOA': ['2eso/ls2-live-show-project'], '2ESOB': [] } } } });
    const lia = await t.user({ uid: 'u-lia', email: 'lia.prova@ietramuntana.cat', name: 'Lia Prova' });
    await t.seed({
      'roster/lia.prova@ietramuntana.cat': { group: '2ESOA', first: 'Lia', surname1: 'Prova' },
      'students/u-lia': { group: '2ESOA', name: 'Lia Prova', email: lia.email }, ['students/u-lia/levels/' + LS2]: { level: 'safe' },
      ['groupDrafts/' + ACT + '__2ESOA__1']: { act: ACT, group: '2ESOA', n: 1, name: '🎳 Strike Bowling', members: [pau.email, lia.email], names: ['Pau', 'Lia'], text: '', v: 0, w: [] },
    });
    const p = await (await t.device(pau, { now: NOW })).open(PAGE);
    await p.evaluate(() => document.querySelector('.tab[data-panel="scriptDraft"]').click());
    await p.waitForFunction(() => !document.getElementById('scriptDraftText').disabled, null, { timeout: 15000 }).catch(() => {});
    t.ok(!(await p.locator('#scriptDraftText').isDisabled()), 'the group\'s script box did not open for writing: ' + await p.innerText('#scriptDraftWho'));
    t.ok(/Lia/.test(await p.innerText('#scriptDraftWho')), 'Pau does not see who is in the group');
    t.ok(/6 parts|6 parts del guió/.test(await p.innerText('#scriptDraftGw .gw-frame')), 'the 6 parts of the script are not shown above the box');
    const box = p.locator('#scriptDraftText');
    await box.focus();
    const part = 'Pau: Hi everyone, and welcome to Free Time, Live! We are at Strike Bowling in the shopping centre. Right now, lots of families are playing, and the lights are changing. Look! A girl is throwing the ball. On Saturdays, people usually come with their friends. It opens at eleven and a game costs five euros. You can rent shoes for one euro fifty. I love bowling with my cousins, but my brother hates losing! There is a family competition this Saturday, and the winners get a free birthday party. You should come early because it is very busy. Don\'t forget your socks! Thanks for watching and see you next Saturday at the bowling alley with all your friends and family!';
    await p.keyboard.type(part);
    const saved = await t.until(() => t.read('groupDrafts/' + ACT + '__2ESOA__1'), (x) => x && /Strike Bowling/.test(x.text || ''), 20000);
    t.ok(saved && /Strike Bowling/.test(saved.text) && (saved.w || []).length === 1, 'the group\'s script was not saved: ' + JSON.stringify(saved));
    await p.waitForFunction(() => document.querySelector('.tab[data-panel="scriptDraft"]').classList.contains('done'), null, { timeout: 20000 }).catch(() => {});
    t.ok(await p.locator('.tab[data-panel="scriptDraft"].done').count(), 'the group\'s vlog script did not count as done once it had 120 words');
  }
}];
