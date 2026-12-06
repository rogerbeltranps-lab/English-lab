/* 🤝 Inclusion (Roger, 28 Nov 2026: "I imagined that I ticked criteria like: metodologic, curricular, TDAH, dislexia, discalculia… all
   the possibilities, so that we can design groups of adaptation"; "make the PSIs options … when adapting the way we assess them, the
   reports should work automatically"). docs/REQUIREMENTS.md § 8 "Inclusion"; AGENTS.md "Inclusion".

   Two lists, and a table between them that Roger can change on the dashboard (🤝 Inclusion › Profiles and adaptations):
     EL_INC_PROFILES   what a student has: the kind of plan (PSI curricular, PSI metodològic, newcomer, follow-up) and their needs.
                       TEACHER ONLY: a student's profiles are saved in settings/inclusion (only the teacher reads it) and never reach
                       a student page, the repo, a marking sheet or a tool that corrects.
     EL_INC_ADAPT      what the site does for them: the adaptations. A student's adaptations are saved in roster/{email}.inc (written by
                       the teacher only; the student's own pages read it at sign-in, no extra read) as plain switches with no name of a
                       plan or a need: {four, net, near, best, time, easy, spell, few, say, step, lang, exam, lvl}.
   how: "now" = the site does it today · "mark" = it reaches whoever corrects (the marking sheet) · "tpl" = a field every new activity
   must fill in (the activity template), saved now so the new activities find it.

   Loaded by teacher.html and today.html. No personal data here. */
