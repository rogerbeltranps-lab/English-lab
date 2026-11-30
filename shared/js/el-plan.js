// Teaching calendar per LS, shown on the teacher dashboard. Edit the rows here when the plan changes.
// term: rows start a new term block when it changes. assess: what that term's mark is built from.
// groups: one column per class group; each row lists that group's dated sessions (one per line).
// due: last session of each activity per group (same order as groups), YYYY-MM-DD; "done on time" on the dashboard means done by the end of that day.
//   The student board lists each activity in the week of its due date and reminds the student when it is past and not done.
// optional: optional activities (homework) per group, same shape as due; the floating to-do list (el-todo.js) shows them on that day, never late.
// exam: exam day per group (same order as groups), YYYY-MM-DD. from: Monday of each row's week, YYYY-MM-DD (finds "this week").
// tips: teaching tips for the teacher's checklist (dashboard Time plan tab, never shown to students): [text, tip]; the tip appears under
//   every session line that contains the text (for example "LP2 (2/2)" or "Recall checkpoint 1"). Short, practical, taken from the LS docs.
// report: term whose report each grade block of EL_GRADING[ls] goes in ({exam:1,gv:1,fp:2,other:2}), as in `terms`. Without it, the
//   dashboard's whole-year view uses the block's date (exam day, last due day of its activities; term ends: EL_TERMS in el-points.js).
// A new plan (for example 2 ESO LS2) is one more entry with these fields; groups use the names "2ESO-A", "2ESO-B"…
window.EL_PLAN={
  "4eso-seasons-and-celebrations":{
    note:"Starts 26 Oct 2026. 4ESO-A: Mon 8:30 · Wed 12:00 · Fri 13:00. 4ESO-B: Mon 15:00 · Tue 9:30 · Wed 10:30. Term 1 ends on 20 Nov; the exam is on Mon 23 Nov for both groups and its mark stays in the term 1 block. The final product starts the week after the exam (30 Nov) and its mark goes into the term 2 report. LP = Learning Path.",
    terms:{
      1:{title:"Term 1 · Learning Paths and exam",assess:"Exam (35 %) + daily work in the learning paths (40 %, automatic) · criteria 4.1, 2.2, 5.1 (exam, LP2 reading log, LP3 listening chart) · other competences start from the Learning Paths (docs/4eso/ls2-seasons-and-celebrations/grading.md)"},
      2:{title:"Term 2 · Final product",assess:"Final product (25 %: my part, email, my source, teamwork, process) + other competences (20 %: LP6 research card and the final product content rows) · criteria 3.2, 5.1, 4.2 · 6.1, 1.1, 1.2, CC1 1.3, CC3 3.2 · marked in two rounds: round 1 after step 2 (my source, research sheet), round 2 after submitting (video, email, teamwork, process) · the LS2 mark closes here"}
    },
    groups:["4ESO-A","4ESO-B"],
    exam:["2026-11-23","2026-11-23"],
    report:{exam:1,gv:1,fp:2,other:2},   // as in terms above; the exam is on 23 Nov, after term 1 ends, but its mark is in the term 1 report (Roger, 27 Oct 2026)
    // Homework (Roger, 31 Oct 2026): a path's Speaking, Talk and Listen again are homework for the class after its second class, so
    // `due` is that day; practice, grammar and mixed practice are done in class and still count on time by the path's last class.
    stepDue:{
      "4eso/ls2-where-traditions-come-from":{practice:["2026-11-06","2026-11-03"],grammar:["2026-11-06","2026-11-03"],mixed:["2026-11-06","2026-11-03"]},
      "4eso/ls2-plan-the-day":{practice:["2026-11-11","2026-11-09"],grammar:["2026-11-11","2026-11-09"],mixed:["2026-11-11","2026-11-09"]},
      "4eso/ls2-write-to-the-head-teacher":{practice:["2026-11-16","2026-11-11"],grammar:["2026-11-16","2026-11-11"],mixed:["2026-11-16","2026-11-11"]}
    },
    due:{
      "4eso/ls2-getting-started":["2026-10-26","2026-10-26"],
      "4eso/ls2-celebrations-around-the-world":["2026-11-02","2026-10-28"],
      "4eso/ls2-recall-checkpoint-1":["2026-11-02","2026-11-02"],
      "4eso/ls2-where-traditions-come-from":["2026-11-09","2026-11-04"],
      "4eso/ls2-plan-the-day":["2026-11-13","2026-11-10"],
      "4eso/ls2-write-to-the-head-teacher":["2026-11-18","2026-11-16"],
      "4eso/ls2-recall-checkpoint-2":["2026-11-09","2026-11-03"],
      "4eso/ls2-recall-checkpoint-3":["2026-11-13","2026-11-10"],
      "4eso/ls2-recall-checkpoint-4":["2026-11-16","2026-11-16"],
      "4eso/ls2-sample-exam":["2026-11-20","2026-11-17"],
      "4eso/ls2-research-it-right":["2026-11-27","2026-11-25"],
      "4eso/ls2-celebration-day-proposal":["2026-12-11","2026-12-14"],
      "4eso/ls2-reflect":["2026-12-14","2026-12-15"]
    },
    rows:[
      {term:1,from:"2026-10-26",when:"Week 1 · 26–30 Oct",g:[
        "Mon 26 · LP1 Getting started\nWed 28 · LP2 Celebrations around the world (1/2)",
        "Mon 26 · LP1 Getting started\nTue 27 · LP2 Celebrations around the world (1/2) · self-study\nWed 28 · LP2 (2/2)"],
        note:"29 Oct: Castanyada/Halloween at school · 30 Oct: no school"},
      {term:1,from:"2026-11-02",when:"Week 2 · 2–6 Nov",g:[
        "Mon 2 · Recall checkpoint 1 (10 min) · LP2 (2/2)\nWed 4 · LP3 Where traditions come from (1/2) · self-study\nFri 6 · Form same-route groups, choose the celebration · LP3 (2/2)\nHomework by Mon 9 · LP3 Speaking and Talk",
        "Mon 2 · Recall checkpoint 1 (10 min) · form same-route groups, choose the celebration · LP3 Where traditions come from (1/2)\nTue 3 · LP3 (2/2) · Recall checkpoint 2 (last 10 min)\nHomework by Wed 4 · LP3 Speaking and Talk\nWed 4 · LP4 Plan the day (1/2) · self-study"]},
      {term:1,from:"2026-11-09",when:"Week 3 · 9–13 Nov",g:[
        "Mon 9 · Recall checkpoint 2 (10 min) · LP4 Plan the day (1/2)\nWed 11 · LP4 (2/2)\nHomework by Fri 13 · LP4 Speaking, Talk and Listen again\nFri 13 · Recall checkpoint 3 (10 min) · LP5 Write to the head teacher (1/2)",
        "Mon 9 · LP4 (2/2)\nHomework by Tue 10 · LP4 Speaking, Talk and Listen again\nTue 10 · Recall checkpoint 3 (10 min) · LP5 Write to the head teacher (1/2)\nWed 11 · LP5 (2/2)\nHomework by Mon 16 · LP5 Speaking, Talk and Listen again"]},
      {term:1,from:"2026-11-16",when:"Week 4 · 16–20 Nov",g:[
        "Mon 16 · Recall checkpoint 4 (10 min) · LP5 (2/2)\nHomework by Wed 18 · LP5 Speaking, Talk and Listen again\nWed 18 · Catch-up and review\nFri 20 · Sample exam",
        "Mon 16 · Recall checkpoint 4 (10 min) · Catch-up\nTue 17 · Sample exam\nWed 18 · Review the sample exam"],
        note:"20 Nov: term 1 ends · the exam is on Mon 23 Nov"},
      {term:2,from:"2026-11-23",when:"Week 5 · 23–27 Nov",g:[
        "Mon 23 · EXAM\nWed 25 · LP6 Research it right (1/2)\nFri 27 · LP6 (2/2) · Step 1 My source",
        "Mon 23 · EXAM\nTue 24 · LP6 Research it right (1/2) · self-study\nWed 25 · LP6 (2/2) · Step 1 My source"],
        note:"Mon 23: LS2 exam (its mark is in the term 1 block) · Self-assessment week · LP6 gives piece 3 (research card), which step 0 needs next week"},
      {term:2,from:"2026-11-30",when:"Week 6 · 30 Nov–4 Dec",g:[
        "Mon 30 · Event plan · Step 0 My pieces · Step 2 My contribution · Round 1 marking\nWed 2 · Google Slides\nFri 4 · Rehearse the parts · Step 3 My part",
        "Mon 30 · Event plan · Step 0 My pieces · Step 2 My contribution · Round 1 marking\nTue 1 · Google Slides\nWed 2 · Rehearse the parts · Step 3 My part"],
        note:"The final product starts the week after the exam · Round 1 (my source, research sheet): marking PDF from the dashboard, feedback before the rehearsal"},
      {term:2,from:"2026-12-07",when:"Week 7 · 7–11 Dec",g:[
        "Wed 9 · Record the draft video\nFri 11 · Feedback to another group · fix the video · Step 4 My email · Submit on Classroom (deadline)",
        "Wed 9 · Record the draft video"],
        note:"7–8 Dec: no school"},
      {term:2,from:"2026-12-14",when:"Week 8 · 14 Dec",g:[
        "Mon 14 · Step 5 Teamwork · Reflect · Round 2 marking",
        "Mon 14 · Feedback to another group · fix the video · Step 4 My email · Submit on Classroom (deadline) · Round 2 marking\nHomework by Tue 15 · Step 5 Teamwork · Reflect"],
        note:"Round 2 (video, email, teamwork, process): marking PDF from the dashboard, video watched on Classroom · 15–18 Dec: projecte propi (all hours) · 22 Dec–7 Jan: holidays"}
    ],
    extra:"Every recall checkpoint is done in class, 10 minutes (Roger, 1 Nov 2026), and each one counts with its first try. Students need every checkpoint to open the next Learning Path (enable it with the Learning Path). The exam is on Mon 23 Nov for both groups, so both get a catch-up class. LP3, LP4 and LP5 now also have Talk (and LP4 and LP5 Listen again, 30 Oct): what does not fit in their two classes is finished at home (students do these alone with headphones) or in the catch-up class; the dates do not change. “Self-study” classes fall on the teacher's medical appointments: students work on the Learning Path on their own with the substitute and finish it as homework. 4ESO-B has five final product classes (4ESO-A six), so its teamwork and Reflect are homework. Until the exam, a class runs: checkpoint 10 min (or shadowing 5 min) · game-theory 10 (class A only) · together 10 (class A the path\u2019s listening on the projector, class B its reading or video chart, then students answer that step) · the path on their route 30\u201340 (the writing piece stays in class) · no final Blooket. Speaking, Talk, Listen again and one go of Shadowing are homework (Roger, 31 Oct 2026).",
    tips:[
      ["Homework by","A plan idea: students do not see it (Roger, 6 Nov 2026). If you don't finish in class, press 🏠 Set as homework next to it under “Homework to remind” (or on the session): then they see it on their board, in the ✅ To do button, in the Sunday email and in their calendar."],
      ["self-study","You are away (medical appointment): leave the substitute the Learning Path link. Students work on their own and finish it as homework for the next class. Nothing that needs you (checkpoints, groups, sample exam, rehearsals) is planned on these days."],
      ["LP1 Getting started","Start with the recall warm-up (My Real Routine) with no notes and before any review. Play the origins video for everyone; Insecure students can switch to the slow copy. End with “Which celebrations would you like to explore?”: you use the answers to form the groups next week."],
      ["LP2 Celebrations around the world","Practice, grammar and mixed practice count only as done (late counts the same), so let them retry freely; accuracy comes from the warm-ups and checkpoints. The reading has one text per route. The reading log is a hand-in: give it a level (NA · AS · AN · AE) on the dashboard, because it is the only level for 4.1 (the exam gives a score)."],
      ["LP2 (2/2)","Finish the grammar (It is celebrated / takes place / is held, on · in · at) and product piece 1. Level the LP2 reading logs this week while they are fresh."],
      ["Recall checkpoint 1","10 minutes at the very start of the class, no notes and before any review: the first try counts in the grammar and vocabulary block (students are not told; they only know that some activities are assessed). It opens LP3."],
      ["form same-route groups","You form the groups inside each route (Insecure 3, Safe and Daring 3–4), not friends' choice, so you can separate pairs that do not work well. Each group chooses its celebration today: pieces 2, 4 and 5 are about it."],
      ["Form same-route groups","You form the groups inside each route (Insecure 3, Safe and Daring 3–4), not friends' choice, so you can separate pairs that do not work well. Each group chooses its celebration today: pieces 2, 4 and 5 are about it."],
      ["LP3 Where traditions come from","The podcast is at Safe level for everyone; Insecure has the “Versió més lenta” button. The listening chart on the Mei and Noah videos is the level moment for 2.2: give it a level on the dashboard."],
      ["LP3 (2/2)","Product piece 2 is about the group's celebration. Recall checkpoint 2 is 10 minutes in class (4ESO-A: start of Mon 9; 4ESO-B: end of this class, before LP4 on the self-study day): the Learning Paths after it stay closed until it is done. It counts with its first try, like every checkpoint; students are not told which activities are assessed."],
      ["LP4 Plan the day","Future forms: going to (plans), will (decisions, predictions), Present Continuous (arrangements). Every route's event plan needs two actions so every student and family feels welcome (CC1 1.3): check they are there."],
      ["LP4 (2/2)","Recall checkpoint 3 is the first 10 minutes of the next class: it counts with its first try and opens LP5."],
      ["LP5 Write to the head teacher","Formal email: draft → AI feedback → final version. Insecure uses the guided template; Daring also answers one concern of the head teacher. The two welcome actions go in the email too."],
      ["LP5 (2/2)","Check every student saved the email as product piece 5: they paste it again in final product step 4."],
      ["Recall checkpoint 4","Counts (first try), and covers everything except LP6. Do it before the catch-up or the review."],
      ["Catch-up","Open the group's tab first: “n late” lists who still owes which activity, so you know who to sit with."],
      ["Sample exam","Same format and points as the real exam. Their email has no mark: ChatGPT gives them a table of their mistakes (correction and why) and the text corrected. Note the common mistakes and review them at the start of the exam day."],
      ["EXAM","The Google Forms are created closed: open the route's Form at the start and close it at the end. The exam audio (project files ls2/exam/audio) is played twice in class, never posted. Then enter the section scores and the email level on the dashboard."],
      ["LP6 Research it right","Term 2 starts here. The research card is handed in and marked per student (round 1): two sources for Insecure, three for Safe and Daring, each rated with two reasons and a credit line."],
      ["Step 1 My source","One source each, 3–5 notes in their own words, a credit line and reliable or not with two reasons."],
      ["Round 1 marking","Download the round 1 marking PDF from the dashboard (my source, research card) and give feedback before the rehearsal."],
      ["Google Slides","One or two slides per part, short text and an image, credits on the last slide. Do a short check-in with every Insecure group."],
      ["Rehearse the parts","Each part lasts 40–60 s (Insecure) or 35–45 s (Safe and Daring); the video 2–3 minutes. Step 3: their script, what they changed after the rehearsal and key notes."],
      ["Record the draft video","Every member presents their own part, with face and slides visible."],
      ["Step 4 My email","They paste the final email in step 4 so it reaches the round 2 marking PDF; Classroom is only for the video."],
      ["Submit on Classroom","Deadline today (4ESO-A Fri 11 Dec, 4ESO-B Mon 14 Dec): remind them the class before and check who has not submitted on Classroom."],
      ["Review the sample exam","Go through the common mistakes from the sample exam; the exam is on Mon 23."],
      ["Step 5 Teamwork","Peer assessment of each teammate: use it, with what you saw, to give one level less on the group rows to a student who did not contribute."],
      ["Reflect","Reflect reads their four checkpoint first tries. Talk about the gap between their self-assessment and your levels."],
      ["Round 2 marking","Round 2 marking PDF: the video rows once per group (watch it on Classroom), then my part, email, teamwork and process per student."]
    ]
  },
  "2eso-free-time-live":{
    note:"Starts 27 Oct 2026. 2ESO-A: Tue 12:00 · Thu 12:00 · Fri 8:30. 2ESO-B: Tue 10:30 · Thu 8:30 · Fri 9:30 (same days, so both groups follow the same plan). Term 1 ends on 20 Nov, so the exam is in term 1 and the final product (the vlog) is in term 2. No classes on 30 Oct, 7–8 Dec and 15–18 Dec (projecte propi), so the vlog is submitted on Thu 10 Dec. LP = Learning Path.",
    terms:{
      1:{title:"Term 1 · Learning Paths and exam",assess:"Exam (35 %) + daily work in the learning paths (40 %, automatic) · criteria 4.1, 2.2, 5.1 (exam, LP2 reading log, LP3 listening chart) · other competences start from the Learning Paths (docs/2eso/ls2-free-time-live/grading.md)"},
      2:{title:"Term 2 · Final product",assess:"Final product (25 %: my vlog, my script and slides, my source, process) + other competences (20 %: fact file and credits, recording and editing, screen tips) · criteria 3.2, 5.1, 4.2 · 6.2, CD2 2.2, CD4 4.5 · marked in two rounds: round 1 after step 2 (my source, fact file), round 2 after submitting (vlog, script, editing, tip, process) · the LS2 mark closes here"}
    },
    groups:["2ESO-A","2ESO-B"],
    exam:["2026-11-20","2026-11-20"],
    report:{exam:1,gv:1,fp:2,other:2},   // as in terms above
    // Homework (Roger, 31 Oct 2026): Speaking, Talk and Listen again are homework for the next class, so `due` is that day; practice,
    // grammar and mixed practice still count on time by the path's last class (LP4 2ESO-A and LP5: one class, so their homework is longer).
    stepDue:{
      "2eso/ls2-what-are-they-doing":{practice:["2026-11-06","2026-11-05"],grammar:["2026-11-06","2026-11-05"],mixed:["2026-11-06","2026-11-05"]},
      "2eso/ls2-now-or-usually":{practice:["2026-11-12","2026-11-10"],grammar:["2026-11-12","2026-11-10"],mixed:["2026-11-12","2026-11-10"]},
      "2eso/ls2-likes-and-screen-tips":{practice:["2026-11-17","2026-11-13"],grammar:["2026-11-17","2026-11-13"],mixed:["2026-11-17","2026-11-13"]},
      "2eso/ls2-write-your-vlog-script":{practice:["2026-11-19","2026-11-19"],grammar:["2026-11-19","2026-11-19"]}
    },
    due:{
      "2eso/ls2-getting-started":["2026-11-03","2026-10-29"],
      "2eso/ls2-what-are-they-doing":["2026-11-10","2026-11-06"],
      "2eso/ls2-recall-checkpoint-1":["2026-11-10","2026-11-06"],
      "2eso/ls2-now-or-usually":["2026-11-13","2026-11-12"],
      "2eso/ls2-likes-and-screen-tips":["2026-11-17","2026-11-17"],
      "2eso/ls2-write-your-vlog-script":["2026-11-26","2026-11-26"],   // Speaking and Talk after the exam (Roger, 31 Oct 2026); practice and grammar by Thu 19 (stepDue)
      "2eso/ls2-recall-checkpoint-2":["2026-11-13","2026-11-12"],
      "2eso/ls2-recall-checkpoint-3":["2026-11-17","2026-11-17"],
      "2eso/ls2-recall-checkpoint-4":["2026-11-19","2026-11-19"],
      "2eso/ls2-sample-exam":["2026-11-19","2026-11-19"],
      "2eso/ls2-check-the-source":["2026-11-26","2026-11-26"],
      "2eso/ls2-free-time-vlog":["2026-12-10","2026-12-10"],
      "2eso/ls2-reflect":["2026-12-11","2026-12-11"]
    },
    rows:[
      {term:1,from:"2026-10-26",when:"Week 1 · 26–30 Oct",g:[
        "Tue 27 · LP1 Getting started moved to Tue 3 Nov\nThu 29 · LP2 moved to next week",
        "Tue 27 · LP1 Getting started · self-study\nThu 29 · LP1 Getting started · self-study"],
        note:"29 Oct: Castanyada/Halloween at school · 30 Oct: no school"},
      {term:1,from:"2026-11-02",when:"Week 2 · 2–6 Nov",g:[
        "Tue 3 · LP1 Getting started · pair the vlog buddies (same route), choose the hobby or event\nThu 5 · LP2 What are they doing? (1/2)\nFri 6 · LP2 (2/2)\nHomework by Tue 10 · LP2 Speaking, Talk and Listen again",
        "Tue 3 · LP2 What are they doing? (1/2) · pair the vlog buddies (same route), choose the hobby or event\nThu 5 · LP2 (2/2)\nHomework by Fri 6 · LP2 Speaking, Talk and Listen again\nFri 6 · Recall checkpoint 1 (10 min) · LP3 Now or usually? (1/2)"],
        note:"The plan changed on 30 Oct: the exam stays on Fri 20 Nov"},
      {term:1,from:"2026-11-09",when:"Week 3 · 9–13 Nov",g:[
        "Tue 10 · Recall checkpoint 1 (10 min) · LP3 Now or usually? (1/2)\nThu 12 · LP3 (2/2)\nHomework by Fri 13 · LP3 Speaking and Talk\nFri 13 · Recall checkpoint 2 (10 min) · LP4 Likes and screen tips (one class)\nHomework by Tue 17 · LP4 mixed practice, Speaking, Talk and Listen again",
        "Tue 10 · LP3 (2/2)\nHomework by Thu 12 · LP3 Speaking and Talk\nThu 12 · Recall checkpoint 2 (10 min) · LP4 Likes and screen tips (1/2)\nFri 13 · LP4 (2/2)\nHomework by Tue 17 · LP4 Speaking, Talk and Listen again"]},
      {term:1,from:"2026-11-16",when:"Week 4 · 16–20 Nov",g:[
        "Tue 17 · Recall checkpoint 3 (10 min) · LP5 Write your vlog script (one class)\nHomework by Thu 19 · LP5 vocabulary, grammar and Listen again (Speaking and Talk after the exam)\nThu 19 · Recall checkpoint 4 (10 min) · Sample exam\nFri 20 · EXAM",
        "Tue 17 · Recall checkpoint 3 (10 min) · LP5 Write your vlog script (one class)\nHomework by Thu 19 · LP5 vocabulary, grammar and Listen again (Speaking and Talk after the exam)\nThu 19 · Recall checkpoint 4 (10 min) · Sample exam\nFri 20 · EXAM"],
        note:"20 Nov: term 1 ends · the final product starts next week"},
      {term:2,from:"2026-11-23",when:"Week 5 · 23–27 Nov",g:[
        "Tue 24 · LP6 Check the source (1/2) · self-study\nHomework by Thu 26 · LP5 Speaking and Talk (say your vlog script: first rehearsal)\nThu 26 · LP6 (2/2) · Fact file · Step 1 My source\nFri 27 · Step 0 My pieces · Step 2 My slides · Round 1 marking",
        "Tue 24 · LP6 Check the source (1/2) · self-study\nHomework by Thu 26 · LP5 Speaking and Talk (say your vlog script: first rehearsal)\nThu 26 · LP6 (2/2) · Fact file · Step 1 My source · self-study\nFri 27 · Step 0 My pieces · Step 2 My slides · Round 1 marking"],
        note:"Self-assessment week · Step 0 needs piece 3 (LP6 fact file), so it is due with step 2 · Round 1 (my source, fact file): marking PDF from the dashboard, feedback before recording"},
      {term:2,from:"2026-11-30",when:"Week 6 · 30 Nov–4 Dec",g:[
        "Tue 1 · Google Slides (photos, captions)\nThu 3 · Rehearse with the vlog buddy · Step 3 My script\nFri 4 · Record the first version",
        "Tue 1 · Google Slides (photos, captions)\nThu 3 · Rehearse with the vlog buddy · Step 3 My script\nFri 4 · Record the first version"]},
      {term:2,from:"2026-12-07",when:"Week 7 · 7–11 Dec",g:[
        "Thu 10 · Feedback for the vlog buddy · edit the video · Step 4 Record and edit · Submit on Classroom (deadline)\nFri 11 · Step 5 My tip · Reflect",
        "Thu 10 · Feedback for the vlog buddy · edit the video · Step 4 Record and edit · Submit on Classroom (deadline)\nFri 11 · Step 5 My tip · Reflect"],
        note:"7–8 Dec: no school · Round 2 (vlog, script, editing, tip, process): marking PDF from the dashboard during 14–18 Dec (projecte propi, no English classes), video watched on Classroom · 22 Dec–7 Jan: holidays"}
    ],
    extra:"Rearranged on 30 Oct: LP2 had not started yet (and 2ESO-A had not done LP1), and LP2–LP6 now have Talk and Listen again. The exam stays on Fri 20 Nov and the final product starts the week after. From 3 Nov each group has 8 classes before the exam: 2ESO-B does LP2, LP3 and LP4 in two classes each and LP5 in one; 2ESO-A also does LP1, so its LP4 is one class too. What does not fit in class (usually Talk, Listen again and Speaking, which students do alone with headphones) is homework by the date shown. Every checkpoint is the first 10 minutes of the class that opens the next Learning Path and counts with its first try. Students need every checkpoint to open the next Learning Path (enable it with the Learning Path). “Self-study” classes fall on the teacher's medical appointments: students work on the Learning Path on their own with the substitute and finish it as homework. 2ESO-B starts the LS with two self-study classes: take a few minutes on Tue 3 Nov for doubts, after checkpoint 1. Until the exam, a class runs: checkpoint 10 min (or shadowing 5 min) · game-theory 10 (class A only) · together 10 (class A the path\u2019s listening on the projector, class B its reading or video chart, then students answer that step) · the path on their route 30\u201340 (the writing piece stays in class) · no final Blooket. Speaking, Talk, Listen again and one go of Shadowing are homework (Roger, 31 Oct 2026).",
    tips:[
      ["Homework by","A plan idea: students do not see it (Roger, 6 Nov 2026). If you don't finish in class, press 🏠 Set as homework next to it under “Homework to remind” (or on the session): then they see it on their board, in the ✅ To do button, in the Sunday email and in their calendar."],
      ["self-study","You are away (medical appointment): leave the substitute the Learning Path link. Students work on their own and finish it as homework for the next class. Nothing that needs you (checkpoints, groups, sample exam, rehearsals) is planned on these days."],
      ["LP1 Getting started","Start with the recall warm-up (My Real Routine: routine verbs, Present Simple) with no notes. Warm-ups and checkpoints count with their first try (students are not told); practice only needs to be done. “Where are you?” is at Safe level for everyone; Insecure has the slow copy."],
      ["LP2 What are they doing?","Present Continuous with clothes, kit and weather. The reading log is a hand-in: give it a level (NA · AS · AN · AE) on the dashboard, because it is the only level for 4.1 (the exam gives a score)."],
      ["LP2 (2/2)","Finish the grammar (-ing spelling, short answers) and product piece 1, “In this photo…”. Level the reading logs this week."],
      ["Recall checkpoint 1","10 minutes at the very start of the class, no notes and before any review: the first try counts in the grammar and vocabulary block (students are not told; they only know that some activities are assessed). It opens LP3."],
      ["pair the vlog buddies","You pair the buddies inside each route. The vlog is individual: buddies research together and give feedback, but nothing is marked in pairs. Each student picks their own hobby or event today."],
      ["LP3 Now or usually?","Present Simple vs Present Continuous with time expressions. The listening chart on the Mei and Noah videos is the level moment for 2.2: give it a level on the dashboard."],
      ["LP3 (2/2)","Product piece 2, “I usually… but today…”. Recall checkpoint 2 is the first 10 minutes of the next class: the Learning Paths after it stay closed until it is done. It counts with its first try, like every checkpoint; students are not told which activities are assessed."],
      ["LP4 Likes and screen tips","like / love / hate + -ing and imperatives. “Screen smart” gives the tips. Product piece 4 (their screen tips) feeds the vlog's tips slide and step 5 (CD4 4.5)."],
      ["LP4 (2/2)","Recall checkpoint 3 is the first 10 minutes of Tue 17: it counts with its first try and opens LP5."],
      ["LP5 Write your vlog script","Show Noa's climbing vlog: seven slides (greeting · live now · usually · photo or facts · likes · tips · credits). The full script is product piece 5: Insecure 90–120 words with the template, Safe 130–170, Daring 170–220."],
      ["LP5 Write your vlog script (one class)","In class: the model, the seven parts and writing the script (piece 5). Vocabulary, grammar and Listen again are homework by Thu 19; Speaking and Talk wait until after the exam (by Thu 26), as the first rehearsal of the vlog. Check every student saved the script as piece 5: the sample exam writing is the same task."],
      ["LP4 Likes and screen tips (one class)","2ESO-A only: in class do the vocabulary, the listening, the grammar and piece 4 (their screen tips). Mixed practice, Speaking, Talk and Listen again are homework by Tue 17."],
      ["LP5 Speaking and Talk","Students say their vlog script (Speaking) and answer questions about it (Talk): the first rehearsal before Google Slides and recording. Moved after the exam so the days before it stay light (Roger, 31 Oct 2026). The LP5 deadline is Thu 26; practice and grammar still count on time only if done by Thu 19."],
      ["finish LP","Homework: the steps students can do alone with headphones (Talk, Listen again, Speaking). On the day, the group's tab shows who is late (“n late”)."],
      ["Recall checkpoint 2","10 minutes at the start of the class, no notes: the first try counts. It opens LP4, so do it before the Learning Path."],
      ["Recall checkpoint 3","10 minutes at the start of the class, no notes: the first try counts. It opens LP5, so do it before the Learning Path."],
      ["Recall checkpoint 4","10 minutes at the start of the class, before the sample exam: counts (first try), and covers everything except LP6."],
      ["Sample exam","Same format and points as the real exam. Their vlog script has no mark: ChatGPT gives them a table of their mistakes (correction and why) and the text corrected. Note the common mistakes and review them at the start of the exam day."],
      ["EXAM","The Google Forms are created closed: open the route's Form at the start and close it at the end. The exam audio (project files ls2-2eso/exam/audio) is played twice in class, never posted. Then enter the section scores and the writing level on the dashboard."],
      ["LP6 Check the source","Term 2 starts here. Insecure works from the given source (“Skateboarding”, Encyclopedia website). The fact file is piece 3 and a level moment for 4.2 and 6.2."],
      ["Step 1 My source","One source each, rated reliable or not with two reasons, and its credit."],
      ["Step 0 My pieces","Step 0 needs piece 3 (the LP6 fact file), so it is due with step 2."],
      ["Round 1 marking","Download the round 1 marking PDF from the dashboard (LP6 fact file, my source, fact file and credits) and give feedback before they record."],
      ["Google Slides","Seven slides as in the model vlog: a photo and a caption each, credits on the last slide (for a photo, who took it)."],
      ["Rehearse with the vlog buddy","The vlog lasts 1.5–2 minutes. Step 3: the final script, what they changed and key notes."],
      ["Record the first version","Buddies watch each other's first recording next class and give feedback (not marked)."],
      ["Submit on Classroom","Deadline today: check who has not submitted the vlog on Classroom before the end of the class."],
      ["Step 5 My tip","The screen tip they applied: the level moment for CD4 4.5 in round 2."],
      ["Reflect","Reflect reads their four checkpoint first tries. Talk about the gap between their self-assessment and your levels. Round 2 marking PDF during 14–18 Dec."]
    ]
  }
};
// Roger's weekly English timetable (2026–27), by EL_GROUPS id: "Day H:MM" class starts (one hour each). The teacher dashboard opens on the
// group in class at that moment and, when a class starts while it shows something else, asks whether to go there (ELWeek.classAt).
// off: days with no English classes (single days or [first, last]); add the next terms' holidays when the school calendar gives them.
window.EL_TIMETABLE={
  groups:{"4ESOA":["Mon 8:30","Wed 12:00","Fri 13:00"],"4ESOB":["Mon 15:00","Tue 9:30","Wed 10:30"],
    "2ESOA":["Tue 12:00","Thu 12:00","Fri 8:30"],"2ESOB":["Tue 10:30","Thu 8:30","Fri 9:30"]},
  off:["2026-10-30",["2026-12-07","2026-12-08"],["2026-12-15","2026-12-18"],["2026-12-22","2027-01-07"]],
  len:60   // minutes a class lasts
};
// 🗓 This is the starting timetable. The teacher edits it on the dashboard (🗓 Timetable, Roger 6 Nov 2026): it is saved in
// settings/timetable (the dashboard reads it and replaces this one) and each group's part in live/{group}.tt (student pages).
// End of the group's class going on at `at` (ms; from 5 minutes before it starts until it ends), as a time in ms, or null when the group
// has no class then. A pull-up made during a class is released when that class ends (Roger, 5 Nov 2026: "when I finish a class, this
// should be released"): the teacher writes it as `until` on the pull-up (ls/{id}.push[group], live/{group}.go).
window.elClassEnd=function(gid,at){const T=window.EL_TIMETABLE,d=new Date(at||Date.now());if(!T||!T.groups||!T.groups[gid])return null;
  const ymd=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  if((T.off||[]).some(o=>Array.isArray(o)?o[0]<=ymd&&ymd<=o[1]:o===ymd))return null;
  const dn=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()],m=d.getHours()*60+d.getMinutes();
  for(const sl of T.groups[gid]){const x=String(sl).match(/^(\w{3}) (\d{1,2}):(\d\d)$/);if(!x||x[1]!==dn)continue;const s=+x[2]*60+ +x[3];
    const len=+T.len||60;if(m>=s-5&&m<s+len){const e=new Date(d);e.setHours(0,0,0,0);return e.getTime()+(s+len)*60e3}}
  return null};
// Start of the group's class on day ymd ("2026-11-30"), as a time in ms (this computer's clock), or null when the timetable has no class
// for the group that day (a holiday too). Finishing a class after the bell (el-cm-agenda.js wrapUp with a day) needs it.
window.elClassStart=function(gid,ymd){const T=window.EL_TIMETABLE;if(!T||!T.groups||!T.groups[gid]||!ymd)return null;
  if((T.off||[]).some(o=>Array.isArray(o)?o[0]<=ymd&&ymd<=o[1]:o===ymd))return null;
  const d=new Date(ymd+"T00:00"),dn=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()];
  for(const sl of T.groups[gid]){const x=String(sl).match(/^(\w{3}) (\d{1,2}):(\d\d)$/);if(x&&x[1]===dn)return d.getTime()+(+x[2]*60+ +x[3])*60e3}
  return null};
