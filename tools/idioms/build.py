# Builds shared/dict/idioms-ca.json for the 🔍 Dictionary from LumoUp's idiom files (see shared/dict/README.md).
# python3 tools/idioms/build.py <lumoup>/site/idioms/ca.json <lumoup>/LumoUpWeb/idioms-ca.js shared/dict/idioms-ca.json
import json, re, sys
src, curated_js, out = sys.argv[1], sys.argv[2], sys.argv[3]
wiki = json.load(open(src, encoding='utf8'))
js = open(curated_js, encoding='utf8').read()
cur = json.loads(js[js.index('{'):js.rindex('}')+1])
BAD = re.compile(r"\b(fuck\w*|shit\w*|piss\w*|ass|asses|arse\w*|bitch\w*|dick\w*|cock\w*|cunt\w*|bastard\w*|whore\w*|slut\w*|tits?|boobs?|bollocks|wank\w*|blow ?job|porn\w*|bugger\w*|jerk off|hard-on|horny|knob)\b", re.I)
BADCA = re.compile(r"\b(merd\w*|puta\w*|put[ae]s?|polla|cony|collons|cagar\w*|fotre|follar\w*|cardar)\b", re.I)
o, drop = {}, 0
def add(k, v):
    global drop
    k = k.strip().lower().replace('’', "'")
    if BAD.search(k) or BAD.search(v) or BADCA.search(v): drop += 1; return
    parts = [p.strip() for p in v.split(';') if p.strip()]
    if not parts: drop += 1; return
    if k not in o: o[k] = '; '.join(parts)
EXTRA = {'break a leg': 'molta sort!', 'have had enough': 'estar fart de; ja en tenir prou'}   # clean versions of two dropped for their Catalan
for k, v in cur.items(): add(k, v)
for k, v in EXTRA.items(): add(k, v)
for k, v in wiki.items(): add(k, v)
json.dump(o, open(out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(cur), 'curated,', len(wiki), 'wiktionary ->', len(o), 'kept,', drop, 'dropped')
