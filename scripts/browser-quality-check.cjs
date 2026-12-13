#!/usr/bin/env node
'use strict';
// Execute the actual slide engine and CSS in headless Chrome/Chromium before deploying.
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const candidates=[
 process.env.CHROME_BIN,'google-chrome','google-chrome-stable','chromium','chromium-browser'
].filter(Boolean);
const chrome=candidates.find(binary=>spawnSync(binary,['--version'],{stdio:'ignore'}).status===0);
if(!chrome){console.error('FAIL: Headless Chrome/Chromium is required for browser QA');process.exit(1);}
const fixture='<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="/styles.css"></head><body class="deckbody">'+
'<button id="completeBtn"></button><button id="notesBtn"></button><button id="fullBtn"></button>'+
'<aside class="teacher-panel" id="teacherPanel" hidden><p id="teacherText"></p></aside>'+
'<div class="deck" id="deck"></div><button id="backBtn"></button><span id="counter"></span><button id="nextBtn"></button>'+
['data.js',...Array.from({length:10},(_,i)=>'data-'+(i+1)+'.js'),'practice-banks.js','week6.js','week7.js','week8.js','week9.js','week10.js','week11.js','lesson.js']
 .map(f=>'<script src="/'+f+'"></script>').join('')+
'<script>'+
'(function(){'+
'const errors=[]; let allHidden=0;'+
'try {'+
'for(let n=0;n<slides.length;n++){'+
'  i=n;render();const s=slides[n];'+
'  for(const beat of s.querySelectorAll(".beat:not(.revealed)")) {'+
'    allHidden++;if(getComputedStyle(beat).display!=="none")errors.push("scene "+(n+1)+": an unrevealed answer is visible");'+
'  }'+
'}'+
'if(new URLSearchParams(location.search).get("id")==="u1-2") {'+
'const index=slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()==="What is a variable?");'+
'if(index<0)errors.push("Topic 1.2 variable slide missing");'+
'else{'+
'  i=index;render();const s=slides[index];'+
'  const model=s.querySelector(".topic12-variable-card");'+
'  const type=s.querySelector(".topic12-variable-type-row");'+
'  const definition=s.querySelector(".beat.conclusion");'+
'  if(!model||!type||!definition)errors.push("missing stable variable model or answer");'+
'  else {'+
'    if(s.querySelectorAll(".memory-board,.variable-profile").length)errors.push("duplicate memory representations");'+
'    if(getComputedStyle(type).display!=="none")errors.push("type leaked before reveal");'+
'    if(getComputedStyle(definition).display!=="none")errors.push("definition leaked before reveal");'+
'    next();'+
'    if(getComputedStyle(type).display==="none")errors.push("type not shown after reveal");'+
'    if(getComputedStyle(definition).display==="none")errors.push("definition not shown after reveal");'+
'    if(!type.classList.contains("revealed")||!definition.classList.contains("revealed")) errors.push("requires more than one click");'+
'    next();if(i===index)errors.push("duplicate reveal after full answer");'+
'  }'+
'}'+
'} else if(new URLSearchParams(location.search).get("id")==="u1-3") {'+
'  const t=(name)=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===name);'+
'  const esc=t("Use the escape sequences");'+
'  if(esc<0)errors.push("Topic 1.3 escape-sequence lesson missing");'+
'  else {'+
'    i=esc;render(); const scene=slides[esc];'+
'    const slash=String.fromCharCode(92);'+
'    const code=scene.querySelector("pre.code")?.textContent||"";'+
'    if(!code.includes(slash+"\\"Go!"+slash+"\\""))errors.push("the Java quote-escape sample lost its backslashes");'+
'    if(!code.includes("C:"+slash+slash+"training"))errors.push("the Java path sample needs doubled backslashes");'+
'    if(!code.includes("Lap 1"+slash+"nLap 2"))errors.push("the Java newline escape sample is wrong");'+
'    const out=scene.querySelector(".beat.console-box");'+
'    if(!out||getComputedStyle(out).display!=="none")errors.push("escape-sequence OUTPUT leaked before prediction");'+
'    else {'+
'      next();'+
'      if(getComputedStyle(out).display==="none")errors.push("escape-sequence OUTPUT missing after reveal");'+
'      if(!out.textContent.includes("C:"+slash+"training"))errors.push("displayed path output lost backslash");'+
'    }'+
'  }'+
'  const practice=t("Practice 2 — remainder sprint");'+
'  if(practice<0)errors.push("Topic 1.3 in-class remainder quiz missing");'+
'  else {'+
'    i=practice;render(); const scene=slides[practice];'+
'    const answer=scene.querySelector(".beat.lesson13-answer-bar");'+
'    if(!answer||getComputedStyle(answer).display!=="none")errors.push("quiz answer is visible before reveal");'+
'    else {next();if(getComputedStyle(answer).display==="none")errors.push("quiz answer did not reveal in one click");next();if(i===practice)errors.push("duplicate unnecessary remainder quiz reveal");}'+
'  }'+
'  const challenge=t("Coding challenge — build a pay calculator");'+
'  if(challenge<0)errors.push("Topic 1.3 pay calculator challenge missing");'+
'  else if(slides[challenge].querySelector(".console-box,.eval-step,.lesson13-answer-bar"))errors.push("pay calculator challenge leaked its solution");'+
'} else if(new URLSearchParams(location.search).get("id")==="u1-4") {'+
'  const t=(name)=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===name);'+
'  const assign=t("Assignment is not mathematical equality");'+
'  if(assign<0)errors.push("Topic 1.4 directional assignment lesson missing");'+
'  else {'+
'    i=assign;render();const scene=slides[assign];'+
'    const box=scene.querySelector(".memory-board"),before=scene.querySelector(".state-old"),after=scene.querySelector(".state-new");'+
'    if(!box||scene.querySelectorAll(".memory-board").length!==1||!before||!after) errors.push("Assignment must use one stable memory box");'+
'    else {'+
'      if(getComputedStyle(after).display!=="none")errors.push("new assignment value visible before reveal");'+
'      next();'+
'      if(getComputedStyle(after).display==="none"||getComputedStyle(before).display!=="none")errors.push("assignment reveal did not update the SAME memory box");'+
'      next();if(i===assign)errors.push("duplicate assignment reveal");'+
'    }'+
'  }'+
'  const evaluate=t("First evaluate the RIGHT side");'+
'  if(evaluate<0)errors.push("Topic 1.4 evaluate-first lesson missing");'+
'  else {'+
'    i=evaluate;render();const scene=slides[evaluate];'+
'    const expr=scene.querySelector(".beat.eval-step"),after=scene.querySelector(".state-new"),output=scene.querySelector(".beat.console-box");'+
'    if(!expr||!after||!output)errors.push("missing expression, memory update or output");'+
'    else {'+
'      if(getComputedStyle(output).display!=="none"||getComputedStyle(after).display!=="none")errors.push("state or output leaked before prediction");'+
'      next();if(getComputedStyle(expr).display==="none"||getComputedStyle(after).display!=="none")errors.push("first reveal should ONLY evaluate expression");'+
'      next();if(getComputedStyle(after).display==="none"||getComputedStyle(output).display!=="none")errors.push("second reveal should update memory without printing yet");'+
'      next();if(getComputedStyle(output).display==="none")errors.push("third reveal should display console output");'+
'    }'+
'  }'+
'  const practice=t("Practice 1 — three short traces");'+
'  if(practice<0)errors.push("Topic 1.4 assignment trace practice missing");'+
'  else {'+
'    i=practice;render();const ans=slides[practice].querySelector(".beat.assignment-answer-grid");'+
'    if(!ans||getComputedStyle(ans).display!=="none")errors.push("assignment practice answer leaked");'+
'    else {next();if(getComputedStyle(ans).display==="none")errors.push("assignment practice answers failed to reveal");next();if(i===practice)errors.push("assignment practice duplicated reveal");}'+
'  }'+
'  const challenge=t("Coding challenge — Pet Years");'+
'  if(challenge<0)errors.push("Pet Years challenge missing");'+
'  else if(slides[challenge].querySelector("pre.code,.console-box,.assignment-answer-grid"))errors.push("Pet Years prompt should not reveal worked solution");'+
'  const review=t("Review the Pet Years program");'+
'  if(review<0)errors.push("Pet Years solution review missing");'+
'  else{'+
'    i=review;render();const solve=slides[review].querySelector(".beat pre.code");'+
'    if(!solve||getComputedStyle(solve.parentElement).display!=="none")errors.push("Pet Years worked solution visible before student attempt");'+
'    else{next();if(getComputedStyle(solve.parentElement).display==="none")errors.push("Pet Years answer failed to reveal");}'+
'  }'+
'} else if(new URLSearchParams(location.search).get("id")==="u1-5") {'+
'  const t=(name)=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===name);'+
'  const casting=t("Cast BEFORE division");'+
'  if(casting<0)errors.push("Topic 1.5 pre-division cast scene missing");'+
'  else {'+
'    i=casting;render();const scene=slides[casting];'+
'    const ev=scene.querySelector(".beat.eval-step"),answer=scene.querySelector(".beat .console-box")?.closest(".beat");'+
'    if(!ev||!answer||getComputedStyle(ev).display!=="none"||getComputedStyle(answer).display!=="none")errors.push("casting answer leaked before prediction");'+
'    else{next();if(getComputedStyle(ev).display==="none"||getComputedStyle(answer).display!=="none")errors.push("first reveal should show cast only");next();if(getComputedStyle(answer).display==="none")errors.push("second reveal should show 7.5");next();if(i===casting)errors.push("extra meaningless casting reveal");}'+
'  }'+
'  const late=t("Casting AFTER division is too late");'+
'  if(late<0||!slides[late].textContent.includes("7.0"))errors.push("post-division cast contrast missing");'+
'  const quiz=t("Practice 1 — cast and predict");'+
'  if(quiz<0)errors.push("Topic 1.5 casting quiz missing");'+
'  else {i=quiz;render();const ans=slides[quiz].querySelector(".beat.casting-answer-grid");'+
'    if(!ans||getComputedStyle(ans).display!=="none")errors.push("casting quiz answers leaked before prediction");'+
'    else{next();if(getComputedStyle(ans).display==="none")errors.push("casting quiz answers should reveal together");next();if(i===quiz)errors.push("duplicate casting quiz answer reveal");}'+
'  }'+
'  const challenge=t("Coding challenge — average 3 scores");'+
'  if(challenge<0)errors.push("Average 3 Scores challenge missing");'+
'  else if(slides[challenge].querySelector("pre.code,.console-box,.casting-answer-grid"))errors.push("Average challenge leaks solution");'+
'  const solution=t("Review — average 3 scores");'+
'  if(solution<0)errors.push("Average challenge worked solution missing");'+
'  else {i=solution;render();const pre=slides[solution].querySelector(".beat pre.code");'+
'    if(!pre||getComputedStyle(pre.parentElement).display!=="none")errors.push("Average code visible before reveal");'+
'    else {next();if(getComputedStyle(pre.parentElement).display==="none")errors.push("Average code did not reveal");}'+
'  }'+
'} else if(new URLSearchParams(location.search).get("id")==="u1-6") {'+
'  const t=(title)=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===title);'+
'  const memory=t("Follow the variable, not the abbreviation");'+
'  if(memory<0)errors.push("Topic 1.6 memory update slide missing");'+
'  else {'+
'    i=memory;render();const scene=slides[memory];'+
'    const boxes=scene.querySelectorAll(".memory-board");'+
'    const before=scene.querySelector(".state-old"),after=scene.querySelector(".state-new"),clue=scene.querySelector(".beat.conclusion");'+
'    if(boxes.length!==1||!before||!after||!clue)errors.push("compound assignment must use ONE stable memory box");'+
'    else {'+
'      if(getComputedStyle(after).display!=="none"||getComputedStyle(clue).display!=="none")errors.push("compound update or explanation visible too early");'+
'      next();if(getComputedStyle(after).display==="none"||getComputedStyle(before).display!=="none"||getComputedStyle(clue).display==="none")errors.push("one click must update the SAME box AND reveal explanation");'+
'      next();if(i===memory)errors.push("extra redundant compound memory reveal");'+
'    }'+
'  }'+
'  const grouping=t("A compound assignment uses the entire RIGHT side");'+
'  if(grouping<0)errors.push("RHS evaluation scene missing");'+
'  else {'+
'    i=grouping;render();const scene=slides[grouping];'+
'    const compute=scene.querySelector(".beat.eval-step"),state=scene.querySelector(".beat .memory-board");'+
'    if(!compute||!state||getComputedStyle(compute).display!=="none"||getComputedStyle(state.closest(".beat")).display!=="none")errors.push("RHS computation or answer visible before reveal");'+
'    else {next();if(getComputedStyle(compute).display==="none"||getComputedStyle(state.closest(".beat")).display!=="none")errors.push("first reveal must ONLY evaluate entire RHS");next();if(getComputedStyle(state.closest(".beat")).display==="none")errors.push("second reveal must show new stored value");}'+
'  }'+
'  const wrong=t("Practice 2 — the shortcut spelling matters");'+
'  if(wrong<0)errors.push("=+ debugging practice missing");'+
'  else {i=wrong;render();const scene=slides[wrong],answer=scene.querySelector(".beat");'+
'    if(!scene.textContent.includes("=+ 4")||!answer||getComputedStyle(answer).display!=="none")errors.push("=+ debug prompt or answer gating broken");'+
'    else {next();if(getComputedStyle(answer).display==="none")errors.push("=+ bug solution not revealed");next();if(i===wrong)errors.push("=+ debug repeats the same answer");}'+
'  }'+
'  const maze=t("Operators Maze — trace without a computer");'+
'  if(maze<0)errors.push("Operators Maze tracing challenge missing");'+
'  else {i=maze;render();const answers=slides[maze].querySelector(".beat.compound-trace");'+
'    if(!answers||getComputedStyle(answers).display!=="none")errors.push("Maze answer shown before tracing");'+
'    else {next();if(getComputedStyle(answers).display==="none")errors.push("Maze final trace failed to reveal");}'+
'  }'+
'  const challenge=t("Coding challenge — training scorekeeper");'+
'  if(challenge<0)errors.push("TrainingScore programming task missing");'+
'  else if(slides[challenge].querySelector("pre.code,.console-box,.compound-answers"))errors.push("TrainingScore task leaked completed program");'+
'  const worked=t("Review — training scorekeeper");'+
'  if(worked<0)errors.push("TrainingScore worked solution missing");'+
'  else {i=worked;render();const answer=slides[worked].querySelector(".beat"),code=slides[worked].querySelector(".beat pre.code"),output=slides[worked].querySelector(".beat .console-box");'+
'    if(!answer||!code||!output||getComputedStyle(answer).display!=="none")errors.push("TrainingScore answer visible before reveal");'+
'    else {next();if(getComputedStyle(answer).display==="none"||!output.textContent.includes("3"))errors.push("TrainingScore answer/expected output failed");next();if(i===worked)errors.push("duplicate full-code reveal");}'+
'  }'+
'} else if(["u1-7","u1-8","u1-9","p-1-7-1-9"].includes(new URLSearchParams(location.search).get("id"))) {'+
' const id=new URLSearchParams(location.search).get("id");'+
' const t=(title)=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===title);'+
' if(id==="u1-7") {'+
'   const q=t("Read one API entry instead of guessing");'+
'   if(q<0)errors.push("Topic 1.7 API usage exercise missing");'+
'   else {i=q;render();const answer=slides[q].querySelector(".beat");'+
'     if(!answer||getComputedStyle(answer).display!=="none")errors.push("API call leaked before reveal");'+
'     else {next();if(getComputedStyle(answer).display==="none"||!answer.textContent.includes("forward(80)"))errors.push("Turtle method example not revealed");}}'+
'   const challenge=t("Coding challenge — draw with Turtle");'+
'   if(challenge<0)errors.push("Turtle drawing challenge missing");'+
'   else if(slides[challenge].querySelector(".beat"))errors.push("Turtle prompt contains premature answer reveal");'+
' }'+
' if(id==="u1-8") {'+
'   const q=t("A comment does not execute");'+
'   if(q<0)errors.push("Topic 1.8 comment output question missing");'+
'   else {i=q;render();const ans=slides[q].querySelector(".beat");'+
'     if(!ans||getComputedStyle(ans).display!=="none")errors.push("comment output leaked");'+
'     else {next();if(getComputedStyle(ans).display==="none"||!ans.textContent.includes("7"))errors.push("comment output did not reveal");}}'+
'   const contract=t("Document the contract in Javadoc");'+
'   if(contract<0||!slides[contract].textContent.includes("Precondition: divisor"))errors.push("Javadoc precondition teaching missing");'+
' }'+
' if(id==="u1-9") {'+
'   const q=t("The signature is NOT the entire header");'+
'   if(q<0||!slides[q].textContent.includes("ORDERED TYPES"))errors.push("Method signature definition missing");'+
'   const overload=t("Changing only the return type is NOT overloading");'+
'   if(overload<0)errors.push("Duplicate signature counterexample missing");'+
'   else {i=overload;render();const answer=slides[overload].querySelector(".beat");'+
'     if(!answer||getComputedStyle(answer).display!=="none")errors.push("overload resolution leaked");'+
'     else {next();if(getComputedStyle(answer).display==="none")errors.push("overload answer missing");}}'+
'   const review=t("Review the parameterized song");'+
'   if(review<0)errors.push("Song solution missing");'+
'   else if(getComputedStyle(slides[review].querySelector(".beat")).display!=="none")errors.push("Song code leaked before attempt");'+
' }'+
' if(id==="p-1-7-1-9") {'+
'    const questions=slides.filter(s=>/^Q\\d+ —/.test(s.querySelector("h2")?.textContent.trim()||""));'+
'    if(questions.length!==44)errors.push("Week 5 bank must provide all 44 full AP-style questions; found "+questions.length);'+
'    for(const [k,slide] of questions.entries()) {'+
'      const ans=slide.querySelector(".beat.week5-answer");'+
'      if(!ans||getComputedStyle(ans).display!=="none")errors.push("Q"+(k+1)+" answer visible before reveal");'+
'      if(slide.querySelectorAll(".week5-options>div").length!==4)errors.push("Q"+(k+1)+" requires four choices");'+
'    }'+
'    if(questions.length){i=slides.indexOf(questions[0]);render();const ans=questions[0].querySelector(".beat");'+
'      next();if(getComputedStyle(ans).display==="none")errors.push("First MCQ answer failed to reveal");next();if(i===slides.indexOf(questions[0]))errors.push("First MCQ has duplicate answer reveal");'+
'    }'+
'    const all=slides.map(x=>x.textContent).join(" ");'+
'    if(!all.includes("AP Classroom")||!all.includes("CompSci.Rocks"))errors.push("Official and public practice source links missing");'+
'    if(slides.some(x=>/Homework|Exit check|Concept summary/.test(x.querySelector("h2")?.textContent||"")))errors.push("Week 5 practice must contain only questions and question sources");'+
' }'+
'} else if(["p-foundation-1","p-foundation-2","p-1-1-1-3","p-1-4-1-6"].includes(new URLSearchParams(location.search).get("id"))) {'+
' const id=new URLSearchParams(location.search).get("id");'+
' const expected={"p-foundation-1":24,"p-foundation-2":25,"p-1-1-1-3":38,"p-1-4-1-6":42}[id];'+
' const questions=slides.filter(s=>/^Q[0-9]+ —/.test(s.querySelector("h2")?.textContent.trim()||""));'+
' if(questions.length!==expected)errors.push("Wrong complete retake bank count: "+id+" found "+questions.length+" expected "+expected);'+
' const sourceSlides=slides.filter(s=>s.querySelector("h2")?.textContent.includes("question sources")||s.querySelector("h2")?.textContent.includes("Reference sources"));'+
' if(sourceSlides.length===0)errors.push("Retake bank missing original question-source links");'+
' for(const [k,scene] of questions.entries()) {'+
'   const answers=scene.querySelectorAll(".beat.week5-answer");'+
'   const choices=scene.querySelectorAll(".week5-options>div");'+
'   if(answers.length!==1||getComputedStyle(answers[0]).display!=="none")errors.push("Question "+(k+1)+" has leaked/missing answer");'+
'   if(choices.length!==4)errors.push("Question "+(k+1)+" must show four choices");'+
'   if(!/^ANSWER [ABCD]/.test(answers[0]?.textContent||""))errors.push("Question "+(k+1)+" missing answer key");'+
' }'+
' if(questions.length){i=slides.indexOf(questions[0]);render();const answer=questions[0].querySelector(".beat");'+
'   next();if(getComputedStyle(answer).display==="none")errors.push("Answer failed to reveal in one click");'+
'   next();if(i===slides.indexOf(questions[0]))errors.push("Unnecessary second answer reveal");'+
' }'+
' const forbidden=slides.filter(s=>/^(Retrieval|Debug|Homework|Exit check|Resources|Error log|Write)$/.test(s.querySelector("h2")?.textContent.trim()||""));'+
' if(forbidden.length)errors.push("Old practice template not fully replaced");'+
'} else if(["u1-10","u1-11","u1-12","p-1-10-1-12"].includes(new URLSearchParams(location.search).get("id"))) {'+
'  const id=new URLSearchParams(location.search).get("id");'+
'  const t=name=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===name);'+
'  if(id==="u1-10") {'+
'    const q=t("Match the method PARAMETERS");'+
'    if(q<0)errors.push("1.10 parameter-matching question missing");'+
'    else {i=q;render();const a=slides[q].querySelector(".beat");'+
'      if(!a||getComputedStyle(a).display!=="none")errors.push("1.10 parameter answer leaked before reveal");'+
'      else {next();if(getComputedStyle(a).display==="none")errors.push("1.10 parameter answer failed to reveal");next();if(i===q)errors.push("1.10 unnecessary second reveal");}}'+
'    const challenge=t("Coding challenge — class method across files");'+
'    const review=t("Review — two complete Java classes");'+
'    if(challenge<0||review<0)errors.push("1.10 coding challenge/review missing");'+
'    else if(slides[challenge].querySelector(".beat")||getComputedStyle(slides[review].querySelector(".beat")).display!=="none")errors.push("1.10 code solution leaked");'+
'  }'+
'  if(id==="u1-11") {'+
'    const random=t("Math.random() never needs arguments");'+
'    if(random<0)errors.push("1.11 random interval missing");'+
'    else {i=random;render();const a=slides[random].querySelector(".beat");'+
'      if(!a||getComputedStyle(a).display!=="none")errors.push("Random interval answer leaked before reveal");'+
'      else {next();if(getComputedStyle(a).display==="none"||!a.textContent.includes("1.0"))errors.push("Random interval did not reveal");}}'+
'    const die=t("Shift the range to simulate a die");'+
'    if(die<0)errors.push("Die range teaching missing");'+
'    else {i=die;render();const a=slides[die].querySelector(".beat"),outputs=slides[die].querySelector(".console-box");'+
'      if(!a||outputs)errors.push("Die range must reveal possibilities not fake an exact random output");'+
'      else {if(getComputedStyle(a).display!=="none")errors.push("Die possibilities leaked");next();if(getComputedStyle(a).display==="none")errors.push("Die range not revealed");}}'+
'    const challenge=t("Coding challenge — 3-number lock");'+
'    if(challenge<0)errors.push("Random lock challenge missing");'+
'    else if(slides[challenge].querySelector(".beat"))errors.push("Lock challenge leaks reference solution");'+
'  }'+
'  if(id==="u1-12") {'+
'    const q=t("Two reference variables may point to ONE object");'+
'    if(q<0)errors.push("1.12 aliasing memory lesson missing");'+
'    else {i=q;render();const a=slides[q].querySelector(".beat");'+
'      if(!a||getComputedStyle(a).display!=="none")errors.push("Reference diagram answer leaked");'+
'      else{next();if(getComputedStyle(a).display==="none")errors.push("Reference diagram did not reveal");}}'+
'    const lab=t("Turtle coding lab — separate objects");'+
'    if(lab<0)errors.push("Turtle reference lab missing");'+
'    else if(slides[lab].querySelector(".beat"))errors.push("Turtle lab prematurely reveals solution");'+
'  }'+
'  if(id==="p-1-10-1-12") {'+
'    const questions=slides.filter(s=>/^Q[0-9]+ —/.test(s.querySelector("h2")?.textContent.trim()||""));'+
'    if(questions.length!==48)errors.push("Week6 practice needs exactly 48 MCQs, found "+questions.length);'+
'    const sources=slides.filter(s=>/source access|chapter practice questions/.test(s.querySelector("h2")?.textContent||""));'+
'    if(sources.length!==2)errors.push("Week6 must link both official and public question sources");'+
'    for(const [k,s] of questions.entries()) {'+
'      const answers=s.querySelectorAll(".beat.week5-answer"),opts=s.querySelectorAll(".week5-options>div");'+
'      if(answers.length!==1||getComputedStyle(answers[0]).display!=="none")errors.push("Week6 Q"+(k+1)+" answer shown or missing");'+
'      if(opts.length!==4)errors.push("Week6 Q"+(k+1)+" does not have four options");'+
'    }'+
'    if(questions.length){i=slides.indexOf(questions[0]);render();const ans=questions[0].querySelector(".beat");'+
'      next();if(getComputedStyle(ans).display==="none")errors.push("Week6 Q1 answer did not reveal");'+
'      next();if(i===slides.indexOf(questions[0]))errors.push("Week6 Q1 duplicate reveal");}'+
'    if(slides.some(s=>/^Homework|^Exit check|^Summary/.test(s.querySelector("h2")?.textContent||"")))errors.push("Week6 Practice contains non-question teaching pages");'+
'  }'+
'} else if(["u1-13","u1-14","u1-15","p-1-13-1-15"].includes(new URLSearchParams(location.search).get("id"))) {'+
'  const id=new URLSearchParams(location.search).get("id");'+
'  const t=title=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===title);'+
'  if(id==="u1-13") {'+
'    const constructor=t("Constructor signatures choose HOW to build");'+
'    if(constructor<0)errors.push("Week7 1.13 constructor signature scene missing");'+
'    else{ i=constructor;render();const ans=slides[constructor].querySelector(".beat");'+
'      if(!ans||getComputedStyle(ans).display!=="none")errors.push("Constructor answer leaked before reveal");'+
'      else{next();if(getComputedStyle(ans).display==="none"||!ans.textContent.includes("World(int, int)"))errors.push("Constructor signature failed to reveal");}}'+
'    const ref=t("From null to a real reference");'+
'    if(ref<0)errors.push("Week7 1.13 in-place reference update missing");'+
'    else {i=ref;render();const sc=slides[ref],old=sc.querySelector(".w7-old"),newer=sc.querySelector(".w7-new"),trigger=sc.querySelector(".w7-switch");'+
'      if(!old||!newer||!trigger)errors.push("Stable reference state or reveal trigger missing");'+
'      else{if(getComputedStyle(old).display==="none"||getComputedStyle(newer).display!=="none")errors.push("new Turtle reference appeared before reveal");'+
'        next();if(getComputedStyle(old).display!=="none"||getComputedStyle(newer).display==="none")errors.push("Turtle reference did not update in place");'+
'        next();if(i===ref)errors.push("Duplicate reference-update reveal");}}'+
'    const challenge=t("Coding challenge — CustomTurtle constructors"),solution=t("Review the CustomTurtle call");'+
'    if(challenge<0||solution<0)errors.push("Constructor challenge/review missing");'+
'    else{if(slides[challenge].querySelector(".beat"))errors.push("Constructor question leaked solution");'+
'      if(getComputedStyle(slides[solution].querySelector(".beat")).display!=="none")errors.push("Constructor solution visible before student attempt");}'+
'  }'+
'  if(id==="u1-14") {'+
'    const nullScene=t("A null receiver has NO object");'+
'    if(nullScene<0)errors.push("Week7 1.14 null error scene missing");'+
'    else {i=nullScene;render();const ans=slides[nullScene].querySelector(".beat");'+
'      if(!ans||getComputedStyle(ans).display!=="none")errors.push("Null answer leaked");'+
'      else{next();if(getComputedStyle(ans).display==="none"||!ans.textContent.includes("NullPointerException"))errors.push("Null exception not revealed");}}'+
'    const returnScene=t("A return value is not automatic OUTPUT");'+
'    if(returnScene<0||!slides[returnScene].textContent.includes("getXPos"))errors.push("Ignored return-value lesson missing");'+
'    const challenge=t("Coding challenge — Turtle House"),solution=t("Review — one correct square base");'+
'    if(challenge<0||solution<0)errors.push("Week7 Turtle house challenge/review missing");'+
'    else {if(slides[challenge].querySelector(".beat"))errors.push("Turtle House task leaked working code");'+
'      if(getComputedStyle(slides[solution].querySelector(".beat")).display!=="none")errors.push("Turtle House solution visible before reveal");}'+
'  }'+
'  if(id==="u1-15") {'+
'    const sub=t("substring(from, to) EXCLUDES to");'+
'    if(sub<0)errors.push("Week7 1.15 substring boundaries missing");'+
'    else{i=sub;render();const ans=slides[sub].querySelector(".beat");'+
'      if(!ans||getComputedStyle(ans).display!=="none")errors.push("substring answer leaked");'+
'      else{next();if(getComputedStyle(ans).display==="none"||!ans.textContent.includes("omp"))errors.push("substring example did not reveal correct omp");}}'+
'    const eq=t("== and equals ask DIFFERENT questions");'+
'    if(eq<0)errors.push("Week7 equals-vs-identity contrast missing");'+
'    else{i=eq;render();const ans=slides[eq].querySelector(".beat");'+
'      if(!ans||getComputedStyle(ans).display!=="none")errors.push("reference identity output leaked");'+
'      else{next();if(getComputedStyle(ans).display==="none"||!ans.textContent.includes("false"))errors.push("reference identity answer failed");}}'+
'    const solution=t("Review — one complete Java solution"),challenge=t("Coding challenge — build a name badge");'+
'    if(solution<0||challenge<0)errors.push("Week7 String coding challenge/review missing");'+
'    else {if(slides[challenge].querySelector(".beat"))errors.push("NameBadge task leaks worked code");'+
'      const ans=slides[solution].querySelector(".beat");'+
'      if(!ans||getComputedStyle(ans).display!=="none")errors.push("NameBadge solution exposed before reveal");'+
'      else {i=solution;render();next();if(getComputedStyle(ans).display==="none"||!ans.textContent.includes("Ada Lovelace"))errors.push("NameBadge worked solution failed");}}'+
'  }'+
'  if(id==="p-1-13-1-15") {'+
'    const items=slides.filter(s=>/^Q[0-9]+ —/.test(s.querySelector("h2")?.textContent.trim()||""));'+
'    if(items.length!==54)errors.push("Week7 Practice must provide 54 MCQs, found "+items.length);'+
'    const sources=slides.filter(s=>/Official AP exam materials|Open matching CSAwesome practice banks/.test(s.querySelector("h2")?.textContent||""));'+
'    if(sources.length!==2)errors.push("Week7 official/textbook source slides missing");'+
'    for(const [k,scene] of items.entries()) {'+
'      const answer=scene.querySelectorAll(".beat.week5-answer");const opts=scene.querySelectorAll(".week5-options>div");'+
'      if(answer.length!==1||getComputedStyle(answer[0]).display!=="none")errors.push("Week7 Q"+(k+1)+" answer missing or visible");'+
'      if(opts.length!==4)errors.push("Week7 Q"+(k+1)+" does not have 4 options");'+
'    }'+
'    if(items.length){i=slides.indexOf(items[0]);render();const ans=items[0].querySelector(".beat");'+
'      next();if(getComputedStyle(ans).display==="none")errors.push("Week7 Q01 answer not revealed");'+
'      next();if(i===slides.indexOf(items[0]))errors.push("Week7 Q01 has redundant second reveal");}'+
'    if(slides.some(s=>/^(Homework|Exit check|Summary)/.test(s.querySelector("h2")?.textContent||"")))errors.push("Week7 Practice includes non-question teaching pages");'+
'  }'+
'} else if(["u2-1","u2-2","u2-3","p-2-1-2-3"].includes(new URLSearchParams(location.search).get("id"))) {'+
'  const id=new URLSearchParams(location.search).get("id");'+
'  const t=name=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===name);'+
'  if(id==="u2-1") {'+
'    const q=t("Counterexample — sequence really changes choices");'+
'    if(q<0)errors.push("2.1 ordering counterexample missing");'+
'    else {i=q;render();const a=slides[q].querySelector(".beat");'+
'      if(!a||getComputedStyle(a).display!=="none")errors.push("2.1 purchase reasoning leaked");'+
'      else {next();if(getComputedStyle(a).display==="none")errors.push("2.1 answer failed to reveal");next();if(i===q)errors.push("2.1 redundant second answer reveal");}}'+
'    const design=t("Coding/design challenge — choose a snack");'+
'    const review=t("Review — one valid snack algorithm");'+
'    if(design<0||review<0)errors.push("2.1 snack pseudocode task/solution missing");'+
'    else if(slides[design].querySelector(".beat")||getComputedStyle(slides[review].querySelector(".beat")).display!=="none")errors.push("2.1 snack solution leaks before student attempt");'+
'  }'+
'  if(id==="u2-2") {'+
'    const q=t("Compare ARITHMETIC expressions");'+
'    if(q<0)errors.push("2.2 arithmetic comparison missing");'+
'    else {i=q;render();const a=slides[q].querySelector(".beat.eval-step"),out=slides[q].querySelector(".beat.console-box");'+
'      if(!a||!out||getComputedStyle(a).display!=="none"||getComputedStyle(out).display!=="none")errors.push("2.2 comparison result visible too early");'+
'      else {next();if(getComputedStyle(a).display==="none"||getComputedStyle(out).display!=="none")errors.push("2.2 first reveal must show only operand calculation");'+
'        next();if(getComputedStyle(out).display==="none")errors.push("2.2 boolean result should reveal after arithmetic");'+
'        next();if(i===q)errors.push("2.2 redundant extra answer reveal");}}'+
'    const identity=t("Matching text does NOT imply same reference");'+
'    if(identity<0)errors.push("2.2 distinct-reference counterexample missing");'+
'    else {i=identity;render();const ans=slides[identity].querySelector(".beat");if(!ans||getComputedStyle(ans).display!=="none")errors.push("2.2 reference identity answer leaked");}'+
'  }'+
'  if(id==="u2-3") {'+
'    const q=t("A stray semicolon changes the meaning");'+
'    if(q<0)errors.push("2.3 subtle semicolon bug missing");'+
'    else {i=q;render();const ans=slides[q].querySelector(".beat");'+
'      if(!ans||getComputedStyle(ans).display!=="none")errors.push("2.3 semicolon bug answer shown early");'+
'      else {next();if(getComputedStyle(ans).display==="none")errors.push("2.3 semicolon answer failed to reveal");}}'+
'    const task=t("Coding challenge — Magic 8 Ball starter"),review=t("Review — MiniMagicBall Java solution");'+
'    if(task<0||review<0)errors.push("2.3 Magic Ball challenge/review missing");'+
'    else if(slides[task].querySelector(".beat")||getComputedStyle(slides[review].querySelector(".beat")).display!=="none")errors.push("2.3 Magic Ball solution leaks");'+
'  }'+
'  if(id==="p-2-1-2-3") {'+
'    const questions=slides.filter(s=>/^Q[0-9]+ —/.test(s.querySelector("h2")?.textContent.trim()||""));'+
'    if(questions.length!==48)errors.push("Week8 bank must contain exactly 48 MCQs; found "+questions.length);'+
'    const sources=slides.filter(s=>/Official AP question access|Public textbook questions/.test(s.querySelector("h2")?.textContent||""));'+
'    if(sources.length!==2)errors.push("Week8 official/public question sources missing");'+
'    for(const [k,s] of questions.entries()) {'+
'      const answers=s.querySelectorAll(".beat.week5-answer"),opts=s.querySelectorAll(".week5-options>div");'+
'      if(answers.length!==1||getComputedStyle(answers[0]).display!=="none")errors.push("Week8 Q"+(k+1)+" answer missing or leaked");'+
'      if(opts.length!==4)errors.push("Week8 Q"+(k+1)+" does not have four choices");'+
'    }'+
'    if(questions.length){i=slides.indexOf(questions[0]);render();const a=questions[0].querySelector(".beat");'+
'      next();if(getComputedStyle(a).display==="none")errors.push("Week8 Q1 did not reveal");'+
'      next();if(i===slides.indexOf(questions[0]))errors.push("Week8 Q1 has redundant reveal");}'+
'    if(slides.some(s=>/^(Homework|Exit check|Summary)/.test(s.querySelector("h2")?.textContent||"")))errors.push("Week8 practice contains non-question teaching pages");'+
'  }'+
'} else if(["u2-4","u2-5","u2-6","p-2-4-2-6"].includes(new URLSearchParams(location.search).get("id"))) {'+
'  const id=new URLSearchParams(location.search).get("id");'+
'  const t=name=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===name);'+
'  if(id==="u2-4") {'+
'    const cases=t("Four input combinations, three behaviors");'+
'    if(cases<0)errors.push("2.4 nested if four-case reasoning missing");'+
'    else {i=cases;render();const answers=[...slides[cases].querySelectorAll(".w9-case-table .beat")];'+
'      if(answers.length!==4||answers.some(a=>getComputedStyle(a).display!=="none"))errors.push("2.4 trace cases leaked or missing");'+
'      else {next();if(answers.some(a=>getComputedStyle(a).display==="none"))errors.push("2.4 all four results must reveal in one click");'+
'        next();if(i===cases)errors.push("2.4 extra table answer reveal");}}'+
'    const challenge=t("Coding challenge — Adventure choice router"),solution=t("Review — AdventureChoice program");'+
'    if(challenge<0||solution<0)errors.push("2.4 Adventure independent coding / solution slides missing");'+
'    else if(slides[challenge].querySelector(".beat")||getComputedStyle(slides[solution].querySelector(".beat")).display!=="none")errors.push("2.4 Adventure solution revealed before attempt");'+
'    const elseSlide=t("The dangling else: indentation is not enough");'+
'    if(elseSlide<0)errors.push("2.4 dangling else example missing");'+
'  }'+
'  if(id==="u2-5") {'+
'    const q=t("Parentheses can force a different grouping");'+
'    if(q<0)errors.push("2.5 Boolean precedence and short-circuit slide missing");'+
'    else {i=q;render();const steps=[...slides[q].querySelectorAll(".beat")];'+
'      if(steps.length!==2||steps.some(x=>getComputedStyle(x).display!=="none"))errors.push("2.5 precedence reveal hidden gate broken");'+
'      else {next();if(getComputedStyle(steps[0]).display==="none"||getComputedStyle(steps[1]).display!=="none")errors.push("2.5 first reveal must only show grouping");'+
'        next();if(getComputedStyle(steps[1]).display==="none")errors.push("2.5 second reveal must explain short circuit output");}}'+
'    const guard=t("Short-circuit: false AND skips the right side");'+
'    if(guard<0)errors.push("2.5 false && short circuit missing");'+
'    else if(!slides[guard].textContent.includes("20 / divisor"))errors.push("2.5 must teach guarded unsafe division");'+
'    const challenge=t("Coding challenge — admission rule checker"),solution=t("Review — admission rule implementation");'+
'    if(challenge<0||solution<0)errors.push("2.5 admission coding task/answer missing");'+
'    else if(slides[challenge].querySelector(".beat")||getComputedStyle(slides[solution].querySelector(".beat")).display!=="none")errors.push("2.5 coding solution leaked");'+
'  }'+
'  if(id==="u2-6") {'+
'    const truth=t("Prove the first De Morgan identity");'+
'    if(truth<0)errors.push("2.6 truth table proof missing");'+
'    else {i=truth;render();const ans=slides[truth].querySelector(".beat");'+
'      if(!ans||getComputedStyle(ans).display!=="none"||!ans.querySelector(".w9-truth"))errors.push("2.6 truth table not concealed");'+
'      else {next();if(getComputedStyle(ans).display==="none")errors.push("2.6 full truth table failed to reveal");next();if(i===truth)errors.push("2.6 redundant proof reveal");}}'+
'    for(const title of ["Two reference variables can be ALIASES","null means a reference has NO object","Classes can define equals semantics"]){'+
'      if(t(title)<0)errors.push("2.6 missing CED reference/null/equals objective: "+title);'+
'    }'+
'    const task=t("Coding challenge — equivalent range checks"),solution=t("Review — runnable equivalent range checks");'+
'    if(task<0||solution<0)errors.push("2.6 equivalence coding task/solution missing");'+
'    else if(slides[task].querySelector(".beat")||getComputedStyle(slides[solution].querySelector(".beat")).display!=="none")errors.push("2.6 coding solution leaked");'+
'  }'+
'  if(id==="p-2-4-2-6") {'+
'    const questions=slides.filter(s=>/^Q[0-9]+ —/.test(s.querySelector("h2")?.textContent.trim()||""));'+
'    if(questions.length!==48)errors.push("Week9 practice needs exactly 48 MCQs, found "+questions.length);'+
'    const sources=slides.filter(s=>/Official AP question source|Open public CSAwesome2 chapter questions/.test(s.querySelector("h2")?.textContent||""));'+
'    if(sources.length!==2)errors.push("Week9 must link both official and public textbook question sources");'+
'    for(const [k,slide] of questions.entries()) {'+
'      const ans=slide.querySelectorAll(".beat.week5-answer"),choices=slide.querySelectorAll(".week5-options>div");'+
'      if(ans.length!==1||getComputedStyle(ans[0]).display!=="none")errors.push("Week9 Q"+(k+1)+" answer shown early or missing");'+
'      if(choices.length!==4)errors.push("Week9 Q"+(k+1)+" does not provide four options");'+
'    }'+
'    if(questions.length){i=slides.indexOf(questions[0]);render();const a=questions[0].querySelector(".beat");'+
'      next();if(getComputedStyle(a).display==="none")errors.push("Week9 Q1 answer failed to reveal");'+
'      next();if(i===slides.indexOf(questions[0]))errors.push("Week9 Q1 duplicate answer reveal");}'+
'    if(slides.some(s=>/^(Homework|Exit check|Summary)/.test(s.querySelector("h2")?.textContent||"")))errors.push("Week9 practice contains non-question teaching slides");'+
'  }'+
'} else if(["u2-7","u2-8","u2-9","p-10"].includes(new URLSearchParams(location.search).get("id"))) {'+
' const id=new URLSearchParams(location.search).get("id");'+
' const findSlide=title=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===title);'+
' if(id==="u2-7") {'+
'   const trace=findSlide("Trace each entry and the stop test");'+
'   if(trace<0)errors.push("2.7 while trace including failed test is missing");'+
'   else {i=trace;render();const a=slides[trace].querySelector(".beat");'+
'     if(!a||getComputedStyle(a).display!=="none")errors.push("2.7 while trace leaked early");'+
'     else {next();if(getComputedStyle(a).display==="none")errors.push("2.7 trace table not revealed");next();if(i===trace)errors.push("2.7 redundant trace reveal");}}'+
'   const noTrip=findSlide("A while body may execute ZERO times");'+
'   if(noTrip<0)errors.push("2.7 initially false zero-iteration lesson missing");'+
'   const task=findSlide("Coding challenge — safe countdown"),solution=findSlide("Review — Countdown.java");'+
'   if(task<0||solution<0)errors.push("2.7 independent coding challenge or solution missing");'+
'   else if(slides[task].querySelector(".beat")||getComputedStyle(slides[solution].querySelector(".beat")).display!=="none")errors.push("2.7 countdown solution leaked");'+
' }'+
' if(id==="u2-8") {'+
'   const convert=findSlide("Translate a for into an equivalent while");'+
'   if(convert<0)errors.push("2.8 for/while equivalence example missing");'+
'   else {i=convert;render();const ans=slides[convert].querySelector(".beat");'+
'     if(!ans||getComputedStyle(ans).display!=="none")errors.push("2.8 equivalent code leaked early");'+
'     else {next();if(getComputedStyle(ans).display==="none"||!ans.textContent.includes("while"))errors.push("2.8 answer failed to reveal");}}'+
'   const scope=findSlide("The for variable may have BLOCK scope");'+
'   if(scope<0)errors.push("2.8 for-variable scope lesson missing");'+
'   const task=findSlide("Coding challenge — steps and running total"),review=findSlide("Review — StepTotal.java");'+
'   if(task<0||review<0)errors.push("2.8 program challenge/review missing");'+
'   else if(slides[task].querySelector(".beat")||getComputedStyle(slides[review].querySelector(".beat")).display!=="none")errors.push("2.8 programming solution leaked");'+
' }'+
' if(id==="u2-9") {'+
'   const digit=findSlide("Repeat digit extraction");'+
'   if(digit<0)errors.push("2.9 number digit loop trace missing");'+
'   else {i=digit;render();const steps=[...slides[digit].querySelectorAll(".beat")];'+
'     if(steps.length!==2||steps.some(a=>getComputedStyle(a).display!=="none"))errors.push("2.9 digit trace/output leaked");'+
'     else{next();if(getComputedStyle(steps[0]).display==="none"||getComputedStyle(steps[1]).display!=="none")errors.push("2.9 first reveal should show only digit table");'+
'       next();if(getComputedStyle(steps[1]).display==="none")errors.push("2.9 second reveal should show output");}}'+
'   const patterns=findSlide("The five official standard algorithm families");'+
'   if(patterns<0||slides[patterns].querySelectorAll(".w10-patterns>div").length!==5)errors.push("2.9 must cover all five official algorithm types");'+
'   const task=findSlide("Coding challenge — count even decimal digits"),review=findSlide("Review — DigitCounter.java");'+
'   if(task<0||review<0)errors.push("2.9 DigitCounter challenge/solution missing");'+
'   else if(slides[task].querySelector(".beat")||getComputedStyle(slides[review].querySelector(".beat")).display!=="none")errors.push("2.9 DigitCounter reference solution leaked");'+
' }'+
' if(id==="p-10") {'+
'   const questions=slides.filter(s=>/^Q[0-9]+ —/.test(s.querySelector("h2")?.textContent.trim()||""));'+
'   if(questions.length!==48)errors.push("Week10 practice must contain 48 complete MCQs, found "+questions.length);'+
'   const sources=slides.filter(s=>/Official AP questions|Public textbook practice/.test(s.querySelector("h2")?.textContent||""));'+
'   if(sources.length!==2)errors.push("Week10 official and textbook question-source pages missing");'+
'   for(const [k,scene] of questions.entries()){'+
'     const answers=scene.querySelectorAll(".beat.week5-answer"),opts=scene.querySelectorAll(".week5-options>div");'+
'     if(answers.length!==1||getComputedStyle(answers[0]).display!=="none")errors.push("Week10 Q"+(k+1)+" answer missing/leaked");'+
'     if(opts.length!==4)errors.push("Week10 Q"+(k+1)+" must have four options");'+
'   }'+
'   if(questions.length){i=slides.indexOf(questions[0]);render();const a=questions[0].querySelector(".beat");'+
'     next();if(getComputedStyle(a).display==="none")errors.push("Week10 Q1 did not reveal");'+
'     next();if(i===slides.indexOf(questions[0]))errors.push("Week10 Q1 duplicate reveal");}'+
'   if(slides.some(s=>/^(Homework|Exit check|Summary)/.test(s.querySelector("h2")?.textContent||"")))errors.push("Week10 practice contains lecture slides");'+
' }'+
'} else if(["u2-10","u2-11","u2-12","p-11"].includes(new URLSearchParams(location.search).get("id"))) {'+
' const id=new URLSearchParams(location.search).get("id");'+
' const findSlide=title=>slides.findIndex(s=>s.querySelector("h2")?.textContent.trim()===title);'+
' const checkSingleReveal=(title,label)=>{'+
'   const k=findSlide(title);if(k<0){errors.push(label+" slide missing");return;}'+
'   i=k;render();const ans=slides[k].querySelector(".beat");'+
'   if(!ans||getComputedStyle(ans).display!=="none"){errors.push(label+" answer leaked or missing");return;}'+
'   next();if(getComputedStyle(ans).display==="none")errors.push(label+" answer did not reveal");'+
'   next();if(i===k)errors.push(label+" redundant answer reveal");'+
' };'+
' const checkChallenge=(taskTitle,answerTitle,label)=>{'+
'   const a=findSlide(taskTitle),b=findSlide(answerTitle);'+
'   if(a<0||b<0){errors.push(label+" coding challenge/review missing");return;}'+
'   i=a;render();if(slides[a].querySelector(".beat"))errors.push(label+" prompt leaks a solution beat");'+
'   i=b;render();const ans=slides[b].querySelector(".beat");'+
'   if(!ans||getComputedStyle(ans).display!=="none")errors.push(label+" reference solution visible before reveal");'+
' };'+
' if(id==="u2-10") {'+
'   checkSingleReveal("Count overlapping substrings explicitly","2.10 overlapping counting");'+
'   checkSingleReveal("Reverse with a new accumulator","2.10 reverse");'+
'   const k=findSlide("Find a two-character substring anywhere");'+
'   if(k<0||!slides[k].textContent.includes("length()-2"))errors.push("2.10 proper length-2 window missing");'+
'   checkChallenge("Independent FRQ-style challenge: StringAnalyzer","FRQ review — reference implementation and scoring","2.10 mini-FRQ");'+
'   const q=findSlide("FRQ review — reference implementation and scoring");'+
'   if(q>=0&&!slides[q].textContent.includes("10 points"))errors.push("2.10 mini-FRQ ten-point rubric missing");'+
' }'+
' if(id==="u2-11") {'+
'   checkSingleReveal("A complete nested for pattern","2.11 rectangular output");'+
'   checkSingleReveal("An outer variable may control the INNER bound","2.11 triangle");'+
'   const k=findSlide("The inner loop FINISHES before outer advances");'+
'   if(k<0)errors.push("2.11 row/col trace missing");'+
'   else {i=k;render();const ans=slides[k].querySelector(".beat");'+
'     if(!ans||getComputedStyle(ans).display!=="none")errors.push("2.11 pair trace leaked");'+
'     else {next();if(getComputedStyle(ans).display==="none"||ans.querySelectorAll(".w10-trace-row").length!==6)errors.push("2.11 trace missing six row/col pairs");}}'+
'   checkChallenge("Coding challenge — Java triangle printer","Review — TrianglePrinter.java","2.11 nested loop coding");'+
' }'+
' if(id==="u2-12") {'+
'   checkSingleReveal("A false final test does NOT run the body","2.12 final false test");'+
'   checkSingleReveal("Nested rectangular work multiplies","2.12 rectangular count");'+
'   const k=findSlide("Trace a triangular work total");'+
'   if(k<0)errors.push("2.12 triangular count trace missing");'+
'   else {i=k;render();const a=slides[k].querySelector(".beat");'+
'      if(!a||getComputedStyle(a).display!=="none")errors.push("2.12 triangle trace leaked");'+
'      else {next();if(getComputedStyle(a).display==="none"||a.querySelectorAll(".w10-trace-row").length!==5)errors.push("2.12 triangle 5-row trace incorrect");}}'+
'   checkChallenge("Independent analysis challenge — two patterns","Review — counts and reference Java","2.12 statement count coding");'+
' }'+
' if(id==="p-11") {'+
'   const questions=slides.filter(s=>/^Q[0-9]+ —/.test(s.querySelector("h2")?.textContent.trim()||""));'+
'   if(questions.length!==50)errors.push("Week11 practice requires 50 MCQs, found "+questions.length);'+
'   const source=slides.filter(s=>/Official AP CSA Unit 2 question access|CSAwesome chapter and mixed Unit 2 practice sources/.test(s.querySelector("h2")?.textContent||""));'+
'   if(source.length!==2)errors.push("Week11 requires official and public question-source slides");'+
'   let current=0,review=0;'+
'   for(const [k,scene] of questions.entries()) {'+
'     const ans=scene.querySelectorAll(".beat.week5-answer"),choices=scene.querySelectorAll(".week5-options>div");'+
'     if(ans.length!==1||getComputedStyle(ans[0]).display!=="none")errors.push("Week11 Q"+(k+1)+" answer missing or leaked");'+
'     if(choices.length!==4)errors.push("Week11 Q"+(k+1)+" has not exactly four options");'+
'     const tag=scene.querySelector(".practice-kicker")?.textContent||"";'+
'     if(tag.includes("SPACED RETRIEVAL"))review++;else if(tag.includes("WEEK 11"))current++;'+
'   }'+
'   if(current!==35||review!==15)errors.push("Week11 ratio wrong: new "+current+" spaced "+review);'+
'   if(questions.length){i=slides.indexOf(questions[0]);render();const a=questions[0].querySelector(".beat");'+
'     next();if(getComputedStyle(a).display==="none")errors.push("Week11 Q1 did not reveal");'+
'     next();if(i===slides.indexOf(questions[0]))errors.push("Week11 Q1 redundant reveal");}'+
'   if(slides.some(s=>/^(Homework|Exit diagnosis|Summary)/.test(s.querySelector("h2")?.textContent||"")))errors.push("Week11 practice contains lecture pages");'+
' }'+
'}'+
'}catch(e){errors.push("browser QA exception: "+e.message)}'+
'const report={ok:errors.length===0,lessons:new URLSearchParams(location.search).get("id"),slides:slides.length,hiddenElementsChecked:allHidden,errors};'+
'const el=document.createElement("pre");el.id="browser-qa-result";el.textContent="BROWSER_QA_RESULT:"+JSON.stringify(report);'+
'document.body.appendChild(el);'+
'})();'+
'</script></body></html>';
const server=http.createServer((req,res)=>{
 const uri=new URL(req.url,'http://127.0.0.1');
 if(uri.pathname==='/qa'){
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(fixture);return;
 }
 let file;
 try{file=path.resolve(root,'.'+decodeURIComponent(uri.pathname));}
 catch{res.writeHead(400);res.end();return;}
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':file.endsWith('.css')?'text/css':'text/javascript','Cache-Control':'no-store'});
 fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',()=>{
 const port=server.address().port;
 const args=['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',
  '--virtual-time-budget=8000','--dump-dom','http://127.0.0.1:'+port+'/qa?id='+(process.argv[2]||'u1-2')];
 const child=spawn(chrome,args,{stdio:['ignore','pipe','pipe']});
 let stdout='',stderr='';
 child.stdout.on('data',chunk=>{stdout+=chunk.toString();});
 child.stderr.on('data',chunk=>{stderr+=chunk.toString();});
 const timer=setTimeout(()=>{child.kill('SIGKILL');},60000);
 child.on('error',e=>{clearTimeout(timer);console.error('FAIL: browser launch '+e.message);server.close();process.exitCode=1;});
 child.on('close',code=>{
  clearTimeout(timer);server.close();
  const m=stdout.match(/BROWSER_QA_RESULT:(\{[^<]+\})/);
  if(!m){console.error('FAIL: browser fixture did not run; exit '+code+' stderr='+stderr.slice(-1200)+' DOM_END='+stdout.slice(-5000));process.exitCode=1;return;}
  let report;
  try{report=JSON.parse(m[1].replaceAll('&quot;','"').replaceAll('&amp;','&'));}
  catch(e){console.error('FAIL: malformed browser report: '+m[1].slice(0,400));process.exitCode=1;return;}
  console.log('Browser audit: '+report.slides+' slides; '+report.hiddenElementsChecked+' hidden answers checked');
  if(!report.ok){for(const e of report.errors)console.error('FAIL:',e);process.exitCode=1;}
  else console.log('PASS: '+report.lessons+' browser presentation QA (hidden answers, exact escape output, required exercises)');
 });
});
