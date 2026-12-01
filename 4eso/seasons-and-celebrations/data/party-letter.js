/* LS2 · Our celebration party · Day 2: the formal letter puzzle (Roger, 1 Dec 2026: "I want to have them put together a formal letter (cut in
   parts, similar to what they'll need to do) … Also each part will have a card to match with the information of the structure, grammar and
   vocabulary, on the website they will see a summary of what they did and one activity that they will be able to do together").
   One model letter to the head teacher (Ms Puig, a Carnival party, so no group's celebration is given away), cut into 8 strips. Each part has
   a card: 🧱 structure (what the part does), 🧩 grammar, 🔤 vocabulary. In class each group gets the strips and the cards cut up and mixed:
   they put the letter in order, then put the right card beside each strip. The same data draws the paper sheets (party-letter-puzzle.html),
   the teacher's deck (lab/project/4eso-party-project.html shows the letter) and the website's Day 2 summary (data/party-project.js).
   strip / card = the letter and the number printed on the cut-out pieces (mixed, so the order can't be guessed). */
(function () {
  window.EL_PARTY_LETTER = {
    parts: [
      { strip: 'E', card: 6, colour: 'slate', right: true,
        text: '4t ESO A<br>Monday, 1 February',
        name: { en: 'Who and when', ca: 'Qui i quan' },
        structure: { en: 'At the top on the right: your class and the date.', ca: 'A dalt a la dreta: la teva classe i la data.' },
        grammar: { en: 'No full sentence here: only the class and the date.', ca: 'Aquí no hi ha cap frase: només la classe i la data.' },
        vocab: { en: 'Days and months start with a capital letter: <b>M</b>onday, <b>F</b>ebruary.', ca: 'Els dies i els mesos en anglès porten majúscula: <b>M</b>onday, <b>F</b>ebruary.' } },
      { strip: 'B', card: 3, colour: 'blue',
        text: 'Dear Ms Puig,',
        name: { en: 'Greeting', ca: 'Salutació' },
        structure: { en: 'Say hello to the person you are writing to. Put a comma at the end.', ca: 'Saluda la persona a qui escrius. Posa una coma al final.' },
        grammar: { en: '<b>Dear</b> + Ms / Mr + surname + <b>,</b>', ca: '<b>Dear</b> + Ms / Mr + cognom + <b>,</b>' },
        vocab: { en: '<b>Dear</b>, never <i>Hi</i> or <i>Hey</i> in a formal letter.', ca: '<b>Dear</b>, mai <i>Hi</i> ni <i>Hey</i> en una carta formal.' } },
      { strip: 'G', card: 8, colour: 'purple',
        text: 'I am writing to ask for permission to celebrate Carnival at our school with a party.',
        name: { en: 'Why I am writing', ca: 'Per què escric' },
        structure: { en: 'The first sentence: say why you are writing (to ask for permission).', ca: 'La primera frase: explica per què escrius (per demanar permís).' },
        grammar: { en: '<b>I am writing to</b> + verb. No contractions: <i>I am</i>, not <i>I’m</i>.', ca: '<b>I am writing to</b> + verb. Sense contraccions: <i>I am</i>, no <i>I’m</i>.' },
        vocab: { en: '<b>ask for permission to</b> + verb · <b>celebrate</b> · <b>propose</b> (an idea)', ca: '<b>ask for permission to</b> (demanar permís per) · <b>celebrate</b> (celebrar) · <b>propose</b> (proposar)' } },
      { strip: 'A', card: 1, colour: 'green',
        text: 'The party is going to be on Friday 12 February in the school hall. It starts at 4 pm and finishes at 7 pm.',
        name: { en: 'The plan: when and where', ca: 'El pla: quan i on' },
        structure: { en: 'The day, the place and the timetable.', ca: 'El dia, el lloc i l’horari.' },
        grammar: { en: '<b>going to</b> for the plan · <b>Present Simple</b> for the timetable: <i>It starts at…</i>', ca: '<b>going to</b> per al pla · <b>Present Simple</b> per a l’horari: <i>It starts at…</i>' },
        vocab: { en: '<b>on</b> Friday 12 February · <b>in</b> the school hall · <b>at</b> 4 pm', ca: '<b>on</b> + dia · <b>in</b> + lloc · <b>at</b> + hora' } },
      { strip: 'H', card: 4, colour: 'teal',
        text: 'There will be a costume competition, music and a big parade in the playground. Families are welcome too. I am sure it will be a great day for everyone.',
        name: { en: 'The plan: what happens', ca: 'El pla: què hi haurà' },
        structure: { en: 'The activities, who can come, and why it is a good idea.', ca: 'Les activitats, qui hi pot venir i per què és una bona idea.' },
        grammar: { en: '<b>There will be</b> + noun · <b>will</b> for a prediction: <i>I am sure it will be…</i>', ca: '<b>There will be</b> + nom (hi haurà) · <b>will</b> per a una predicció: <i>I am sure it will be…</i>' },
        vocab: { en: '<b>costume competition</b> · <b>parade</b> · <b>playground</b> · <b>welcome</b>', ca: '<b>costume competition</b> (concurs de disfresses) · <b>parade</b> (desfilada) · <b>welcome</b> (benvinguts)' } },
      { strip: 'C', card: 7, colour: 'orange',
        text: 'We would need the hall and the sound system. We would also like to hire a DJ, which costs about €150. Could you give us permission to use the hall, please?',
        name: { en: 'What we ask for', ca: 'Què demanem' },
        structure: { en: 'What you need, what it costs, and one polite question.', ca: 'Què necessiteu, quant costa i una pregunta educada.' },
        grammar: { en: '<b>We would need… / We would like to…</b> · <b>Could you…, please?</b>', ca: '<b>We would need… / We would like to…</b> (necessitaríem, ens agradaria) · <b>Could you…, please?</b>' },
        vocab: { en: '<b>permission</b> · <b>hire</b> · <b>sound system</b> · <b>it costs about</b>', ca: '<b>permission</b> (permís) · <b>hire</b> (llogar) · <b>sound system</b> (equip de so) · <b>it costs about</b> (costa uns)' } },
      { strip: 'F', card: 2, colour: 'pink',
        text: 'Thank you for your time. I look forward to your reply.',
        name: { en: 'Thanks', ca: 'Agraïment' },
        structure: { en: 'Thank the person and say you are waiting for an answer.', ca: 'Dona les gràcies i digues que esperes una resposta.' },
        grammar: { en: '<b>I look forward to</b> + noun (or verb + -ing): <i>to your reply</i>, <i>to hearing from you</i>', ca: '<b>I look forward to</b> + nom (o verb + -ing): <i>to your reply</i>' },
        vocab: { en: '<b>Thank you for your time</b>, not <i>Thanks!</i> · <b>reply</b> = answer', ca: '<b>Thank you for your time</b>, no <i>Thanks!</i> · <b>reply</b> = resposta' } },
      { strip: 'D', card: 5, colour: 'amber',
        text: 'Yours sincerely,<br>Alex Sample',
        name: { en: 'Goodbye and your name', ca: 'Comiat i nom' },
        structure: { en: 'The last line: say goodbye, then your full name under it.', ca: 'L’última línia: el comiat i, a sota, el teu nom complet.' },
        grammar: { en: '<b>Yours sincerely,</b> with a comma, then your name on a new line.', ca: '<b>Yours sincerely,</b> amb coma, i el nom a la línia de sota.' },
        vocab: { en: 'Your <b>full name</b>: name + surname. Never <i>Bye!</i> or <i>See ya</i>.', ca: 'El <b>nom complet</b>: nom + cognom. Mai <i>Bye!</i> ni <i>See ya</i>.' } }
    ],
    // formal ← informal (the deck's "Formal or informal?" slide, the same list)
    formal: [
      ['Hi Ms Puig! / Hey!', 'Dear Ms Puig,'], ['I’m writing ’cause…', 'I am writing to…'], ['We want… / We wanna…', 'We would like…'],
      ['Can you…?', 'Could you…, please?'], ['It’s gonna be super cool.', 'It will be a great day for everyone.'],
      ['Thanks! Write back!', 'Thank you for your time. I look forward to your reply.'], ['Bye! / See ya, Alex', 'Yours sincerely, + full name']
    ],
    colours: { slate: ['#94a3b8', '#f8fafc', '#334155'], blue: ['#93c5fd', '#eff6ff', '#1d4ed8'], purple: ['#c4b5fd', '#f5f3ff', '#6d28d9'],
      green: ['#86efac', '#f0fdf4', '#15803d'], teal: ['#5eead4', '#f0fdfa', '#0f766e'], orange: ['#fdba74', '#fff7ed', '#c2410c'],
      pink: ['#f9a8d4', '#fdf2f8', '#be185d'], amber: ['#fcd34d', '#fffbeb', '#b45309'] }
  };
})();
