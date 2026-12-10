/* LS2 · Final product (short version, in groups): Our Free Time Live! show (Roger, 30 Nov 2026: "prepara el producte final per a 2 ESO, el farem
   igual en grups i el primer dia com a 4 d'ESO per demà amb l'autoavaluació al final"). The same shape as 4 ESO LS2's Our celebration party:
   six mixed-level groups per class, each a team of reporters who plan a live vlog show from one free-time place in our town (football pitch,
   bowling alley, games café, the park, the youth centre talent show, the cooking club). The group work is on paper, in a group dossier the
   teacher keeps (project files fp-short-2eso-ls2/; content in docs/2eso/ls2-free-time-live/live-show-project.md). The teacher guides each day
   with the deck lab/project/2eso-live-show-project.html (📽 Presentations). On the site each student only fills in their own reflection on the
   group work, one tab per day, built one day at a time; Day 2 is the group's shared vlog script (2 Dec 2026). The old final product page (free-time-vlog.html) is unchanged. */
(function () {
  window.LP = {
    key: 'ls2Show2ESO', n: 7, title: 'Our Free Time Live! show',
    panels: [
      { id: 'day1', type: 'step', tab: { ca: 'Dia 1 · Com ha treballat el grup?', en: 'Day 1 · Our group work' }, title: { ca: 'Dia 1 · Com ha treballat el meu grup?', en: 'Day 1 · How did my group work?' },
        intro: { ca: 'Avui el vostre grup ha llegit sobre el seu lloc i ha planificat el vlog en directe al dossier del grup. Ara pensa tu sol com ha anat cada pas.', en: 'Today your group read about its place and planned a live vlog show in your group dossier. Now think on your own about how each step went.' },
        html: level => level === 'beginners'
          ? '<p><strong>El projecte en 4 classes:</strong> 1 · Planifiquem el vlog en grup (avui) → 2 · Aprenem a escriure un guió de vlog → 3 · Escrivim la nostra part del guió (cada alumne la seva) i assagem → 4 · Fem el vlog en directe davant la classe (2-3 minuts) i entreguem els guions.</p><p>Avui: 📖 1 Llegim sobre el nostre lloc junts → 🗣 2 La reunió → 📝 3 El pla del vlog → 🎨 4 La miniatura del vlog. Respon les preguntes en anglès; fes servir la pauta de cada caixa.</p>'
          : '<p><strong>Our project in 4 classes:</strong> 1 · Plan the vlog in groups (today) → 2 · Learn how to write a vlog script → 3 · Write your own part of the script and rehearse → 4 · Do the vlog live in front of the class (2–3 minutes) and hand in your scripts.</p><p>Today: 📖 1 Read about our place together → 🗣 2 The meeting → 📝 3 The vlog plan → 🎨 4 The vlog thumbnail. Answer in English; the frames in the boxes can help you.</p>',
        fields: [
          { id: 'job', label: { ca: '🧭 La meva feina al grup (líder, secretari/ària, controlador/a del temps, revisor/a d’anglès o dissenyador/a)', en: '🧭 My group job (leader, secretary, timekeeper, English checker or designer)' }, ph: 'I’m the ___. I ___.', rows: 1 },
          { id: 'read', label: { ca: '📖 Pas 1 · Llegir junts: una cosa que he après del nostre lloc', en: '📖 Step 1 · Reading together: one thing I learned about our place' }, ph: 'Our place is ___. People usually ___.', rows: 2 },
          { id: 'meet', label: { ca: '🗣 Pas 2 · La reunió: la idea que he proposat (i si l’hem triat)', en: '🗣 Step 2 · The meeting: the idea I suggested (and if we chose it)' }, ph: 'I suggested ___. We chose it / We didn’t choose it because ___.', rows: 2 },
          { id: 'plan', label: { ca: '📝 Pas 3 · El pla del vlog: quina part diré jo', en: '📝 Step 3 · The vlog plan: which part I am going to say' }, ph: 'I’m going to say the ___ part. I’m going to talk about ___.', rows: 2 },
          { id: 'poster', label: { ca: '🎨 Pas 4 · La miniatura: què hi he afegit jo (si no hi heu arribat, deixa-ho en blanc)', en: '🎨 Step 4 · The thumbnail: what I added to it (if you didn’t get to it, leave it empty)' }, ph: 'I drew ___. I wrote ___.', rows: 2, optional: true },
          { id: 'better', label: { ca: '🤝 El grup: què ha anat bé i què farem millor la propera classe', en: '🤝 Our group: what went well, and what we will do better next class' }, ph: '___ went well. Next class, we’re going to ___.', rows: 2 }
        ],
        rate: {
          beginners: ['He fet la meva feina del grup', 'He llegit en veu alta i he entès el text del nostre lloc', 'He donat idees en anglès a la reunió', 'He ajudat a fer el pla del vlog', 'He escoltat els meus companys'],
          insecure: ['I did my group job', 'I read aloud and understood the text about our place', 'I gave ideas in English in the meeting', 'I helped to make the vlog plan', 'I listened to my teammates'],
          safe: ['I did my group job', 'I read aloud and understood the text about our place', 'I gave ideas in English in the meeting', 'I helped to make the vlog plan', 'I listened to my teammates']
        } },
      /* 👫 Day 2 · Our vlog script, written together (Roger, 2 Dec 2026: "I want sth in groups using their laptops"; he chose "Yes, build it"):
         one shared box per group (shared/js/el-groupwork.js), the same tool as 4 ESO's party letter draft. Each member writes the part(s) they
         say in the vlog plan of the dossier, everyone on their own laptop at the same time. Not marked, no level (a draft); done for every member
         once the script has 120 words. Beltran gives the group feedback from 17:00 (tools/groupwork/feedback.mjs). On Day 3 each student copies
         their own part onto paper and improves it. */
      { id: 'scriptDraft', type: 'groupDraft', act: 'ls2Show2ESO-script', words: [150, 300], min: 120,
        frameTitle: { ca: '🧩 Les 6 parts del guió', en: '🧩 The 6 parts of your script' },
        tab: { ca: 'Dia 2 · ✍️ El guió del grup', en: 'Day 2 · ✍️ Our vlog script' }, title: { ca: 'Dia 2 · ✍️ El guió del vlog del nostre grup', en: 'Day 2 · ✍️ Our group’s vlog script' },
        intro: { ca: 'Tot el grup escriu junt el guió del vlog en directe des del vostre lloc. Cadascú escriu la part (o les parts) que dirà al vlog, des del seu ordinador, a la mateixa caixa.', en: 'Your whole group writes the script of your live vlog from your place together. Each of you writes the part (or parts) you are going to say, on your own laptop, in the same box.' },
        html: level => level === 'beginners'
          ? '<p><strong>Com ho fem:</strong> mireu el pla del vlog al dossier (pàgina 3): qui diu cada part. Cadascú escriu la seva part a la caixa, en ordre, i comença amb el seu nom: <em>Alex: Hi everyone…</em> El 🇬🇧 revisor d’anglès ho llegeix tot al final. Escriviu en anglès.</p><p>⚖️ Treballeu de manera proporcional: cadascú escriu més o menys la mateixa part del text. Fes servir les frases de sota.</p>'
          : '<p><strong>How we do it:</strong> look at the vlog plan in your dossier (page 3): who says each part. Each of you writes your part in the box, in order, starting with your name: <em>Alex: Hi everyone…</em> The 🇬🇧 English checker reads it all at the end.</p>'
            + '<p>⚖️ Work in proportion: each of you writes about the same share of the text. Use Present Continuous for what is happening now, Present Simple for what usually happens, love / like / hate + -ing and one tip (You should…).</p>',
        frame: level => level === 'beginners'
          ? ['👋 Hola i on som: <em>Hi everyone, and welcome to Free Time, Live! We are at ___.</em>', '🔴 En directe (ara): <em>Right now, ___ is / are ___ing. Look!</em>', '🔁 Normalment: <em>On Saturdays, people usually ___. It opens at ___.</em>', '📌 Dades: <em>It costs ___. You need ___.</em>', '❤️ Què ens agrada: <em>I love ___ing. ___ doesn’t like ___ing.</em>', '💡 Consells i adeu: <em>You should ___. Don’t ___. Thanks for watching!</em>']
          : ['👋 Hello and where we are: <em>Hi everyone, and welcome to Free Time, Live! We are at…</em>', '🔴 Live now: <em>Right now, … is / are …ing. Look!</em>', '🔁 Usually: <em>On Saturdays, people usually… It opens at…</em>', '📌 Facts: <em>It costs… You need…</em>', '❤️ Likes: <em>I love …ing. … doesn’t like …ing.</em>', '💡 Tips and goodbye: <em>You should… Don’t… Thanks for watching!</em>'] },
      /* Day 3 · My vlog script (Roger, 10 Dec 2026, 2 ESO, like 4 ESO's party: "només faran una part escrita del vlog individual, no el
         vídeo"; no live show, no video): each student writes their own script of the live vlog from their group's place, on the website,
         from the group's script (Day 2) and Beltran's feedback on it, and hands it in. Beltran corrects it in the weekday run (5.1 level),
         like every writing. Individual work. */
      { id: 'final', type: 'writing', tab: { ca: 'Dia 3 · El meu guió del vlog', en: 'Day 3 · My vlog script' }, title: { ca: 'Dia 3 · El meu guió del vlog en directe', en: 'Day 3 · My live vlog script' },
        intro: { ca: 'Ara cadascú escriu el seu guió del vlog, tot sol. Parteix del guió del teu grup i dels meus comentaris (pestanya Dia 2 · ✍️ El guió del grup).', en: 'Now each of you writes your own vlog script, on your own. Start from your group’s script and my feedback on it (the Day 2 · ✍️ Our vlog script tab).' },
        task: {
          beginners: 'Escriu el teu guió del vlog en directe des del lloc del teu grup (50–80 paraules). Fes servir les 6 parts de la pauta i el guió del teu grup, i corregeix el que et vaig marcar.',
          insecure: 'Write your own script for the live vlog from your group’s place (60–100 words). Use the 6 parts, your group’s script and fix what I marked in my feedback.',
          safe: 'Write your own script for the live vlog from your group’s place (80–130 words). Use the 6 parts: the Present Continuous for what is happening now, the Present Simple for what usually happens, love / like / hate + -ing and two tips (You should… / Don’t…). Fix what I marked in my feedback.',
          daring: 'Write your own script for the live vlog from your group’s place (100–150 words). Use the 6 parts, now vs usually (Present Continuous and Present Simple, with time expressions), likes and dislikes with a reason, two or three tips with imperatives or should, and linkers (and, but, because, so). Fix what I marked in my feedback.' },
        frame: {
          beginners: '<strong>Pauta:</strong><br>1 Hola i on som: <em>Hi everyone, and welcome to Free Time, Live! I’m ___. We are at ___.</em><br>2 Ara: <em>Right now, ___ is / are ___ing. Look!</em><br>3 Normalment: <em>On Saturdays, people usually ___. It opens at ___.</em><br>4 Dades: <em>It costs ___. You need ___.</em><br>5 Què m’agrada: <em>I love ___ing. I don’t like ___ing.</em><br>6 Consells i adeu: <em>You should ___. Don’t ___. Thanks for watching!</em>',
          insecure: '<strong>The 6 parts:</strong><br>1 Hello and where we are: <em>Hi everyone, and welcome to Free Time, Live! I’m… We are at…</em><br>2 Live now: <em>Right now, … is / are …ing. Look!</em><br>3 Usually: <em>On Saturdays, people usually… It opens at…</em><br>4 Facts: <em>It costs… You need…</em><br>5 Likes: <em>I love …ing because… I don’t like …ing.</em><br>6 Tips and goodbye: <em>You should… Don’t… Thanks for watching!</em>' },
        min: { beginners: 50, insecure: 60, safe: 80, daring: 100 },
        checklist: {
          beginners: ['Hola, el meu nom i on som', 'Una frase amb is / are + -ing (ara)', 'Una frase amb usually', 'love / don’t like + -ing', 'Un consell i adeu', 'He corregit el que em vas marcar'],
          insecure: ['The 6 parts, in order', 'Present Continuous for what is happening now', 'Present Simple with usually', 'love / like / hate + -ing', 'One tip and goodbye', 'I fixed what my teacher marked'],
          safe: ['The 6 parts, in order', 'Present Continuous for now; Present Simple for usually', 'love / like / hate + -ing', 'Two tips (You should… / Don’t…)', 'Time expressions: right now, usually, on Saturdays', 'I fixed what my teacher marked'],
          daring: ['The 6 parts, in order', 'Now vs usually, with time expressions', 'Likes and dislikes with a reason', 'Two or three tips', 'Linkers: and, but, because, so', 'I fixed what my teacher marked'] } }
    ]
  };
})();
