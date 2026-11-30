/* LS2 · Final product (short version, in groups): Our Free Time Live! show (Roger, 30 Nov 2026: "prepara el producte final per a 2 ESO, el farem
   igual en grups i el primer dia com a 4 d'ESO per demà amb l'autoavaluació al final"). The same shape as 4 ESO LS2's Our celebration party:
   six mixed-level groups per class, each a team of reporters who plan a live vlog show from one free-time place in our town (football pitch,
   bowling alley, games café, the park, the youth centre talent show, the cooking club). The group work is on paper, in a group dossier the
   teacher keeps (project files fp-short-2eso-ls2/; content in docs/2eso/ls2-free-time-live/live-show-project.md). The teacher guides each day
   with the deck lab/project/2eso-live-show-project.html (📽 Presentations). On the site each student only fills in their own reflection on the
   group work, one tab per day, built one day at a time. The old final product page (free-time-vlog.html) is unchanged. */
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
        } }
    ]
  };
})();
