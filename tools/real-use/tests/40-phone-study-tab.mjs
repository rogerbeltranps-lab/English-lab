// 📚 The phone's Study tab (Roger, 6 Dec 2026, iPhone, 👁 student view: "This should be study no practice so we can choose flashcard…
// learn from your mistakes… like the web version"). The fourth tab of the bottom bar says Study, not Practise, and opens a sheet with the
// side menu's 📚 Study items in the same order: 🔁 Learn from your mistakes · 🎯 General practice · 🧠 Flashcards · 📝 Mock exams. They are
// not in the Me sheet any more (nothing twice). On the Flashcards page the Study tab is lit. Invented students only.
import { school, NOW } from './world.mjs';
const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return !!e.offsetParent && r.width > 0 && r.height > 0; }, sel);
const ready = (p) => p.waitForFunction(() => !!window.elPmeOpen && !!document.querySelector('nav.elptabs a[data-study]'), null, { timeout: 20000 }).catch(() => {});
const quiet = (p) => p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('#el-rem').forEach((x) => x.remove()); });

export default [{
  name: '📚 On a phone the Study tab (not Practise) opens 🔁 Learn from your mistakes, 🎯 General practice, 🧠 Flashcards and 📝 Mock exams',
  async run(t) {
    const { alex } = await school(t);
    const d = await t.device(alex, { now: NOW, size: t.PHONE });
    const p = await d.open('today.html');
    await ready(p); await quiet(p);
    const tab = 'nav.elptabs a[data-study]';
    t.ok(await shown(p, tab), 'on a phone there is no Study tab in the bottom bar');
    t.ok(/Study|Estudia/.test(await p.innerText(tab).catch(() => '')), 'the fourth tab does not say Study');
    t.ok(!/Practi/.test(await p.innerText('nav.elptabs').catch(() => '')), 'the bottom bar still says Practise');

    await p.click(tab);
    t.ok(await shown(p, '#elpme .pmesh'), 'tapping Study did not open the Study sheet');
    t.ok(/today\.html$/.test(p.url()), `tapping Study left the page (${p.url()})`);
    const links = await p.$$eval('#elpme .pmel a[href]', (a) => a.map((x) => x.getAttribute('href')));
    const want = [/#mistakes$/, /lab\/practice\.html$/, /lab\/practice\.html#deck$/, /#exam-practice$/];
    t.ok(links.length === 4 && want.every((r, i) => r.test(links[i] || '')), `the Study sheet is not Learn from your mistakes · General practice · Flashcards · Mock exams (it has: ${links.join(', ')})`);
    t.ok(await p.$eval(tab, (a) => a.classList.contains('on')), 'the Study tab is not lit while its sheet is open');
    t.ok(!(await p.$eval('nav.elptabs a[data-me]', (a) => a.classList.contains('on'))), 'the Me tab is lit while the Study sheet is open');
    await p.click('#elpme [data-pmx]');
    t.ok(!(await shown(p, '#elpme .pmesh')), '✕ did not close the Study sheet');

    // the Me sheet no longer repeats the Study items
    await p.click('nav.elptabs a[data-me]');
    const me = await p.$$eval('#elpme .pmel a[href]', (a) => a.map((x) => x.getAttribute('href')));
    t.ok(!me.some((h) => /#mistakes$|#deck$|#exam-practice$/.test(h)), `the Me sheet still lists the Study items (${me.join(', ')})`);
    await p.click('#elpme [data-pmx]');

    // 🧠 Flashcards from the sheet: the Study tab is lit there
    await p.click(tab);
    await Promise.all([p.waitForNavigation({ timeout: 20000 }).catch(() => {}), p.click('#elpme .pmel a[href$="#deck"]')]);
    await p.waitForSelector(tab, { timeout: 20000 }).catch(() => {});
    t.ok(/practice\.html#deck$/.test(p.url()), `🧠 Flashcards in the Study sheet did not open the flashcards (${p.url()})`);
    t.ok(await p.$eval(tab, (a) => a.classList.contains('on')).catch(() => false), 'on 🧠 Flashcards the Study tab is not lit');
  },
}];
