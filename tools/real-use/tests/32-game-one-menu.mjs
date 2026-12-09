// 🎮 One class game menu for every group (Roger, 4 Dec 2026: "when I play a game with my students, I want to have the same menu for all,
// then there I choose if I want vocab, grammar or both. Today in 2n ESO I only had grammar available"). 2 ESO LP4 has only a grammar
// game, so its 🎮 button opened a grammar-only board. Now every way in opens the LS game, and the ticks screen starts with
// 📚 Vocabulary · 🧩 Grammar · 📚🧩 Both. The robot opens the board as Roger did (2 ESO LP4's button) and from the board's own list.
import { school, NOW } from './world.mjs';
import { CHROMEBOOK, CHROMEBOOK_FULL } from '../lib.mjs';
const SHOT = process.env.SHOTS || '';
const sub = (p) => p.$eval('.tpwrap .sub', (e) => e.textContent).catch(() => '');
const ticks = (p) => p.$$eval('.tpi .tpt', (l) => l.map((e) => e.textContent.trim())).catch(() => []);
const ticked = (p) => p.$$eval('.tpi.on .tpt', (l) => l.map((e) => e.textContent.trim())).catch(() => []);

export default [{
  name: '🎮 The class game board offers 📚 Vocabulary, 🧩 Grammar and 📚🧩 Both for every group, also from 2 ESO LP4 (grammar only)',
  async run(t) {
    const { roger } = await school(t);
    for (const size of [CHROMEBOOK, CHROMEBOOK_FULL]) {
      const d = await t.device(roger, { size, now: NOW });
      // 1 · from 2 ESO LP4's 🎮 🧩 Grammar game button
      const p = await d.open('lab/game/host.html?deck=2eso-ls2-lp5-grammar', { wait: 'none' });
      await p.waitForSelector('[data-do="group"]', { timeout: 20000 });
      const h1 = await p.$eval('h1', (e) => e.textContent);
      t.ok(/Class game/.test(h1), `${size.name}: the group screen should say 🎮 Class game (it says: ${h1})`);
      await p.click('[data-do="group"][data-g="2ESOA"]');
      await p.waitForSelector('.ksw [data-k="vocab"]', { timeout: 20000 });
      await p.waitForSelector('.tpi', { timeout: 20000 });
      const k = await p.$$eval('.ksw button', (l) => l.map((b) => ({ k: b.dataset.k, on: b.classList.contains('on'), off: b.disabled })));
      t.ok(k.length === 4 && k.every((x) => !x.off) && k[3].k === 'theme', `${size.name}: 📚 Vocabulary, 🧩 Grammar, 📚🧩 Both and 🎉 Special themes (🇺🇸 Idioms & American life) should be usable (${JSON.stringify(k)})`);
      t.ok((k.find((x) => x.on) || {}).k === 'grammar', `${size.name}: opened from a grammar button, 🧩 Grammar should be chosen first`);
      const r = await p.$eval('.ksw', (e) => { const b = e.getBoundingClientRect(); return [b.left, b.right, b.top, b.bottom]; });
      t.ok(r[0] >= 0 && r[1] <= size.width && r[2] >= 0 && r[3] <= size.height, `${size.name}: the switch should be whole on the screen (${r})`);
      if (SHOT) await p.screenshot({ path: `${SHOT}/game-menu-grammar-${size.name}.png` });
      // 📚 Vocabulary: the vocabulary points of 2 ESO LS2 (no 💬 expressions), the game saved as a vocabulary game
            await p.click('.ksw [data-k="vocab"]');
      await p.waitForFunction(() => /Which vocabulary/.test((document.querySelector('.tpwrap .sub') || {}).textContent || '') && document.querySelector('.tpi'), null, { timeout: 20000 });
      const v = await ticks(p);
      t.ok(v.length > 3 && !v.some((x) => /Expressions/.test(x)), `${size.name}: 📚 Vocabulary should list the vocabulary points (${v.slice(0, 4).join(' | ')})`);
      t.ok(/vocab/.test(p.url()), `${size.name}: the address should say kind=vocab (${p.url()})`);
      if (SHOT) await p.screenshot({ path: `${SHOT}/game-menu-vocab-${size.name}.png` });
      // 📚🧩 Both: both kinds' points
      await p.click('.ksw [data-k="mix"]');
      await p.waitForFunction(() => /vocabulary and grammar/.test((document.querySelector('.tpwrap .sub') || {}).textContent || ''), null, { timeout: 20000 });
      const m = await ticks(p);
      t.ok(m.some((x) => x.startsWith('📚')) && m.some((x) => x.startsWith('🧩')), `${size.name}: 📚🧩 Both should list 📚 and 🧩 points (${(await sub(p)).slice(0, 60)})`);
      t.ok(await p.$eval('[data-do="tpgo"]', (b) => !b.disabled), `${size.name}: Start should be ready`);
      if (SHOT) await p.screenshot({ path: `${SHOT}/game-menu-both-${size.name}.png` });
      // 2 · the board's own list: one card per LS, for both courses
      await p.goto(new URL('host.html', p.url()).href);
      await p.waitForSelector('.courses [data-do="lsgame"]', { timeout: 20000 });
      const cards = await p.$$eval('.courses .course', (l) => l.map((s) => [s.querySelector('h2').textContent, s.querySelectorAll('[data-do="lsgame"]').length]));
      t.ok(cards.length >= 2 && cards.every(([, n]) => n === 1), `${size.name}: the list should have one 🎮 card per LS in each course (${JSON.stringify(cards)})`);
      if (SHOT) await p.screenshot({ path: `${SHOT}/game-menu-list-${size.name}.png` });
      // 3 · 🎉 Special themes (Roger, 8 Dec 2026): 4 ESO LS2's 🎄 Christmas special, its own choice, its points ticked, never in Both
      // (opened as the Time plan opens it: the 🎄 deck chosen, so only its points start ticked, never the 🇺🇸 theme too)
      await p.goto(new URL('host.html?deck=4eso-ls2-christmas&ls=4eso-seasons-and-celebrations&kind=theme', p.url()).href);
      await p.waitForSelector('[data-do="group"][data-g="4ESOB"]', { timeout: 20000 });
      await p.click('[data-do="group"][data-g="4ESOB"]');
      await p.waitForFunction(() => /special theme/.test((document.querySelector('.tpwrap .sub') || {}).textContent || '') && document.querySelector('.tpi.on'), null, { timeout: 20000 });
      const all = await ticks(p), th = await ticked(p);
      t.ok(all.some((x) => /Christmas/.test(x)) && all.some((x) => /American culture/.test(x)), `${size.name}: 🎉 Special themes should list the 🎄 Christmas and the 🇺🇸 American points (${all.join(' | ')})`);
      t.ok(th.length >= 1 && th.every((x) => /Christmas/.test(x)), `${size.name}: only the 🎄 Christmas points should start ticked (${th.join(' | ')})`);
      t.ok(await p.$eval('[data-do="tpgo"]', (b) => !b.disabled), `${size.name}: Start should be ready with the Christmas points ticked`);
      if (SHOT) await p.screenshot({ path: `${SHOT}/game-menu-theme-${size.name}.png` });
      await p.click('.ksw [data-k="mix"]');
      await p.waitForFunction(() => /vocabulary and grammar/.test((document.querySelector('.tpwrap .sub') || {}).textContent || ''), null, { timeout: 20000 });
      t.ok(!(await ticks(p)).some((x) => /Christmas/.test(x)), `${size.name}: 📚🧩 Both should not have the Christmas points`);
      // 🇺🇸 Idioms & American culture (Roger, 9 Dec 2026), opened from the board's own card: the newest theme, alone
      await p.goto(new URL('host.html?ls=4eso-seasons-and-celebrations&kind=theme', p.url()).href);
      await p.waitForSelector('[data-do="group"][data-g="4ESOA"]', { timeout: 20000 });
      await p.click('[data-do="group"][data-g="4ESOA"]');
      await p.waitForFunction(() => /special theme/.test((document.querySelector('.tpwrap .sub') || {}).textContent || '') && document.querySelector('.tpi.on'), null, { timeout: 20000 });
      const us = await ticked(p);
      t.ok(us.length === 3 && us.every((x) => /Idioms|American/.test(x)), `${size.name}: the 🇺🇸 theme's 3 points should start ticked, and nothing else (${us.join(' | ')})`);
      t.ok(await p.$eval('[data-do="tpgo"]', (b) => !b.disabled), `${size.name}: Start should be ready with the 🇺🇸 points ticked`);
      if (SHOT) await p.screenshot({ path: `${SHOT}/game-menu-usa-${size.name}.png` });
      await d.ctx.close().catch(() => {});
    }
  },
}];
