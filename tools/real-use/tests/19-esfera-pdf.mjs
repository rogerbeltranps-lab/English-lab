// 🖨 PDF for ESFERA (Roger, 29 Nov 2026; REQUIREMENTS § 3 "🖨 PDF for ESFERA"): on a group's 📄 Term reports page, Roger rebuilds the Term 1
// reports, opens 🖨 PDF for ESFERA, chooses Català and ticks whole numbers too (both 0–4 columns: Roger, 29 Nov 2026), and the print page opens in a new tab: one page per student with
// their name, competences and criteria with a level (NA–AE), the Term 1 mark, the indicator used in Catalan and the Catalan comment.
import { school, NOW } from './world.mjs';
const H = 3600e3;

export default [{
  name: '🖨 PDF for ESFERA: one page per student with criteria, levels, 0–10 and 0–4, the Catalan indicators and the comment',
  async run(t) {
    const { roger } = await school(t);
    const D = await t.device(roger, { now: NOW + H });
    const q = await D.open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('.gtabs [data-do="gtab"][data-t="rep"]').click({ timeout: 20000 });
    await q.locator('[data-do="place"][data-p="reports"]').first().click({ timeout: 20000 });
    await q.locator('[data-do="repterm"][data-v="t1"]').click({ timeout: 15000 });
    await q.locator('[data-do="reprb"]').click({ timeout: 15000 });   // a saved report gives the PDF its comment
    await t.until(() => t.read('termReports/alex.sample@ietramuntana.cat'), (x) => x && x.t1 && x.t1.commentCa, 25000);
    await q.waitForFunction(() => /rebuilt/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await q.locator('[data-do="esfopen"]').click({ timeout: 15000 });
    await q.locator('#dlg [data-do="esflang"][data-v="ca"]').click({ timeout: 10000 });
    await q.locator('#dlg [data-do="esfn4"][data-v="whole"]').click({ timeout: 10000 });
    const [p] = await Promise.all([D.ctx.waitForEvent('page', { timeout: 20000 }), q.locator('#dlg [data-do="esfgo"]').click()]);
    await p.waitForLoadState('load');
    const body = await p.innerText('body');
    t.ok((await p.locator('section').count()) >= 1, 'the PDF page has no student page');
    t.ok(/Sample, Alex|Alex/.test(body), 'the PDF page does not show the student\'s name');
    t.ok((await p.locator('section .cn').count()) >= 1 && /\b\d\.\d\b/.test(await p.locator('section .cn').first().innerText()), 'the PDF page shows no criterion');
    t.ok(/\b(NA|AS|AN|AE)\b/.test(body), 'the PDF page shows no level NA–AE');
    t.ok(/Nota del 1r trimestre/.test(body), 'the PDF page shows no Term 1 mark');
    t.ok(/Tendeix a [^\n]+ \((NA|AS|AN|AE)\):/.test(body) && (await p.locator('section .ind').count()) >= 1, 'the PDF page shows no indicator under a criterion, as the report does ("Tendeix a Notable (AN):")');
    t.ok(/COMENTARI|Comentari/.test(body) && !/\bCOMMENT\b|\bComment\b/.test(body), 'Català should show the Catalan comment only: ' + body.slice(-600));
    t.ok(/0–4\s*decimal/.test(body) && /0–4\s*enter/.test(body), 'both 0–4 options were ticked, but the page does not show both columns');
    // the decimal is the level's own number (NA 1 · AS 2 · AN 3 · AE 4) with one decimal = (mark − 2) ÷ 2, so it always agrees with the level
    const n4 = await p.locator('section tbody tr').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td.n')].map((td) => td.textContent.trim())).filter((x) => x.length === 3 && /^\d/.test(x[0])));
    t.ok(n4.length >= 1, 'no row of the PDF has a mark with both 0–4 numbers');
    const bad = n4.find(([m, d, w]) => { const tt = Math.round(+m * 10), want = (Math.max(0, Math.floor((tt - 20) / 2)) / 10).toFixed(1), lv = tt < 50 ? 1 : tt < 70 ? 2 : tt < 90 ? 3 : 4; return d !== want || +w !== lv || (tt >= 30 && Math.round(+d + 1e-9) !== lv); });
    t.ok(!bad, 'a 0–4 number does not agree with its mark and level (0–10, decimal, whole): ' + JSON.stringify(bad));
    t.ok((await p.locator('section thead th.n').first().evaluate((th) => th.parentElement.querySelectorAll('th.n').length)) === 3, 'both 0–4 options: the table should have 0–10 and two 0–4 columns');
  },
}];
