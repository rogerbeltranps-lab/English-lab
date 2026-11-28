// 👁 Student view on any page (Roger, 28 Nov 2026: "I want to be able to choose students view in any page I'm on and turn it off and on").
// Roger is on a learning path in teacher mode; 👁 Student view in his bar opens the window, he picks Alex, and the SAME page opens as Alex
// sees it (red frame, Alex's ticks, no Teacher panel). ✕ turns it off and he is back on the same page in teacher mode. Nothing of Alex's
// is written. Invented students only. On a device where the dashboard was never opened the list comes from the group's student documents.
import { school, NOW, LS4 } from './world.mjs';
import { tabDone } from './01-hand-in.mjs';
const LP3 = '4eso/seasons-and-celebrations/where-traditions-come-from.html';
const frameName = (p) => p.$eval('#el-as-tag', (e) => e.textContent).catch(() => '');
const teacherPanel = (p) => p.evaluate(() => { const t = document.querySelector('.ellp-teach'); return !!(t && !t.hidden && t.offsetParent); });

export default [{
  name: '👁 Student view on any page: on a learning path Roger picks Alex, sees the same page as Alex does, and ✕ turns it off on the same page',
  async run(t) {
    const { alex, roger } = await school(t);
    const before = JSON.stringify(await t.read('students/u-alex/progress/' + LS4));
    const d = await t.device(roger, { now: NOW, local: { el_who: JSON.stringify({ uid: 'u-teacher', role: 'teacher', t: NOW - 864e5 }) } });
    const p = await d.open(LP3 + '#read');
    await p.waitForSelector('#el-sv-btn', { timeout: 15000 });
    t.ok(!(await frameName(p)), 'in teacher mode the page already shows a student view frame');

    await p.click('#el-sv-btn');
    await p.waitForSelector('#el-aspk .list button[data-u="u-alex"]', { timeout: 15000 });
    const groups = await p.$$eval('#el-aspk .gs button', (b) => b.map((x) => x.textContent.trim()));
    t.ok(groups.join(',') === '4ESO A,4ESO B', `on a 4 ESO page the window should offer only the 4 ESO groups (it offers: ${groups.join(', ')})`);
    t.ok(!(await p.$('#el-aspk [data-u="u-teacher"]')), 'Roger\'s own account is in the list of students');

    await Promise.all([p.waitForNavigation({ timeout: 20000 }).catch(() => {}), p.click('#el-aspk .list button[data-u="u-alex"]')]);
    await t.signedIn(p);
    await p.waitForFunction(() => !!document.getElementById('el-as-tag'), null, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(1500);
    t.ok(/where-traditions-come-from\.html#read$/.test(p.url()), `after picking Alex the page should stay the same learning path and tab (it is ${p.url()})`);
    t.ok(/Alex/.test(await frameName(p)), `the red frame should name Alex (it says: ${await frameName(p)})`);
    t.ok(await tabDone(p, 'read'), 'in Alex\'s view the Reading tab should show his ✓ (his saved work)');
    t.ok(!(await teacherPanel(p)), 'in Alex\'s view the Teacher panel is still showing');
    t.ok(!(await p.$('#el-sv-btn')), 'in the student view the bar still has the teacher\'s 👁 Student view button');

    // ⇄ in the tag opens the window again with Alex marked and ✕ Turn off at the bottom
    await p.click('#el-as-tag button:first-child');
    await p.waitForSelector('#el-aspk .list button.on[data-u="u-alex"]', { timeout: 15000 });
    t.ok(!!(await p.$('#el-aspk .off')), 'the window in the student view has no ✕ Turn off student view');
    await p.keyboard.press('Escape');
    t.ok(!(await p.$('#el-aspk')), 'Esc did not close the window');

    // ✕ in the red tag: the same page again, as Roger sees it
    await Promise.all([p.waitForNavigation({ timeout: 20000 }).catch(() => {}), p.click('#el-as-tag button:last-child')]);
    await t.signedIn(p);
    await p.waitForSelector('#el-sv-btn', { timeout: 15000 }).catch(() => {});
    t.ok(/where-traditions-come-from\.html#read$/.test(p.url()), `✕ should stay on the same page (it went to ${p.url()})`);
    t.ok(!(await frameName(p)), 'after ✕ the red frame is still there');
    t.ok(!(await p.evaluate(() => sessionStorage.getItem('el_as'))), 'after ✕ this tab still keeps the student view (el_as)');
    const st = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('ls2Traditions4ESO') || '{}'); } catch (e) { return {}; } });
    t.ok(!Object.keys(st.done || {}).length, 'after ✕ Alex\'s answers are still in Roger\'s browser (his done steps: ' + Object.keys(st.done || {}).join(', ') + ')');
    t.ok(!(await tabDone(p, 'read')), 'after ✕ the Reading tab still shows Alex\'s ✓');
    t.ok(await teacherPanel(p), 'after ✕ the Teacher panel did not come back');

    // the last student is one tap away next time
    await p.click('#el-sv-btn');
    await p.waitForSelector('#el-aspk .last', { timeout: 15000 }).catch(() => {});
    t.ok(/Alex/.test(await p.$eval('#el-aspk .last', (e) => e.textContent).catch(() => '')), 'the window does not offer the last student (Alex) one tap away');

    t.ok(JSON.stringify(await t.read('students/u-alex/progress/' + LS4)) === before, 'the student view changed Alex\'s saved work');
  },
}];
