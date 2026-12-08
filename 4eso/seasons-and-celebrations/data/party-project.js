/* LS2 · Final product (short version): Our celebration party (Roger, 30 Nov 2026: "I only have 3-4 days to do the final project with my
   students, They need to organize an event a learn how to write a formal letter"; "Now I want a Section with the project (a new one, don't change
   the current one) … add only the first day (they will only see their self assessment)"). Six mixed-level groups per class, one celebration each;
   the group work is on paper, in a group dossier the teacher keeps (project files fp-short-4eso-ls2/). The teacher explains each day with the deck
   lab/project/4eso-party-project.html (📽 Presentations). On the site each student only fills in their own reflection on the group work, one tab
   per day. Built one day at a time. */
(function () {
  window.LP = {
    key: 'ls2Party4ESO', n: 7, title: 'Our celebration party',
    panels: [
      { id: 'day1', type: 'step', tab: { ca: 'Dia 1 · Com ha treballat el grup?', en: 'Day 1 · Our group work' }, title: { ca: 'Dia 1 · Com ha treballat el meu grup?', en: 'Day 1 · How did my group work?' },
        intro: { ca: 'Avui el vostre grup ha llegit la seva celebració i n’ha planificat la festa al dossier del grup. Ara pensa tu sol com ha anat cada pas.', en: 'Today your group read about its celebration and planned a party for it in your group dossier. Now think on your own about how each step went.' },
        html: level => level === 'beginners'
          ? '<p><strong>El projecte en 4 classes:</strong> 1 · Planifiquem la festa en grup (avui) → 2 · Aprenem a escriure una carta formal → 3 · Escrivim la carta (cada alumne la seva) → 4 · Presentem el pla en 2 minuts i entreguem la carta.</p><p>Avui: 📖 1 Llegim la celebració junts → 🗣 2 La reunió → 📝 3 El pla → 🎨 4 El cartell. Respon les preguntes en anglès; fes servir la pauta de cada caixa.</p>'
          : '<p><strong>Our project in 4 classes:</strong> 1 · Plan the party in groups (today) → 2 · Learn how to write a formal letter → 3 · Write your own letter about the party → 4 · Present your plan in 2 minutes and hand in your letter.</p><p>Today: 📖 1 Read the celebration together → 🗣 2 The meeting → 📝 3 The plan → 🎨 4 The poster. Answer in English; the frames in the boxes can help you.</p>',
        fields: [
          { id: 'job', label: { ca: '🧭 La meva feina al grup (líder, secretari/ària, controlador/a del temps, revisor/a d’anglès o dissenyador/a)', en: '🧭 My group job (leader, secretary, timekeeper, English checker or designer)' }, ph: 'I’m the ___. I ___.', rows: 1 },
          { id: 'read', label: { ca: '📖 Pas 1 · Llegir junts: una cosa que he après de la nostra celebració', en: '📖 Step 1 · Reading together: one thing I learned about our celebration' }, ph: 'Our celebration is ___. I learned that ___.', rows: 2 },
          { id: 'meet', label: { ca: '🗣 Pas 2 · La reunió: la idea que he proposat (i si l’hem triat)', en: '🗣 Step 2 · The meeting: the idea I suggested (and if we chose it)' }, ph: 'I suggested ___. We chose it / We didn’t choose it because ___.', rows: 2 },
          { id: 'plan', label: { ca: '📝 Pas 3 · El pla: què he fet jo i quina feina tinc per a la festa', en: '📝 Step 3 · The plan: what I did, and my job for the party' }, ph: 'I wrote ___. On the day, I’m going to ___.', rows: 2 },
          { id: 'poster', label: { ca: '🎨 Pas 4 · El cartell: què hi he afegit jo (si no hi heu arribat, deixa-ho en blanc)', en: '🎨 Step 4 · The poster: what I added to it (if you didn’t get to it, leave it empty)' }, ph: 'I drew ___. I wrote ___.', rows: 2, optional: true },
          { id: 'better', label: { ca: '🤝 El grup: què ha anat bé i què farem millor la propera classe', en: '🤝 Our group: what went well, and what we will do better next class' }, ph: '___ went well. Next class, we’re going to ___.', rows: 2 }
        ],
        rate: {
          beginners: ['He fet la meva feina del grup', 'He llegit en veu alta i he entès la nostra celebració', 'He donat idees en anglès a la reunió', 'He ajudat a escriure el pla', 'He escoltat els meus companys'],
          insecure: ['I did my group job', 'I read aloud and understood our celebration', 'I gave ideas in English in the meeting', 'I helped to write the plan', 'I listened to my teammates'],
          safe: ['I did my group job', 'I read aloud and understood our celebration', 'I gave ideas in English in the meeting', 'I helped to write the plan', 'I listened to my teammates']
        } },
      /* Day 2 · the formal letter (Roger, 1 Dec 2026): in class each group puts the model letter together from 8 paper strips and matches a card to
         each part (party-letter-puzzle.html, data in data/party-letter.js). Here: a summary of what they did (the letter with its parts and cards)
         and one activity to do together in the group (each student ticks the answers the group agrees on, on their own Chromebook). */
      { id: 'letter', type: 'info', tab: { ca: 'Dia 2 · La carta formal', en: 'Day 2 · The formal letter' }, title: { ca: 'Dia 2 · La carta formal: què hem fet', en: 'Day 2 · The formal letter: what we did' },
        html: level => {
          const L = window.EL_PARTY_LETTER; if (!L) return '';
          const ca = level === 'beginners', t = o => ca ? o.ca : o.en, C = L.colours;
          const intro = ca
            ? '<p>Avui el vostre grup ha <b>muntat una carta formal</b> a la directora, Ms Puig, a partir de 8 tires de paper, i ha posat al costat de cada part la seva targeta: 🧱 <b>estructura</b> (què fa la part), 🧩 <b>gramàtica</b> i 🔤 <b>vocabulari</b>. Aquí tens la carta ordenada. Demà escriuràs la teva sobre la festa del teu grup.</p>'
            : '<p>Today your group <b>put a formal letter together</b> to the head teacher, Ms Puig, from 8 paper strips, and matched each part with its card: 🧱 <b>structure</b> (what the part does), 🧩 <b>grammar</b> and 🔤 <b>vocabulary</b>. Here is the letter in order. Next class you write your own letter about your group’s party.</p>';
          const parts = L.parts.map((p, i) => { const c = C[p.colour];
            return '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0;align-items:stretch">' +
              '<div style="flex:1 1 300px;min-width:0;border-left:6px solid ' + c[0] + ';background:#fff;border-radius:10px;padding:10px 14px;font-family:Georgia,serif;font-size:1.05em;line-height:1.55' + (p.right ? ';text-align:right' : '') + '">' + p.text + '</div>' +
              '<div style="flex:1 1 300px;min-width:0;border:2px solid ' + c[0] + ';background:' + c[1] + ';border-radius:12px;padding:8px 12px;font-size:.93em">' +
                '<div style="font-weight:800;color:' + c[2] + ';margin-bottom:3px">' + (i + 1) + ' · ' + t(p.name) + '</div>' +
                '<div>🧱 ' + t(p.structure) + '</div><div>🧩 ' + t(p.grammar) + '</div><div>🔤 ' + t(p.vocab) + '</div></div></div>'; }).join('');
          const formal = '<div style="margin:14px 0;padding:10px 14px;border-radius:12px;background:#fef2f2;border:1px solid #fca5a5"><div style="font-weight:800;color:#b91c1c;margin-bottom:4px">🎩 ' + (ca ? 'Formal, no informal' : 'Formal, not informal') + '</div>' +
            L.formal.map(([bad, good]) => '<div style="margin:3px 0"><span style="color:#b91c1c;font-weight:700">✗ <del>' + bad + '</del></span> → <span style="color:#15803d;font-weight:700">✓ ' + good + '</span></div>').join('') +
            '<div style="margin-top:6px;color:#475569">' + (ca ? 'Sense contraccions (I’m → I am) i sense paraules col·loquials (gonna, wanna, cool, guys).' : 'No contractions (I’m → I am) and no slang (gonna, wanna, cool, guys).') + '</div></div>';
          const next = '<div style="margin:10px 0;padding:8px 12px;border-radius:12px;background:#fffbeb;border:1px solid #fcd34d">💡 ' +
            (ca ? '<b>Ara, en grup:</b> obriu la pestanya següent, <b>Dia 2 · Fes-la formal</b>. Decidiu cada resposta junts i cadascú la marca al seu ordinador.' : '<b>Now, in your group:</b> open the next tab, <b>Day 2 · Make it formal</b>. Decide each answer together, then each of you ticks it on your own Chromebook.') + '</div>';
          return intro + parts + formal + next;
        } },
      { id: 'formal', type: 'typed', tab: { ca: 'Dia 2 · Fes-la formal', en: 'Day 2 · Make it formal' }, title: { ca: 'Dia 2 · En grup: fes-la formal', en: 'Day 2 · In your group: make it formal' }, pill: { ca: 'En grup', en: 'In your group' },
        intro: { ca: 'Una altra carta a la direcció: una fira del llibre per Sant Jordi. Llegiu cada frase en grup, decidiu la resposta junts i cadascú la marca al seu ordinador.', en: 'Another letter to the head teacher: a book fair for Sant Jordi. Read each sentence in your group, decide the answer together, then each of you ticks it on your own Chromebook.' },
        req: 4,
        parts: [
          { id: 'part', title: { ca: '🧱 Estructura: quina part de la carta és?', en: '🧱 Structure: which part of the letter is it?' } },
          { id: 'gram', title: { ca: '🧩 Gramàtica: quina forma va aquí?', en: '🧩 Grammar: which form goes here?' } },
          { id: 'reg', title: { ca: '🔤 Vocabulari: quina és la versió formal?', en: '🔤 Vocabulary: which is the formal version?' } }
        ],
        items: [
          { p: 'part', q: '“Dear Mr Roca,”', a: ['Greeting'], opts: ['Greeting', 'Why I am writing', 'Goodbye and your name'], ca: 'Dear + nom = la salutació.', en: 'Dear + name = the greeting.' },
          { p: 'part', q: '“I am writing to ask for permission to organise a book fair for Sant Jordi.”', a: ['Why I am writing'], opts: ['Why I am writing', 'The plan', 'What we ask for'], ca: 'I am writing to… = per què escrius (la primera frase).', en: 'I am writing to… = why you are writing (the first sentence).' },
          { p: 'part', q: '“The fair is going to be on 23 April in the playground. It opens at 10 am.”', a: ['The plan'], opts: ['The plan', 'Greeting', 'What we ask for'], ca: 'El dia, el lloc i l’horari = el pla.', en: 'The day, the place and the timetable = the plan.' },
          { p: 'part', q: '“Could you lend us six tables, please?”', a: ['What we ask for'], opts: ['What we ask for', 'The plan', 'Thanks'], ca: 'Could you…, please? = el que demanem.', en: 'Could you…, please? = what we ask for.' },
          { p: 'gram', q: 'The fair ___ at 10 am. (It’s the timetable.)', a: ['opens'], opts: ['opens', 'is going to opening', 'would open'], ca: 'Horari → Present Simple: it opens.', en: 'Timetable → Present Simple: it opens.' },
          { p: 'gram', q: 'We ___ sell books and roses. (It’s our plan.)', a: ['are going to'], opts: ['are going to', 'could', 'are going'], ca: 'Pla → are going to + verb.', en: 'Plan → are going to + verb.' },
          { p: 'gram', q: '___ a poetry corner and live music.', a: ['There will be'], opts: ['There will be', 'It will be', 'There will'], ca: 'Hi haurà → There will be + nom.', en: 'There will be + noun.' },
          { p: 'gram', q: 'I ___ to your reply.', a: ['look forward'], opts: ['look forward', 'wait forward', 'look forwards'], ca: 'I look forward to your reply = espero la seva resposta.', en: 'I look forward to + noun.' },
          { p: 'reg', q: '“Hi Mr Roca!”', a: ['Dear Mr Roca,'], opts: ['Dear Mr Roca,', 'Hello Mr Roca!', 'Hey Roca,'], ca: 'En una carta formal: Dear + Mr / Ms + cognom.', en: 'In a formal letter: Dear + Mr / Ms + surname.' },
          { p: 'reg', q: '“We wanna sell roses.”', a: ['We would like to sell roses.'], opts: ['We would like to sell roses.', 'We want sell roses.', 'We gonna sell roses.'], ca: 'wanna → would like to.', en: 'wanna → would like to.' },
          { p: 'reg', q: '“Thanks a lot! Write back!”', a: ['Thank you for your time.'], opts: ['Thank you for your time.', 'Thanks a lot, bye!', 'Cheers for reading!'], ca: 'Formal: Thank you for your time.', en: 'Formal: Thank you for your time.' },
          { p: 'reg', q: '“See ya, Pau”', a: ['Yours sincerely, Pau Exemple'], opts: ['Yours sincerely, Pau Exemple', 'Bye bye, Pau', 'Love, Pau'], ca: 'Yours sincerely, + nom i cognom.', en: 'Yours sincerely, + full name.' }
        ] },
      /* 👫 The group's letter draft (Roger, 1 Dec 2026: "students will be able to write a draft, (as always without being able to copy etc...)
         the idea is that all the members of the group will be able to edit that box"): one shared box per group (shared/js/el-groupwork.js),
         the groups chosen on the dashboard (👥 Students › 👫 Groups). Not marked; done for every member once the draft has 40 words. */
      { id: 'letterDraft', type: 'groupDraft', act: 'ls2Party4ESO-letter', words: [80, 150], min: 40,
        tab: { ca: '✍️ L’esborrany de la carta del grup', en: '✍️ Our group letter draft' }, title: { ca: '✍️ L’esborrany de la carta del nostre grup', en: '✍️ Our group’s letter draft' },
        intro: { ca: 'Tot el grup escriu junt l’esborrany d’una carta formal a la directora, Ms Puig: li demaneu permís per celebrar la vostra festa a l’escola i li expliqueu el que heu planificat.', en: 'Your whole group writes one draft together: a formal letter to the head teacher, Ms Puig, asking for permission to hold your celebration at school and explaining what you have planned.' },
        html: level => level === 'beginners'
          ? '<p><strong>Com ho fem:</strong> el 🧭 líder reparteix les parts; cadascú escriu la seva part a la caixa des del seu ordinador; el 🇬🇧 revisor d’anglès ho llegeix tot al final. Feu servir el pla del vostre dossier. Escriviu en anglès. ⚖️ Treballeu de manera proporcional: cadascú escriu més o menys la mateixa part de la carta.</p>'
          : '<p><strong>How we do it:</strong> the 🧭 leader shares out the parts; each of you writes your part in the box on your own laptop; the 🇬🇧 English checker reads it all at the end. Use the plan in your group dossier. ⚖️ Work in proportion: each of you writes about the same share of the letter.</p>'
            + (level === 'daring' || level === 'native' ? '<p>Plus and Pro: use at least three future forms (going to, will, Present Simple for the timetable) and one polite request with <em>Could you…?</em> or <em>Would it be possible…?</em></p>' : ''),
        frame: level => level === 'beginners'
          ? ['Salutació: <em>Dear Ms Puig,</em>', 'Per què escrivim: <em>We are writing to propose a ___ party.</em>', 'El pla: <em>The party is going to be on ___. It starts at ___. There will be ___.</em>', 'Què demanem: <em>We would need ___. Could you ___, please?</em>', 'Comiat: <em>I look forward to your reply. Yours sincerely,</em> + els vostres noms']
          : ['Greeting: <em>Dear Ms Puig,</em>', 'Why we are writing: <em>We are writing to propose… / to ask for…</em>', 'The plan: <em>The party is going to be on… It starts at… There will be…</em>', 'What we ask for: <em>We would need… Could you…, please?</em>', 'Closing: <em>I look forward to your reply. Yours sincerely,</em> + your full names'] },
      // Day 3 (Roger, 8 Dec 2026, 4ESO B: "tomorrow, I want to finish, I want to tell them to prepare the final letter"; no video, no presentations):
      // each student writes their own final letter on the website, from the group's draft and Beltran's feedback on it, and hands it in.
      // Beltran corrects it in the weekday run (5.1 level), like every writing. Individual work.
      { id: 'final', type: 'writing', tab: { ca: 'Dia 3 · La meva carta final', en: 'Day 3 · My final letter' }, title: { ca: 'Dia 3 · La meva carta final a Ms Puig', en: 'Day 3 · My final letter to Ms Puig' },
        intro: { ca: 'Ara cadascú escriu la seva carta, tot sol. Parteix de l’esborrany del teu grup i dels meus comentaris (pestanya ✍️ L’esborrany de la carta del grup).', en: 'Now each of you writes your own letter, on your own. Start from your group’s draft and my feedback on it (the ✍️ Our group letter draft tab).' },
        task: {
          beginners: 'Escriu la teva carta formal a la directora, Ms Puig (50–100 paraules): demana-li permís per fer la festa del teu grup i explica-li el pla. Fes servir les 5 parts de la pauta i l’esborrany del teu grup, i corregeix el que et vaig marcar.',
          insecure: 'Write your own formal letter to the head teacher, Ms Puig (60–120 words): ask for permission to hold your group’s party and explain the plan. Use the 5 parts, your group’s draft and fix what I marked in my feedback.',
          safe: 'Write your own formal letter to the head teacher, Ms Puig (80–150 words): ask for permission to hold your group’s party and explain the plan. Use the 5 parts, going to, will, the Present Simple for the timetable and one polite request. Fix what I marked in my feedback.',
          daring: 'Write your own formal letter to the head teacher, Ms Puig (100–150 words): ask for permission to hold your group’s party and explain the plan. Use the 5 parts, at least three future forms (going to, will, the Present Simple for the timetable), one polite request (Could you…? / Would it be possible…?) and formal words, with no contractions. Fix what I marked in my feedback.' },
        frame: {
          beginners: '<strong>Pauta:</strong><br>1 Salutació: <em>Dear Ms Puig,</em><br>2 Per què escric: <em>I am writing to propose a ___ party.</em><br>3 El pla: <em>The party is going to be on ___. It starts at ___. There will be ___.</em><br>4 Què demano: <em>We would need ___. Could you ___, please?</em><br>5 Comiat: <em>I look forward to your reply. Yours sincerely,</em> + el teu nom i cognom',
          insecure: '<strong>The 5 parts:</strong><br>1 Greeting: <em>Dear Ms Puig,</em><br>2 Why I am writing: <em>I am writing to propose… / to ask for…</em><br>3 The plan: <em>The party is going to be on… It starts at… There will be…</em><br>4 What I ask for: <em>We would need… Could you…, please?</em><br>5 Closing: <em>I look forward to your reply. Yours sincerely,</em> + your full name' },
        min: { beginners: 50, insecure: 60, safe: 80, daring: 100 },
        checklist: {
          beginners: ['Dear Ms Puig, … Yours sincerely, + el meu nom', 'I am writing to…', 'El pla: quan, on i què hi haurà', 'Una petició: Could you…, please?', 'He corregit el que em vas marcar'],
          insecure: ['Dear Ms Puig, … Yours sincerely, + my full name', 'Why I am writing in the first sentence', 'The plan: when, where, the timetable and activities', 'One polite request: Could you…, please?', 'No contractions or informal words', 'I fixed what my teacher marked'],
          safe: ['Formal greeting and closing + my full name', 'Why I am writing in the first sentence', 'The plan: when, where, the timetable and activities', 'going to · will · Present Simple for the timetable', 'One polite request', 'No contractions or informal words', 'I fixed what my teacher marked'],
          daring: ['Formal greeting and closing + my full name', 'Purpose, plan, request, closing', 'At least three future forms, each for the right reason', 'One polite request (Could you…? / Would it be possible…?)', 'Formal words, no contractions', 'I fixed what my teacher marked'] } }
    ]
  };
})();
