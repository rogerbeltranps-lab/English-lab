# 💬 Expressions dictionary (idioms-ca.json)

English idioms, phrasal verbs and set phrases with the way they are said in Catalan, used by the 🔍 Dictionary
(`shared/js/el-dict.js`) so an expression is never translated word by word ("out of the blue" → "de sobte", not "fora del blau").
The same source as Roger's app LumoUp:

1. LumoUp's own list of about 200 common idioms with their usual Catalan equivalent (`LumoUpWeb/idioms-ca.js`), first.
2. The Catalan translation tables of English Wiktionary, via Kaikki / Wiktextract (kaikki.org, dump of 9 Nov 2026), built by
   LumoUp's `scripts/build_idioms.py`: expressions of two words or more, at most three Catalan equivalents each.

Rebuilt with `python3 tools/idioms/build.py <lumoup>/site/idioms/ca.json <lumoup>/LumoUpWeb/idioms-ca.js shared/dict/idioms-ca.json`,
which leaves out rude entries (this is a school site).

Licence of the Wiktionary part: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), by Wiktionary's contributors
(https://en.wiktionary.org). Changes: only the expressions' Catalan translations are kept, rude entries removed. The dictionary
names Wiktionary on every expression it shows.
