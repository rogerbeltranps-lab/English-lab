// 🔊 Instructions read aloud (Roger, 28 Nov 2026: "the idea of reading the instructions could be available for everybody with kokoro"):
// every instruction line of a step has a small 🔊; the student presses it and hears that line, nothing plays by itself, and it still works
// on a step already done and on a closed, read-only LS (where the page switches off its other buttons).
import { school, NOW, LS4 } from './world.mjs';
const LP3 = '4eso/seasons-and-celebrations/where-traditions-come-from.html';

async function listen(t, p, where) {
  t.ok(!(await p.evaluate(() => [...document.querySelectorAll('audio')].some((a) => !a.paused))), `${where}: something plays by itself`);
  await p.click('.tab[data-panel="read"]');
  const btn = p.locator('#read .instruction > .el-ri:visible').first();
  await btn.waitFor({ timeout: 8000 }).catch(() => {});
  t.ok(await btn.count(), `${where}: the Reading step's instruction has no 🔊 button`);
  if (!(await btn.count())) return;
  t.ok(!(await btn.isDisabled()), `${where}: the 🔊 of the instructions is switched off`);
  const asked = p.waitForRequest(/audio\/instr\/[0-9a-f]{8}\.mp3/, { timeout: 8000 }).then(() => true, () => false);
  await btn.click();
  t.ok(await asked, `${where}: pressing 🔊 did not play the instruction's recording`);
}

export default [{
  name: 'Instructions read aloud: every step has a 🔊 that plays its instruction, on a step already done and on a closed LS',
  async run(t) {
    const { alex } = await school(t);
    await listen(t, await (await t.device(alex, { now: NOW })).open(LP3), 'reading already done');
    await t.seed({ ['ls/' + LS4]: { status: 'closed', groups: ['4ESOA', '4ESOB'] } });
    await listen(t, await (await t.device(alex, { now: NOW })).open(LP3), 'closed LS (read-only)');
  },
}];
