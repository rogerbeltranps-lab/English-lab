// 📷 Class photos on the student cards (Roger, 29 Nov 2026: "cut the images and add the photo in the students card"): each student's face
// from last year's class photos is kept in teacherPhotos/{group}, which only the teacher reads (firestore.rules). Roger sees it on
// 👥 Class list, the student's own page and the ⚙️ Details window; a student with no photo shows their initials. A student can never read
// the photos, and nothing of them reaches the student's own pages. (The picture here is a drawn invented face, never a real one.)
import { school, NOW } from './world.mjs';
const PIC = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAeABgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDWVWdgqgsxOAAOSa2U8NStAGe4VJSM7NuQD6ZzWfplxHa6hFNLkIpOSBnGQR/WuxVldQykMpGQQeCK9PMsXWoSiqei7/ocOCw9KrFuer7HDyxSQStFKpV1OCDRV7XLqK6v90LblRAhbsTk9Pzor06M5TpqUlZs4KsVGbjF3RyWta1c6beJDCkTK0YYlwSc5I7H2qmvjPVli8pWjEeCNgL4wevG6o/FX/ITj/64j/0JqxK6OSMlqjWCVrnTaX4gu73UYraWOEI+clVOeAT6+1FZfh//AJDdv/wL/wBBNFKW5lUST0P/2Q==';

export default [{
  name: '📷 Class photos: Roger sees each student\'s photo on the class list, their page and the details window; students can never read them',
  async run(t) {
    const { alex, roger } = await school(t, { extra: { 'teacherPhotos/4ESOA': { p: { 'alex.sample@ietramuntana.cat': PIC } } } });
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('[data-do="gtab"][data-t="stu"]').first().click({ timeout: 20000 });
    await q.locator('[data-do="place"][data-p="roster"]').first().click({ timeout: 20000 });
    const small = q.locator('#main table.cltab .spic img');
    await small.first().waitFor({ timeout: 20000 }).catch(() => {});
    t.ok(await small.count() === 1, '👥 Class list does not show Alex\'s photo beside the name');
    t.ok((await small.first().getAttribute('src').catch(() => '')) === PIC, 'the photo on 👥 Class list is not the one saved for Alex');
    await q.locator('#main table.cltab [data-do="stuopen"]').first().click();
    await q.locator('#main .sphr .spic.lg img').waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await q.locator('#main .sphr .spic.lg img').count() === 1, 'the student\'s own page does not show the photo in its heading');
    await q.locator('#main [data-do="stu"]').first().click();
    await q.locator('#dlg h3.sdh .spic img').waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await q.locator('#dlg h3.sdh .spic img').count() === 1, 'the ⚙️ Details window does not show the photo');
    if (process.env.RU_SHOT) await q.screenshot({ path: process.env.RU_SHOT });

    // the student: the photos are refused, and their own pages never show them
    const p = await (await t.device(alex, { now: NOW })).open('today.html');
    const denied = await p.evaluate(async () => { const F = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');
      try { const d = await F.getDoc(F.doc(window.ELCloud.db, 'teacherPhotos', '4ESOA')); return d.exists() ? 'READ' : 'empty'; } catch (e) { return 'denied'; } });
    t.ok(denied === 'denied', 'a student could read teacherPhotos (the class photos): ' + denied);
    await p.waitForTimeout(1500);
    t.ok(!(await p.evaluate(() => [...document.images].some((i) => /^data:image\/jpeg/.test(i.src)))), 'the student\'s board shows a class photo');
  },
},
{
  // 📷 Class photos page (Roger, 29 Nov 2026: "make the possibility to upload the images by hand using a template… the idea is that the web
  // can work alone in the future"): a folder of pictures named after the students goes to their cards; a file that names nobody waits for
  // Roger to choose who it is; nothing is saved until 💾 Save, which writes teacherPhotos/{group}.
  name: '📷 Class photos page: Roger adds a folder of photos, each goes to the student its file names, and 💾 Save keeps them',
  async run(t) {
    const { roger } = await school(t);
    const q = await (await t.device(roger, { now: NOW })).open('teacher.html');
    await q.click('#tabs button[data-g="4ESOA"]');
    await q.locator('[data-do="gtab"][data-t="stu"]').first().click({ timeout: 20000 });
    await q.locator('[data-do="place"][data-p="pho"]').first().click({ timeout: 20000 });
    await q.locator('#main .phg .phc').first().waitFor({ timeout: 20000 });
    t.ok(await q.locator('#main .phc[data-phodrop="alex.sample@ietramuntana.cat"] .phf img').count() === 0, 'Alex already shows a photo before any was added');
    const jpg = Buffer.from(PIC.split(',')[1], 'base64');
    await q.locator('#main input[data-pho="many"]').setInputFiles([
      { name: 'Sample, Alex.jpg', mimeType: 'image/jpeg', buffer: jpg },
      { name: 'holidays 2025.jpg', mimeType: 'image/jpeg', buffer: jpg }]);
    await q.locator('#main .phc[data-phodrop="alex.sample@ietramuntana.cat"] .phf img').waitFor({ timeout: 15000 }).catch(() => {});
    t.ok(await q.locator('#main .phc[data-phodrop="alex.sample@ietramuntana.cat"] .phf img').count() === 1, '"Sample, Alex.jpg" did not go to Alex\'s card');
    t.ok(/couldn't match/.test(await q.locator('#main').innerText()) && /holidays 2025/.test(await q.locator('#main').innerText()), 'a file that names nobody is not listed to choose who it is');
    t.ok(!(await t.read('teacherPhotos/4ESOA')), 'the photos were saved before 💾 Save was pressed');
    await q.locator('#main [data-pho="save"]').click();
    const d = await t.until(() => t.read('teacherPhotos/4ESOA'), (x) => x && x.p && /^data:image\/jpeg;base64,/.test(x.p['alex.sample@ietramuntana.cat'] || ''));
    t.ok(d && d.p && /^data:image\/jpeg/.test(d.p['alex.sample@ietramuntana.cat'] || ''), '💾 Save did not keep Alex\'s photo in teacherPhotos/4ESOA');
    t.ok(d && d.p && Object.keys(d.p).length === 1, 'the photo that named nobody was saved for someone');
    if (process.env.RU_SHOT) await q.screenshot({ path: process.env.RU_SHOT });
  },
}];
