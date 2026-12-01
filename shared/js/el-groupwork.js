/* 👫 Group work: one shared writing box per group (Roger, 1 Dec 2026: "students will be able to write a draft (as always without being able
   to copy etc...) the idea is that all the members of the group will be able to edit that box"; "even though you do this this time is like that
   a activity can be done in groups (the groups can be selected from a place where the teachers do them, or you can do random groups matching the
   same level or mixing levels so that the groups are heterogeneous"). Rule in docs/REQUIREMENTS.md § 5 (👫 Group work), technical notes in AGENTS.md.

   Data (rules in firestore.rules):
   - workGroups/{class group} = {sets: {id: {name, how: "saved"|"mixed"|"same"|"hand", size, made, groups: [{name, m: [email]}]}}, use: {act: set id}}:
     the teacher's group sets for that class (👥 Students › 👫 Groups on the dashboard). Teacher only.
   - groupDrafts/{act}__{class group}__{n} = {act, group, n, name, members: [email], names: [first names], text, v, at, by, w: [emails who wrote]}:
     one shared box per group of an activity, written by the dashboard when a set is used for the activity (the text is never wiped: a group that
     changes keeps its draft, a group that is gone keeps its text with members []). A student reads and edits only the box of their own group.
   Student side: a learning path panel {type: "groupDraft", act, words, frame} (ls2-engine.js R.groupDraft calls ELGroupWork.panel). Everyone in
   the group edits the same text at the same time: each change is merged into the latest text in a transaction (a 3-way merge of one changed
   stretch, so two students typing in different parts never lose each other's words) and comes back to the others live. Writes: one about every
   2 to 4 seconds while someone types (never per key), so the reads stay low. The box is an ordinary writing box of the page: el-nocopy.js blocks
   pasting from outside and el-typing.js refuses dictation and swipe typing, as in every writing box. */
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
  const merge3 = (base, mine, theirs) => mine === base ? theirs : theirs === base ? mine : apply(theirs, transform(diff(base, mine), diff(base, theirs)));
  const mapPos = (x, o) => x <= o.p ? x : x >= o.p + o.d ? x + o.i.length - o.d : o.p + o.i.length;

  /* ---- the student's panel ---- */
  function panel(p, X) {
    const id = p.id, ca = () => !!X.ca(), T = (c, e) => ca() ? c + ' · ' + e : e;
    const min = p.min || 40;   // words for the step to count as done
    const frame = typeof p.frame === 'function' ? p.frame(X.level()) : p.frame || [];
    const html = '<div class="section-card gw" id="' + id + 'Gw">'
      + (p.html ? '<div class="gw-task">' + (typeof p.html === 'function' ? p.html(X.level()) : X.tx(p.html)) + '</div>' : '')
      + (frame.length ? '<div class="gw-frame"><strong>' + (ca() ? '🧩 Les parts de la carta' : '🧩 The parts of your letter') + '</strong><ol>' + frame.map(f => '<li>✏️ ' + X.tx(f) + '</li>').join('') + '</ol></div>' : '')
      + '<div class="gw-who" id="' + id + 'Who">' + T('Carregant el teu grup…', 'Loading your group…') + '</div>'
      + '<textarea class="gw-box" id="' + id + 'Text" data-f="gw" rows="14" maxlength="4000" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" disabled'
      + ' aria-label="' + esc(ca() ? 'L’esborrany del grup' : 'Our group draft') + '"></textarea>'
      + '<div class="gw-foot"><span id="' + id + 'Wc"></span><span id="' + id + 'St" class="gw-st"></span></div>'
      + '<p class="tiny">' + T('Tots els del grup escriviu en aquesta mateixa caixa, cadascú des del seu ordinador: el que escriu un company us apareix a tots.', 'Everyone in your group writes in this same box, each on their own laptop: what a teammate writes appears for all of you.') + '</p>'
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
    + '.gw-st.ok{color:#1d7a46}.gw-st.bad{color:#b42318;font-weight:700}';
  function style() { if (document.getElementById('gw-css')) return; const s = document.createElement('style'); s.id = 'gw-css'; s.textContent = CSS; document.head.appendChild(s); }

  function bindPanel(p, X, min) {
    style();
    const id = p.id, box = document.getElementById(id + 'Text'), who = document.getElementById(id + 'Who'), wc = document.getElementById(id + 'Wc'), st = document.getElementById(id + 'St');
    if (!box) return;
    const ca = () => !!X.ca(), T = (c, e) => ca() ? c + ' · ' + e : e;
    const count = () => { const n = words(box.value), lo = p.words ? p.words[0] : 0, hi = p.words ? p.words[1] : 0; wc.textContent = (ca() ? n + ' paraules' : n + (n === 1 ? ' word' : ' words')) + (hi ? ' (' + lo + '–' + hi + ')' : ''); };
    const say = (t, k) => { st.textContent = t; st.className = 'gw-st' + (k ? ' ' + k : ''); };
    if (bindPanel.stop && bindPanel.stop[id]) { try { bindPanel.stop[id](); } catch (e) {} }
    (bindPanel.stop = bindPanel.stop || {})[id] = () => { alive = false; };
    let ref = null, base = '', baseV = 0, sending = false, queued = null, tIdle = null, tMax = null, me = null, readOnly = false, alive = true, retry = 0;
    const done = () => { if (!readOnly && words(base) >= min && X.complete && !(X.state().done || {})[id]) X.complete(id); };
    function show(v) {   // put the group's text in the box, keeping the student's place in it
      if (box.value === v) return;
      const op = diff(box.value, v), a = box.selectionStart, b = box.selectionEnd, foc = document.activeElement === box;
      box.value = v;
      if (foc) try { box.setSelectionRange(mapPos(a, op), mapPos(b, op)); } catch (e) {}
      count();
    }
    function remote(text, v) {
      if (v <= baseV) return;
      if (sending) { if (!queued || v > queued.v) queued = { text, v }; return; }
      const local = box.value, merged = merge3(base, local, text);
      base = text; baseV = v; show(merged);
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
      sending = true; const from = base;
      try {
        const f = await fs();
        const res = await f.runTransaction(ref.firestore, async tx => {
          const s = await tx.get(ref); if (!s.exists()) throw new Error('gone');
          const d = s.data(), cur = d.text || '', v = (d.v || 0) + 1, text = merge3(from, sent, cur).slice(0, 4000), w = d.w || [];
          const upd = { text, v, at: f.serverTimestamp(), by: me.first };
          if (!w.includes(me.email) && w.length < 12) upd.w = w.concat(me.email);
          tx.update(ref, upd);
          return { text, v };
        });
        const now = box.value;
        base = res.text; baseV = res.v; retry = 0;
        show(now === sent ? res.text : merge3(sent, now, res.text));
        say(T('✓ Desat', '✓ Saved'), 'ok');
        try { localStorage.setItem('el_gw_' + ref.id, box.value); } catch (e) {}
        done();
      } catch (e) {
        retry++; say(T('⚠️ Encara no s’ha desat: comprova la connexió. Ho tornem a provar…', '⚠️ Not saved yet: check your connection. Trying again…'), 'bad');
        try { localStorage.setItem('el_gw_' + (ref && ref.id), box.value); } catch (x) {}
        setTimeout(() => { if (alive) send(); }, Math.min(20000, 3000 * retry));
      } finally {
        sending = false;
        const q = queued; queued = null; if (q) remote(q.text, q.v);
        if (box.value !== base && !tIdle) plan();
      }
    }
    box.addEventListener('input', () => { count(); plan(); });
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
        const d = mine.data(), names = (d.names || []);
        who.innerHTML = '👥 ' + esc(d.name || (ca() ? 'El teu grup' : 'Your group')) + ': ' + names.map(n => '<span class="gw-n">' + esc(n) + '</span>').join('');
        base = d.text || ''; baseV = d.v || 0;
        let keep = ''; try { keep = localStorage.getItem('el_gw_' + ref.id) || ''; } catch (e) {}
        box.value = base; count();
        if (!readOnly) { box.disabled = false; if (keep && keep !== base && base === '' ) { box.value = keep; plan(); } }
        else say(T('👁 Només lectura', '👁 Read only'));
        done(); showFb(d.fb);
        const stop = f.onSnapshot(ref, s => { if (!s.exists()) return; const x = s.data(); remote(x.text || '', x.v || 0); showFb(x.fb);
          if (x.names) who.innerHTML = '👥 ' + esc(x.name || '') + ': ' + x.names.map(n => '<span class="gw-n">' + esc(n) + '</span>').join(''); }, () => say(T('⚠️ Sense connexió amb el grup', '⚠️ Not connected to your group'), 'bad'));
        bindPanel.stop[p.id] = () => { alive = false; stop(); };
      } catch (e) { who.textContent = T('No s’ha pogut obrir l’esborrany del grup. Torna-ho a provar.', 'Your group’s draft could not be opened. Try again.') + ' (' + (e && e.code || e && e.message || e) + ')'; }
    }); }
  }

  /* ---- the teacher's 👥 Students › 👫 Groups (teacher.html place "wg") ---- */
  // the activities done in groups (a learning path panel of type groupDraft); act = the key of its boxes
  const ACTS = [{ act: 'ls2Party4ESO-letter', course: '4eso', title: '✍️ Our group letter draft', where: 'LS2 · Final product: Our celebration party', href: '4eso/seasons-and-celebrations/party-project.html' }];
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
      if (!ex) Object.assign(d, { text: '', v: 0, w: [] });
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
        return '<details class="gw-d"><summary><b>' + esc(d.name) + '</b> · ' + w + ' words · ' + (d.names || []).map(esc).join(', ') + (who.length ? ' · ✍️ wrote in it: ' + who.map(esc).join(', ') : ' · <span class="muted">nobody has written yet</span>') + '</summary>'
          + '<div class="gw-txt">' + (d.text ? esc(d.text) : '<span class="muted">Empty</span>') + '</div>'
          + (d.fb && d.fb.t ? '<div class="gw-fb">' + fbHtml(d.fb, false).replace('💬 Feedback on your draft', '💬 Beltran’s feedback' + (fbShown(d.fb) ? ' · 📨 sent' : ' · 🕗 students see it ' + (d.fb.go ? new Date(d.fb.go).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'soon'))) + '</div>'
            : words(d.text) >= 40 ? '<p class="muted">⏳ Beltran corrects it in the next weekday run (17:43): feedback only, no mark.</p>' : '')
          + '</details>'; }).join('') + '</div>'
        : use ? '<p class="muted">No group has a box yet: press ✅ Use these groups.</p>' : '<p class="muted">Not in groups yet: choose a set and press ✅ Use these groups. Students then see their group’s box on the activity.</p>') + '</div>';
  }
  function draw() {
    const r = T.root; if (!r || !document.body.contains(r)) return;
    style(); if (!document.getElementById('gw-tcss')) { const s = document.createElement('style'); s.id = 'gw-tcss'; s.textContent = '.gw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.gw-g{border:1px solid #dbe5f1;border-radius:12px;padding:10px 12px;background:#fbfdff}.gw-g ul{margin:6px 0 0;padding-left:18px}.gw-g li{margin:3px 0}.gw-g select{font:inherit;font-size:.85rem;max-width:130px}.gw-d{border:1px solid #dbe5f1;border-radius:10px;padding:8px 12px;margin:6px 0;background:#fff}.gw-d summary{cursor:pointer}.gw-txt{white-space:pre-wrap;margin-top:8px;line-height:1.6}.gw-new label{margin-right:12px}'; document.head.appendChild(s); }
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
