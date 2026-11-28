// Marking sheets (Roger, 31 Oct 2026: "the idea of this website is that everything gets corrected by itself except for the final product").
// The learning-path steps that need a teacher level (moments of el-grading.js outside the final product: Reading log, Listening chart,
// Research card / Fact file) are marked from a sheet: every hand-in of a group without a level, the indicators, and a strict answer
// format (EL-MARKS v1). Students appear as codes (S- + the start of their uid), never names. Used by teacher.html (the 🤖 Marking sheet
// dialog) and by tools/marking/marks.mjs (the same from the cloud, with a service account). Needs el-week.js (ELWeek) for ready().
window.ELMark=(function(){
  const V="EL-MARKS v1",DEG=["NA","AS","AN","AE"];
  // short codes, unique among these students: [[code, uid], …]
  function codes(uids){for(let n=6;n<=28;n++){const cs=uids.map(u=>"S-"+u.slice(0,n));if(new Set(cs).size===cs.length)return new Map(cs.map((c,i)=>[c,uids[i]]))}return new Map(uids.map(u=>["S-"+u,u]))}
  // o = {aid, title, step, stepName, group, date, crits:[c], crit:{c:"4.1 · CE4 · Reading: …"}, ind:{c:[NA, AS, AN, AE texts]},
  //      students:[{code, route (name), ca (feedback in Catalan), exam ("LS1 6/10": their exam writing marks), ty (the writing log of
  //      el-typing.js: {p pasted chars, k keys typed, s seconds writing, n chars}), fields:[{l, v}]}]}
  function sheet(o){
    if(!o.crits.length)return fbSheet(o);
    const head=[`${V} SHEET`,`Activity: ${o.aid} · ${o.title}`,`Step: ${o.step} · ${o.stepName}`,`Group: ${o.group} · ${o.date}`,`Criteria: ${o.crits.join(", ")}`,"",
      "You are marking the work of secondary-school students of English (Catalonia). Give each student one level per criterion, using only the indicators below.",
      "Levels, lowest to highest: NA (not achieved), AS (satisfactory), AN (notable), AE (excellent).",
      "Each student did the route shown (Starter and Base had more support and shorter tasks; Core and Plus fuller ones): judge the work against the indicators for what that route asked. Do not lower a level for small spelling mistakes unless the indicator says so. Empty work is NA.",
      "VOICE: you write as the students' teacher, Roger, in the first person (\"I liked…\", \"next time try…\"). Students must read it as their teacher's own words: never mention AI, Claude, a computer, an automatic correction or this sheet, and never sign it. Never write the student's name or surname, not even to greet them (Roger, 17 Nov 2026: it feels automatic). Catalan for the Starter route and students with no route, English for Base, Core, Plus and Pro, always (each student's line says which).",
      // 🤝 Inclusion (Roger, 28 Nov 2026): a student's adaptations reach whoever corrects as plain instructions, with no plan or need named
      "ADAPTED: a student line may end with ADAPTED and what to do for that student (which indicators to judge with, spelling that never lowers a level, a short text or a recording in place of the writing, fewer items). Follow it when you choose the level and the corrections. Never mention it to the student, and never say why.",
      "COPYING: flag a text you think the student did not write themselves: far above what their route and exam writing mark suggest, translator-like (correct but unnatural, words or structures a learner at that level would not know), or mostly pasted according to its writing log (pasting most of a long text in seconds, with few keys typed). A spoken transcript comes from speech recognition, so few typed keys is normal there: only pasting counts. Route Pro is a native speaker preparing C2: a perfect text is expected, so flag Pro only when most of it was pasted. A flag never decides the mark: the teacher checks it. Still give the levels the work would get if it were their own.",
      // 📐 Roger, 24 Nov 2026 (a Listening chart handed in with one letter per box, "Gaming the system"): not a real try = NA and sent back
      "NOT A REAL TRY: a hand-in made only to tick the step (one letter, symbol or the same word in every box, random letters, the question copied back) is NA in every criterion: add a fourth part | REDO? <short reason for the teacher, in English>. The student gets it back to do again (a kind note in their language is added for them); write the feedback as for any NA (what the task asks for, one concrete thing to do).",
      "",...o.crits.flatMap(c=>[o.crit[c]||c,...(o.ind[c]||[]).map((d,i)=>`  ${DEG[i]}: ${d}`),""])];
    const body=o.students.flatMap(s=>[`=== ${s.code} · route ${s.route||"–"} · feedback in ${s.ca?"Catalan":"English"}${s.exam?" · exam writing "+s.exam:""}${s.adapt?" · ADAPTED: "+s.adapt:""}`,
      ...(s.ty?[`[writing log] ${tyText(s.ty)}`]:[]),
      ...(s.fields||[]).map(f=>`[${f.l}] ${String(f.v||"").replace(/\s+/g," ").trim()||"(empty)"}`),""]);
    const fmt=["ANSWER FORMAT (strict: the dashboard reads it automatically). Reply with ONLY these lines, in a single code block, nothing before or after:",
      `${V} | ${o.aid} | ${o.step} | ${o.group}`,
      `<code> | ${o.crits.map(c=>c+"=<level>").join("; ")} | <feedback: one or two short sentences to the student, in the language given, as their teacher (first person, no signature), saying one thing done well and one to improve>`,
      "(one line per student, every code above, same order)",
      `For a flagged text add a fourth part at the end of its line: <code> | … | <feedback> | COPY? <short reason for the teacher, in English>`,
      `For a hand-in that is not a real try: <code> | ${o.crits.map(c=>c+"=NA").join("; ")} | <feedback> | REDO? <short reason>`,"END",
      "Levels must be exactly NA, AS, AN or AE. Never write | inside the feedback. Never add names."];
    return [...head,"STUDENTS",...body,...fmt].join("\n");
  }
  // 📐 Shadowing indicators (Roger, 24 Nov 2026: every activity NA to AE): how close the recording is to the model, as the indicators count
  const SHADOW_IND=["Hard to follow next to the model: many words left out or unclear, and the stress and rhythm are their own (fewer than half of the sentences close to the model).",
    "Follows the model in about half of the sentences: most words are there, some sounds or stressed words are off and it falls behind the speaker at times.",
    "Close to the model in most sentences (7 in 10): clear sounds, the stressed words stressed, a few links and the melody mostly like the speaker's.",
    "Very close to the model (9 in 10 sentences): clear sounds, stress, linking, melody and rhythm like the speaker's, keeping up all the way."];
  // Corrections without a level (crits empty): the same sheet, with a correction for each student instead of levels.
  // A writing also gets a 5.1 level (Roger, 21 Nov 2026, "Beltran adds a 5.1 level"): o.lvc = ["5.1"], with o.crit and o.ind as in a level
  // sheet and o.content = the learning path's content file (the task of each route). The level is evidence for criterion 5.1 and the Writing
  // skill on the charts; it never changes a mark and students never see it (they get the correction only).
  // A speaking also gets a level (Roger, 24 Nov 2026: "we said that the speaking should count for the diagram"): Speaking and Talk recordings
  // and 🎲 Surprise questions get the LS's speaking criterion (o.lvc = ["3.2"] in LS2), from the Transcript and the Notes from the recording.
  // Same rules: evidence for 3.2 and the Speaking skill on the charts, never a mark, never shown to the student.
  function fbSheet(o){const L=o.mode!=="reply"&&o.lvc&&o.lvc.length?o.lvc:[],sp=o.mode!=="writing";
    const LVSP=L.length&&sp?["LEVEL: also give each recording one level for criterion "+L.join(", ")+" (NA, AS, AN or AE), using the indicators below. They were written for this LS's final product (a longer, prepared talk): apply the same demand to this short recording and its route's task (read the task first). Judge only what can be heard: did they do the task and get the message across, how many sentences are understandable and right in the structures the LS works on (fewer than half NA, half AS, 7 in 10 AN, 9 in 10 AE), and how fluent and clear they are (the Notes from the recording). Judge against what their route asked (Starter and Base had more support and shorter answers). Ignore what the indicators say about editing a video, slides or linking to another speaker. Never lower a level for pronunciation slips that do not block the meaning, nor for spelling in the transcript (it comes from the audio). An empty or silent recording is NA. The student never sees the level: write nothing about it in the correction.",
      ...L.flatMap(c=>[o.crit&&o.crit[c]||c,...((o.ind||{})[c]||[]).map((d,i)=>`  ${DEG[i]}: ${d}`)])]:[];
    const head=[`${V} SHEET · CORRECTIONS${L.length?" + LEVEL":""}`,`Activity: ${o.aid} · ${o.title}`,`Step: ${o.step} · ${o.stepName}`,`Group: ${o.group} · ${o.date}`,...(o.content?[`Task: the panel with id "${o.step}" in ${o.content} (each route's task, model and checklist)`]:[]),"",
      "You are correcting the work of secondary-school students of English (Catalonia), as their teacher. There is no mark: write each student a correction they will read on their learning path.",
      "VOICE: you write as the students' teacher, Roger, in the first person (\"I liked…\", \"next time try…\"). Students must read it as their teacher's own words: never mention AI, Claude, a computer, an automatic correction or this sheet, and never sign it. Never write the student's name or surname, not even to greet them (Roger, 17 Nov 2026: it feels automatic). Catalan for the Starter route and students with no route, English for Base, Core, Plus and Pro, always (each student's line says which).",
      ...(o.mode==="reply"?["This is the student's reflection on the unit (self-assessment, what helped, a goal). Do NOT correct their English. Answer them personally, as their teacher: show you read it (mention something they wrote), encourage them, and give one concrete tip for their goal. One to three short sentences, warm, in the language given.",
          "Write as their teacher, in the first person (\"I\"), with no signature; never invent anything that happened in class or that you saw them do."]
        :o.mode==="writing"?["This is a piece of writing. Correct it as their teacher (Roger, 1 Nov 2026): a short comment, a table of the mistakes, and their text corrected changing as little as possible.",
          "COMMENT: one or two short sentences, first person, no signature: one thing done well and one thing to try next time.",
          "MISTAKES: every real mistake (grammar, vocabulary, spelling, word order, missing words), at most 8 (the most useful ones first), each as: the student's exact words => the correct form :: why, in a few simple words. Correct only what is wrong: never rewrite for style, never make it sound more advanced than their route.",
          "CORRECTED TEXT: their whole text with only those mistakes fixed, everything else exactly as they wrote it; put every word you changed or added between *asterisks*.",
          "Starter and Base had more support and shorter tasks: be gentle, explain in very simple Catalan. No mistakes: say so in the comment and leave the mistakes out.",
          "COPYING: flag a text you think the student did not write themselves: far above what their route and exam writing mark suggest, translator-like (correct but unnatural, words or structures a learner at that level would not know), or mostly pasted according to its writing log. Never flag the Pro route for being too good. Still write the full correction: the teacher decides.",
          ...(L.length?["LEVEL: also give each text one level for criterion "+L.join(", ")+" (NA, AS, AN or AE), using the indicators below. They were written for this LS's final writing: apply the same demand to this smaller piece and its route's task (read the task first): did they do what the task asked and get the message across, and how many of the forms the task asks for are right (fewer than half NA, half AS, 7 in 10 AN, 9 in 10 AE). Judge against what their route asked (Starter and Base had more support and shorter tasks). Do not lower a level for small spelling slips. The student never sees the level: write nothing about it in the correction.",
            ...L.flatMap(c=>[o.crit&&o.crit[c]||c,...((o.ind||{})[c]||[]).map((d,i)=>`  ${DEG[i]}: ${d}`)])]:[])]
        :o.mode==="shadow"?["🗣 SHADOWING (Roger, 24 Nov 2026: \"students turn them in and Roig corrects them\"): the student listened to a model recording and repeated it, sentence by sentence or speaking along with it ([Model sentences] = exactly what the model says). This is pronunciation practice: do NOT correct grammar or vocabulary, the words are the model's.",
          "Base it on the Transcript of the recording (written from the audio) and the Notes from the recording (a listener compared it with the model: what was left out, sounds, word and sentence stress, linking, melody, rhythm). Write as their teacher, in the first person, with no signature, warm and encouraging: ONE short sentence on something they did well, then the TWO or THREE most useful things to improve, each short and concrete: a word or sound → how to say it (a simple respelling, e.g. 'usually → YOO-zhoo-uh-lee'), a stressed word to make stronger, two words to link (a‿b), the melody at the end of a sentence (↗ ↘), or keeping up with the speaker. Judge against their route (Starter and Base used the slower copy and more help). Never say the notes or the transcript came from a machine. Big parts left out: one point says so kindly. An empty or silent recording: tell them kindly to record a new go and hand it in again.",
          ...(L.length?["LEVEL (Roger, 24 Nov 2026: every activity gets a level from term 2): also give each recording one level for criterion "+L.join(", ")+" (NA, AS, AN or AE) for how close it is to the model, using these shadowing indicators, never the grammar or the words. An empty or silent recording is NA. Write nothing about the level in the correction (the student sees it beside it).",
            ...L.flatMap(c=>[o.crit&&o.crit[c]||c,...((o.ind||{})[c]||[]).map((d,i)=>`  ${DEG[i]}: ${d}`)])]:[])]
        :o.mode==="surprise"?["🎲 SURPRISE QUESTIONS (Roger, 21 Nov 2026): the student pressed record and then answered four questions they had NOT seen before, from easy to harder ([Questions asked]); [Help used] = they tapped for help words. They never see a mark or a level, only what to improve.",
          "Write as their teacher, in the first person, with no signature, warm and encouraging: ONE short sentence on something they did well, then the TWO or THREE most useful things to improve, each short and concrete: quote their words → the better version, or a tip (answer every question, add a reason or a detail, use the LS grammar such as now vs usually, a word they mispronounced from the Notes from the recording). Base it on the Transcript of the recording (written from the audio) and the Notes from the recording. Judge against their route (Starter and Base had help and shorter answers). Never correct spelling or punctuation. Never say the notes or the transcript came from a machine. A question left unanswered: one point says so kindly. An empty or silent recording: tell them kindly to do a new round and hand it in again.",...LVSP]
        :["Write as their teacher, in the first person, with no signature. Each correction: one thing done well; the two or three most useful mistakes, each with the correct form (quote their words → the right version); one thing to try next time. Keep it short (two to five sentences), warm and concrete, in the language given, for what their route asked (Starter and Base had more support and shorter tasks). A spoken transcript comes from speech recognition: do not correct spelling or punctuation there, only words and grammar. When there is also a Transcript of the recording (Transcripció de la gravació), it was written from the audio itself and is the more accurate one: base the correction on it. SPEAKING AND TALK are for learning (Roger, 8 Nov 2026): be encouraging, not strict; focus on whether they did the task and on their pronunciation, using the Notes from the recording (a listener heard the audio: task, pronunciation, well done, next time), with at most one grammar point and only if it blocks the meaning. Never say the notes or the transcript came from a machine. Empty work: tell them kindly to do it and hand it in again.",
          // Roger, 7 Nov 2026 (a Speaking transcript with 568 characters pasted got a normal correction): speech recognition never pastes,
          // so a transcript with a [paste log] was typed or pasted, not spoken. Clearly pasted ones (ELMark.pasted) go back to redo at once.
          "NOT SPOKEN: a line [paste log] means text was pasted into the transcript box (speech recognition never pastes). When most of the transcript was pasted, they did not speak it: still write the correction, and flag it.",...LVSP]),""];
    const body=o.students.flatMap(s=>[`=== ${s.code} · route ${s.route||"–"} · ${o.mode==="reply"?"answer":"correction"} in ${s.ca?"Catalan":"English"}${o.mode==="writing"&&s.exam?" · exam writing "+s.exam:""}${s.adapt?" · ADAPTED: "+s.adapt:""}`,
      ...(o.mode==="writing"&&s.ty?[`[writing log] ${tyText(s.ty)}`]:o.mode!=="reply"&&s.ty&&+s.ty.p>0?[`[paste log] ${tyText(s.ty)}`]:[]),
      ...(s.fields||[]).map(f=>`[${f.l}] ${String(f.v||"").replace(/\s+/g," ").trim()||"(empty)"}`),""]);
    const LV1=L.length?L.map(c=>c+"=<level>").join("; "):"-",LVX=L.length?["Levels must be exactly NA, AS, AN or AE."]:[];
    const fmt=["ANSWER FORMAT (strict: the site reads it automatically). Reply with ONLY these lines, in a single code block, nothing before or after:",
      `${V} | ${o.aid} | ${o.step} | ${o.group}`,
      ...(o.mode==="writing"?[`<code> | ${L.length?L.map(c=>c+"=<level>").join("; "):"-"} | <comment> ## <their words> => <correct form> :: <why> ## <their words> => <correct form> :: <why> ## TEXT: <their text corrected, changes in *asterisks*>`,
          `For a flagged text add a fourth part at the end of its line: <code> | ${L.length?"… ":"- "}| <the correction as above> | COPY? <short reason for the teacher, in English>`,...(L.length?["Levels must be exactly NA, AS, AN or AE."]:[])]
        :o.mode==="shadow"?[`<code> | ${LV1} | <one thing done well> ## <thing to improve> ## <thing to improve> ## <thing to improve, optional>`,...LVX]
        :o.mode==="surprise"?[`<code> | ${LV1} | <one thing done well> ## <thing to improve> ## <thing to improve> ## <thing to improve, optional>`,...LVX]
        :[`<code> | ${LV1} | <the ${o.mode==="reply"?"answer":"correction"}, on one line>`,...(o.mode==="reply"?[]:[`For a transcript that was not spoken add a fourth part: <code> | ${L.length?"… ":"- "}| <the correction> | COPY? pasted, not spoken`]),...LVX]),
      "(one line per student, every code above, same order)","END",
      "Never write | inside the correction. Never add names."];
    return [...head,"STUDENTS",...body,...fmt].join("\n");
  }
  // Everything in a learning path's saved state that gets a correction without a level (Roger, 31 Oct 2026: "if they work more, they
  // can have all the corrections"): hand-ins (state.steps) and the texts of writing and speaking panels (final version, else the text
  // sent for AI feedback, else the text of a done panel). skip = the steps marked with levels. → {step: {fields:[{l,v}], date, ty, title}}
  // form: the id of a Reflect form panel (Roger, 31 Oct 2026): its saved card (state.form) is answered personally, not corrected.
  const FORM={can:"My scores (1-4) for the unit goals",improve:"What improved most",helped:"What helped me most",goal:"My goal for the next LS"};
  function fbItems(st,skip,form){st=st||{};skip=skip||new Set();const out={},R=/_(beginners|insecure|safe|daring|native)$/,has=v=>String(v||"").trim();
    if(form){const f=Object.entries(st.form||{}).filter(([,v])=>has(v)).map(([k,v])=>({l:FORM[k]||k,v}));return (st.done||{})[form]&&f.length?{[form]:{fields:f,date:(st.doneAt||{})[form]||null,ty:null,title:"Reflection",mode:"reply"}}:{}}
    for(const [k,h] of Object.entries(st.steps||{})){const f=((h&&h.f)||[]).filter(x=>has(x.v));if(!skip.has(k)&&f.length)out[k]={fields:f,date:h.date||null,ty:h.ty||null,title:h.title||null,...(h.w?{mode:"writing"}:h.sq?{mode:"surprise"}:h.sh?{mode:"shadow"}:{})}}
    const keys=new Set([...Object.keys(st.drafts||{}),...Object.keys(st.finals||{}),...Object.keys(st.texts||{}).filter(k=>(st.done||{})[k.replace(R,"")])]);
    for(const k of keys){const id=k.replace(R,"");if(skip.has(id)||out[id])continue;const f=(st.finals||{})[k],t=(st.texts||{})[k],d=(st.drafts||{})[k];
      const text=has((f&&f.text)||t||(d&&d.text));if(!text)continue;
      out[id]={fields:[{l:f?"Final version":"Text",v:text},...(f&&has(f.changed)?[{l:"What I changed",v:f.changed}]:[])],date:(f&&f.at)||(d&&d.at)||null,ty:null,title:null,...(/speak|talk/.test(id)?{}:{mode:"writing"})}}
    return out}
  // A writing correction from the sheet's one line ("comment ## words => right :: why ## … ## TEXT: corrected") as the text the student
  // gets (replies[step]): the comment, one "✗ words → right — why" line per mistake, and "✅ " + the corrected text (changes in *…*).
  // shared/js/el-corrections.js shows the ✗ lines as a table; anywhere else it reads as plain text.
  function fbText(fb){const ps=String(fb||"").split(/\s*##\s*/).map(x=>x.trim()).filter(Boolean);if(ps.length<2)return String(fb||"").trim();
    const out=[],rows=[];let text="";
    for(const x of ps){const t=/^TEXT\s*:\s*([\s\S]*)$/i.exec(x),m=/^([\s\S]+?)\s*=>\s*([\s\S]+?)(?:\s*::\s*([\s\S]*))?$/.exec(x);
      if(t)text=t[1].trim();else if(m)rows.push("✗ "+m[1].trim()+" → "+m[2].trim()+(m[3]&&m[3].trim()?" — "+m[3].trim():""));else out.push(x)}
    return [out.join(" "),...(rows.length?["",...rows]:[]),...(text?["","✅ "+text]:[])].join("\n").trim()}
  // 🎲 Surprise questions: "well done ## tip ## tip" from the sheet as the text the student gets (replies[step]): the sentence, then one
  // "➜ " line per thing to improve (shared/js/el-corrections.js shows them under "Things to improve").
  function sqText(fb){const ps=String(fb||"").split(/\s*##\s*/).map(x=>x.trim()).filter(Boolean);if(ps.length<2)return String(fb||"").trim();
    return [ps[0],"",...ps.slice(1).map(x=>"➜ "+x.replace(/^➜\s*/,""))].join("\n")}
  // the writing log in words: "pasted 180 characters (the text has 200) · 40 keys typed · 3 min writing"
  function tyText(t){return `pasted ${t.p||0} characters (the text has ${t.n||0}) · ${t.k||0} keys typed · ${t.s>=60?Math.round(t.s/60)+" min":(t.s||0)+" s"} writing${t.c?` · ${t.c} characters refused (dictated or swiped in chunks)`:""}`}
  // the answer: {err} or {group, rows:[{code, lv:{c: level}, fb, flag (the COPY? reason or "")}], bad:[lines left out], missing:[codes without a line]}
  function parse(txt,o){   // o = {aid, step, crits, codes: Map code → anything}
    const ls=String(txt||"").replace(/```[a-z]*/gi,"").split(/\r?\n/).map(l=>l.trim()).filter(Boolean),h=ls.findIndex(l=>l.replace(/\s+\|/,"|").startsWith(V+"|"));
    if(h<0)return {err:`No “${V} | …” line found: paste the whole answer.`};
    const [,aid,step,group]=ls[h].split("|").map(x=>x.trim());
    if(aid!==o.aid||step!==o.step)return {err:`This answer is for ${aid} · ${step}, not for this sheet.`};
    const rows=[],bad=[],seen=new Set();
    for(const l of ls.slice(h+1)){if(/^END$/i.test(l))break;const p=l.split("|").map(x=>x.trim());
      if(!o.codes.has(p[0])||seen.has(p[0])){bad.push(l);continue}const lv={};
      (p[1]||"").split(";").forEach(x=>{const r=/^(.+?)\s*=\s*(NA|AS|AN|AE)$/i.exec(x.trim());if(r&&o.crits.includes(r[1].trim()))lv[r[1].trim()]=r[2].toUpperCase()});
      if(!o.crits.every(c=>lv[c])){bad.push(l);continue}seen.add(p[0]);const ri=p.findIndex((x,i)=>i>1&&/^REDO\??(\s|:|$)/i.test(x)),q=ri<0?p:p.slice(0,ri),fi=q.findIndex((x,i)=>i>1&&/^COPY\??(\s|:|$)/i.test(x));
      rows.push({code:p[0],lv,fb:(fi<0?q.slice(2):q.slice(2,fi)).join(" ").trim(),flag:fi<0?"":q.slice(fi).join(" ").replace(/^COPY\??:?\s*/i,"").trim()||"possible copy",
        redo:ri<0?"":p.slice(ri).join(" ").replace(/^REDO\??:?\s*/i,"").trim()||"not a real try"})}
    return {group,rows,bad,missing:[...o.codes.keys()].filter(c=>!seen.has(c))};
  }
  // When a step is ready to mark in a group: its last session in the plan (the due day; the line that names the activity or its
  // "LPn") ticked in the time plan, plus 7 days. Ticks keep the day they were ticked; an older tick (true) counts from the due day.
  // o = {p: EL_PLAN[ls], gi: the group's column, due, title, ticks: teacherPlan/{group}.ticks, ls}
  // A moment with atOnce: true (writings and Talk transcripts, from LS3; Roger, 1 Nov 2026) is ready the day it is handed in: Claude
  // marks it in the next Wednesday run, with no tick needed. Since 7 Nov 2026 every learning-path level step (Reading log, Listening chart,
  // Research card / Fact file) is atOnce too; only the final product steps still wait for a tick. from is long past, so each hand-in counts from the day it came in (ELMark.late).
  function ready(o){const W=window.ELWeek;if(o.atOnce)return {due:o.due||null,line:null,done:null,from:"2000-01-01",atOnce:true};
    if(!o.p||!o.due||o.gi<0)return {};
    const lines=r=>String(r.g?r.g[o.gi]||"":r.what||"").split("\n").filter(Boolean);
    const date=(r,l)=>{const m=/^\w{3} (\d{1,2})\b/.exec(l);if(!m||!r.from)return null;for(let j=0;j<7;j++){const d=W.add(r.from,j);if(+d.slice(8)===+m[1])return d}return null};
    const key=String(o.title||"").split(":")[0].toLowerCase().slice(0,14);let n=null,line=null;
    o.p.rows.forEach(r=>lines(r).forEach(l=>{const q=!n&&l.toLowerCase().includes(key)&&/\bLP(\d+)\b/.exec(l);if(q)n=q[1]}));   // "LP2 What are they doing? (1/2)" … "LP2 (2/2)"
    o.p.rows.forEach(r=>lines(r).forEach(l=>{if(date(r,l)===o.due&&(l.toLowerCase().includes(key)||n&&new RegExp("\\bLP"+n+"\\b").test(l)))line=l}));
    // the agenda (dashboard, 6 Nov 2026) has no "Homework by …" line on the due day: then the last class that names it, before or on that day
    if(!line){let best=null;o.p.rows.forEach(r=>lines(r).forEach(l=>{const d=date(r,l);if(d&&d<=o.due&&(l.toLowerCase().includes(key)||n&&new RegExp("\\bLP"+n+"\\b").test(l))&&(!best||d>=best))best=d,line=l}))}
    const mv=line&&((o.p._moved||{})[o.gi]||{})[line],ad=line&&((o.p._added||{})[o.gi]||{})[line],tk=o.ticks||{},t=line&&(tk[o.ls+"|"+line]||mv&&tk[o.ls+"|"+mv.orig]||ad&&tk[o.ls+"|"+ad.key]),   // a moved session keeps a tick given before the move
          done=t?(typeof t==="string"?t:o.due):null;
    return {due:o.due,line,done,from:done?W.add(done,7):null};
  }
  // Claude's marking runs every weekday at 17:43 and students see the corrections as soon as they are written (Roger, 24 Nov 2026: "I want the corrections on weekdays at 17:33", then saved 17:43; first 15:13 with students seeing them at 17:00: "all the writing
  // and corrections everyday at 17 except for weekends"; it was Wednesday only from 1 Nov 2026). A piece
  // (ready on day `since`: a level moment's ready day or later hand-in, or a hand-in waiting for a correction) is late when it was ready
  // before the last run (the last weekday before today) and still has nothing: by then that run should have done it. The day of a run itself never counts as
  // late (the piece may have come in after the run). Same rule on the dashboard (❌ Claude's marking is late) and in marks.mjs audit.
  // the last weekday before today (Monday to Friday; 0 = Sunday)
  function lastRun(today){const W=window.ELWeek,d=new Date(today+"T12:00:00Z").getUTCDay();return W.add(today,-(d===1?3:d===0?2:1))}
  function late(since,today){return !!since&&since<lastRun(today)}
  // ---- Students' comments on hand-ins, answered by Claude (Roger, 31 Oct 2026: "Claude should answer properly with context").
  // h = the hand-in (state.steps[step]), x = results/{activity}. A comment still needs an answer unless it only says "no problem"
  // (elNoComment), the teacher marked it "No reply needed" (seen), the teacher answered it (replies[step] not written by the marking,
  // fbBy[step], nor by the corrections without a level, fbSig[step]), or Claude answered this very comment (answers[step] = {t, q, at}; a new comment opens it again).
  // asked(): Claude handed it to the teacher (ask[step] = {why, q, at}); then it waits in the To do as 🙋 and Claude leaves it.
  const q=h=>String((h&&h.comment)||"").trim();
  // A step sent back to redo (flags[step].done "redo": ↺ Redo on the dashboard, or Beltran's own redo in marks.mjs) has its answer: the Redo
  // note. Its comment waits again only on the next hand-in (Roger, 25 Nov 2026: a Reading log sent back to redo still asked him to answer its "4r").
  const redone=(h,x,step)=>{const f=((x||{}).flags||{})[step];return !!f&&f.done==="redo"&&!(String((h&&h.date)||"")>String(f.at||""))};
  function open(h,x,step){x=x||{};const c=q(h);if(!c||(window.elNoComment&&elNoComment(c))||(x.seen||{})[step]||redone(h,x,step))return false;
    if((x.replies||{})[step]&&!(x.fbBy||{})[step]&&!(x.fbSig||{})[step])return false;   // fbSig: a correction without a level (marks.mjs fb-apply)
    const an=(x.answers||{})[step];return !(an&&an.q===c)}
  const asked=(h,x,step)=>{const k=((x||{}).ask||{})[step];return !!(k&&k.q===q(h))};
  const CV="EL-ANSWERS v1";
  // o = {date, items:[{id ("Q1"…), code, route, ca, ls, title, step, stepName, content (the file with the step and its texts), fields:[{l,v}], comment}]}
  function commentSheet(o){
    const head=[`${CV} SHEET · ${o.date}`,"",
      "Students of English in a Catalan secondary school (2 ESO and 4 ESO) wrote these comments to their teacher when they handed in a step of a Learning Path on the English Lab website. Answer each one as their teacher would: kind, short (one to four sentences), concrete and useful.",
      "Before answering, read the step in the content file given (the panel with that step id, and any text, audio transcript or model it refers to), so the answer fits what the student was doing. Use the student's hand-in too. Explain a word or an idea with the sentence or example from the Learning Path. Never give the answers of an assessed task, never mention marks, levels or that a step is assessed.",
      "Answer in the language given (Catalan for Starter and Base, English for Core, Plus and Pro), in simple words for that route.",
      "VOICE: you write as the students' teacher, Roger, in the first person (\"I liked…\", \"next time try…\"). Students must read it as their teacher's own words: never mention AI, Claude, a computer, an automatic correction or this sheet, and never sign it. Never write the student's name or surname, not even to greet them (Roger, 17 Nov 2026: it feels automatic). Catalan for the Starter route and students with no route, English for Base, Core, Plus and Pro, always (each student's line says which).",
      "Hand to the teacher instead (FORYOU), without answering, anything that needs the teacher's decision or care: handing in again or late, deadlines, exams, marks, a route change, a problem with the website, a personal, family or health matter, a conflict with classmates, anything worrying, rude or unclear.","","COMMENTS"];
    const body=o.items.flatMap(i=>[`=== ${i.id} · ${i.code} · route ${i.route||"–"} · answer in ${i.ca?"Catalan":"English"}`,`[Where] ${i.ls} · ${i.title} · step "${i.step}" (${i.stepName}) · content: ${i.content}`,
      ...(i.fields||[]).map(f=>`[${f.l}] ${String(f.v||"").replace(/\s+/g," ").trim()||"(empty)"}`),`[COMMENT] ${String(i.comment).replace(/\s+/g," ").trim()}`,""]);
    const fmt=["ANSWER FORMAT (strict: read automatically). Reply with ONLY these lines, in a single code block:",`${CV}`,
      "<id> | <code> | <step> | ANSWER | <the answer to the student, on one line>",
      "<id> | <code> | <step> | FORYOU | <one short line for the teacher, in English: what the student needs>",
      "(one line per comment, every id above)","END","Never write | inside a text. Never add names."];
    return [...head,...body,...fmt].join("\n");
  }
  // {err} or {rows:[{id, code, step, kind: "ANSWER"|"FORYOU", text}], bad, missing}; o.items as in commentSheet
  function parseComments(txt,o){
    const ls=String(txt||"").replace(/```[a-z]*/gi,"").split(/\r?\n/).map(l=>l.trim()).filter(Boolean),h=ls.findIndex(l=>l===CV);
    if(h<0)return {err:`No “${CV}” line found.`};
    const by=new Map(o.items.map(i=>[i.id,i])),rows=[],bad=[],seen=new Set();
    for(const l of ls.slice(h+1)){if(/^END$/i.test(l))break;const p=l.split("|").map(x=>x.trim()),i=by.get(p[0]),k=(p[3]||"").toUpperCase();
      if(!i||seen.has(p[0])||p[1]!==i.code||p[2]!==i.step||!["ANSWER","FORYOU"].includes(k)||!p.slice(4).join(" ").trim()){bad.push(l);continue}
      seen.add(p[0]);rows.push({id:p[0],code:p[1],step:p[2],kind:k,text:p.slice(4).join(" ").trim()})}
    return {rows,bad,missing:[...by.keys()].filter(c=>!seen.has(c))};
  }
  // Redo (Roger, 4 Nov 2026): the note a student gets when a possible copy is sent back, with the reason from the writing log
  // ("when I send redo I want students see why, like text copied in 1 minute"), in their language (ca = Starter, Base or no route).
  // Used by the dashboard's Check dialog (editable there) and by tools/marking/marks.mjs (automatic redo, below).
  const REDO={ca:"El professor vol que tornis a fer aquesta tasca, amb les teves paraules. Després entrega-la una altra vegada.",en:"Your teacher would like you to do this task again, in your own words. Then hand it in again."};   // not "in class" (Roger, 4 Nov 2026: "simply redo")
  function redoWhy(ty,why,ca){const t=ty||{},out=[],n=+t.n||0,p=+t.p||0,k=+t.k||0,sec=+t.s||0;
    const tm=sec<60?(ca?sec+" segons":sec+" seconds"):(m=>ca?m+(m===1?" minut":" minuts"):m+(m===1?" minute":" minutes"))(Math.max(1,Math.round(sec/60)));
    // p counts every paste, so it can be more than the text (pasted several times)
    if(p>=20&&/spoken/i.test(why||""))out.push(ca?"has enganxat el text en lloc de dir-lo amb el micròfon":"you pasted the text instead of saying it into the microphone");
    else if(p>=20)out.push(p>=n?(ca?"has enganxat el text sencer en lloc d’escriure’l":"you pasted the whole text instead of writing it"):(ca?`has enganxat ${p} dels ${n} caràcters del text`:`you pasted ${p} of the ${n} characters of your text`));
    if(ty&&n&&k<n/2&&!/spoken/i.test(why||""))out.push(ca?`només has escrit ${k} lletres amb el teclat per a un text de ${n}`:`you only typed ${k} keys for a text of ${n} characters`);
    if(ty&&sec&&(sec<180||p>=20))out.push(ca?`l’has fet en ${tm}`:`you did it in ${tm}`);
    if(/level|vocab|above|grammar/i.test(why||""))out.push(ca?"el nivell d’anglès és molt més alt del que fas servir normalment":"the English is far above the level you usually write at");
    if(!out.length)out.push(ca?"el text no sembla escrit per tu":"the text doesn't look like your own writing");
    return (ca?"Per què: ":"Why: ")+(out.length>1?out.slice(0,-1).join(", ")+(ca?" i ":" and ")+out[out.length-1]:out[0])+"."}
  const redoNote=(ty,why,ca)=>(ca?REDO.ca:REDO.en)+" "+redoWhy(ty,why,ca);
  // Clearly pasted (Roger, 4 Nov 2026: "when this happens and you see it on Wednesdays, you can automatically send redo"): most of the
  // text came in by pasting and little was typed. A possible copy like this is sent back at once by the Wednesday run (marks.mjs), with
  // the note above; any other possible copy still waits for the teacher. Never for the Pro route.
  // The keys count Backspace too (el-typing.js), so deleting part of a long paste looked like typing (Roger, 7 Nov 2026, on a text with
  // 646 characters pasted for 383 kept, 271 keys in 16 s: "it's evident, why didn't you do it automatically?"): the characters pasted
  // beyond the final text (p − n) were deleted, and those keys are not counted as typed.
  const pasted=t=>{t=t||{};const n=+t.n||0,p=+t.p||0,typed=(+t.k||0)-Math.max(0,p-n);return n>=40&&p>=0.8*n&&typed<0.5*n};
  return {V,codes,sheet,parse,ready,lastRun,late,tyText,fbItems,fbText,sqText,q,open,asked,redone,CV,commentSheet,parseComments,REDO,redoWhy,redoNote,pasted,SHADOW_IND};
})();
