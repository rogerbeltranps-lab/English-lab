"""Records tools/voice/instructions.json (from instructions.js) with Kokoro (free, Apache 2.0) -> audio/instr/<key>.mp3, one file per
instruction line, and writes audio/instr/index.js (window.EL_INSTR = the recorded keys) for the 🔊 of shared/js/el-read-aloud.js.
English lines: voice af_heart, American English (as the readings and flashcards). Catalan lines (only Starter sees them): Kokoro has no
Catalan voice, so they are spoken with espeak-ng's Catalan pronunciation ('ca') and the voice ef_dora. Only missing files are recorded;
keys no longer in instructions.json are left alone (an old page may still use them).
Setup and model files: see tools/voice/generate.py.
Run from the repo root: venv/bin/python tools/voice/instructions.py <kokoro-v1.0.onnx> <voices-v1.0.bin>"""
import json, os, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'audio', 'instr')
VOICES = {'en': ('af_heart', 'en-us', 0.92), 'ca': ('ef_dora', 'ca', 0.95)}
os.makedirs(OUT, exist_ok=True)
k = Kokoro(sys.argv[1], sys.argv[2])
items = json.load(open(os.path.join(ROOT, 'tools', 'voice', 'instructions.json')))
if os.environ.get('REVERSE'):   # a second copy can run at the same time from the other end
    items = items[::-1]
tmp = os.path.join(tempfile.gettempdir(), 'el-instr-%d.wav' % os.getpid())
SENT = re.compile(r'(?<=[.!?:])["\')]?\s+(?=["\'(¿¡]?[A-ZÀ-Ý0-9])')

def trim(s, sr):
    a = np.abs(s) > 0.01 * max(1e-6, np.abs(s).max())
    if not a.any():
        return s
    i, j = np.argmax(a), len(a) - np.argmax(a[::-1])
    return s[max(0, i - int(sr * .03)):min(len(s), j + int(sr * .08))]

done = 0
for x in items:
    mp3 = os.path.join(OUT, x['key'] + '.mp3')
    if os.path.exists(mp3) or not x['say'].strip():
        continue
    voice, lang, speed = VOICES[x.get('lang', 'en')]
    if 'towards-nativeness' in x.get('src', ''):
        speed = 1.0
    out, sr = [], 24000
    for sent in [s for s in SENT.split(x['say']) if s.strip()]:
        s, sr = k.create(sent, voice=voice, speed=speed, lang=lang)
        out += [trim(s, sr), np.zeros(int(sr * .28), dtype=np.float32)]
    sf.write(tmp, np.concatenate(out[:-1]), sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-ar', '24000', '-b:a', '40k', mp3], check=True)
    done += 1
    if done % 25 == 0:
        print(done, flush=True)
have = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.mp3'))
with open(os.path.join(OUT, 'index.js'), 'w') as f:
    f.write('/* Instruction recordings (Kokoro: af_heart for English, ef_dora with Catalan pronunciation for Catalan), made by tools/voice/instructions.py. Do not edit by hand. */\n')
    f.write('window.EL_INSTR = new Set(' + json.dumps(have, separators=(',', ':')) + ');\n')
print('recorded', done, 'total', len(have))
