// 🔍 Dictionary on the learning path steps (🔍, not 📖: 📖 is Books in the menu) (Roger, 12 Nov 2026: "és possible que els alumnes tinguin una pantalla emergent en els SLP on
// puguin buscar paraules i traduccions de l'anglès?"). Loaded by el-app.js on LS2 learning paths (not LS1, recall checkpoints, the sample
// exam, the final product or Reflect). A 🔍 button bottom right (above the account bar) opens a small window: the student types a word (English or Catalan) or
// double-clicks a word on the page.
//  1. This LS's word list first (every vocabulary panel of every learning path of the LS, from its data/*.js: English, Catalan, example).
//  2. Then, if the word isn't there (or "More meanings"), free online sources, no key, nothing paid, no Claude: Google Translate's free
//     endpoint (the same one the announcements use) for the translation, MyMemory when Google doesn't answer, and dictionaryapi.dev
//     then Wiktionary for a short English meaning (22 Nov 2026). A word no source knows says "Not found", never "I can't reach…".
// It never gives answers away: from Catalan or Spanish only words, phrasal verbs or short expressions (max 4 words; up to 6 when the
// expression is on the LS's list), never a whole sentence into English; an English sentence (5 to 30 words, 200 characters) is translated
// into Catalan (Roger, 4 Dec 2026: "I want them to see the translation English to Catalan in this direction add sentences. I dont want them
// to be able to translate cat/SP to English full sentences"); hidden on Recall steps ("No notes"); a Catalan
// word whose English is an answer of an activity on this page shows "Try it yourself first" instead. Chrome page translate and
// copy/paste stay blocked (el-nocopy.js). Nothing is saved in the cloud; the last 8 lookups stay in this browser (el_dict_recent).
(function () {
  if (window.ELDict) return;
  // 🧠 The flashcard study screen (Roger, 2 Dec 2026: "dictionary should be there when doing flashcards"): el-flashdeck.js loads this file
  // with window.EL_DICT_FC = true on any page (🧠 Flashcards, Towards Nativeness) and opens it from the 🔍 in the study screen's top bar.
  // No LS word list there (a deck mixes LSs): the free online sources and 📋 Irregular verbs. The card on screen is never given away:
  // until it is turned over, its word or answer says "Try to remember it first" (ELDict.fcBlock).
  var FC = window.EL_DICT_FC === true;
  var MODE = 'both';   // 'both': EN ↔ CA, LS list + online · 'en-ca': English → Catalan only · 'ls': this LS's word list only
  var d = document, path = location.pathname, here = path.split('/').pop() || 'index.html';
  var ME = d.currentScript && d.currentScript.src;   // to find shared/dict/ (💬 expressions)
  var base = path.slice(0, path.lastIndexOf('/') + 1);
  // A class deck on the projector (lab/project/…) names its LS folder in window.EL_DICT_LS, e.g. '../../2eso/free-time-live/' (Roger, 30 Nov 2026:
  // a dictionary on the panel while groups work, looked up by the group's English checker).
  var DECK = typeof window.EL_DICT_LS === 'string' && /^(?:\.\.\/)*(?:2|4)eso\/[\w-]+\/$/.test(window.EL_DICT_LS);
  if (DECK) base = new URL(window.EL_DICT_LS, location.href).pathname;
  // 🔁 Learn from your mistakes on the student's board (Roger, 1 Dec 2026, a 4ESO A student's idea: "al dar doble click a la palabra podria
  // salir el significado. ademàs no veo el dicionario"; Roger: "yes add it"): today.html sets window.EL_DICT_HOST = { base: the folder of the
  // student's newest LS ('4eso/seasons-and-celebrations/'), on(): true while #mistakes is on screen, answers(): the right answers of every
  // mistake of the list on screen (so a Catalan word whose English is one of them shows "Try it yourself first!"), ca(): Catalan or English }.
  var HOST = !FC && window.EL_DICT_HOST && typeof window.EL_DICT_HOST.on === 'function' && /^(?:2|4)eso\/[\w-]+\/$/.test(window.EL_DICT_HOST.base || '') ? window.EL_DICT_HOST : null;
  if (HOST) base = new URL(HOST.base, location.href).pathname;
  else if (!DECK && !FC) {
    if (!/\/(?:2|4)eso\/[^/]+\/(?:[^/]+\.html)?$/.test(path) || /\/my-real-routine\//.test(path)) return;   // a learning path, or the LS page (📓 the notebook loads it)
    if (/^(recall-checkpoint-\d+|sample-exam|reflect)\.html$/.test(here)) return;
  }
  var ELD = window.ELDict = { words: [], answers: [], fc: { ans: [], front: [] } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ca = function () { return HOST && HOST.ca ? !!HOST.ca() : d.documentElement.classList.contains('el-ca'); };
  var t = function (c, e) { return ca() ? c : e; };
  // lower case, straight apostrophes, no accents for matching, no punctuation at the ends
  var norm = function (s) { return String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9'·\- ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  var bare = function (s) { return norm(s).replace(/^(to|a|an|the|el|la|els|les|un|una|l')\s+/, '').replace(/^l'/, ''); };
  // "win / lose a match", "autumn (UK) / fall (US)", "càlid, calent" → the forms a student might type
  var forms = function (s) { var o = [norm(s)]; String(s || '').replace(/\([^)]*\)/g, ' ').split(/\s*[\/,;]\s*/).forEach(function (x) { x = norm(x); if (x && o.indexOf(x) < 0) o.push(x); }); return o; };

  // ---- the LS's words and this page's answers, from the data files (static files: no Firestore reads) ----
  function run(src) {   // a data file sets window.LP and sometimes keeps lists in top-level consts (4 ESO Getting started)
    var names = []; src.replace(/^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm, function (m, n) { if (names.indexOf(n) < 0) names.push(n); });
    var w = {};
    try { return new Function('window', src + '\n;return {LP: window.LP, more: {' + names.map(function (n) { return n + ': typeof ' + n + ' === "undefined" ? null : ' + n; }).join(',') + '}};')(w); }
    catch (e) { return { LP: w.LP || null, more: {} }; }
  }
  function walk(o, fn, seen) {
    if (!o || typeof o !== 'object') return; seen = seen || []; if (seen.indexOf(o) >= 0) return; seen.push(o);
    if (Array.isArray(o)) { o.forEach(function (x) { walk(x, fn, seen); }); return; }
    fn(o); Object.keys(o).forEach(function (k) { walk(o[k], fn, seen); });
  }
  function harvest(data, lp) {
    walk(data, function (o) {
      if (!Array.isArray(o.items)) return;
      o.items.forEach(function (it) {
        if (!Array.isArray(it) || typeof it[0] !== 'string' || typeof it[1] !== 'string') return;
        var k = norm(it[0]) + '|' + norm(it[1]);
        if (ELD.words.some(function (w) { return w.k === k; })) return;
        ELD.words.push({ k: k, en: it[0], ca: it[1], ex: typeof it[2] === 'string' ? it[2] : '', lp: lp, ef: forms(it[0]), cf: forms(it[1]) });
      });
    });
  }
  function answers(data) {
    walk(data, function (o) {
      var a = o.a != null ? o.a : o.answer;
      (Array.isArray(a) ? a : [a]).forEach(function (x) { if (typeof x === 'string' && x.trim()) { var b = bare(x); if (b && ELD.answers.indexOf(b) < 0) ELD.answers.push(b); } });
    });
  }
  var loaded = FC ? Promise.resolve(true) : fetch(base + 'ls2-engine.js').then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }).then(function (eng) {
    var pages = [], re = /\['([\w-]+\.html)',\s*'(\d+)\s*·\s*([^']*)'\]/g, m;
    while ((m = re.exec(eng))) pages.push({ f: m[1], n: +m[2], fp: /final product/i.test(m[3]) });
    var me = pages.filter(function (p) { return p.f === here; })[0];
    var home = here === 'index.html' || DECK || !!HOST;   // the LS page (or a class deck): 📓 the notebook (el-notebook.js loads this file there)
    // A short group final product (party-project.html, live-show-project.html) is not in PAGES but has the dictionary too (Roger, 2 Dec 2026,
    // problem report 4ESOB: "falta el diccionari"; "students dont see the dictionary, solve it"); its own answers stay blocked (window.LP below).
    var proj = !me && /^[\w-]+-project\.html$/.test(here);
    if (!pages.length || (!me && !home && !proj) || (me && me.fp)) return false;   // not a learning path of an LS2-engine LS (or its final product)
    return Promise.all(pages.map(function (p) {
      return fetch(base + 'data/' + p.f.replace(/\.html$/, '.js')).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; });
    })).then(function (srcs) {   // in the LS's order, so a word is labelled with the first learning path that has it
      srcs.forEach(function (src, i) { if (!src) return; var x = run(src); harvest(x, pages[i].n); if (pages[i].f === here) answers(x); });
      if (window.LP && !home && !HOST) answers(window.LP); return true;
    });
  });

  // ---- looking a word up ----
  function stems(q) { var o = [q]; [[/ies$/, 'y'], [/(ss|sh|ch|x|o)es$/, '$1'], [/s$/, ''], [/ing$/, ''], [/ing$/, 'e'], [/ed$/, ''], [/ed$/, 'e'], [/(.)\1ing$/, '$1'], [/(.)\1ed$/, '$1']].forEach(function (r) { if (r[0].test(q)) { var s = q.replace(r[0], r[1]); if (s.length > 1 && o.indexOf(s) < 0) o.push(s); } }); return o; }
  function inList(q) {
    var n = norm(q), st = stems(n), out = [];
    ELD.words.forEach(function (w) {
      var score = 0;
      if (w.ef.indexOf(n) >= 0) score = 5; else if (w.cf.indexOf(n) >= 0) score = 4;
      else if (st.some(function (s) { return w.ef.indexOf(s) >= 0; })) score = 3;
      else if (n.length > 2 && (' ' + w.ef[0] + ' ').indexOf(' ' + n + ' ') >= 0) score = 2;
      else if (n.length > 2 && (' ' + w.cf[0] + ' ').indexOf(' ' + n + ' ') >= 0) score = 1;
      if (score) out.push({ w: w, s: score, dir: score === 4 || score === 1 ? 'ca' : 'en' });
    });
    return out.sort(function (a, b) { return b.s - a.s || a.w.en.length - b.w.en.length; }).slice(0, 4);
  }
  // an answer of this page, or one inside it ("spend" in "spend time + -ing", "hot" in "It's hot"); short grammar words don't count inside
  var SMALL = ['is', 'are', 'am', 'was', 'were', 'be', 'do', 'does', 'did', 'has', 'have', 'had', 'can', 'not', "don't", "doesn't", "isn't", "aren't", 'and', 'the', 'a', 'an', 'to', 'of', 'in', 'on', 'at', 'it', "it's", 'you', 'he', 'she', 'we', 'they', 'i', 'my', 'your', 'his', 'her', 'our', 'their', 'for', 'with', 'or', 'but', 'so', 'yes', 'no'];
  // on the board (HOST) the answers change with the mistakes on screen, so they are asked for at each look-up
  var allAnswers = function () {
    if (!HOST || typeof HOST.answers !== 'function') return ELD.answers;
    var o = ELD.answers.slice(); try { (HOST.answers() || []).forEach(function (x) { var b = bare(x); if (b && o.indexOf(b) < 0) o.push(b); }); } catch (e) {}
    return o;
  };
  var isAnswer = function (en) {
    return forms(en).some(function (f) {
      var b = bare(f), w = ' ' + norm(f) + ' ';
      return allAnswers().concat(ELD.fc.ans).some(function (a) { return a === b || (a.length > 2 && SMALL.indexOf(a) < 0 && w.indexOf(' ' + a + ' ') >= 0); });
    });
  };
  // Online sources, all free, no key (Roger, 22 Nov 2026: "calque" showed "I can't reach the online dictionary"): Google's gtx endpoint
  // answers 429 "automated queries" to some networks (a whole school behind one address, iCloud Private Relay…), and then every look-up failed.
  // Now: Google first; if it fails, it rests for 10 minutes on this tab and MyMemory translates instead. English meanings: dictionaryapi.dev,
  // then Wiktionary. A word no source knows says "Not found"; "I can't reach…" only when no source answered at all.
  var GT = 'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&dt=bd&dj=1&hl=en', GT_REST = 'el_dict_gt_rest';
  function gtResting() { try { return Date.now() - (+sessionStorage.getItem(GT_REST) || 0) < 6e5; } catch (e) { return false; } }
  function gt(q, sl, tl) {
    if (gtResting()) return Promise.reject('rest');
    return fetch(GT + '&sl=' + sl + '&tl=' + tl + '&q=' + encodeURIComponent(q)).then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .catch(function (e) { try { sessionStorage.setItem(GT_REST, String(Date.now())); } catch (x) {} throw e; });
  }
  // a JSON answer: the data, null when the source answered "not found" (404), a rejection when it couldn't be reached
  function getJSON(url) { return fetch(url).then(function (r) { if (r.status === 404) return null; if (!r.ok) throw r.status; return r.json(); }); }
  var plain = function (h) { try { return (new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); } catch (e) { return String(h || '').replace(/<[^>]*>/g, ''); } };
  function mm(q, sl, tl) {   // MyMemory: the back-up translator (needs the two languages; a word it doesn't know comes back unchanged)
    return getJSON('https://api.mymemory.translated.net/get?langpair=' + sl + '|' + tl + '&q=' + encodeURIComponent(q)).then(function (j) {
      var txt = plain(j && j.responseData && j.responseData.translatedText);
      if (!j || +j.responseStatus !== 200 || /MYMEMORY WARNING|QUERY LENGTH|INVALID/i.test(txt)) throw 'mm';
      if (!txt || norm(txt) === norm(q)) return null;
      var more = [];
      (j.matches || []).forEach(function (m) { var x = plain(m.translation); if (norm(m.segment) === norm(q) && +m.quality >= 70 && x && norm(x) !== norm(txt) && norm(x) !== norm(q) && more.indexOf(x) < 0) more.push(x); });
      return { main: txt.replace(/[.!]$/, ''), more: more.slice(0, 4) };
    });
  }
  function online(q) {
    var mean = q.split(' ').length <= 3 ? meaning(q).then(function (m) { return { m: m, ok: true }; }, function () { return { m: null, ok: false }; }) : Promise.resolve({ m: null, ok: false });
    return gt(q, 'auto', 'ca').then(function (j) {
      if (j.src === 'en') return { dir: 'en', j: j };
      return mean.then(function (M) {
        // "calque", "menu"… read as French or Spanish: an English word the English dictionary knows stays English
        if (j.src !== 'ca' && M.m) return gt(q, 'en', 'ca').then(function (k) { return { dir: 'en', j: k }; });
        if (MODE === 'en-ca') return { dir: 'ca', blockedDir: true };
        return gt(q, j.src && j.src !== 'auto' ? j.src : 'ca', 'en').then(function (k) { return { dir: 'ca', j: k }; });
      });
    }).then(function (r) {
      if (!r.j) return r;
      var j = r.j, main = (j.sentences || []).map(function (s) { return s.trans || ''; }).join('').trim(), more = [];
      (j.dict || []).forEach(function (g) { (g.terms || []).slice(0, 4).forEach(function (x) { if (norm(x) !== norm(main) && more.indexOf(x) < 0) more.push(x); }); });
      r.main = main; r.more = more.slice(0, 5); r.pos = ((j.dict || [])[0] || {}).pos || '';
      r.same = norm(main) === norm(q);
      return r;
    }, function () {   // Google didn't answer: the English dictionary decides the direction, MyMemory translates
      return mean.then(function (M) {
        // an English word: its meaning and Catalan; a Catalan word that is English too (mar, sol, gat…) also gets its Catalan → English card
        var soft = function (sl, tl) { return mm(q, sl, tl).catch(function () { return null; }); };
        if (M.m) return Promise.all([soft('en', 'ca'), MODE === 'en-ca' ? null : soft('ca', 'en')]).then(function (x) { return { dir: 'en', main: x[0] ? x[0].main : '', more: x[0] ? x[0].more : [], pos: '', m: M.m, alt: x[1] && norm(x[1].main) !== norm(x[0] ? x[0].main : '') ? x[1] : null }; });
        if (MODE === 'en-ca') { if (M.ok) return { none: true }; throw 'unreachable'; }
        // Catalan first; a word MyMemory gives back unchanged may be Spanish (Roger, 1 Dec 2026: "when I write sth in catalan or spanish it should translate it into English!")
        var toEn = function (x) { return x ? { dir: 'ca', main: x.main, more: x.more, pos: '' } : null; };
        return mm(q, 'ca', 'en').then(toEn, function () { return undefined; }).then(function (x) {
          if (x) return x;
          return mm(q, 'es', 'en').then(function (y) { return toEn(y) || { none: true }; }, function () { if (x === null || M.ok) return { none: true }; throw 'unreachable'; });
        });
      });
    }).then(function (r) { r.mean = mean; return r; });
  }
  function dictApi(word) {   // dictionaryapi.dev: a short English meaning and the IPA
    return getJSON('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word)).then(function (a) {
      var e = Array.isArray(a) && a[0]; if (!e) return null;
      var ph = e.phonetic || ((e.phonetics || []).filter(function (p) { return p.text; })[0] || {}).text || '';
      var defs = []; (e.meanings || []).forEach(function (m) { (m.definitions || []).slice(0, 1).forEach(function (x) { if (defs.length < 2) defs.push({ pos: m.partOfSpeech, d: x.definition, ex: x.example || '' }); }); });
      return defs.length ? { ph: ph, defs: defs } : null;
    });
  }
  function wikt(word) {   // Wiktionary: many more words (calque, …), no IPA here
    return getJSON('https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(word.replace(/ /g, '_'))).then(function (j) {
      var defs = [];
      ((j && j.en) || []).forEach(function (g) {
        (g.definitions || []).some(function (x) {
          var dd = plain(x.definition); if (!dd) return false;
          var ex = plain(((x.parsedExamples || [])[0] || {}).example || (x.examples || [])[0] || '');
          if (defs.length < 2) defs.push({ pos: String(g.partOfSpeech || '').toLowerCase(), d: dd, ex: ex });
          return true;
        });
      });
      return defs.length ? { ph: '', defs: defs } : null;
    });
  }
  // the English meaning: resolves the meaning, or null when the sources answered but don't know the word; rejects when none could be reached
  function meaning(word) {
    var w = String(word || '').trim(), lw = w.toLowerCase();
    return dictApi(lw).then(function (m) { return m; }, function () { return undefined; }).then(function (m) {
      if (m) return m;
      return wikt(lw).then(function (x) { return x || (lw !== w ? wikt(w).catch(function () { return null; }) : null); }, function () { if (m === null) return null; throw 'unreachable'; });
    });
  }
  // 🇬🇧 / 🇺🇸 the accent the dictionary speaks with (Roger, 2 Dec 2026: "en american English o british, que es pugui triar"); this device only
  function accent() { try { return localStorage.getItem('el_dict_accent') === 'us' ? 'us' : 'gb'; } catch (e) { return 'gb'; } }
  function say(text) {
    try {
      var s = window.speechSynthesis; if (!s) return; s.cancel();
      var L = accent() === 'us' ? 'US' : 'GB', re = new RegExp('^en[-_]' + L, 'i');
      var u = new SpeechSynthesisUtterance(text), v = s.getVoices().filter(function (x) { return re.test(x.lang); })[0] || s.getVoices().filter(function (x) { return /^en/i.test(x.lang); })[0];
      u.lang = 'en-' + L; if (v) u.voice = v; u.rate = .9; s.speak(u);
    } catch (e) {}
  }

  // ---- the window ----
  var css = '.eldict.fc{z-index:2147480100;top:74px;bottom:auto;right:18px}'
    + '.eldict-fab{position:fixed;right:18px;bottom:calc(var(--el-bar-space,0px) + 14px);z-index:9000;display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:11px 18px 11px 14px;background:var(--accent,#1f6b52);color:#fff;font:800 1rem/1 inherit;font-family:inherit;box-shadow:0 8px 24px rgba(15,23,42,.22);cursor:pointer}'
    + '.eldict-fab i{font-style:normal;font-size:1.25rem}.eldict-fab:hover{filter:brightness(1.08)}.eldict-fab[hidden],.eldict[hidden]{display:none!important}'
    + '.eldict{position:fixed;right:18px;bottom:calc(var(--el-bar-space,0px) + 74px);z-index:9001;width:380px;max-width:calc(100vw - 24px);max-height:min(560px,calc(100vh - 100px));display:flex;flex-direction:column;background:#fff;border:1px solid #d8e6df;border-radius:18px;box-shadow:0 18px 48px rgba(15,23,42,.25);color:#20312b;font-family:inherit;overflow:hidden}'
    + '.eldict-h{display:flex;align-items:center;gap:8px;padding:12px 12px 10px 16px;background:var(--soft,#e9f5ef);font-weight:850;font-size:1.05rem}.eldict-h span{flex:1}'
    + '.eldict-x{border:0;background:#fff;border-radius:10px;width:34px;height:34px;font-size:1.05rem;cursor:pointer;color:#20312b}'
    + '.eldict-f{display:flex;gap:8px;padding:12px 14px 6px}.eldict-f input{flex:1;min-width:0;border:2px solid #d8e6df;border-radius:12px;padding:10px 12px;font:600 1.02rem inherit;font-family:inherit;color:#20312b;-webkit-user-select:text;user-select:text}'
    + '.eldict-f input:focus{outline:0;border-color:var(--accent,#1f6b52)}.eldict-f button{border:0;border-radius:12px;padding:0 14px;background:var(--accent,#1f6b52);color:#fff;font-weight:800;font-family:inherit;cursor:pointer}'
    + '.eldict-tip{padding:0 16px 8px;font-size:.84rem;color:#66766f}.eldict-b{overflow:auto;padding:4px 14px 14px}'
    + '.eldict-r{border:1px solid #d8e6df;border-radius:14px;padding:11px 13px;margin-top:9px}.eldict-r.ls{background:#f6fbf8}.eldict-src{font-size:.72rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#66766f;margin-bottom:4px}'
    + '.eldict-w{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.eldict-w b{font-size:1.12rem}.eldict-ph{color:#66766f;font-size:.9rem}.eldict-say{border:0;background:var(--soft,#e9f5ef);border-radius:9px;padding:3px 8px;cursor:pointer;font-size:.95rem}'
    + '.eldict-tr{margin-top:3px;font-size:1.02rem}.eldict-tr em{font-style:normal;color:#66766f;font-size:.86rem}.eldict-ex{margin-top:5px;font-size:.9rem;color:#4b5b55;font-style:italic}'
    + '.eldict-def{margin-top:6px;font-size:.9rem;line-height:1.4}.eldict-r.idi{background:#fbf8ef;border-color:#eadfbf}.eldict-wk{margin-top:6px;font-size:.7rem;color:#8a948f}.eldict-wk a{color:inherit}.eldict-def i{color:#66766f}.eldict-more{margin-top:10px;border:1px solid #d8e6df;background:#fff;border-radius:11px;padding:7px 12px;font-weight:750;font-family:inherit;cursor:pointer;color:var(--dark,#174d3d)}'
    + '.eldict-msg{margin-top:10px;padding:11px 13px;border-radius:13px;background:#fff8e1;border:1px solid #f3d27a;color:#5b4300;font-size:.95rem;line-height:1.4}.eldict-msg.no{background:#fdecec;border-color:#f3b4b4;color:#7a1d1d}'
    + '.eldict-rec{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.eldict-rec span{font-size:.78rem;color:#66766f;width:100%}.eldict-rec button{border:1px solid #d8e6df;background:#fff;border-radius:999px;padding:4px 10px;font-family:inherit;cursor:pointer;color:#20312b}'
    + 'body.elslpfs .eldict-fab{bottom:76px}body.elslpfs .eldict{bottom:134px}'
    + '.eldict-tipbox{position:fixed;right:18px;bottom:calc(var(--el-bar-space,0px) + 80px);z-index:9002;width:320px;max-width:calc(100vw - 24px);background:#20312b;color:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 14px 40px rgba(15,23,42,.35);font-family:inherit;line-height:1.45;animation:eldictIn .35s ease-out}'
    + '.eldict-tipbox::after{content:"";position:absolute;right:40px;bottom:-9px;border:9px solid transparent;border-bottom:0;border-top-color:#20312b}'
    + '.eldict-tipbox b{display:block;font-size:1.08rem;margin-bottom:4px}.eldict-tipbox p{margin:0 0 4px;font-size:.96rem}.eldict-tipbox small{display:block;color:#cfe3da;font-size:.85rem}'
    + '.eldict-tipbox div{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}.eldict-tipbox button{border:0;border-radius:10px;padding:8px 13px;font-weight:800;font-family:inherit;cursor:pointer;background:#fff;color:#20312b}.eldict-tipbox button.go{background:#9fd8bf}'
    + '@keyframes eldictIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}.eldict-fab.hint{animation:eldictPulse 1.6s ease-in-out 3}@keyframes eldictPulse{50%{box-shadow:0 0 0 10px rgba(31,107,82,.25),0 8px 24px rgba(15,23,42,.22)}}'
    + 'body.elslpfs .eldict-tipbox{bottom:140px}'
    + '.eldict-fab.wiggle{animation:eldictWiggle 3.5s ease-in-out infinite}.eldict-fab.wiggle.hint{animation:eldictWiggle 3.5s ease-in-out infinite,eldictPulse 1.6s ease-in-out 3}'
    + '@keyframes eldictWiggle{0%,78%,100%{transform:none}82%{transform:rotate(-7deg) scale(1.06)}86%{transform:rotate(6deg) scale(1.06)}90%{transform:rotate(-4deg)}94%{transform:rotate(2deg)}}'
    + '.eldict-fab.mini{width:48px;height:48px;padding:0;justify-content:center;border-radius:50%}.eldict-fab.mini i{font-size:1.35rem}.eldict-fab.intop.mini{width:44px;height:44px;padding:0}'
    + '.eldict-fab{touch-action:none;-webkit-user-select:none;user-select:none}.eldict-fab.moved{position:fixed!important;margin:0}.eldict-fab.dragging{cursor:grabbing;animation:none;transform:scale(1.08);box-shadow:0 14px 34px rgba(15,23,42,.35)}'
    + '@media (prefers-reduced-motion:reduce){.eldict-fab.wiggle,.eldict-fab.wiggle.hint{animation:none}}'
    + '.eldict-fab.intop{position:static;flex:0 0 auto;margin-left:auto;padding:9px 16px 9px 13px;font-size:.95rem;box-shadow:0 2px 8px rgba(15,23,42,.16);z-index:auto}'
    + '.eldict-tipbox.up::after{bottom:auto;top:-9px;right:10px;border-top:0;border-bottom:9px solid #20312b}'
    + '@media (max-width:640px){.eldict-tipbox{right:10px;bottom:146px}.eldict-tipbox::after{right:28px}}'
    + '@media (max-width:640px){.eldict-fab{right:12px;bottom:84px;padding:12px 13px}.eldict-fab b{display:none}.eldict{left:8px;right:8px;width:auto;bottom:140px;max-height:calc(100vh - 160px)}}@media (pointer:coarse){.eldict-tip.dbl{display:none}}'
    + '@media (max-width:640px){body.eldict-kb .eldict-fab,body.eldict-kb .eldict-tipbox,body.eldict-kb #el-todo-btn,body.eldict-kb #el-cloud-bar,body.eldict-kb .elslpbar,body.eldict-kb .elptabs,body.eldict-kb .panel.active>.section-next{visibility:hidden!important}}'
    + '.eldict-tools{padding:0 14px 6px}.eldict-irr{border:1px solid #d8e6df;background:#fff;border-radius:999px;padding:5px 12px;font:750 .88rem inherit;font-family:inherit;cursor:pointer;color:var(--dark,#174d3d)}.eldict-irr:hover{background:var(--soft,#e9f5ef)}'
    + '.eldict-irrh{position:sticky;top:-4px;z-index:1;display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#fff;padding:8px 0 6px}.eldict-irrh b{flex:1;font-size:1rem}.eldict-irrh input{width:130px;border:2px solid #d8e6df;border-radius:10px;padding:6px 9px;font:600 .92rem inherit;font-family:inherit;color:#20312b;-webkit-user-select:text;user-select:text}.eldict-irrh input:focus{outline:0;border-color:var(--accent,#1f6b52)}'
    + '.eldict-irrt{width:100%;table-layout:fixed;border-collapse:collapse;font-size:.88rem}.eldict-irrt th:nth-child(-n+3){width:20%}.eldict-irrt th:last-child{width:30px}.eldict-irrt th{text-align:left;font-size:.7rem;text-transform:uppercase;letter-spacing:.03em;color:#66766f;padding:4px 4px;border-bottom:2px solid #d8e6df}.eldict-irrt td{padding:5px 4px;border-bottom:1px solid #edf3f0;vertical-align:top}.eldict-irrt td.ca{color:#4b5b55;font-size:.82rem}.eldict-irrt td.none{color:#66766f;font-style:italic}.eldict-irrt tbody tr:nth-child(even){background:#f6fbf8}.eldict-irrt .eldict-say{padding:2px 5px;font-size:.85rem}.eldict-irrt td:last-child{padding:3px 0;text-align:right}.eldict-irrt td,.eldict-irrt th{overflow-wrap:break-word}.eldict-irrt td.ca{word-break:normal}'
    + '.eldict-vf{border:0;background:none;padding:0 1px;margin:0;font:inherit;color:inherit;cursor:pointer;border-bottom:1px dashed #9fbfb2;border-radius:0}.eldict-vf:hover{color:var(--accent,#1f6b52);border-bottom-style:solid}.eldict-irrt .ppca{font-size:.76rem;color:#66766f;margin-top:1px}'
    + '.eldict-irrsub{width:100%;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:.8rem;color:#66766f}.eldict-acc{display:inline-flex;border:1px solid #d8e6df;border-radius:999px;overflow:hidden}.eldict-acc button{border:0;background:#fff;padding:3px 9px;font:700 .78rem inherit;font-family:inherit;cursor:pointer;color:#20312b}.eldict-acc button.on{background:var(--accent,#1f6b52);color:#fff}'
    + '@media print{.eldict-fab,.eldict,.eldict-tipbox{display:none!important}}';
  var fab, box, inp, out, last = '', dragging = false, dragged = false;
  function recent() { try { return JSON.parse(localStorage.getItem('el_dict_recent') || '[]') || []; } catch (e) { return []; } }
  function remember(q) { try { var r = recent().filter(function (x) { return norm(x) !== norm(q); }); r.unshift(q); localStorage.setItem('el_dict_recent', JSON.stringify(r.slice(0, 8))); } catch (e) {} }
  function build() {
    var st = d.createElement('style'); st.id = 'eldictCss'; st.textContent = css; d.head.appendChild(st);
    fab = d.createElement('button'); fab.type = 'button'; fab.className = 'eldict-fab notranslate'; d.body.appendChild(fab);
    box = d.createElement('div'); box.className = 'eldict notranslate'; box.hidden = true; box.setAttribute('role', 'dialog'); d.body.appendChild(box);
    fab.onclick = function (e) { if (dragged) { dragged = false; e.preventDefault(); return; } box.hidden ? open('') : close(); };
    fab.addEventListener('pointerdown', function (e) {
      if (e.button) return; var r = fab.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, dx = sx - r.left, dy = sy - r.top, id = e.pointerId;
      function mv(ev) {
        if (ev.pointerId !== id) return;
        if (!dragging && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 7) return;
        if (!dragging) {
          dragging = true; close(); if (tip) { tip.remove(); tip = null; }
          if (fab.parentNode !== d.body) { d.body.appendChild(fab); fab.classList.remove('intop'); }
          fab.classList.add('moved', 'dragging'); try { fab.setPointerCapture(id); } catch (x) {}
        }
        var w = fab.offsetWidth, h = fab.offsetHeight;
        fab.style.left = clamp(ev.clientX - dx, 6, innerWidth - w - 6) + 'px'; fab.style.top = clamp(ev.clientY - dy, 6, innerHeight - h - 6) + 'px';
        fab.style.right = 'auto'; fab.style.bottom = 'auto'; ev.preventDefault();
      }
      function up(ev) {
        if (ev.pointerId !== id) return;
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        if (!dragging) return;
        dragging = false; dragged = true; fab.classList.remove('dragging'); setTimeout(function () { dragged = false; }, 400);
        var r2 = fab.getBoundingClientRect();
        try { localStorage.setItem(posKey(), JSON.stringify({ x: +((r2.left + r2.width / 2) / innerWidth).toFixed(4), y: +((r2.top + r2.height / 2) / innerHeight).toFixed(4) })); } catch (x) {}
        if (!seen()) seenNow();
        place();
      }
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    });
    // Esc closes the dictionary first (on the flashcard study screen it would close the session too: capture, then stop)
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { close(); if (box.classList.contains('fc')) { e.preventDefault(); e.stopImmediatePropagation(); } } }, true);
    d.addEventListener('dblclick', function (e) {   // double-click a word on the page (not in the answer boxes or the dictionary)
      var inFc = !!(e.target.closest && e.target.closest('.elfd-full'));
      if ((FC && !inFc) || (fab.hidden && !inFc) || box.contains(e.target) || (e.target.closest && e.target.closest('input,textarea,select,[contenteditable],video,audio,.eldict-fab'))) return;
      var w = wordAt(e.clientX, e.clientY); if (w) open(w);
    });
    label(); setInterval(vis, 800); vis();
    if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } else addEventListener('resize', fit);
  }
  /* Until a student uses it, it wiggles now and then and says "Dictionary"; from the first time they open it (button or double-click),
     it is only the 🔍 (Roger, 12 Nov 2026: "pots fer que es mogui? i que es faci petit com la lupa el primer cop que el toques o el facis
     servir?"). Per student on this browser: el_dict_used_<uid>. */
  function usedKey() { return seenKey().replace('el_dict_seen', 'el_dict_used'); }
  // only the 🔍, always (Roger, 13 Nov 2026: "que el diccionari, només la lupa, surti flotant sempre"): no "Dictionary" label, no wiggle
  function used() { return true; }
  function label() {
    var u = used(), k = (u ? 'm' : 'f') + ca();
    if (fab.dataset.k === k) return; fab.dataset.k = k;
    fab.innerHTML = '<i aria-hidden="true">🔍</i>' + (u ? '' : '<b>' + t('Diccionari', 'Dictionary') + '</b>');
    fab.title = t('Diccionari: busca una paraula en anglès o en català', 'Dictionary: look up a word in English or Catalan');
    fab.setAttribute('aria-label', fab.title);
    fab.classList.toggle('mini', u); fab.classList.toggle('wiggle', !u);
  }
  function wordAt(x, y) {
    var r = d.caretRangeFromPoint ? d.caretRangeFromPoint(x, y) : null, node, off;
    if (r) { node = r.startContainer; off = r.startOffset; }
    else if (d.caretPositionFromPoint) { var p = d.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
    if (!node || node.nodeType !== 3) return '';
    var s = node.data, a = off, b = off, ok = /[A-Za-zÀ-ÿ'’·\-]/;
    while (a > 0 && ok.test(s[a - 1])) a--; while (b < s.length && ok.test(s[b])) b++;
    return s.slice(a, b).replace(/^['’\-]+|['’\-]+$/g, '');
  }
  function activeStep() {   // the step on screen: LP panel object, or null
    var sec = d.querySelector('.panel.active[id]'), lp = window.LP;
    if (!sec || !lp || !lp.panels) return sec ? { id: sec.id } : null;
    return lp.panels.filter(function (p) { return p.id === sec.id; })[0] || { id: sec.id };
  }
  function vis() {
    if (FC) { fab.hidden = true; return; }   // the flashcards open it from their own 🔍
    var p = activeStep(), noNotes = !!p && (p.id === 'recall' || p.type === 'recall');
    var off = noNotes || (!!HOST && !HOST.on());
    if (fab.hidden !== off) { fab.hidden = off; if (off) close(); }
    label();
    hint(!off);
    place();
  }
  /* Stacked above the other floating buttons bottom right (✅ To do, the account bar) instead of on top of them (Roger, 12 Nov 2026:
     "on és el diccionari?"): its height is measured, so it follows the To do button on a Chromebook and on a phone. */
  /* Where the button sits (Roger, 12 Nov 2026: "pot posar-lo a dalt a la dreta ja que ara els alumnes tenen un espai en buit? ... make sure
     it doesn't hide any other thing"): in the top bar, on the right (the Learning Path dropdown there is hidden since #537), on a computer;
     its window and the first-time bubble open under it. On a phone, and in the step's full screen view (no top bar), it floats bottom
     right, stacked above the other floating buttons there (✅ To do, the account bar, the full screen bar) instead of on top of them. */
  /* Students can drag it anywhere (Roger, 12 Nov 2026: "pots fer que es mogui?"): a press that moves more than 6 px drags it instead of
     opening it; where they leave it is kept for this student on this browser (el_dict_pos_<uid>, centre as a share of the window, so it
     stays on screen on another size) and wins over the top bar / bottom right places. */
  function posKey() { return seenKey().replace('el_dict_seen', 'el_dict_pos'); }
  function getPos() { try { var p = JSON.parse(localStorage.getItem(posKey()) || 'null'); return p && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1 ? p : null; } catch (e) { return null; } }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  function around() {   // the window and the bubble next to a button the student moved: under it in the top half, above it in the bottom half
    var r = fab.getBoundingClientRect(), below = r.top + r.height / 2 < innerHeight / 2;
    var bw = Math.min(380, innerWidth - 24), bx = clamp(innerWidth - r.right, 8, innerWidth - bw - 8);
    box.style.right = bx + 'px';
    if (below) { box.style.top = Math.round(r.bottom + 10) + 'px'; box.style.bottom = 'auto'; box.style.maxHeight = 'calc(100vh - ' + Math.round(r.bottom + 26) + 'px)'; }
    else { box.style.top = 'auto'; box.style.bottom = Math.round(innerHeight - r.top + 10) + 'px'; box.style.maxHeight = 'calc(100vh - ' + Math.round(innerHeight - r.top + 26) + 'px)'; }
    if (tip) {
      var tw = Math.min(320, innerWidth - 24), tx = clamp(innerWidth - r.right - 4, 8, innerWidth - tw - 8);
      tip.style.right = tx + 'px'; tip.classList.toggle('up', below);
      if (below) { tip.style.top = Math.round(r.bottom + 12) + 'px'; tip.style.bottom = 'auto'; } else { tip.style.top = 'auto'; tip.style.bottom = Math.round(innerHeight - r.top + 12) + 'px'; }
    }
  }
  /* On a phone the window sits at the top of the part of the screen the student can see, and never grows past it (Roger, 21 Nov 2026:
     "On my phone the dictionary moves all around the page and sometimes I don't even see what I'm typing"). iPhone Safari doesn't
     shrink the page when the keyboard opens: it slides the page up instead, so a window fixed to the bottom was pushed off the top
     and the box you type in went out of sight. visualViewport says what is really visible; the window follows it, the typing box
     stays at its top, and the results scroll inside it. While the student types, the bars fixed at the bottom (Next step, ✅ To do,
     the 🔍 button, the tab bar) are hidden, so they don't float in the middle of the page above the keyboard. Computers: unchanged. */
  var vv = window.visualViewport, phoneQ = window.matchMedia ? matchMedia('(max-width:640px)') : null;
  function onPhone() { return !!(phoneQ && phoneQ.matches); }
  function fit() {
    if (!box || box.hidden || !onPhone()) return;
    var top = vv ? vv.offsetTop : 0, h = vv ? vv.height : innerHeight, kb = d.body.classList.contains('eldict-kb');
    // with the keyboard closed, leave room for the bars at the top and bottom; with it open, use all the space above it
    var gapTop = kb ? 8 : 64, gapBottom = kb ? 8 : 150;
    if (h - gapTop - gapBottom < 220) { gapTop = 8; gapBottom = 8; }
    box.style.left = '8px'; box.style.right = '8px'; box.style.bottom = 'auto';
    box.style.top = Math.round(top + gapTop) + 'px';
    box.style.maxHeight = Math.max(160, Math.round(h - gapTop - gapBottom)) + 'px';
  }
  function place() {
    if (box && !box.hidden && box.classList.contains('fc')) {   // over the flashcards: its own place (CSS) on a computer, fit() on a phone
      if (!onPhone()) ['top', 'bottom', 'left', 'right', 'maxHeight'].forEach(function (k) { box.style[k] = ''; });
      fit(); return;
    }
    placeFab(); fit();
  }
  function placeFab() {
    if (fab.hidden || dragging) return;
    var pos = getPos();
    fab.classList.toggle('moved', !!pos);
    if (pos) {
      if (fab.parentNode !== d.body) { d.body.appendChild(fab); fab.classList.remove('intop'); }
      var w = fab.offsetWidth || 48, h = fab.offsetHeight || 48;
      fab.style.left = Math.round(clamp(pos.x * innerWidth - w / 2, 6, innerWidth - w - 6)) + 'px';
      fab.style.top = Math.round(clamp(pos.y * innerHeight - h / 2, 6, innerHeight - h - 6)) + 'px';
      fab.style.right = 'auto'; fab.style.bottom = 'auto';
      around(); return;
    }
    fab.style.left = ''; fab.style.top = ''; fab.style.right = '';
    var row = d.querySelector('.topbar .toprow'), bar = row && row.closest('.topbar');
    var top = false;   // always floating (Roger, 13 Nov 2026), no longer in the top bar
    if (top && fab.parentNode !== row) { row.appendChild(fab); fab.classList.add('intop'); fab.style.bottom = ''; }
    if (!top && fab.parentNode !== d.body) { d.body.appendChild(fab); fab.classList.remove('intop'); }
    if (top) {
      var r = fab.getBoundingClientRect(), y = Math.max(8, Math.round(r.bottom + 10)), x = Math.max(8, Math.round(innerWidth - r.right));
      box.style.top = y + 'px'; box.style.bottom = 'auto'; box.style.right = x + 'px'; box.style.maxHeight = 'calc(100vh - ' + (y + 16) + 'px)';
      // the bubble hangs to the left of the button, so the step's own buttons under it (⛶ Full screen) stay visible
      if (tip) { tip.style.top = (y + 2) + 'px'; tip.style.bottom = 'auto'; tip.style.right = Math.max(8, Math.round(innerWidth - r.left - 22)) + 'px'; tip.classList.add('up'); }
      return;
    }
    var low = innerHeight, vw = innerWidth;
    ['#el-todo-btn', '#el-cloud-bar', '.elslpbar'].forEach(function (q) {
      var e = d.querySelector(q); if (!e || e.hidden) return;
      var cs = getComputedStyle(e); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
      var rr = e.getBoundingClientRect(); if (!rr.height || rr.right < vw * .6 || rr.top < innerHeight * .5) return;   // only what sits bottom right
      low = Math.min(low, rr.top);
    });
    var b = Math.round(innerHeight - low + 10); if (b < 14) b = 14;
    fab.style.bottom = b + 'px';
    box.style.top = ''; box.style.right = ''; box.style.bottom = (b + 60) + 'px'; box.style.maxHeight = 'calc(100vh - ' + (b + 80) + 'px)';
    if (tip) { tip.style.top = ''; tip.style.right = ''; tip.style.bottom = (b + 66) + 'px'; tip.classList.remove('up'); }
  }
  /* The first time a student meets it (Roger, 12 Nov 2026: "when they enter the first time, either in class mode or when doing the
     activities, I want a message telling them that they have a dictionary in case they need to look up any word they don't understand"):
     a bubble over the 🔍 button on the first learning path step where it shows, until they press Got it / Try it or open the dictionary.
     Once per student on this browser (el_dict_seen_<uid>: el_ keys stay after a sign-out and are not synced). */
  var tip = null, since = Date.now();
  function seenKey() { var u = ''; try { u = (JSON.parse(localStorage.getItem('el_who') || 'null') || {}).uid || ''; } catch (e) {} return 'el_dict_seen' + (u ? '_' + u : ''); }
  function seen() { try { return !!localStorage.getItem(seenKey()); } catch (e) { return true; } }
  function seenNow() { try { localStorage.setItem(seenKey(), String(Date.now())); } catch (e) {} if (tip) { tip.remove(); tip = null; } fab.classList.remove('hint'); }
  function hint(on) {
    if (!on || seen() || Date.now() - since < 1500 || !box.hidden) { if (tip && (!on || !box.hidden)) { tip.remove(); tip = null; fab.classList.remove('hint'); } return; }
    if (tip && tip.dataset.ca === String(ca())) return;
    if (tip) tip.remove();
    tip = d.createElement('div'); tip.className = 'eldict-tipbox notranslate'; tip.setAttribute('role', 'status'); tip.dataset.ca = String(ca());
    tip.innerHTML = '<b>🔍 ' + t('Tens un diccionari!', 'You have a dictionary!') + '</b>'
      + '<p>' + t('Si no entens una paraula, busca-la aquí: en anglès o en català.', 'If you don’t understand a word, look it up here, in English or Catalan.') + '</p>'
      + '<small>' + t('També pots fer doble clic a qualsevol paraula de la pàgina.', 'You can also double-click any word on the page.') + '</small>'
      + '<div><button type="button" class="ok">' + t('D’acord', 'Got it') + '</button><button type="button" class="go">' + t('Prova’l', 'Try it') + '</button></div>';
    d.body.appendChild(tip); fab.classList.add('hint'); place();
    tip.querySelector('.ok').onclick = seenNow;
    tip.querySelector('.go').onclick = function () { seenNow(); open(''); };
  }
  function head() {
    return '<div class="eldict-h"><span>🔍 ' + t('Diccionari', 'Dictionary') + '</span><button type="button" class="eldict-x" aria-label="' + t('Tanca', 'Close') + '">✕</button></div>'
      + '<form class="eldict-f" autocomplete="off"><input type="search" maxlength="200" spellcheck="false" placeholder="' + esc(MODE === 'en-ca' ? t('Escriu una paraula en anglès', 'Type an English word') : t('Paraula, expressió o frase en anglès', 'A word, an expression or an English sentence')) + '"><button type="submit">' + t('Busca', 'Look up') + '</button></form>'
      + '<div class="eldict-tools"><button type="button" class="eldict-irr">📋 ' + t('Verbs irregulars', 'Irregular verbs') + '</button></div>'
      + '<div class="eldict-tip dbl">' + t('Consell: fes doble clic a qualsevol paraula de la pàgina.', 'Tip: double-click any word on the page.') + '</div><div class="eldict-b" aria-live="polite"></div>';
  }
  function open(q) {
    if (box) box.classList.toggle('fc', !!d.querySelector('.elfd-full'));   // over the flashcard study screen: above it, top right
    if (!box.firstChild || box.dataset.ca !== String(ca())) {
      box.innerHTML = head(); box.dataset.ca = String(ca());
      inp = box.querySelector('input'); out = box.querySelector('.eldict-b');
      box.querySelector('.eldict-x').onclick = close;
      var ib = box.querySelector('.eldict-irr'); ib.onclick = function () { showIrr(''); if (onPhone()) inp.blur(); };
      ib.addEventListener('mousedown', function (e) { e.preventDefault(); });   // a tap while typing doesn't move the window under the finger first (phone keyboard)
      box.querySelector('form').onsubmit = function (e) { e.preventDefault(); look(inp.value); if (onPhone()) inp.blur(); };   // on a phone, Look up closes the keyboard so the results have room
      inp.addEventListener('focus', function () { if (onPhone()) { d.body.classList.add('eldict-kb'); fit(); } });
      inp.addEventListener('blur', function () { d.body.classList.remove('eldict-kb'); fit(); });
    }
    box.hidden = false; if (!seen()) seenNow();
    if (!used()) { try { localStorage.setItem(usedKey(), String(Date.now())); } catch (e) {} label(); }
    place();
    if (q) { inp.value = q; look(q); } else { if (!last) showRecent(); setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } inp.select && inp.select(); }, 30); }
  }
  function close() { if (box) { box.hidden = true; if (inp && d.activeElement === inp) inp.blur(); } d.body.classList.remove('eldict-kb'); }
  function showRecent() {
    var r = recent(); out.innerHTML = r.length ? '<div class="eldict-rec"><span>' + t('Darreres paraules', 'Recent words') + '</span>' + r.map(function (x) { return '<button type="button">' + esc(x) + '</button>'; }).join('') + '</div>' : '';
    [].forEach.call(out.querySelectorAll('.eldict-rec button'), function (b) { b.onclick = function () { inp.value = b.textContent; look(b.textContent); }; });
  }
  /* 📋 Irregular verbs (Roger, 2 Dec 2026: "in the dictionary, there could be a button to open a list with the irregular verbs"; a 4ESO A
     student's idea): a button under the search box opens the common irregular verbs (base · past · past participle · Catalan), with a
     filter and 🔊; looking up any of their forms (went, gone) also shows the verb's three forms. Static list, no reads. */
  var IRR = "be|was / were|been|ser, estar|estat;beat|beat|beaten|guanyar, colpejar|guanyat, colpejat;become|became|become|tornar-se, esdevenir|tornat, esdevingut;begin|began|begun|començar|començat;bite|bit|bitten|mossegar|mossegat;blow|blew|blown|bufar|bufat;break|broke|broken|trencar|trencat;bring|brought|brought|portar (cap aquí)|portat;build|built|built|construir|construït;buy|bought|bought|comprar|comprat;catch|caught|caught|agafar, atrapar|agafat, atrapat;choose|chose|chosen|triar, escollir|triat, escollit;come|came|come|venir|vingut;cost|cost|cost|costar|costat;cut|cut|cut|tallar|tallat;do|did|done|fer|fet;draw|drew|drawn|dibuixar|dibuixat;dream|dreamed / dreamt|dreamed / dreamt|somiar|somiat;drink|drank|drunk|beure|begut;drive|drove|driven|conduir|conduït;eat|ate|eaten|menjar|menjat;fall|fell|fallen|caure|caigut;feed|fed|fed|donar menjar, alimentar|alimentat;feel|felt|felt|sentir-se, notar|sentit, notat;fight|fought|fought|lluitar, barallar-se|lluitat, barallat;find|found|found|trobar|trobat;fly|flew|flown|volar|volat;forget|forgot|forgotten|oblidar|oblidat;forgive|forgave|forgiven|perdonar|perdonat;freeze|froze|frozen|glaçar-se, congelar|glaçat, congelat;get|got|got / gotten|aconseguir, obtenir, arribar|aconseguit, obtingut, arribat;give|gave|given|donar|donat;go|went|gone|anar|anat;grow|grew|grown|créixer, cultivar|crescut, cultivat;hang|hung|hung|penjar|penjat;have|had|had|tenir, haver|tingut, hagut;hear|heard|heard|sentir, escoltar|sentit, escoltat;hide|hid|hidden|amagar(-se)|amagat;hit|hit|hit|colpejar, picar|colpejat, picat;hold|held|held|aguantar, sostenir, celebrar|aguantat, sostingut, celebrat;hurt|hurt|hurt|fer mal|fet mal;keep|kept|kept|guardar, mantenir|guardat, mantingut;know|knew|known|saber, conèixer|sabut, conegut;lay|laid|laid|posar, parar (la taula)|posat, parat;lead|led|led|guiar, portar|guiat, portat;learn|learned / learnt|learned / learnt|aprendre|après;leave|left|left|marxar, deixar|marxat, deixat;lend|lent|lent|deixar (prestar)|deixat (prestat);let|let|let|deixar, permetre|deixat, permès;lie|lay|lain|estar estirat|estat estirat;light|lit|lit|encendre|encès;lose|lost|lost|perdre|perdut;make|made|made|fer, fabricar|fet, fabricat;mean|meant|meant|voler dir, significar|volgut dir, significat;meet|met|met|quedar, trobar-se, conèixer|quedat, trobat, conegut;pay|paid|paid|pagar|pagat;put|put|put|posar|posat;read|read|read|llegir|llegit;ride|rode|ridden|anar (en bici, a cavall)|anat (en bici, a cavall);ring|rang|rung|sonar, trucar|sonat, trucat;rise|rose|risen|pujar, sortir (el sol)|pujat, sortit;run|ran|run|córrer|corregut;say|said|said|dir|dit;see|saw|seen|veure|vist;sell|sold|sold|vendre|venut;send|sent|sent|enviar|enviat;set|set|set|posar, establir|posat, establert;shake|shook|shaken|sacsejar, remenar|sacsejat, remenat;shine|shone|shone|brillar|brillat;shoot|shot|shot|disparar, filmar|disparat, filmat;show|showed|shown|ensenyar, mostrar|ensenyat, mostrat;shut|shut|shut|tancar|tancat;sing|sang|sung|cantar|cantat;sink|sank|sunk|enfonsar-se|enfonsat;sit|sat|sat|seure|segut;sleep|slept|slept|dormir|dormit;smell|smelled / smelt|smelled / smelt|fer olor, olorar|fet olor, olorat;speak|spoke|spoken|parlar|parlat;spend|spent|spent|gastar, passar (temps)|gastat, passat;stand|stood|stood|estar dret|estat dret;steal|stole|stolen|robar|robat;stick|stuck|stuck|enganxar|enganxat;swim|swam|swum|nedar|nedat;take|took|taken|agafar, portar (cap allà)|agafat, portat;teach|taught|taught|ensenyar (una matèria)|ensenyat;tear|tore|torn|esquinçar|esquinçat;tell|told|told|dir, explicar|dit, explicat;think|thought|thought|pensar|pensat;throw|threw|thrown|llançar|llançat;understand|understood|understood|entendre|entès;wake|woke|woken|despertar-se|despertat;wear|wore|worn|portar (roba), dur|portat, dut;win|won|won|guanyar|guanyat;write|wrote|written|escriure|escrit".split(';').map(function (l) { var a = l.split('|'); return { b: a[0], p: a[1], pp: a[2], ca: a[3], ppca: a[4] }; });
  var irrForms = function (v) { return [v.b].concat(v.p.split(' / '), v.pp.split(' / ')); };
  var fcAns = function (f) { var b = bare(f); return ELD.fc.ans.some(function (a) { return a === b; }); };
  function irrHit(q) { var n = norm(q).replace(/^to /, ''); return IRR.filter(function (v) { return irrForms(v).indexOf(n) >= 0; })[0] || null; }
  // each form can be tapped to hear it (Roger, 2 Dec 2026: "vull que es pugui tocar la forma verbal i soni")
  var irrF = function (f) { return f.split(' / ').map(function (x) { return '<button type="button" class="eldict-vf" data-say="' + esc(x) + '">' + esc(x) + '</button>'; }).join(' / '); };
  var accBtns = function () { var a = accent(); return '<span class="eldict-acc" role="group" aria-label="' + t('Accent', 'Accent') + '"><button type="button" data-acc="gb"' + (a === 'gb' ? ' class="on"' : '') + '>🇬🇧 ' + t('Britànic', 'British') + '</button><button type="button" data-acc="us"' + (a === 'us' ? ' class="on"' : '') + '>🇺🇸 ' + t('Americà', 'American') + '</button></span>'; };
  var irrSay = function (v) { return [v.b, v.p.split(' / ')[0], v.pp.split(' / ')[0]].join(', '); };
  function irrCard(v) {
    return '<div class="eldict-r ls"><div class="eldict-src">📋 ' + t('Verb irregular', 'Irregular verb') + '</div>'
      + '<div class="eldict-w"><b>' + irrF(v.b) + ' · ' + irrF(v.p) + ' · ' + irrF(v.pp) + '</b>' + sayBtn(irrSay(v)) + '</div><div class="eldict-tr">' + esc(v.ca) + ' <em>· ' + t('participi', 'past participle') + ': ' + esc(v.ppca) + '</em></div>'
      + '<div style="margin-top:6px">' + accBtns() + '</div>'
      + '<button type="button" class="eldict-more" data-irr="1">📋 ' + t('Tots els verbs irregulars', 'All the irregular verbs') + '</button></div>';
  }
  function showIrr(f) {
    seq++;
    var rows = function (q) {
      var n = norm(q), list = IRR.filter(function (v) { return !irrForms(v).some(fcAns); }).filter(function (v) { return !n || irrForms(v).some(function (x) { return x.indexOf(n) === 0; }) || norm(v.ca).indexOf(n) >= 0 || norm(v.ppca).indexOf(n) >= 0; });
      return list.length ? list.map(function (v) { return '<tr><td><b>' + irrF(v.b) + '</b></td><td>' + irrF(v.p) + '</td><td>' + irrF(v.pp) + '<div class="ppca">' + esc(v.ppca) + '</div></td><td class="ca">' + esc(v.ca) + '</td><td>' + sayBtn(irrSay(v)) + '</td></tr>'; }).join('')
        : '<tr><td colspan="5" class="none">' + t('Cap verb irregular amb aquesta forma.', 'No irregular verb with that form.') + '</td></tr>';
    };
    out.innerHTML = '<div class="eldict-irrbox"><div class="eldict-irrh"><b>📋 ' + t('Verbs irregulars', 'Irregular verbs') + '</b><input type="search" spellcheck="false" placeholder="' + t('Busca un verb', 'Find a verb') + '"><div class="eldict-irrsub">' + t('Toca una forma per escoltar-la.', 'Tap a form to hear it.') + ' ' + accBtns() + '</div></div>'
      + '<table class="eldict-irrt"><thead><tr><th>' + t('Verb', 'Verb') + '</th><th>' + t('Passat', 'Past') + '</th><th>' + t('Participi', 'Past participle') + '</th><th>' + t('Català', 'Catalan') + '</th><th></th></tr></thead><tbody>' + rows(f || '') + '</tbody></table></div>';
    var fi = out.querySelector('.eldict-irrh input'), tb = out.querySelector('tbody');
    fi.value = f || '';
    fi.oninput = function () { tb.innerHTML = rows(fi.value); wire(); };
    fi.addEventListener('focus', function () { if (onPhone()) { d.body.classList.add('eldict-kb'); fit(); } });
    fi.addEventListener('blur', function () { d.body.classList.remove('eldict-kb'); fit(); });
    wire(); out.scrollTop = 0;
  }
  var msg = function (h, no) { return '<div class="eldict-msg' + (no ? ' no' : '') + '">' + h + '</div>'; };
  var tryIt = function () { if (box && box.classList.contains('fc')) return msg('💪 ' + t('Aquesta paraula és la de la targeta. Prova de recordar-la tu primer! Quan giris la targeta, ja la pots buscar.', 'This word is on your flashcard. Try to remember it first! Once you turn the card over, you can look it up.')); return msg('💪 ' + (HOST ? t('Aquesta paraula és la resposta d’un dels teus errors. Prova-ho tu primer!', 'This word is the answer to one of your mistakes. Try it yourself first!') : t('Aquesta paraula és una resposta d’una activitat d’aquest learning path. Prova-ho tu primer!', 'This word is an answer in an activity of this learning path. Try it yourself first!'))); };
  var sayBtn = function (w) { return '<button type="button" class="eldict-say" data-say="' + esc(w) + '" aria-label="' + t('Escolta', 'Listen') + '">🔊</button>'; };
  function wire() {
    [].forEach.call(out.querySelectorAll('[data-say]'), function (b) { b.onclick = function () { say(b.getAttribute('data-say')); }; });
    [].forEach.call(out.querySelectorAll('[data-acc]'), function (b) { b.onclick = function () { try { localStorage.setItem('el_dict_accent', b.getAttribute('data-acc')); } catch (e) {} [].forEach.call(out.querySelectorAll('[data-acc]'), function (x) { x.classList.toggle('on', x.getAttribute('data-acc') === b.getAttribute('data-acc')); }); say(b.getAttribute('data-acc') === 'us' ? 'American English' : 'British English'); }; });
    [].forEach.call(out.querySelectorAll('[data-irr]'), function (b) { b.onclick = function () { showIrr(''); }; });
    var m = out.querySelector('.eldict-more:not([data-irr])'); if (m) m.onclick = function () { m.remove(); web(m.getAttribute('data-q'), true); };
  }
  /* 💬 Expressions dictionary (Roger, 9 Dec 2026: "can you add a expression dictionary (theres a free source) in our dictionary like the one
     I used for Lumo"): an idiom, phrasal verb or set phrase comes out the way Catalan says it, never word by word ("out of the blue" →
     "de sobte", not "fora del blau"). shared/dict/idioms-ca.json, the same source as LumoUp: its ~200 common idioms first, then the Catalan
     translation tables of English Wiktionary (CC BY-SA 4.0, named on every card). Downloaded once (≈250 KB, static file, no reads) at the
     first look-up. English → Catalan from 2 to 8 words, with "gave up", "broke the ice", "change my mind", "drive me crazy" found as
     "give up", "break the ice", "change one's mind", "drive someone crazy"; Catalan → English only a whole expression of 2 to 4 words that
     is one of the Catalan equivalents ("bufar i fer ampolles" → a piece of cake), never one whose English is an answer on the page. */
  var IDI = null, IDI_REV = null, idiP = null;
  function idioms() {
    if (IDI || !ME || MODE === 'ls') return Promise.resolve(IDI);
    return idiP || (idiP = fetch(new URL('../dict/idioms-ca.json?v=1', ME).href).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) {
      IDI = j || {}; IDI_REV = {};   // Catalan → English; "a piece of cake" once, not also "piece of cake"
      Object.keys(IDI).forEach(function (k) { IDI[k].split(/\s*[;,]\s*/).forEach(function (c) { c = norm(c.replace(/\([^)]*\)/g, ' ')); if (c.length > 3 && c.split(' ').length >= 2 && c.split(' ').length <= 6) { var l = IDI_REV[c] = IDI_REV[c] || [], kb = k.replace(/^(a|an|the|to) /, ''); if (!l.some(function (x) { return x.replace(/^(a|an|the|to) /, '') === kb; })) l.push(k); } }); });
      return IDI;
    }).catch(function () { idiP = null; return null; }));   // not reached: the rest of the dictionary works as before, and it tries again next time
  }
  var BE = { am: 1, is: 1, are: 1, was: 1, were: 1, been: 1, being: 1, "i'm": 1, "you're": 1, "we're": 1, "they're": 1, "he's": 1, "she's": 1, "it's": 1 };
  function idiomKeys(q) {
    var o = [], add = function (x) { x = String(x).replace(/\s+/g, ' ').trim(); if (x && o.indexOf(x) < 0) o.push(x); };
    var n = norm(q).replace(/\.+$/, '');
    [n, n.replace(/^to /, ''), n.replace(/^(a|an|the) /, ''), n.replace(/^(i|you|he|she|we|they|it) (?!$)/, '')].forEach(function (b) {   // "I changed my mind" → change one's mind
      var w = b.split(' '), rest = w.slice(1).join(' '), heads = [w[0]], iv = irrHit(w[0]);
      if (iv) heads.push(iv.b); if (BE[w[0]]) heads.push('be'); stems(w[0]).forEach(function (h) { if (heads.indexOf(h) < 0) heads.push(h); });
      heads.forEach(function (h) {
        var x = (h + ' ' + rest).trim(), y = x.replace(/\b(my|your|his|her|our|their)\b/g, "one's").replace(/\b(myself|yourself|himself|herself|ourselves|yourselves|themselves)\b/g, 'oneself');
        [x, y].forEach(function (z) { add(z); add(z.replace(/\b(me|you|him|her|us|them|somebody)\b/, 'someone')); add(z.replace(/\b(me|you|him|her|us|them|somebody|someone)\b/, 'something')); add('be ' + z); });
      });
    });
    return o;
  }
  function idiomHits(q, nw) {   // [{ en, ca, dir }]
    if (!IDI || nw < 2) return [];
    if (nw <= 8) { var k = idiomKeys(q).filter(function (x) { return IDI[x]; })[0]; if (k) return [{ en: k, ca: IDI[k], dir: 'en' }]; }
    if (nw > 4) return [];
    var n = norm(q).replace(/^(el|la|els|les|un|una) /, '');
    return (IDI_REV[norm(q)] || IDI_REV[n] || []).slice(0, 3).map(function (k) { return { en: k, ca: IDI[k], dir: 'ca' }; });
  }
  function idiomCard(h) {
    return '<div class="eldict-r ls idi"><div class="eldict-src">💬 ' + t('Expressió', 'Expression') + (h.dir === 'ca' ? t(' · del català', ' · from Catalan') : '') + '</div>'
      + '<div class="eldict-w"><b>' + esc(h.en) + '</b>' + sayBtn(h.en.replace(/\bone's\b/g, 'your').replace(/\boneself\b/g, 'yourself')) + '</div>'
      + '<div class="eldict-tr">' + esc(h.ca.replace(/\s*;\s*/g, ' · ')) + '</div>'
      + '<div class="eldict-idm" data-en="' + esc(h.en) + '"></div><div class="eldict-wk">' + t('Font: ', 'Source: ') + '<a href="https://en.wiktionary.org/wiki/' + encodeURIComponent(h.en.replace(/ /g, '_')) + '" target="_blank" rel="noopener">Wiktionary</a> · CC BY-SA</div></div>';
  }
  function idiomMeanings() {   // the English meaning under each expression, from the free online dictionaries; nothing when they don't know it
    var my = seq;
    [].forEach.call(out.querySelectorAll('.eldict-idm[data-en]'), function (el) {
      meaning(el.getAttribute('data-en')).then(function (m) {
        if (my !== seq || !m || !m.defs.length) return;
        el.innerHTML = '<div class="eldict-def"><i>' + t('en anglès', 'meaning') + '</i> · ' + esc(m.defs[0].d) + (m.defs[0].ex ? '<div class="eldict-ex">' + esc(m.defs[0].ex) + '</div>' : '') + '</div>';
      }, function () {});
    });
  }
  var seq = 0;
  function look(q) {
    q = String(q || '').replace(/\s+/g, ' ').trim(); last = q;
    if (!q) { showRecent(); return; }
    if (ELD.fc.front.indexOf(bare(q)) >= 0) { out.innerHTML = tryIt(); return; }   // the word on the flashcard, before it is turned over
    // phrasal verbs and expressions (Roger, 12 Nov 2026): up to 4 words online; longer expressions only when they are on the LS's list
    // English sentences go into Catalan; Catalan or Spanish only as words or short expressions (Roger, 4 Dec 2026; it replaces the class decks'
    // 12-word Catalan or Spanish sentences into English of 1 Dec 2026)
    var nw = q.split(' ').length;
    if (nw > 30 || q.length > 200) { out.innerHTML = msg(t('Fins a 30 paraules: busca una frase cada vegada.', 'Up to 30 words: look up one sentence at a time.'), true); return; }
    var my = ++seq; out.innerHTML = '<div class="eldict-tip" style="padding:10px 2px">' + t('Buscant…', 'Looking up…') + '</div>';
    Promise.all([loaded, MODE === 'ls' || nw < 2 ? null : idioms()]).then(function () {
      if (my !== seq) return;
      remember(q);
      var hits = inList(q).filter(function (h) { return MODE !== 'en-ca' || h.dir === 'en'; }), html = '', hidden = 0;
      hits.forEach(function (h) {
        if (h.dir === 'ca' && isAnswer(h.w.en)) { hidden++; return; }
        html += '<div class="eldict-r ls"><div class="eldict-src">' + t('Vocabulari d’aquesta LS', 'This LS’s vocabulary') + (h.w.lp ? ' · LP' + h.w.lp : '') + '</div>'
          + '<div class="eldict-w"><b>' + esc(h.w.en) + '</b>' + sayBtn(h.w.en) + '</div><div class="eldict-tr">' + esc(h.w.ca) + '</div>' + (h.w.ex ? '<div class="eldict-ex">' + esc(h.w.ex) + '</div>' : '') + '</div>';
      });
      if (hidden && !html) { out.innerHTML = tryIt(); wire(); return; }
      var iv = irrHit(q); if (iv && irrForms(iv).some(fcAns)) { out.innerHTML = tryIt(); wire(); return; }
      if (iv) html = irrCard(iv) + html;   // went, gone… → the verb's three forms   // its English is an answer here: no online look-up either
      var exact = hits.some(function (h) { return h.s >= 4; });
      if (MODE !== 'ls') {   // 💬 an expression: the way Catalan says it, then 🌐 More meanings for the online translator (often word by word)
        var idh = idiomHits(q, nw), idAll = idh.length;
        idh = idh.filter(function (h) { return !fcAns(h.en) && !(h.dir === 'ca' && isAnswer(h.en)); });
        if (idAll && !idh.length && !html) { out.innerHTML = tryIt(); wire(); return; }
        if (idh.length) {
          out.innerHTML = html + idh.map(idiomCard).join('') + (nw <= 4 && !exact ? '<button type="button" class="eldict-more" data-q="' + esc(q) + '">🌐 ' + t('Més significats', 'More meanings') + '</button>' : '');
          wire(); idiomMeanings(); return;
        }
      }
      if (nw > 4 && MODE !== 'ls') { if (exact) { out.innerHTML = html; wire(); } else sentence(q); return; }
      if (MODE === 'ls') { out.innerHTML = html || msg(t('Aquesta paraula no és al vocabulari d’aquesta LS.', 'This word isn’t in this LS’s vocabulary.')); wire(); return; }
      if (hidden) { out.innerHTML = html; wire(); return; }
      if (html && exact) { out.innerHTML = html + '<button type="button" class="eldict-more" data-q="' + esc(q) + '">🌐 ' + t('Més significats', 'More meanings') + '</button>'; wire(); return; }
      out.innerHTML = html; web(q, !!html);
    });
  }
  /* A sentence (5 words or more): only English into Catalan. Google says which language it is; when Google doesn't answer, MyMemory
     translates it from English, but only when it really looks English (a few of its common words). Catalan or Spanish sentences never
     come out in English. On the flashcard study screen a sentence holding the card's word or giving its answer says "Try to remember it first". */
  var EN_COMMON = ' the a an is are was were be i you he she it we they my your his her our their to of in on at for with and but not do does did have has had can will would this that there what when where why how ';
  var looksEn = function (q) { var w = norm(q).split(' '), n = w.filter(function (x) { return EN_COMMON.indexOf(' ' + x + ' ') >= 0; }).length; return n >= Math.max(1, Math.round(w.length / 6)); };
  function sentence(q) {
    var my = seq, nq = ' ' + norm(q) + ' ';
    var onlyEn = function () { out.innerHTML = msg(t('Les frases només es tradueixen de l’anglès al català. En català o castellà, busca paraules o expressions curtes (fins a 4 paraules).', 'Sentences are only translated from English into Catalan. In Catalan or Spanish, look up words or short expressions (up to 4 words).'), true); };
    if (ELD.fc.front.some(function (f) { return f.length > 2 && nq.indexOf(' ' + f + ' ') >= 0; })) { out.innerHTML = tryIt(); return; }
    out.innerHTML = '<div class="eldict-tip" style="padding:10px 2px">' + t('Traduint la frase…', 'Translating the sentence…') + '</div>';
    var show = function (ca) {
      if (my !== seq) return;
      if (!ca || norm(ca) === norm(q)) { onlyEn(); return; }
      var nc = ' ' + norm(ca) + ' ';
      if (ELD.fc.ans.some(function (a) { return a.length > 2 && nc.indexOf(' ' + a + ' ') >= 0; })) { out.innerHTML = tryIt(); return; }
      out.innerHTML = '<div class="eldict-r"><div class="eldict-src">' + t('Frase · de l’anglès al català', 'Sentence · English → Catalan') + '</div>'
        + '<div class="eldict-w"><b>' + esc(q) + '</b>' + sayBtn(q) + '</div><div class="eldict-tr">' + esc(ca) + '</div></div>';
      wire();
    };
    gt(q, 'auto', 'ca').then(function (j) {
      if (my !== seq) return;
      if (j.src !== 'en') { onlyEn(); return; }
      show((j.sentences || []).map(function (x) { return x.trans || ''; }).join('').trim());
    }, function () {
      if (my !== seq) return;
      if (!looksEn(q)) { onlyEn(); return; }
      mm(q, 'en', 'ca').then(function (x) { show(x && x.main); }, function () {
        if (my === seq) out.innerHTML = msg(t('Ara no puc connectar amb el diccionari en línia. Torna-ho a provar d’aquí a una estona.', 'I can’t reach the online dictionary right now. Try again in a moment.'), true);
      });
    });
  }
  function web(q, keep) {
    var my = seq, slot = d.createElement('div'); slot.innerHTML = '<div class="eldict-tip" style="padding:10px 2px">' + t('Buscant al diccionari…', 'Looking in the dictionary…') + '</div>';
    if (!keep) out.innerHTML = ''; out.appendChild(slot);
    online(q).then(function (r) {
      if (my !== seq) return;
      if (r.blockedDir) { slot.innerHTML = msg(t('Aquí només pots buscar paraules en anglès.', 'Here you can only look up English words.')); return; }
      var none = function () { slot.innerHTML = msg(t('No l’he trobada. Revisa com s’escriu.', 'Not found. Check the spelling.'), true); };
      if (r.none || (!r.main && !r.m)) { none(); return; }
      if (r.dir === 'ca' && (isAnswer(r.main) || r.more.some(isAnswer))) { slot.innerHTML = tryIt(); return; }
      var en = r.dir === 'en' ? q : r.main, tr = r.dir === 'en' ? r.main : q;
      var card = function (m) {
        return '<div class="eldict-r"><div class="eldict-src">' + t('Diccionari en línia', 'Online dictionary') + '</div>'
          + '<div class="eldict-w"><b>' + esc(en) + '</b>' + (m && m.ph ? '<span class="eldict-ph">' + esc(m.ph) + '</span>' : '') + sayBtn(en) + '</div>'
          + (tr ? '<div class="eldict-tr">' + esc(tr) + (r.pos ? ' <em>(' + esc(r.pos) + ')</em>' : '') + '</div>' : '')
          + (r.more.length ? '<div class="eldict-tr"><em>' + (r.dir === 'en' ? t('També: ', 'Also: ') : t('També: ', 'Also: ')) + esc(r.more.join(', ')) + '</em></div>' : '')
          + (m && m.defs.length ? m.defs.map(function (x) { return '<div class="eldict-def"><i>' + esc(x.pos) + '</i> · ' + esc(x.d) + (x.ex ? '<div class="eldict-ex">' + esc(x.ex) + '</div>' : '') + '</div>'; }).join('') : '')
          + '</div>';
      };
      // the English meaning: already asked for when the word typed is English; nothing when it can't be reached
      var mean = function () { return (r.dir === 'en' && r.mean ? r.mean.then(function (M) { return M.m; }) : meaning(en)).catch(function () { return null; }); };
      if (r.m) {   // Google didn't answer: the meaning came first
        var alt = r.alt && !isAnswer(r.alt.main) && !r.alt.more.some(isAnswer) ? '<div class="eldict-r"><div class="eldict-src">' + t('Diccionari en línia · del català', 'Online dictionary · from Catalan') + '</div>'
          + '<div class="eldict-w"><b>' + esc(r.alt.main) + '</b>' + sayBtn(r.alt.main) + '</div><div class="eldict-tr">' + esc(q) + '</div>'
          + (r.alt.more.length ? '<div class="eldict-tr"><em>' + t('També: ', 'Also: ') + esc(r.alt.more.join(', ')) + '</em></div>' : '') + '</div>' : '';
        slot.innerHTML = card(r.m) + alt; wire(); return;
      }
      // the same word back (festival, hotel, piano… or a typo): show it only if the English dictionary knows it
      if (r.same && !r.more.length) { mean().then(function (m) { if (my !== seq) return; if (m && r.dir === 'en') { slot.innerHTML = card(m); wire(); } else none(); }); return; }
      slot.innerHTML = card(null); wire();
      if (en.split(' ').length <= 3) mean().then(function (m) { if (my === seq && m) { slot.innerHTML = card(m); wire(); } });
    }).catch(function () {
      if (my === seq) slot.innerHTML = msg(t('Ara no puc connectar amb el diccionari en línia. Torna-ho a provar d’aquí a una estona.', 'I can’t reach the online dictionary right now. Try again in a moment.'), true);
    });
  }
  ELD.look = function (q) { open(q); };
  var built = loaded.then(function (ok) { if (!ok) return false; return new Promise(function (res) { var go = function () { build(); res(true); }; if (d.body) go(); else d.addEventListener('DOMContentLoaded', go); }); });
  // for el-flashdeck.js: open or close it, and the card on screen (its front word, its answers; empty once it is turned over)
  ELD.toggle = function () { built.then(function (ok) { if (ok) { if (box.hidden) open(''); else close(); } }); };
  ELD.close = function () { if (box && !box.hidden) close(); };
  ELD.fcBlock = function (front, ans) {
    var f = [], a = [];
    (front || []).forEach(function (x) { forms(x).forEach(function (y) { y = bare(y); if (y && f.indexOf(y) < 0) f.push(y); }); });
    (ans || []).forEach(function (x) { forms(x).forEach(function (y) { y = bare(y); if (y && a.indexOf(y) < 0) a.push(y); }); });
    ELD.fc = { front: f, ans: a };
  };
})();
