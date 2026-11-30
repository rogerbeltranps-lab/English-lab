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
        } }
    ]
  };
})();
