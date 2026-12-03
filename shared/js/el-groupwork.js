/* 👫 Group work: one shared writing box per group (Roger, 1 Dec 2026: "students will be able to write a draft (as always without being able
   to copy etc...) the idea is that all the members of the group will be able to edit that box"; "even though you do this this time is like that
   a activity can be done in groups (the groups can be selected from a place where the teachers do them, or you can do random groups matching the
   same level or mixing levels so that the groups are heterogeneous"). Rule in docs/REQUIREMENTS.md § 5 (👫 Group work), technical notes in AGENTS.md.

   Data (rules in firestore.rules):
   - workGroups/{class group} = {sets: {id: {name, how: "saved"|"mixed"|"same"|"hand", size, made, groups: [{name, m: [email]}]}}, use: {act: set id}}:
     the teacher's group sets for that class (👥 Students › 👫 Groups on the dashboard). Teacher only.
   - groupDrafts/{act}__{class group}__{n} = {act, group, n, name, members: [email], names: [first names], text, v, at, by, w: [emails who wrote]}:
     one shared box per group of an activity (r = who wrote each letter of text, below), written by the dashboard when a set is used for the activity (the text is never wiped: a group that
     changes keeps its draft, a group that is gone keeps its text with members []). A student reads and edits only the box of their own group.
   Student side: a learning path panel {type: "groupDraft", act, words, frame} (ls2-engine.js R.groupDraft calls ELGroupWork.panel). Everyone in
   the group edits the same text at the same time: each change is merged into the latest text in a transaction (a 3-way merge of one changed
   stretch, so two students typing in different parts never lose each other's words) and comes back to the others live. Writes: one about every
   2 to 4 seconds while someone types (never per key), so the reads stay low. The box is an ordinary writing box of the page: el-nocopy.js blocks
   pasting from outside and el-typing.js refuses dictation and swipe typing, as in every writing box.
   🖍 Who wrote what (Roger, 1 Dec 2026: "que quan treballin en grup a les tasques grupals surtin ombrejades les frases amb una llegenda. Que els
   colors no siguin estridents. I q es pugui desactivar si volen (però q per defecte surti ombrejat)"): r = runs "k:len,k:len,…" over text, k = the
   index in w of who wrote those letters (-1 = not known). Each save works it out in the same transaction as the text, so it always matches it.
   The box shades each member's letters in a soft colour (a backdrop behind the transparent box), the names above are the legend, with each
   one's share; 🖍 switches the colours off on that device. ⚖️ Fair share: the share = letters (not spaces) of the text as it is now that each
   member wrote; fair = 100 / members; above fair × 1.2 or below fair × 0.8 the group sees a line about that member ("si un alumne fa més del
   30% quan li tocava un 25… tal està treballant més i tindrà més bona nota en treball… si fa menys del 20 el mateix però al revés"). */