(function (root) {
  // [key, kind, name (Catalan, as the school's lists say it), name in English, adaptations it brings by default]
  root.EL_INC_PROFILES = [
    ['cur', 'plan', 'PSI curricular', 'Curricular plan: assessed with the plan’s own criteria', ['four', 'net', 'best', 'time', 'few', 'step', 'exam']],
    ['met', 'plan', 'PSI metodològic', 'Methodological plan: same criteria, other ways', ['time', 'step', 'near', 'best']],
    ['nou', 'plan', 'Nouvingut/da (aula d’acollida)', 'Newcomer', ['four', 'net', 'best', 'time', 'few', 'lang', 'exam']],
    ['seg', 'plan', 'Seguiment (sense PI)', 'Follow-up, no plan', []],
    ['dis', 'need', 'Dislèxia', 'Dyslexia', ['spell', 'time', 'say']],
    ['dsg', 'need', 'Disgrafia / disortografia', 'Dysgraphia / spelling', ['spell', 'say', 'time']],
    ['tdah', 'need', 'TDAH', 'ADHD', ['few', 'step', 'time']],
    ['tea', 'need', 'TEA', 'Autism spectrum', ['step']],
    ['tel', 'need', 'TEL / TDL (llenguatge)', 'Language disorder', ['step', 'spell', 'time']],
    ['dil', 'need', 'DIL (discapacitat intel·lectual)', 'Intellectual disability', ['few', 'step', 'time']],
    ['dc', 'need', 'Discalcúlia', 'Dyscalculia', []],
    ['ta', 'need', 'Trastorn d’aprenentatge', 'Learning disorder', ['time', 'step']],
    ['tgc', 'need', 'TGC', 'Severe behaviour disorder', ['step']],
    ['con', 'need', 'Conducta', 'Behaviour', ['step']],
    ['sm', 'need', 'Salut mental', 'Mental health', ['time']],
    ['aud', 'need', 'Discapacitat auditiva', 'Hearing', ['say']],
    ['vis', 'need', 'Discapacitat visual', 'Sight', []],
    ['mot', 'need', 'Discapacitat motriu', 'Motor', ['say', 'time']],
    ['mal', 'need', 'Malaltia / hospitalització', 'Illness', ['time']],
    ['abs', 'need', 'Absentisme', 'Absenteeism', ['time']],
    ['ac', 'need', 'Altes capacitats', 'High ability', []],
    ['nb', 'need', 'NESE B (situació socioeconòmica)', 'Social or economic situation', []],
    ['alt', 'need', 'Altres', 'Other', []]
  ];
  // [key, icon, name, what the site does, how]
  root.EL_INC_ADAPT = [
    ['four', '🎯', 'Only the four skills', 'Marks, competences and reports count only listening, speaking, reading and writing (CE2 to CE5), from Term 2 each by how much it was worked, as for classmates (Term 1: 25 % each). The integrated competences (CE1, CE6 to CE10) are left out, never 0.', 'now'],
    ['net', '🛟', 'Safety net', 'A term with every due activity done as a real try is never under 5.', 'now'],
    ['near', '🤏', 'Almost there', 'A term mark from 4.7 to 4.99 counts 5 when the term’s final product was handed in and at least 3 in 4 of the activities due in the term are done.', 'now'],
    ['best', '🧭', 'Tends to helps', 'The term mark is the better of two: today’s mark, and the level the term’s work tends to (newer work and exams weigh more). Never lower than today’s.', 'now'],
    ['time', '⏳', 'More time', 'Three weeks to hand in each activity, not two.', 'now'],
    ['easy', 'Aa', 'Easy reading on', 'Reading texts open with Aa Easy reading on (bigger, more space, plain letters). The student can still turn it off. No profile turns it on by itself: it shows on the screen, so switch it on by hand only when the student is fine with it.', 'now'],
    ['lvl', '📐', 'Criteria level', 'Which indicators say what Satisfactory looks like for this student: the course’s Starter ones, 2 ESO Starter or basic A1.', 'mark'],
    ['spell', '✍️', 'Spelling doesn’t count', 'Corrections still show the spelling, but it never lowers a level.', 'mark'],
    ['say', '🗣', 'Say it, don’t write it', 'A recording can replace a writing; a short text is enough.', 'mark'],
    ['exam', '📝', 'Adapted exam', 'The Starter paper when the exam has one, and time until the class ends.', 'mark'],
    ['few', '✂️', 'Fewer items', 'Only the essential questions of each activity.', 'tpl'],
    ['step', '🪜', 'Step by step', 'One instruction at a time, with a worked example and a sentence start.', 'tpl'],
    ['lang', '🌍', 'Help in their language', 'Instructions and hints in Catalan (as Starter), English stays the target.', 'tpl']
  ];
  // What a student and the 🖨 PDF for ESFERA may say (Roger, 29 Nov 2026: "al pdf també fes que es pugui incloure PIS i les adaptacions que s'han
  // dut a terme. L'alumne a sota tb veurà les adaptacions que s'han dut a terme (mai posant diagnostic sinó les adaptacions)"; he chose "Yes,
  // in their report too"): the plan (PDF only) and the adaptations really made, [Catalan, English]. Never a need. Never 🛟 Safety net or
  // 🤏 Almost there (Roger, 29 Nov 2026: "no posis allò del 4,7 que arriba al 5, ja que això no és oficial sinó una decisió personal"), and
  // not the ones for new activities (tpl) until those activities exist.
  root.EL_INC_PLAN_NAME = { cur: ['Pla de suport individualitzat (PI) curricular', 'Individual support plan (PI): curricular'],
    met: ['Pla de suport individualitzat (PI) metodològic', 'Individual support plan (PI): methodological'],
    cm: ['Pla de suport individualitzat (PI) curricular i metodològic', 'Individual support plan (PI): curricular and methodological'], nou: ['Alumne/a nouvingut/da (aula d’acollida)', 'Newcomer (welcome class)'] };
  root.EL_INC_SHOW = {
    four: ['Avaluació centrada en les quatre habilitats comunicatives: comprensió oral, expressió oral, comprensió escrita i expressió escrita', 'Assessment focused on the four communicative skills: listening, speaking, reading and writing'],
    lvl: ['Criteris d’avaluació adaptats al seu nivell', 'Assessment criteria adapted to their level'],
    time: ['Més temps per lliurar les activitats (tres setmanes)', 'More time to hand in the activities (three weeks)'],
    // Roger, 29 Nov 2026: "Lo únic que no he fet és donar més temps per fer l'examen, però tampoc ho van necessitar. Posaria que, en cas de
    // necessitar-ho, s'ha donat però que l'alumne ha tingut temps de fer-lo"
    exam: ['Examen: més temps disponible si el necessita (l’alumne/a ha tingut prou temps per acabar-lo)', 'Exam: more time available if needed (the student had enough time to finish it)'],
    spell: ['L’ortografia no baixa el nivell de les produccions', 'Spelling does not lower the level of their work'],
    say: ['Algunes tasques escrites es poden fer oralment', 'Some written tasks can be done orally'],
    easy: ['Textos en format de lectura fàcil (lletra més gran i més espai)', 'Reading texts in an easy-reading format (bigger letters, more space)']
  };
  root.elIncShown = inc => (inc ? root.EL_INC_ADAPT.map(a => a[0]).filter(k => inc[k] && root.EL_INC_SHOW[k] && (root.EL_INC_ADAPT.find(a => a[0] === k) || [])[4] !== 'tpl') : []);
  root.EL_INC_LVL = [['', 'Their route’s'], ['s', 'Course Starter'], ['2s', '2 ESO Starter'], ['a1', 'Basic A1']];
  root.EL_INC_HOW = { now: ['✅', 'works now'], mark: ['📝', 'reaches the corrections'], tpl: ['🧱', 'for the new activities'] };
  const KEYS = root.EL_INC_ADAPT.map(a => a[0]);
  // the suggested table: {profile: [adaptations]}; map = Roger's own table (settings/inclusion.map), which wins profile by profile
  root.elIncMap = map => Object.fromEntries(root.EL_INC_PROFILES.map(p => [p[0], (map && Array.isArray(map[p[0]]) ? map[p[0]] : p[4]).filter(k => KEYS.includes(k))]));
  // the adaptations some profiles bring: {four: true, …, lvl: "s"} (a curricular plan starts at the course's Starter criteria)
  root.elIncFrom = (profiles, map) => { const M = root.elIncMap(map), o = {}; (profiles || []).forEach(p => (M[p] || []).forEach(k => { o[k] = true; }));
    if ((profiles || []).includes('cur')) o.lvl = 's'; return o; };
  // PSI curricular + PSI metodològic ticked together read as ONE plan, 'cm' (Roger, 2 Dec 2026: "quan és metodològic i curricular s'hauria
  // d'indicar més que deixar per entès que si no hi ha res és les dos coses"): both are ticked, never left implied by an empty Plan.
  root.EL_INC_BOTH = ['PSI curricular + metodològic', 'Curricular and methodological plan: assessed with the plan’s own criteria, and other ways of working'];
  // Every PSI curricular is also a PSI metodològic (Roger, 6 Dec 2026: "Fes q tots els pis curriculars tb siguin metodològics. El
  // metodològics com estan ara només metodològics"): ticking PSI curricular ticks PSI metodològic too, and it stays ticked while
  // PSI curricular is; a PSI metodològic alone stays as it is. Used by the dashboard's 🤝 window and tools/inclusion/apply.mjs.
  root.elIncProfiles = profiles => { const p = (profiles || []).slice(); if (p.includes('cur') && !p.includes('met')) p.splice(p.indexOf('cur') + 1, 0, 'met'); return p; };
  root.elIncPlanKeys = profiles => { const pl = (profiles || []).filter(k => (root.EL_INC_PROFILES.find(p => p[0] === k) || [])[1] === 'plan');
    return pl.includes('cur') && pl.includes('met') ? ['cm'].concat(pl.filter(k => k !== 'cur' && k !== 'met')) : pl; };
  // tidy: only known switches that are on (what is saved in roster/{email}.inc); null when nothing is on
  root.elIncClean = inc => { const o = {}; KEYS.forEach(k => { if (k === 'lvl') { if (inc && root.EL_INC_LVL.some(l => l[0] && l[0] === inc.lvl)) o.lvl = inc.lvl; } else if (inc && inc[k]) o[k] = true; });
    return Object.keys(o).length ? o : null; };
  // a criterion of the four communicative competences (CE2 listening, CE3 speaking, CE4 reading, CE5 writing)
  root.elIncComm = c => /^[2-5]\.\d/.test(String(c));
  // 🎯 Only the four skills: Term 1 keeps CE2 to CE5 at 25 % each (its marks are in the published reports); from Term 2 each weighs by
  // how much it was worked, as for classmates (Roger, 2 Dec 2026: "the percentage should be proportional to what it has been worked")
  root.elIncFourEq = term => (+term || 1) < 2;
  // days to hand in an activity (elHandInBy): three weeks with "More time"
  root.elIncDays = inc => (inc && inc.time ? 21 : undefined);
  // the safety net: a term mark under 5 with nothing due missing becomes 5
  root.elIncNet = (m, inc, missing) => (inc && inc.net && m != null && m < 5 && missing === 0 ? 5 : m);
  // 🤏 almost there (Roger, 29 Nov 2026: "students that have a PSI metodologic, if they have a 4,7-4,99, they should pass the term if they
  // have presented the final product and if the[y] have done most of the activities. that must be a rule"): a term mark from 4.7 to
  // 4.99 becomes 5 when the term's final product was handed in (fp: true; false = not handed in; null = the term has none) and at least
  // 3 in 4 of the activities due in the term are done (due = how many are due, missing = how many are not done)
  root.EL_INC_NEAR = { from: 4.7, share: 0.75 };
  root.elIncNearOk = (m, inc, due, missing, fp) => !!(inc && inc.near && m != null && m < 5 && m >= root.EL_INC_NEAR.from && fp !== false && due > 0 && (due - missing) / due >= root.EL_INC_NEAR.share);
  // 🧭 tends to helps (Roger, 2 Dec 2026: "the tendency should help students with PSI"; he chose "Yes, every PSI student"): the term mark
  // is the better of today's mark (m) and the mark the term's work tends to (tr: the 🧭 "tends to" of 📆 Term and year marks, elTrend),
  // never lower than today's. The dashboard works tr out and keeps a copy in roster/{email}.best = {t1: 5.2, …} for the student's pages.
  root.elIncBest = (m, inc, tr) => (inc && inc.best && m != null && tr != null && tr > m ? tr : m);
  // what whoever corrects needs to know, with no plan or need named (the marking sheets; tools/marking/marks.mjs)
  root.elIncMarkNote = inc => { if (!inc) return ''; const L = [];
    if (inc.lvl) L.push('judge the level with the ' + ({ s: 'Starter', '2s': '2 ESO Starter', a1: 'basic A1' })[inc.lvl] + ' indicators');
    if (inc.spell) L.push('spelling never lowers the level (still show it in the corrections)');
    if (inc.say) L.push('a short text or a recording in place of the writing is fine');
    if (inc.few) L.push('fewer items done is fine when the essential ones are there');
    return L.join('; '); };
})(typeof window !== 'undefined' ? window : globalThis);
