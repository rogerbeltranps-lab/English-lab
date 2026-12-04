// 🎧 Listen and complete never says the missing word (problem report, 2ESOA, 4 Dec 2026: on "___ I'm at the skate park. (avui)" the
// recording said "Today I'm at the skate park", then the beep and "I'm at the skate park"). When the gap is the sentence's first word,
// tools/tts/process.py took the clip before the gap from 0 to 0 s, and ffmpeg read "-to 0" as "to the end": the whole sentence came first.
// Every recorded listen-and-complete line whose gap opens the sentence must start with the beep (normal and 🐢 slower copy).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { school } from './world.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const LSDIR = { '2eso': '2eso/free-time-live', '4eso': '4eso/seasons-and-celebrations' };

export default [{
  name: 'Listen and complete: a gap at the start of the sentence starts with the beep, never with the answer said out loud',
  async run(t) {
    const urls = new Set();
    for (const f of fs.readdirSync(path.join(ROOT, 'tools/tts')).filter((n) => /^jobs-.*\.json$/.test(n)))
      for (const j of JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/tts', f), 'utf8')))
        if (j.mask && j.mask.length && j.mask[0][0] === 0 && fs.existsSync(path.join(ROOT, LSDIR[j.course], 'audio/tts', j.id + '.mp3')))
          for (const s of ['', '-slow']) urls.add(LSDIR[j.course] + '/audio/tts/' + j.id + s + '.mp3');
    t.ok(urls.size > 0, 'no listen-and-complete recording with the gap at the start was found');
    const { alex } = await school(t);
    const p = await (await t.device(alex)).open('2eso/free-time-live/write-your-vlog-script.html#vocab');
    // the share of the first 0.25 s that is the 880 Hz beep (Goertzel against the whole signal's energy)
    const res = await p.evaluate(async (list) => {
      const out = [];
      for (const u of list) {
        try {
          const res = await fetch('/' + u); if (!res.ok) throw new Error('HTTP ' + res.status); const buf = await res.arrayBuffer();
          const a = await new OfflineAudioContext(1, 44100, 44100).decodeAudioData(buf);
          const x = a.getChannelData(0), n = Math.min(x.length, Math.round(a.sampleRate * 0.25)), w = 2 * Math.PI * 880 / a.sampleRate;
          let s1 = 0, s2 = 0, e = 0;
          for (let i = 0; i < n; i++) { const s0 = x[i] + 2 * Math.cos(w) * s1 - s2; s2 = s1; s1 = s0; e += x[i] * x[i]; }
          const pw = (s1 * s1 + s2 * s2 - 2 * Math.cos(w) * s1 * s2) / (n / 2);
          out.push([u, e ? pw / e : 0]);
        } catch (err) { out.push([u, -1, String(err)]); }
      }
      return out;
    }, [...urls]);
    for (const [u, r, err] of res) t.ok(r > 0.5, err ? `${u} could not be played (${err})` : `${u} does not start with the beep: the student hears the missing word first (880 Hz share ${r.toFixed(2)})`);
  },
}];
