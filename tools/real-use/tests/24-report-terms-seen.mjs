// 📄 Students see only the reports Roger has shown or published (Roger, 30 Nov 2026: "els alumnes no haurien de tenir el draft del
// 2trimestre i haurien de tenir la versió final del 1, comprova-ho"). In Term 2, with only Term 1's final version published, Alex's 🎓 My
// progress lists one report, Term 1, as the final version, and #report-t2 sends them back; Roger's 👁 student view of Alex lists exactly the
// same (it used to add the Term 2 and whole-year drafts, which students never see).
import { school, NOW } from './world.mjs';
const H = 3600e3;

export default [{
  name: '📄 Only the published reports: Term 1 final version, no Term 2 draft, the same in the student view',
  async run(t) {
    const { alex, roger } = await school(t);
    const tm = (await t.read('teams/4ESOA')) || {};
    const at = new Date(NOW - 24 * H).toISOString();
    await t.seed({ 'teams/4ESOA': { ...tm, repPub: { t1: at }, repFinal: { t1: at } } });
    const look = async (p, who) => {
      await p.waitForSelector('.pgtabs', { timeout: 30000 });
      const cards = await p.locator('.pgrep').allInnerTexts();
      t.ok(cards.length === 1 && /Term 1|1r trimestre/i.test(cards[0]), who + ' should list only the Term 1 report: ' + JSON.stringify(cards));
      t.ok(!cards.some((c) => /draft|esborrany/i.test(c)), who + ' shows the Term 1 report as a draft, not the final version: ' + JSON.stringify(cards));
      t.ok(!cards.some((c) => /Term 2|2n trimestre|whole year|del curs/i.test(c)), who + ' lists a report Roger has not published: ' + JSON.stringify(cards));
    };
    const s = await (await t.device(alex, { now: NOW })).open('today.html#progress');
    await look(s, 'the student');
    const s2 = await (await t.device(alex, { now: NOW })).open('today.html#report-t2');
    await s2.waitForTimeout(3000);
    t.ok(!/report-t2/.test(s2.url()), 'the student stayed on an unpublished Term 2 report: ' + s2.url());
    const v = await (await t.device(roger, { now: NOW + H })).open('today.html?student=u-alex#progress');
    await look(v, 'the 👁 student view');
  },
}];