(function () {
  'use strict';
  const FB = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
  let F = null; const fs = () => F ? Promise.resolve(F) : import(FB).then(m => (F = m));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const words = t => (String(t || '').trim().match(/[A-Za-zÀ-ÿ0-9'’-]+/g) || []).length;
  const docId = (act, group, n) => act + '__' + group + '__' + n;

  /* ---- the merge: one changed stretch {p: where, d: how many characters removed, i: what was put in}, made from two texts ---- */
  function diff(a, b) {
    let p = 0; const n = Math.min(a.length, b.length);
    while (p < n && a.charCodeAt(p) === b.charCodeAt(p)) p++;
    let s = 0; while (s < n - p && a.charCodeAt(a.length - 1 - s) === b.charCodeAt(b.length - 1 - s)) s++;
    return { p, d: a.length - p - s, i: b.slice(p, b.length - s) };
  }
  const apply = (t, o) => t.slice(0, o.p) + o.i + t.slice(o.p + o.d);
  // op and other both change the same base: op as it applies after other (other wins where both touch the same letters)
  function transform(op, other) {
    if (!other.d && !other.i) return op;
    if (op.p + op.d <= other.p) return op;   // before the other change (an insert at the same place goes first)
    if (op.p >= other.p + other.d) return { p: op.p + other.i.length - other.d, d: op.d, i: op.i };
    if (op.p < other.p) return { p: op.p, d: other.p - op.p, i: op.i };
    return { p: other.p + other.i.length, d: Math.max(0, op.p + op.d - (other.p + other.d)), i: op.i };
  }
  /* Several students change the box at once, in different places (problem: 2ESO B, 3 Dec 2026, "hi ha com un tope i quan escriuen més
     es borra tot"): one stretch from the first change to the last made a student's save write back the old text between their two
     changes, over what a teammate had just written there, and moved the cursor to the end of that stretch. hunks() is a real diff
     (Myers): every changed place on its own, {p: where in a, d: removed, i: put in, q: where in b}; a merge puts each of mine into
     theirs, so nothing a teammate wrote is ever written over. */
  function hunks(a, b) {
    if (a === b) return [];
    let p = 0; const n0 = Math.min(a.length, b.length);
    while (p < n0 && a.charCodeAt(p) === b.charCodeAt(p)) p++;
    let s = 0; while (s < n0 - p && a.charCodeAt(a.length - 1 - s) === b.charCodeAt(b.length - 1 - s)) s++;
    const A = a.slice(p, a.length - s), B = b.slice(p, b.length - s), N = A.length, M = B.length;
    if (!N || !M) return [{ p, d: N, i: B, q: p }];
    const MAXD = Math.min(N + M, 600), off = MAXD + 1, trace = []; let V = new Int32Array(2 * MAXD + 3), found = -1;
    for (let D = 0; D <= MAXD && found < 0; D++) {
      trace.push(V.slice());
      for (let k = -D; k <= D; k += 2) {
        let x = (k === -D || (k !== D && V[off + k - 1] < V[off + k + 1])) ? V[off + k + 1] : V[off + k - 1] + 1, y = x - k;
        while (x < N && y < M && A.charCodeAt(x) === B.charCodeAt(y)) { x++; y++; }
        V[off + k] = x; if (x >= N && y >= M) { found = D; break; }
      }
    }
    if (found < 0) return [{ p, d: N, i: B, q: p }];   // too different: one stretch, as before
    const ed = []; let x = N, y = M;   // the edit script, backwards: 'd' a letter of A removed, 'i' a letter of B put in
    for (let D = found; D > 0; D--) {
      const W = trace[D], k = x - y;
      const pk = (k === -D || (k !== D && W[off + k - 1] < W[off + k + 1])) ? k + 1 : k - 1, px = W[off + pk], py = px - pk;
      while (x > px && y > py) { x--; y--; ed.push(null); }
      if (x === px) { y--; ed.push(['i', x, y]); } else { x--; ed.push(['d', x, y]); }
    }
    ed.reverse();
    const out = []; let cur = null;
    for (const e of ed) {
      if (!e) { cur = null; continue; }
      if (!cur) { cur = { p: p + e[1], d: 0, i: '', q: p + e[2] }; out.push(cur); }
      if (e[0] === 'd') cur.d++; else cur.i += B[e[2]];
    }
    return out;
  }
  // where a place x of a goes in b
  const mapH = (x, H) => { let sh = 0; for (const h of H) { if (x <= h.p) break; if (x >= h.p + h.d) sh += h.i.length - h.d; else return h.p + sh + h.i.length; } return x + sh; };
  // theirs with each of my changes put in (theirs wins where both touch the same letters); R: who wrote each letter, when given
  function mergeTR(base, mine, mineR, theirs, theirsR) {
    if (mine === base) return { t: theirs, r: theirsR && theirsR.slice() };
    if (theirs === base) return { t: mine, r: mineR && mineR.slice() };
    const HM = hunks(base, mine), HT = hunks(base, theirs), ops = [];
    // after = true: a place right where a change of theirs starts goes after what they put in (the end of a gap I remove)
    const mapX = (x, after) => { let sh = 0; for (const h of HT) { if (x < h.p || (x === h.p && !(after && !h.d))) break; if (x >= h.p + h.d) sh += h.i.length - h.d; else return h.p + sh + h.i.length; } return x + sh; };
    for (const h of HM) {
      let seg = h.d ? [[h.p, h.p + h.d]] : [];   // what I removed, minus every place they changed (theirs wins there)
      for (const t of HT) { const te = t.p + t.d, nx = [];
        for (const [a, b] of seg) { if (te <= a && t.d || t.p >= b || (!t.d && (t.p <= a))) { nx.push([a, b]); continue; }
          if (a < t.p) nx.push([a, t.p]); if (te < b) nx.push([Math.max(te, a), b]); else if (!t.d && t.p < b && t.p > a) nx.push([t.p, b]); }
        seg = nx; }
      for (const [a, b] of seg) { const P = mapX(a, true), Q = mapX(b, false); if (Q > P) ops.push({ p: P, d: Q - P, i: '', q: 0 }); }
      if (h.i) ops.push({ p: mapX(h.p, false), d: 0, i: h.i, q: h.q, ins: 1 });
    }
    ops.sort((x, y) => y.p - x.p || (x.ins ? 1 : 0) - (y.ins ? 1 : 0));   // right to left; at one place, a removal before the insert
    let t = theirs, r = theirsR ? theirsR.slice() : null;
    for (const o of ops) { t = t.slice(0, o.p) + o.i + t.slice(o.p + o.d); if (r) r.splice(o.p, o.d, ...(mineR ? mineR.slice(o.q, o.q + o.i.length) : new Array(o.i.length).fill(-1))); }
    return { t, r };
  }
  const merge3 = (base, mine, theirs) => mergeTR(base, mine, null, theirs, null).t;
  const mapPos = (x, o) => x <= o.p ? x : x >= o.p + o.d ? x + o.i.length - o.d : o.p + o.i.length;

  /* ---- 🖍 who wrote each letter: an array of writer indexes (into w), -1 not known, -2 = me before my save gives me my index ---- */
  const rDec = (r, n) => { const a = []; if (typeof r === 'string' && r) for (const x of r.split(',')) { const c = x.lastIndexOf(':'), k = parseInt(x.slice(0, c), 10), l = parseInt(x.slice(c + 1), 10); if (l > 0) for (let j = 0; j < l; j++) a.push(isFinite(k) ? k : -1); }
    return a.length === n ? a : new Array(n).fill(-1); };
  const rEnc = a => { const o = []; let c = null, l = 0; for (const k of a) { if (k === c) l++; else { if (l) o.push(c + ':' + l); c = k; l = 1; } } if (l) o.push(c + ':' + l); return o.join(','); };
  const put = (a, o, ins) => { const b = a.slice(); b.splice(o.p, o.d, ...ins); return b; };
  // the writers of merge3(base, mine, theirs): theirs as they are, with my changed stretch (and who wrote it on my side) put in
  const mergeR = (base, mine, mineR, theirs, theirsR) => mergeTR(base, mine, mineR, theirs, theirsR).r;
  const HERE_MS = 9 * 60e3, BEAT_MS = 4 * 60e3;   // 💻 connected = the box said "I'm here" in the last 9 minutes
  const PAL = ['#fde2e4', '#dbeafe', '#dcfce7', '#fef3c7', '#ede9fe', '#cffafe'], PAL2 = ['#f2b8bf', '#a9c6f2', '#9fdcb4', '#efd38b', '#c9bcf3', '#93dbe8'];
  // each member's share: letters (not spaces) of the text that they wrote, in %; who = writer index → email
  function shares(text, a, who, members) {
    const n = {}; let tot = 0;
    for (let j = 0; j < text.length; j++) { if (/\s/.test(text[j])) continue; const e = who(a[j]); if (e && members.includes(e)) { n[e] = (n[e] || 0) + 1; tot++; } }
    return { tot, pct: members.map(e => tot ? Math.round(100 * (n[e] || 0) / tot) : 0) };
  }
  // ⚖️ fair = 100 / members; more than fair × 1.2 or less than fair × 0.8 gets a line (Roger, 1 Dec 2026)
  function fairLines(S, names, ca) {
    const k = names.length; if (k < 2 || S.tot < 80) return [];
    const fair = 100 / k, fr = Math.round(fair), out = [];
    S.pct.forEach((p, i) => { const nm = names[i] || '?';
      if (p > fair * 1.2) out.push({ up: true, t: (ca ? '🌟 ' + nm + ' està escrivint més del que li toca (' + p + ' %; a cadascú li toca un ' + fr + ' %): tindrà més bona nota de treball en grup. · ' : '')
        + '🌟 ' + nm + ' is doing more than their share of the writing (' + p + ' %; a fair share is ' + fr + ' %): ' + nm + ' will get a better teamwork mark.' });
      else if (p < fair * 0.8) out.push({ up: false, t: (ca ? '⚠️ ' + nm + ' està escrivint menys del que li toca (' + p + ' %; a cadascú li toca un ' + fr + ' %): tindrà pitjor nota de treball en grup. · ' : '')
        + '⚠️ ' + nm + ' is writing less than their share (' + p + ' %; a fair share is ' + fr + ' %): ' + nm + ' will get a lower teamwork mark.' }); });
    return out;
  }
  // the text with each writer's letters shaded (colour = the writer's place among the members)
  function shaded(text, a, col) {
    let o = '', j = 0;
    while (j < text.length) { const c = col(a[j]); let e = j + 1; while (e < text.length && col(a[e]) === c) e++;
      const t = esc(text.slice(j, e)); o += c ? '<span style="background:' + c + '">' + t + '</span>' : t; j = e; }
    return o;
  }

  /* ---- the student's panel ---- */
  function panel(p, X) {
    const id = p.id, ca = () => !!X.ca(), T = (c, e) => ca() ? c + ' · ' + e : e;
    const min = p.min || 40;   // words for the step to count as done
    const frame = typeof p.frame === 'function' ? p.frame(X.level()) : p.frame || [];
    const html = '<div class="section-card gw" id="' + id + 'Gw">'
      + (p.html ? '<div class="gw-task">' + (typeof p.html === 'function' ? p.html(X.level()) : X.tx(p.html)) + '</div>' : '')
      + (frame.length ? '<div class="gw-frame"><strong>' + (p.frameTitle ? X.tx(p.frameTitle) : ca() ? '🧩 Les parts de la carta' : '🧩 The parts of your letter') + '</strong><ol>' + frame.map(f => '<li>✏️ ' + X.tx(f) + '</li>').join('') + '</ol></div>' : '')
      + '<div class="gw-who" id="' + id + 'Who">' + T('Carregant el teu grup…', 'Loading your group…') + '</div>'
      + '<div class="gw-away" id="' + id + 'Aw" hidden></div>'
      + '<div class="gw-wrap"><div class="gw-hl" id="' + id + 'Hl" aria-hidden="true"></div><textarea class="gw-box" id="' + id + 'Text" data-f="gw" rows="14" maxlength="4000" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" disabled'
      + ' aria-label="' + esc(ca() ? 'L’esborrany del grup' : 'Our group draft') + '"></textarea></div>'
      + '<div class="gw-foot"><span id="' + id + 'Wc"></span><span><button type="button" class="gw-tg" id="' + id + 'Tg" hidden></button> <span id="' + id + 'St" class="gw-st"></span></span></div>'
      + '<div class="gw-no" id="' + id + 'No" role="status" hidden></div>'
      + '<div class="gw-fair" id="' + id + 'Fair" hidden></div>'
      + '<p class="tiny">' + T('Tots els del grup escriviu en aquesta mateixa caixa, cadascú des del seu ordinador: el que escriu un company us apareix a tots.', 'Everyone in your group writes in this same box, each on their own laptop: what a teammate writes appears for all of you.') + '</p>'
      + '<p class="tiny gw-rule">' + T('✋ No pots esborrar el que ha escrit un company. Per moure-ho, retalla-ho (Ctrl+X) i enganxa-ho (Ctrl+V) on vagi: continua sent seu. Per canviar-ho, parla-ho amb qui ho ha escrit. · ', '') + '✋ You can’t delete what a teammate wrote. To move it, cut it (Ctrl+X) and paste it (Ctrl+V) where it goes: it stays theirs. To change it, talk to the teammate who wrote it.</p>'
      + '<div class="gw-fb" id="' + id + 'Fb" hidden></div>'
      + '</div>';
    return { html, bind: () => bindPanel(p, X, min) };
  }
  // 💬 Beltran's feedback on the group draft (Roger, 1 Dec 2026: "Feedback only, no mark"; tools/groupwork/feedback.mjs): a comment, the
  // mistakes table and the whole text corrected. Students see it from fb.go (weekdays 17:00, as every correction); never a level or a mark.
  const fbShown = fb => !!(fb && fb.t && (!fb.go || Date.parse(fb.go) <= Date.now()));
  function fbHtml(fb, ca) {
    const rows = fb.rows || [];
    return '<h3>' + (ca ? '💬 El que et dic del vostre esborrany · Feedback on your draft' : '💬 Feedback on your draft') + '</h3>'
      + (ca && fb.ca ? '<p>' + esc(fb.ca) + '</p>' : '') + '<p>' + esc(fb.t) + '</p>'
      + (rows.length ? '<table class="gw-fbt"><tr><th>' + (ca ? 'Error · Mistake' : 'Mistake') + '</th><th>' + (ca ? 'Correcció · Correction' : 'Correction') + '</th><th>' + (ca ? 'Per què · Why' : 'Why') + '</th></tr>'
        + rows.map(r => '<tr><td class="gw-m">' + esc(r.m) + '</td><td class="gw-c">' + esc(r.c) + '</td><td>' + esc(r.y || '') + '</td></tr>').join('') + '</table>' : '')
      + (fb.corr ? '<details><summary>' + (ca ? '✅ El text corregit · The corrected text' : '✅ The corrected text') + '</summary><div class="gw-corr">' + esc(fb.corr) + '</div></details>' : '');
  }
  const CSS = '.gw-fb{margin-top:14px;background:#f3fbf6;border:1px solid #bfe3cd;border-radius:12px;padding:10px 14px}.gw-fb h3{margin:0 0 6px;font-size:1.02rem;color:#14532d}'
    + '.gw-fbt{border-collapse:collapse;width:100%;margin:8px 0;font-size:.92rem}.gw-fbt th,.gw-fbt td{border:1px solid #d5e8dc;padding:5px 8px;text-align:left;vertical-align:top;color:#172033}.gw-fbt th{background:#e5f4ea}'
    + '.gw-m{text-decoration:line-through;text-decoration-color:#b42318}.gw-c{font-weight:650;color:#14532d}.gw-corr{white-space:pre-wrap;line-height:1.6;padding:8px 0;color:#172033}'
    + '.gw-frame{background:#f6f9ff;border:1px solid #d6e3f5;border-radius:12px;padding:10px 14px;margin:10px 0}.gw-frame ol{margin:6px 0 0 18px;padding:0}.gw-frame li{margin:3px 0;color:#2b3a52}'
    + '.gw-who{margin:10px 0 6px;font-weight:700;color:#234777}.gw-who .gw-n{display:inline-block;background:#edf4ff;border:1px solid #d6e3f5;border-radius:999px;padding:2px 9px;margin:2px 4px 0 0;font-weight:650;font-size:.9rem;color:#234777}'
    + '.gw-box{width:100%;box-sizing:border-box;min-height:300px;padding:12px 14px;border:2px solid #9fc0ea;border-radius:12px;font:inherit;line-height:1.6;background:#fff;color:#172033;resize:vertical}'
    + '.gw-box:disabled{background:#f4f6fa;color:#4b5567}.gw-foot{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:6px;font-size:.9rem;color:#4b5567}'
    + '.gw-st.ok{color:#1d7a46}.gw-st.bad{color:#b42318;font-weight:700}'
    + '.gw-wrap{position:relative;background:#fff;border-radius:12px}html.el-lpnb .gw-wrap{background:transparent}.gw-wrap .gw-box{position:relative;z-index:1;display:block;overflow-y:auto;scrollbar-gutter:stable}'
    + '.gw-wrap .gw-box.gw-on,.gw-wrap .gw-box.gw-on:disabled{background-color:transparent!important}'   // !important: the course theme paints every step box white (lp-theme-*.css), which hid the colours in the normal page look (problem report, 4ESOB, 2 Dec)
    + '.gw-hl{position:absolute;left:0;top:0;right:0;bottom:0;margin:0;box-sizing:border-box;border-style:solid;border-color:transparent;white-space:pre-wrap;overflow-wrap:break-word;word-break:normal;overflow-y:auto;scrollbar-gutter:stable;color:transparent;pointer-events:none;user-select:none}'
    + '.gw-hl span{border-radius:3px;-webkit-box-decoration-break:clone;box-decoration-break:clone}'
    + '.gw-tg{font:inherit;font-size:.85rem;border:1px solid #c9d6e8;background:#fff;color:#234777;border-radius:999px;padding:2px 10px;cursor:pointer}'
    + '.gw-who .gw-n .gw-p{font-weight:600;color:#4b5567;margin-left:4px}.gw-prop{margin-top:4px;font-weight:600;font-size:.93rem;color:#234777}.gw-fair{margin-top:8px;display:grid;gap:6px}.gw-fair p{margin:0;padding:7px 11px;border-radius:10px;font-size:.93rem;color:#172033}'
    + '.gw-away{margin:4px 0 8px;display:grid;gap:6px}.gw-aw{padding:6px 10px;border-radius:10px;background:#f4f6fa;border:1px solid #dbe2ec;color:#172033}.gw-aw.on{background:#eef6ff;border-color:#a9c6f2}.gw-aw0{color:#4b5567}'
    + '.gw-no{margin-top:8px;padding:8px 12px;border-radius:10px;background:#fff4e5;border:1px solid #f0c98c;color:#5b3a00;font-weight:650}.gw-rule{color:#4b5567}'
    + '.gw-fair .up{background:#f0f8f2;border:1px solid #c6e5d0}.gw-fair .dn{background:#fff6ec;border:1px solid #f1d6b4}';
  function style() { if (document.getElementById('gw-css')) return; const s = document.createElement('style'); s.id = 'gw-css'; s.textContent = CSS; document.head.appendChild(s); }

  function bindPanel(p, X, min) {
    style();
    const id = p.id, box = document.getElementById(id + 'Text'), who = document.getElementById(id + 'Who'), wc = document.getElementById(id + 'Wc'), st = document.getElementById(id + 'St');
    if (!box) return;
    const ca = () => !!X.ca(), T = (c, e) => ca() ? c + ' · ' + e : e;
    // ⚖️ No word count target on screen (Roger, 3 Dec 2026: "dont tell them the minimum of words… only that they have to work proportionally"):
    // only the words so far; p.words / p.min stay internal (done, Beltran's feedback, fair-share lines).
    const count = () => { const n = words(box.value); wc.textContent = ca() ? n + ' paraules' : n + (n === 1 ? ' word' : ' words'); };
    const say = (t, k) => { st.textContent = t; st.className = 'gw-st' + (k ? ' ' + k : ''); };
    if (bindPanel.stop && bindPanel.stop[id]) { try { bindPanel.stop[id](); } catch (e) {} }
    (bindPanel.stop = bindPanel.stop || {})[id] = () => { alive = false; };
    let ref = null, base = '', baseV = 0, sending = false, queued = null, tIdle = null, tMax = null, me = null, readOnly = false, alive = true, retry = 0;
    // 🖍 own = who wrote each letter of the box (see rDec), prev = the box's text own matches; W = the doc's w; M / NM = members and first names
    let own = [], prev = '', W = [], M = [], NM = [], gName = '', raf = 0;
    // 💻 No laptop today (Roger, 2 Dec 2026: "if a student dosent have a laptop when working in group, members of the group should be able to say
    // that they don't have a laptop to work with so they can write in his name (obvisuly if the student is connected that dosent work)").
    // ON = when each member's box last said "I'm here" (on.<key>: on opening, with every save, every 4 min on screen), AW = the members marked
    // without a laptop (away.<key> = {by, at}); asE = the member I write for now. Letters I write for them: -10 - (their place in PX) until saved.
    let ON = {}, AW = {}, asE = null, lastBeat = 0; const PX = [];
    const kOf = e => String(e || '').replace(/[^a-z0-9]/gi, '_'), msOf = t => t && t.toMillis ? t.toMillis() : typeof t === 'number' ? t : 0;
    const online = e => Date.now() - msOf(ON[kOf(e)]) < HERE_MS;
    const pxCode = e => { let i = PX.indexOf(e); if (i < 0) { i = PX.length; PX.push(e); } return -10 - i; };
    const awEl = document.getElementById(id + 'Aw');
    const hl = document.getElementById(id + 'Hl'), tg = document.getElementById(id + 'Tg'), fairEl = document.getElementById(id + 'Fair');
    let hlOn = true; try { hlOn = localStorage.getItem('el_gw_hl') !== '0'; } catch (e) {}
    const emailOf = k => k === -2 ? (me && me.email) : k <= -10 ? PX[-10 - k] : W[k];
    const colOf = k => { if (!hlOn) return ''; const i = M.indexOf(emailOf(k)); return i >= 0 ? PAL[i % PAL.length] : ''; };
    function setBox(v, runs) { show(v); own = runs.length === box.value.length ? runs : new Array(box.value.length).fill(-1); prev = box.value; paint(); }
    function paint() { cancelAnimationFrame(raf); raf = requestAnimationFrame(paintNow); }
    function paintNow() {
      const text = box.value; if (own.length !== text.length) own = new Array(text.length).fill(-1);
      box.classList.toggle('gw-on', hlOn);
      if (hl) { hl.hidden = !hlOn;
        if (hlOn) { const c = getComputedStyle(box);   // the backdrop must wrap exactly like the box (the notebook look changes its font and padding)
          ['font', 'letterSpacing', 'wordSpacing', 'lineHeight', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'textIndent', 'tabSize'].forEach(k => { hl.style[k] = c[k]; });
          hl.innerHTML = shaded(text, own, colOf) + '\n '; hl.scrollTop = box.scrollTop; } }
      if (tg) { tg.hidden = M.length < 2; tg.textContent = hlOn ? (ca() ? '🖍 Colors: sí · on' : '🖍 Colours: on') : (ca() ? '🖍 Colors: no · off' : '🖍 Colours: off'); tg.setAttribute('aria-pressed', hlOn ? 'true' : 'false'); }
      if (!M.length) return;
      drawAway();
      const S = shares(text, own, emailOf, M), showP = M.length > 1 && S.tot > 0;
      who.innerHTML = '👥 ' + esc(gName || (ca() ? 'El teu grup' : 'Your group')) + ': ' + M.map((e, i) => '<span class="gw-n"' + (hlOn && M.length > 1 ? ' style="background:' + PAL[i % PAL.length] + ';border-color:' + PAL2[i % PAL2.length] + '"' : '') + '>' + esc(NM[i] || '?')
        + (showP ? '<span class="gw-p">' + S.pct[i] + ' %</span>' : '') + '</span>').join('')
        + (M.length > 1 ? ' <span class="tiny" style="font-weight:500;color:#4b5567">' + (ca() ? '(la part de cadascú · each one’s share)' : '(each one’s share of the writing)') + '</span>'
          + '<div class="gw-prop">⚖️ ' + (ca() ? 'Sou ' + M.length + ': cadascú escriu més o menys la mateixa part, un ' + Math.round(100 / M.length) + ' % del text. · ' : '')
          + 'There are ' + M.length + ' of you: each of you writes about the same share, ' + Math.round(100 / M.length) + ' % of the text.</div>' : '');
      const L = words(text) >= min ? fairLines(S, NM, ca()) : [];
      if (fairEl) { fairEl.hidden = !L.length; fairEl.innerHTML = L.map(x => '<p class="' + (x.up ? 'up' : 'dn') + '">' + esc(x.t) + '</p>').join(''); }
    }
    if (tg) tg.addEventListener('click', () => { hlOn = !hlOn; try { localStorage.setItem('el_gw_hl', hlOn ? '1' : '0'); } catch (e) {} paint(); });
    const done = () => { if (!readOnly && words(base) >= min && X.complete && !(X.state().done || {})[id]) X.complete(id); };
    function show(v) {   // put the group's text in the box, keeping the student's place in it
      if (box.value === v) return;
      const H = hunks(box.value, v), a = box.selectionStart, b = box.selectionEnd, foc = document.activeElement === box;
      box.value = v;
      if (foc) try { box.setSelectionRange(mapH(a, H), mapH(b, H)); } catch (e) {}   // the cursor stays where I was writing
      count();
    }
    function remote(text, v, r) {
      if (v <= baseV) return;
      if (sending) { if (!queued || v > queued.v) queued = { text, v, r }; return; }
      const local = box.value, merged = merge3(base, local, text), runs = mergeR(base, local, own, text, rDec(r, text.length));
      base = text; baseV = v; setBox(merged, runs);
      if (merged !== base) plan(); else say(T('✓ Desat', '✓ Saved'), 'ok');
      done();
    }
    function plan() {
      if (readOnly) return;
      clearTimeout(tIdle); tIdle = setTimeout(send, 1600);
      if (!tMax) tMax = setTimeout(send, 4000);
      say(T('✏️ Escrivint…', '✏️ Writing…'));
    }
    async function send() {
      clearTimeout(tIdle); clearTimeout(tMax); tIdle = tMax = null;
      if (!ref || readOnly || !alive) return;
      if (sending) { plan(); return; }
      const sent = box.value; if (sent === base) { say(T('✓ Desat', '✓ Saved'), 'ok'); return; }
      sending = true; const from = base, sentR = own.slice();
      try {
        const f = await fs();
        const res = await f.runTransaction(ref.firestore, async tx => {
          const s = await tx.get(ref); if (!s.exists()) throw new Error('gone');
          const d = s.data(), cur = d.text || '', v = (d.v || 0) + 1, w = d.w || [];
          const wl = w.slice(), wIdx = e => { let i = wl.indexOf(e); if (i < 0 && e && wl.length < 12) { i = wl.length; wl.push(e); } return i; };
          const wi = wIdx(me.email);
          const upd = { v, at: f.serverTimestamp(), by: me.first, ['on.' + kOf(me.email)]: f.serverTimestamp() };
          // the text and who wrote each letter, worked out together so they always match (-10…: written for a member with no laptop)
          const R = mergeR(from, sent, sentR, cur, rDec(d.r, cur.length)).map(k => k === -2 ? wi : k <= -10 ? wIdx(PX[-10 - k]) : k).slice(0, 4000);
          if (wl.length > w.length) upd.w = wl;
          upd.text = merge3(from, sent, cur).slice(0, 4000);
          const enc = rEnc(R); if (R.length === upd.text.length && enc.length <= 20000) upd.r = enc;
          tx.update(ref, upd);
          return { text: upd.text, v, R, w: wl };
        });
        const now = box.value;
        base = res.text; baseV = res.v; retry = 0; W = res.w; lastBeat = Date.now();
        setBox(now === sent ? res.text : merge3(sent, now, res.text), now === sent ? res.R : mergeR(sent, now, own, res.text, res.R));
        say(T('✓ Desat', '✓ Saved'), 'ok');
        try { localStorage.setItem('el_gw_' + ref.id, box.value); } catch (e) {}
        done();
      } catch (e) {
        retry++; say(T('⚠️ Encara no s’ha desat: comprova la connexió. Ho tornem a provar…', '⚠️ Not saved yet: check your connection. Trying again…'), 'bad');
        try { localStorage.setItem('el_gw_' + (ref && ref.id), box.value); } catch (x) {}
        setTimeout(() => { if (alive) send(); }, Math.min(20000, 3000 * retry));
      } finally {
        sending = false;
        const q = queued; queued = null; if (q) remote(q.text, q.v, q.r);
        if (box.value !== base && !tIdle) plan();
      }
    }
    // ✋ A teammate's words can't be deleted or typed over, only moved: cut (Ctrl+X) and paste (Ctrl+V) keeps who wrote them
    // (Roger, 2 Dec 2026: "when they work in group, they cant delate what others did, only cut and paste it"). -1 = not known: free.
    // letters I write for a teammate with no laptop are theirs, and I may change them while I write for them
    const mineK = k => k === -1 || k === -2 || k <= -10 || (!!me && W[k] === me.email) || (!!asE && W[k] === asE);
    let clip = null, tNo = null;
    const noEl = document.getElementById(id + 'No');
    function refuse() {
      if (!noEl) return; noEl.hidden = false;
      noEl.textContent = T('✋ Això ho ha escrit un company: no ho pots esborrar. Per moure-ho, retalla-ho (Ctrl+X) i enganxa-ho (Ctrl+V) on vagi; per canviar-ho, parla-ho amb qui ho ha escrit. · ', '')
        + '✋ A teammate wrote that: you can’t delete it. To move it, cut it (Ctrl+X) and paste it (Ctrl+V) where it goes; to change it, talk to the teammate who wrote it.';
      clearTimeout(tNo); tNo = setTimeout(() => { noEl.hidden = true; }, 7000);
    }
    const keep = () => { const s0 = box.selectionStart, s1 = box.selectionEnd; if (s1 > s0) { const cur = own.length === box.value.length ? own : new Array(box.value.length).fill(-1); clip = { t: box.value.slice(s0, s1), r: cur.slice(s0, s1) }; } };
    box.addEventListener('cut', keep); box.addEventListener('copy', keep); box.addEventListener('dragstart', keep);
    box.addEventListener('input', ev => {   // my letters: the changed stretch (placed where the cursor is when that fits) is mine
      const v = box.value, it = ev.inputType || ''; let o = diff(prev, v);
      const e = box.selectionEnd, q = e - o.i.length;
      if (o.d === 0 && o.i && q >= 0 && q !== o.p && v.slice(0, q) === prev.slice(0, q) && v.slice(e) === prev.slice(q)) o = { p: q, d: 0, i: v.slice(q, e) };
      else if (o.d && !o.i && e !== o.p && v === prev.slice(0, e) + prev.slice(e + o.d)) o = { p: e, d: o.d, i: '' };   // a letter deleted among the same letters: the one at the cursor
      const cur = own.length === prev.length ? own : new Array(prev.length).fill(-1);
      const moving = it === 'deleteByCut' || it === 'deleteByDrag';
      if (o.d && !moving && !readOnly && cur.slice(o.p, o.p + o.d).some(k => !mineK(k))) {   // a teammate's letters would go: put them back
        box.value = prev; try { box.setSelectionRange(o.p, o.p); } catch (x) {} refuse(); return;
      }
      const ins = (it === 'insertFromPaste' || it === 'insertFromDrop') && clip && clip.t === o.i ? clip.r : new Array(o.i.length).fill(asE ? pxCode(asE) : -2);
      own = put(cur, o, ins); prev = v;
      count(); plan(); paint(); });
    function drawAway() {
      if (!awEl) return;
      const others = me && !readOnly ? M.filter(e => e !== me.email) : [], nm = e => NM[M.indexOf(e)] || '?';
      if (asE && (!AW[kOf(asE)] || online(asE) || !M.includes(asE))) asE = null;   // they are here now (or moved): I write as myself again
      const away = others.filter(e => AW[kOf(e)]), can = others.filter(e => !AW[kOf(e)] && !online(e));
      awEl.hidden = !away.length && !can.length;
      awEl.innerHTML = away.map(e => '<div class="gw-aw' + (asE === e ? ' on' : '') + '">💻 ' + esc(ca() ? nm(e) + ' no té ordinador avui · has no laptop today' : nm(e) + ' has no laptop today')
          + (asE === e ? ' · <b>' + esc(ca() ? '✍️ Escrius en nom seu · You’re writing for ' + nm(e) : '✍️ You’re writing for ' + nm(e)) + '</b> <button type="button" class="gw-tg" data-aw="me">' + esc(ca() ? '↩ Torna a escriure com tu · Write as me' : '↩ Write as me') + '</button>'
            : ' <button type="button" class="gw-tg" data-aw="as" data-e="' + esc(e) + '">' + esc(ca() ? '✍️ Escriu en nom seu · Write for ' + nm(e) : '✍️ Write for ' + nm(e)) + '</button>')
          + ' <button type="button" class="gw-tg" data-aw="back" data-e="' + esc(e) + '" title="' + esc(ca() ? 'Ja té ordinador · They have a laptop now' : 'They have a laptop now') + '">✕</button></div>').join('')
        + (can.length ? '<div class="gw-aw0">' + can.map(e => '<button type="button" class="gw-tg" data-aw="mark" data-e="' + esc(e) + '">' + esc(ca() ? '💻 ' + nm(e) + ' no té ordinador · has no laptop' : '💻 ' + nm(e) + ' has no laptop') + '</button>').join(' ')
          + ' <span class="tiny">' + esc(ca() ? 'Si un company no té ordinador avui, podeu escriure en nom seu. No funciona si està connectat. · If a teammate has no laptop today, you can write for them. It doesn’t work while they are connected.' : 'If a teammate has no laptop today, you can write for them. It doesn’t work while they are connected.') + '</span></div>' : '');
    }
    async function setAway(e, on) {
      if (!ref || readOnly) return;
      try { const f = await fs(); await f.updateDoc(ref, { ['away.' + kOf(e)]: on ? { by: me.email, at: f.serverTimestamp() } : f.deleteField() }); }
      catch (x) { say(T('⚠️ No s’ha pogut desar: torna-ho a provar.', '⚠️ Not saved: try again.'), 'bad'); return; }
      if (on) { AW[kOf(e)] = { by: me.email }; asE = e; } else { delete AW[kOf(e)]; if (asE === e) asE = null; }
      paint(); box.focus();
    }
    if (awEl) awEl.addEventListener('click', ev => { const b = ev.target.closest('button[data-aw]'); if (!b) return; const a = b.dataset.aw, e = b.dataset.e;
      if (a === 'mark') { if (online(e)) { paint(); return; } setAway(e, true); }
      else if (a === 'back') setAway(e, false);
      else if (a === 'as') { if (!online(e)) { asE = e; paint(); box.focus(); } else paint(); }
      else if (a === 'me') { asE = null; paint(); box.focus(); } });
    // "I'm here": on opening (it also takes away my own 💻 mark), and every 4 minutes while the page is on screen with nothing saved meanwhile
    async function beat(clear) {
      if (!ref || readOnly || !me || !alive) return; lastBeat = Date.now();
      try { const f = await fs(), u = { ['on.' + kOf(me.email)]: f.serverTimestamp() }; if (clear) u['away.' + kOf(me.email)] = f.deleteField(); await f.updateDoc(ref, u); } catch (e) {}
    }
    setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - lastBeat > BEAT_MS) beat(); }, 30e3);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lastBeat > BEAT_MS) beat(); });
    box.addEventListener('scroll', () => { if (hl) hl.scrollTop = box.scrollTop; });
    if (window.ResizeObserver && hl) new ResizeObserver(() => paint()).observe(box);
    box.addEventListener('blur', () => { if (box.value !== base) send(); });
    window.addEventListener('pagehide', () => { if (box.value !== base) send(); });
    count();

    // the page draws before el-cloud.js (a module) is ready: wait for it
    let tries = 0;
    (function wait() { if (!alive) return; const C = window.ELCloud; if (C && C.onUser) return start(C);
      if (++tries > 150) { who.textContent = T('Inicia la sessió per escriure amb el teu grup.', 'Sign in to write with your group.'); return; } setTimeout(wait, 200); })();
    function showFb(fb) { const el = document.getElementById(p.id + 'Fb'); if (!el) return; const on = fbShown(fb); el.hidden = !on; if (on) el.innerHTML = fbHtml(fb, ca()); }
    function start(C) { C.onUser(async u => {
      if (!alive) return;
      if (!u) { who.textContent = T('Inicia la sessió per escriure amb el teu grup.', 'Sign in to write with your group.'); return; }
      const view = C.viewing, teacher = C.isTeacher && C.isTeacher(u) && !view;
      if (teacher) { who.innerHTML = esc('👁 ' + (ca() ? 'Ets el professor: els esborranys de tots els grups són al tauler, 👥 Students › 👫 Groups.' : 'You are the teacher: every group’s draft is on the dashboard, 👥 Students › 👫 Groups.')) + ' <a href="/English-lab/teacher.html">Open the dashboard ›</a>'; return; }
      const email = String((view ? view.email : u.email) || '').toLowerCase();
      readOnly = !!view;
      me = { email, first: String((view ? view.name : u.displayName) || email.split('.')[0] || '').split(/[ ,]/)[0].slice(0, 40) };
      try {
        const f = await fs(), db = C.db;
        const q = await f.getDocs(f.query(f.collection(db, 'groupDrafts'), f.where('members', 'array-contains', email)));
        const mine = q.docs.filter(d => d.data().act === p.act).sort((a, b) => ((b.data().made || 0) - (a.data().made || 0)))[0];
        if (!mine) { who.textContent = T('Encara no ets a cap grup per a aquesta activitat. Digues-ho al teu professor.', 'You aren’t in a group for this activity yet. Tell your teacher.'); return; }
        ref = mine.ref;
        const d = mine.data();
        M = d.members || []; NM = d.names || []; gName = d.name || ''; W = d.w || []; ON = d.on || {}; AW = d.away || {};
        if (!readOnly) { delete AW[kOf(email)]; beat(true); }
        base = d.text || ''; baseV = d.v || 0;
        let keep = ''; try { keep = localStorage.getItem('el_gw_' + ref.id) || ''; } catch (e) {}
        box.value = base; count(); setBox(base, rDec(d.r, base.length));
        if (!readOnly) { box.disabled = false; if (keep && keep !== base && base === '' ) { setBox(keep, new Array(keep.length).fill(-2)); plan(); } }
        else say(T('👁 Només lectura', '👁 Read only'));
        done(); showFb(d.fb);
        const stop = f.onSnapshot(ref, s => { if (!s.exists()) return; const x = s.data();
          if (x.members) { M = x.members; NM = x.names || []; gName = x.name || gName; } if ((x.w || []).length >= W.length) W = x.w || W;
          ON = x.on || {}; AW = x.away || {};
          remote(x.text || '', x.v || 0, x.r); showFb(x.fb); paint(); }, () => say(T('⚠️ Sense connexió amb el grup', '⚠️ Not connected to your group'), 'bad'));
        bindPanel.stop[p.id] = () => { alive = false; stop(); };
      } catch (e) { who.textContent = T('No s’ha pogut obrir l’esborrany del grup. Torna-ho a provar.', 'Your group’s draft could not be opened. Try again.') + ' (' + (e && e.code || e && e.message || e) + ')'; }
    }); }
  }

  /* ---- the teacher's 👥 Students › 👫 Groups (teacher.html place "wg") ---- */
  // the activities done in groups (a learning path panel of type groupDraft); act = the key of its boxes
  const ACTS = [{ act: 'ls2Party4ESO-letter', course: '4eso', title: '✍️ Our group letter draft', where: 'LS2 · Final product: Our celebration party', href: '4eso/seasons-and-celebrations/party-project.html' },
    { act: 'ls2Show2ESO-script', course: '2eso', title: '✍️ Our vlog script', where: 'LS2 · Final product: Our Free Time Live! show', href: '2eso/free-time-live/live-show-project.html' }];
  const RANK = { native: 5, daring: 4, safe: 3, insecure: 2, beginners: 1 }, LVN = { native: 'Pro', daring: 'Plus', safe: 'Core', insecure: 'Base', beginners: 'Starter' };
  const rank = l => RANK[l] || 2;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // by level, highest first, in a random order inside each level
  const byLevel = L => shuffle(L.slice()).sort((a, b) => rank(b.level) - rank(a.level));
  function makeGroups(L, size, how) {
    const k = Math.max(1, Math.ceil(L.length / Math.max(2, size))), G = Array.from({ length: k }, (_, i) => ({ name: 'Group ' + (i + 1), m: [] }));
    if (how === 'hand') return G;
    const S = byLevel(L);
    if (how === 'same') {   // neighbours by level, groups as even as possible (sizes differ by one at most)
      let at = 0; G.forEach((g, i) => { const n = Math.floor(L.length / k) + (i < L.length % k ? 1 : 0); g.m = S.slice(at, at + n).map(s => s.email); at += n; });
    } else {   // mixed: dealt in a snake, so every group gets one of the highest levels and one of the lowest
      S.forEach((s, i) => { const r = Math.floor(i / k), c = i % k; G[r % 2 ? k - 1 - c : c].m.push(s.email); });
    }
    return G;
  }
  const T = { g: null, studs: [], wg: null, drafts: {}, edit: null, msg: '', busy: false, loaded: null };
  const stuBy = e => T.studs.find(s => s.email === e);
  function teacher(root, grp, studs) {
    T.root = root; T.g = grp; T.studs = studs || [];
    if (T.loaded !== grp.id) { T.loaded = grp.id; T.wg = null; T.drafts = {}; T.edit = null; T.msg = ''; load(); }
    draw();
  }
  async function load() {
    const gid = T.g.id, C = window.ELCloud;
    if (!C || !C.db) { T.wg = { sets: {}, use: {} }; T.msg = 'Demo: nothing is read or saved.'; return draw(); }
    try {
      const f = await fs(), s = await f.getDoc(f.doc(C.db, 'workGroups', gid));
      if (T.g.id !== gid) return;
      T.wg = Object.assign({ sets: {}, use: {} }, s.exists() ? s.data() : {});
      await loadDrafts();
    } catch (e) { T.wg = T.wg || { sets: {}, use: {} }; T.msg = '⚠️ Could not read the groups: ' + (e && e.code || e && e.message || e); }
    draw();
  }
  async function loadDrafts() {
    const C = window.ELCloud, f = await fs(), gid = T.g.id;
    for (const a of ACTS.filter(a => a.course === T.g.course)) {
      const q = await f.getDocs(f.query(f.collection(C.db, 'groupDrafts'), f.where('act', '==', a.act), f.where('group', '==', gid)));
      T.drafts[a.act] = q.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((x, y) => x.n - y.n);
    }
  }
  async function saveWg() {
    const C = window.ELCloud; if (!C || !C.db) return;
    const f = await fs(); await f.setDoc(f.doc(C.db, 'workGroups', T.g.id), { sets: T.wg.sets, use: T.wg.use || {}, updated: Date.now() });
  }
  // use a set for an activity: one shared box per group, keeping every text already written
  async function useSet(act, sid) {
    const C = window.ELCloud, set = T.wg.sets[sid]; if (!set) return;
    const f = await fs(), b = f.writeBatch(C.db), gid = T.g.id, old = T.drafts[act] || [], now = Date.now();
    set.groups.forEach((g, i) => {
      const n = i + 1, ex = old.find(d => d.n === n), m = g.m.filter(Boolean);
      const d = { act, group: gid, n, name: g.name, members: m, names: m.map(e => (stuBy(e) || {}).first || e.split('.')[0]), set: sid, made: now };
      if (!ex) Object.assign(d, { text: '', v: 0, w: [], r: '' });
      b.set(f.doc(C.db, 'groupDrafts', docId(act, gid, n)), d, { merge: true });
    });
    old.filter(d => d.n > set.groups.length && (d.members || []).length).forEach(d => b.set(f.doc(C.db, 'groupDrafts', d.id), { members: [], names: [], made: now }, { merge: true }));
    await b.commit();
    T.wg.use = Object.assign({}, T.wg.use, { [act]: sid }); await saveWg(); await loadDrafts();
  }
  function lvTag(l) { return '<span class="route r-' + esc(l || 'none') + '">' + esc(LVN[l] || '–') + '</span>'; }
  function setCard(sid, s) {
    const ed = T.edit && T.edit.sid === sid, G = ed ? T.edit.groups : s.groups, inSet = new Set(G.flatMap(g => g.m));
    const free = T.studs.filter(x => !inSet.has(x.email));
    const opts = cur => G.map((g, i) => '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') + '<option value="-1"' + (cur < 0 ? ' selected' : '') + '>– no group</option>';
    const row = (e, gi) => { const x = stuBy(e); return '<li>' + (x ? esc(x.full) + ' ' + lvTag(x.level) : '<span class="muted">' + esc(e) + ' (not in this class now)</span>')
      + (ed ? ' <select data-gw="move" data-e="' + esc(e) + '" aria-label="Move to">' + opts(gi) + '</select>' : '') + '</li>'; };
    const how = { saved: '📋 made by you', mixed: '🎲 random, mixed levels', same: '🎯 random, same level', hand: '✋ made by hand' }[s.how] || '';
    const used = ACTS.filter(a => (T.wg.use || {})[a.act] === sid).map(a => a.title);
    return '<div class="box gw-set"><h3 style="margin:0 0 4px">' + (ed ? '<input data-gw="setname" value="' + esc(T.edit.name) + '" style="font:inherit;font-weight:800;width:min(360px,100%)">' : esc(s.name)) + '</h3>'
      + '<p class="muted" style="margin:0 0 8px">' + esc(how) + ' · ' + G.length + ' groups' + (used.length ? ' · used for ' + esc(used.join(', ')) : '') + '</p>'
      + '<div class="gw-grid">' + G.map((g, i) => '<div class="gw-g"><strong>' + (ed ? '<input data-gw="gname" data-i="' + i + '" value="' + esc(g.name) + '" style="font:inherit;font-weight:800;width:100%">' : esc(g.name)) + '</strong>'
        + '<ul>' + g.m.map(e => row(e, i)).join('') + '</ul></div>').join('') + '</div>'
      + (free.length ? '<p class="muted" style="margin:8px 0 2px">Not in a group: ' + free.map(x => esc(x.full) + (ed ? ' <select data-gw="move" data-e="' + esc(x.email) + '">' + opts(-1) + '</select>' : '')).join(' · ') + '</p>' : '')
      + '<div class="bar">' + (ed ? '<button data-gw="save">💾 Save the groups</button><button class="g" data-gw="addg">＋ A group</button><button class="g" data-gw="cancel">Cancel</button>'
        : '<button class="g" data-gw="edit" data-s="' + esc(sid) + '">✏️ Change the groups</button><button class="g" data-gw="del" data-s="' + esc(sid) + '">🗑 Remove this set</button>') + '</div></div>';
  }
  function actCard(a) {
    const sets = Object.entries(T.wg.sets || {}), use = (T.wg.use || {})[a.act], D = (T.drafts[a.act] || []).filter(d => (d.members || []).length);
    const sel = '<select data-gw="pick" data-a="' + esc(a.act) + '">' + (sets.length ? '' : '<option value="">Make a set of groups first</option>') + sets.map(([k, s]) => '<option value="' + esc(k) + '"' + (k === use ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select>';
    return '<div class="box"><h2 style="margin:0">' + esc(a.title) + '</h2><p class="muted" style="margin:2px 0 8px">' + esc(a.where) + ' · one shared box per group: everyone in the group writes in it at the same time</p>'
      + '<div class="bar">Groups: ' + sel + ' <button data-gw="use" data-a="' + esc(a.act) + '"' + (sets.length ? '' : ' disabled') + '>' + (use ? '🔄 Use these groups' : '✅ Use these groups') + '</button>'
      + (D.length ? ' <button class="g" data-gw="reload">🔄 Read the drafts again</button>' : '') + '</div>'
      + (D.length ? '<div class="gw-drafts">' + D.map(d => { const w = words(d.text), who = (d.w || []).map(e => (stuBy(e) || {}).first || e.split('.')[0]);
        // 🖍 who wrote what: each member's share (letters, not spaces, of the text as it is now) and the text shaded in their colours
        const tx = d.text || '', M = d.members || [], R = rDec(d.r, tx.length), em = k => (d.w || [])[k], S = shares(tx, R, em, M), nm = M.map((e, i) => (d.names || [])[i] || (stuBy(e) || {}).first || e.split('.')[0]);
        const fair = 100 / Math.max(1, M.length), mark = p => M.length < 2 ? '' : p > fair * 1.2 ? ' 🌟' : p < fair * 0.8 ? ' ⚠️' : '';
        const leg = S.tot ? M.map((e, i) => '<span class="gw-n" style="background:' + PAL[i % PAL.length] + ';border-color:' + PAL2[i % PAL2.length] + '">' + esc(nm[i]) + ' ' + S.pct[i] + ' %' + mark(S.pct[i]) + '</span>').join('') : '';
        return '<details class="gw-d"><summary><b>' + esc(d.name) + '</b> · ' + w + ' words · ' + (S.tot ? '✍️ ' + M.map((e, i) => esc(nm[i]) + ' ' + S.pct[i] + ' %' + mark(S.pct[i])).join(', ')
            : (d.names || []).map(esc).join(', ') + (who.length ? ' · ✍️ wrote in it: ' + who.map(esc).join(', ') : ' · <span class="muted">nobody has written yet</span>')) + '</summary>'
          + (leg ? '<div class="gw-who" style="margin:8px 0 0">' + leg + ' <span class="muted" style="font-weight:500">(share of the writing; fair = ' + Math.round(fair) + ' %, 🌟 above ' + Math.round(fair * 1.2) + ' %, ⚠️ below ' + Math.round(fair * 0.8) + ' %)</span></div>' : '')
          + (Object.keys(d.away || {}).length ? '<p class="muted" style="margin:6px 0 0">💻 No laptop today: ' + M.filter(e => (d.away || {})[e.replace(/[^a-z0-9]/gi, '_')]).map(e => esc(nm[M.indexOf(e)]) + ' (marked by ' + esc((stuBy((d.away || {})[e.replace(/[^a-z0-9]/gi, '_')].by) || {}).first || '?') + '; what teammates wrote for them counts as theirs)').join(', ') + '</p>' : '')
          + '<div class="gw-txt">' + (tx ? shaded(tx, R, k => { const i = M.indexOf(em(k)); return i >= 0 ? PAL[i % PAL.length] : ''; }) : '<span class="muted">Empty</span>') + '</div>'
          + (d.fb && d.fb.t ? '<div class="gw-fb">' + fbHtml(d.fb, false).replace('💬 Feedback on your draft', '💬 Beltran’s feedback' + (fbShown(d.fb) ? ' · 📨 sent' : ' · 🕗 students see it ' + (d.fb.go ? new Date(d.fb.go).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'soon'))) + '</div>'
            : words(d.text) >= 40 ? '<p class="muted">⏳ Beltran corrects it in the next weekday run (17:43): feedback only, no mark.</p>' : '')
          + '</details>'; }).join('') + '</div>'
        : use ? '<p class="muted">No group has a box yet: press ✅ Use these groups.</p>' : '<p class="muted">Not in groups yet: choose a set and press ✅ Use these groups. Students then see their group’s box on the activity.</p>') + '</div>';
  }
  function draw() {
    const r = T.root; if (!r || !document.body.contains(r)) return;
    style(); if (!document.getElementById('gw-tcss')) { const s = document.createElement('style'); s.id = 'gw-tcss'; s.textContent = '.gw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.gw-g{border:1px solid #dbe5f1;border-radius:12px;padding:10px 12px;background:#fbfdff}.gw-g ul{margin:6px 0 0;padding-left:18px}.gw-g li{margin:3px 0}.gw-g select{font:inherit;font-size:.85rem;max-width:130px}.gw-d{border:1px solid #dbe5f1;border-radius:10px;padding:8px 12px;margin:6px 0;background:#fff}.gw-d summary{cursor:pointer}.gw-txt{white-space:pre-wrap;margin-top:8px;line-height:1.6}.gw-txt span{border-radius:3px}.gw-new label{margin-right:12px}'; document.head.appendChild(s); }
    if (!T.wg) { r.innerHTML = '<div class="box"><p class="muted">Loading the groups…</p></div>'; return; }
    const acts = ACTS.filter(a => a.course === T.g.course), sets = Object.entries(T.wg.sets || {}).sort((a, b) => (b[1].made || 0) - (a[1].made || 0));
    const nw = T.edit && T.edit.sid === '' ? setCard('', { name: T.edit.name, how: T.edit.how, groups: T.edit.groups }) : '';
    r.innerHTML = (T.msg ? '<div class="box"><p>' + esc(T.msg) + '</p></div>' : '')
      + '<div class="box"><h2 style="margin:0">👫 Groups for activities</h2><p class="muted" style="margin:4px 0 0">Make the groups once and use them for any activity done in groups. Only you see this page; students see only their own group’s members (first names) on the activity.</p></div>'
      + (acts.length ? acts.map(actCard).join('') : '<div class="box"><p class="muted">No activity of this course is done in groups yet.</p></div>')
      + '<div class="box gw-new"><h2 style="margin:0 0 6px">＋ New set of groups</h2><div class="bar">'
      + '<label><input type="radio" name="gwhow" value="mixed" checked> 🎲 Random, mixed levels</label><label><input type="radio" name="gwhow" value="same"> 🎯 Random, same level</label><label><input type="radio" name="gwhow" value="hand"> ✋ Empty, I place them</label>'
      + '<label>Students per group <select data-gw="size">' + [2, 3, 4, 5, 6].map(n => '<option' + (n === 4 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>'
      + '<button data-gw="make"' + (T.edit ? ' disabled' : '') + '>Make the groups</button></div>'
      + '<p class="muted" style="margin:4px 0 0">Mixed levels: every group gets one of the highest levels and one of the lowest. Same level: students of the same level together. You can change any group before you save it. ' + T.studs.length + ' students in ' + esc(T.g.name || T.g.id) + '.</p></div>'
      + nw + sets.map(([k, s]) => setCard(k, s)).join('');
  }
  document.addEventListener('change', e => { const t = e.target.closest && e.target.closest('[data-gw]'); if (!t || !T.root || !T.root.contains(t)) return;
    const k = t.dataset.gw;
    if (k === 'move' && T.edit) { const em = t.dataset.e, to = +t.value; T.edit.groups.forEach(g => { g.m = g.m.filter(x => x !== em); }); if (to >= 0) T.edit.groups[to].m.push(em); draw(); }
    if (k === 'gname' && T.edit) T.edit.groups[+t.dataset.i].name = t.value.slice(0, 60);
    if (k === 'setname' && T.edit) T.edit.name = t.value.slice(0, 80);
  });
  document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button[data-gw]'); if (!t || !T.root || !T.root.contains(t) || T.busy) return;
    const k = t.dataset.gw;
    try {
      if (k === 'make') { const how = (T.root.querySelector('input[name=gwhow]:checked') || {}).value || 'mixed', size = +(T.root.querySelector('[data-gw=size]') || {}).value || 4;
        const d = new Date(), nm = { mixed: 'Mixed levels', same: 'Same level', hand: 'My groups' }[how] + ' · ' + d.getDate() + '/' + (d.getMonth() + 1);
        T.edit = { sid: '', name: nm, how, size, groups: makeGroups(T.studs, size, how) }; }
      else if (k === 'edit') { const s = T.wg.sets[t.dataset.s]; T.edit = { sid: t.dataset.s, name: s.name, how: s.how, size: s.size, groups: JSON.parse(JSON.stringify(s.groups)) }; }
      else if (k === 'cancel') T.edit = null;
      else if (k === 'addg' && T.edit) T.edit.groups.push({ name: 'Group ' + (T.edit.groups.length + 1), m: [] });
      else if (k === 'save' && T.edit) {
        const nmEl = T.root.querySelector('[data-gw=setname]'); if (nmEl) T.edit.name = nmEl.value.slice(0, 80) || T.edit.name;
        T.root.querySelectorAll('[data-gw=gname]').forEach(x => { T.edit.groups[+x.dataset.i].name = x.value.slice(0, 60) || T.edit.groups[+x.dataset.i].name; });
        const sid = T.edit.sid || 's' + Date.now().toString(36), groups = T.edit.groups.filter(g => g.m.length);
        T.busy = true; T.wg.sets = Object.assign({}, T.wg.sets, { [sid]: { name: T.edit.name, how: T.edit.how, size: T.edit.size || 4, made: (T.wg.sets[sid] || {}).made || Date.now(), groups } });
        await saveWg(); T.edit = null;
        const used = ACTS.filter(a => (T.wg.use || {})[a.act] === sid);
        for (const a of used) await useSet(a.act, sid);   // a set already in use: its boxes follow the change (texts kept)
        T.msg = '✓ Saved.' + (used.length ? ' The activity’s boxes follow the new groups; every text written is kept.' : ''); }
      else if (k === 'del') { const sid = t.dataset.s; if (!confirm('Remove the set “' + T.wg.sets[sid].name + '”? The drafts already written are kept.')) return;
        const S = Object.assign({}, T.wg.sets); delete S[sid]; T.wg.sets = S; Object.keys(T.wg.use || {}).forEach(a => { if (T.wg.use[a] === sid) delete T.wg.use[a]; }); T.busy = true; await saveWg(); T.msg = '✓ Removed.'; }
      else if (k === 'use') { const a = t.dataset.a, sid = (T.root.querySelector('[data-gw=pick][data-a="' + a + '"]') || {}).value; if (!sid) return;
        T.busy = true; T.msg = 'Saving…'; draw(); await useSet(a, sid); T.msg = '✓ Done: each group of “' + T.wg.sets[sid].name + '” has its shared box. Students see it on the activity (a page already open: reload).'; }
      else if (k === 'reload') { T.busy = true; await loadDrafts(); T.msg = ''; }
    } catch (x) { T.msg = '⚠️ Not saved: ' + (x && x.code || x && x.message || x); }
    finally { T.busy = false; }
    draw();
  });

  window.ELGroupWork = { panel, teacher, makeGroups, merge3, diff, ACTS };
})();
