const D=window.COURSE_DATA;
const params=new URLSearchParams(location.search);
const id=params.get('id');
const L=D.lessons.find(x=>x.id===id)||D.optional.find(x=>x.id===id);
const deck=document.querySelector('#deck');
let i=0;
const progressKey='apcsa-progress';
const legacyProgressKey=Object.keys(localStorage).find(k=>/-apcsa-progress$/.test(k));
if(legacyProgressKey&&!localStorage.getItem(progressKey)) localStorage.setItem(progressKey,localStorage.getItem(legacyProgressKey));
const studentKey='apcsa-student-name';
function studentName(){return localStorage.getItem(studentKey)?.trim()||'Student';}
function getProgress(){return new Set(JSON.parse(localStorage.getItem(progressKey)||'[]'));}
function updateCompleteButton(){const p=getProgress();const b=document.querySelector('#completeBtn');if(!L||!b)return;b.textContent=p.has(L.id)?'Completed ✓':'Mark complete';b.classList.toggle('completed',p.has(L.id));}
function toggleComplete(){if(!L)return;const p=getProgress();p.has(L.id)?p.delete(L.id):p.add(L.id);localStorage.setItem(progressKey,JSON.stringify([...p]));updateCompleteButton();}


function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function note(text){return '<div class="teacher">'+esc(text)+'</div>';}
function slide(title,body,teacher=''){
  return '<section class="slide"><div class="slidecontent"><h2>'+title+'</h2>'+body+note(teacher)+'</div></section>';
}
function cards(items){return '<div class="cards">'+items.map((x,k)=>'<div class="card"><h3>'+String(k+1).padStart(2,'0')+'</h3><p>'+esc(x)+'</p></div>').join('')+'</div>';}
function resources(rs){return '<div class="resources-grid">'+(rs||[]).map(r=>'<div class="resourcecard"><span class="kind">'+esc(r.kind)+'</span><p><a target="_blank" rel="noopener" href="'+r.url+'">'+esc(r.label)+'</a></p></div>').join('')+'</div>';}



function buildWhatIsComputer(l){
 const s=[];
 s.push(cover(l,'What Is a Computer?','Start with something you already use: a MacBook and a browser.','Do not start with CPU architecture. Today the goal is one usable mental model: input → processing → output, plus a light introduction to program/application/data.'));
 s.push(slide('You do something. Then something happens.',
  '<p class="q">You type a website name and press Return. A webpage appears.</p>'+
  '<div class="beat conclusion"><p>What did <b>you</b> give the computer?</p></div>'+
  '<div class="beat concept-reveal">A website name + the Return key</div>'+
  '<div class="beat conclusion"><p>What did the computer give <b>you</b>?</p></div>'+
  '<div class="beat concept-reveal">A webpage on the screen</div>',
  'Ask the first question before revealing the wording. Accept typing/clicking/keys as input. Do not explain networking or servers today.'));

 s.push(slide('There is a middle step',
  '<div class="step-line"><span class="step-num">YOU</span><span class="step-text">type a website name and press Return</span></div>'+
  '<div class="beat equation">↓</div>'+
  '<div class="beat"><p class="q">Something happens inside the computer. What should we call that middle work?</p></div>'+
  '<div class="beat concept-reveal">Processing</div>'+
  '<div class="beat equation">↓</div>'+
  '<div class="beat step-line"><span class="step-num">MAC</span><span class="step-text">shows the webpage</span></div>',
  'The word processing is introduced after {{student}} notices the missing middle. Keep it broad; no CPU internals.'));

 s.push(slide('A model we can reuse',
  '<p class="q">Can we give names to the three parts?</p>'+
  '<div class="beat equation">INPUT</div>'+
  '<div class="beat equation">↓</div>'+
  '<div class="beat equation">PROCESSING</div>'+
  '<div class="beat equation">↓</div>'+
  '<div class="beat equation">OUTPUT</div>'+
  '<div class="beat conclusion"><p>This is a simple model—not every detail of a computer—but it is useful for understanding what programs do.</p></div>',
  'Have {{student}} say the three words aloud. The power of the model comes from transferring it to new examples.'));

 s.push(slide('Try it with Calculator',
  '<p class="q">You enter <code>7 + 8</code> in Calculator. The screen shows <code>15</code>. What is each part?</p>'+
  '<div class="beat step-line"><span class="step-num">IN</span><span class="step-text"><code>7 + 8</code></span></div>'+
  '<div class="beat step-line"><span class="step-num">DO</span><span class="step-text">calculate the result</span></div>'+
  '<div class="beat step-line"><span class="step-num">OUT</span><span class="step-text"><code>15</code></span></div>'+
  '<div class="beat conclusion"><p>The same model works even though Calculator is very different from Safari.</p></div>',
  'Reveal only one row after {{student}} answers that part.'));

 s.push(slide('What is doing the work?',
  '<p class="q">Safari, Notes, and Calculator look different. What do they have in common?</p>'+
  '<div class="beat card"><h3>SAFARI</h3><p>browse the web</p></div>'+
  '<div class="beat card"><h3>NOTES</h3><p>write and organize notes</p></div>'+
  '<div class="beat card"><h3>CALCULATOR</h3><p>calculate</p></div>'+
  '<div class="beat conclusion"><p>An <b>application (app)</b> is a kind of <b>program</b> you use to do a task.</p></div>',
  'This is a working idea, not a formal definition to memorize. Let examples come first.'));

 s.push(slide('Programs work with data',
  '<p class="q">What information is Safari working with when you browse?</p>'+
  '<div class="beat conclusion"><p>Words you type, pages you open, images, links, and other information are examples of <b>data</b>.</p></div>'+
  '<div class="beat equation">Computer + Program + Data</div>'+
  '<div class="beat conclusion"><p>The program tells the computer what to do with the data.</p></div>',
  'Keep data concrete. Do not turn this into a data-representation lecture yet.'));

 s.push(slide('Your turn: analyze a familiar app',
  '<p class="q">Choose one application you actually use.</p>'+
  '<div class="beat step-line"><span class="step-num">01</span><span class="step-text">What input do you give it?</span></div>'+
  '<div class="beat step-line"><span class="step-num">02</span><span class="step-text">What processing seems to happen?</span></div>'+
  '<div class="beat step-line"><span class="step-num">03</span><span class="step-text">What output do you receive?</span></div>'+
  '<div class="beat step-line"><span class="step-num">04</span><span class="step-text">What data is the program working with?</span></div>',
  'Good choices: Safari, Calculator, Notes, a game. Keep the processing description at the level {{student}} can observe or reasonably infer.'));

 s.push(slide('A careful definition',
  '<p class="q">After these examples, what is a computer doing?</p>'+
  '<div class="beat conclusion"><p>A computer is a machine that <b>stores and manipulates representations of information according to instructions</b>.</p></div>'+
  '<div class="beat conclusion"><p>For now, “instructions” can simply mean the steps a program tells the computer to carry out.</p></div>',
  'Reveal the formal definition late, after experience. Do not require verbatim memorization.'));

 s.push(slide('Exit check',
  '<p class="q">One question at a time.</p>'+
  '<div class="card"><h3>01</h3><p>In Calculator, what is input? What is output?</p></div>'+
  '<div class="card"><h3>02</h3><p>What does “processing” mean in our simple model?</p></div>'+
  '<div class="card"><h3>03</h3><p>How is an application related to a program?</p></div>'+
  '<div class="card"><h3>04</h3><p>Give one example of data used by a program.</p></div>',
  'Do not reveal all four prompts at once. Record any concept that needs retrieval tomorrow.'));
 s.push(slide('Homework','<p class="big">'+esc(l.homework)+'</p><div class="conclusion"><p>Tomorrow, be ready to explain one example without notes.</p></div>','Keep the homework observational, not definition memorization.'));
 s.push(slide('Free resources',resources(l.resources),'Optional. The hands-on observation is the primary learning activity.'));
 return s.join('');
}

function buildFilesEnvironment(l){
 const s=[];
 s.push(cover(l,'Programs, Files & Your Mac','Where does source code live before it becomes a running program?','Begin with the Day 1 homework. Today should demystify files, source code, editor, and Terminal. Terminal mastery is not the goal.'));

 s.push(slide('Start with your homework',
  '<p class="q">Choose one application you observed yesterday.</p>'+
  '<div class="beat step-line"><span class="step-num">IN</span><span class="step-text">What input did you give it?</span></div>'+
  '<div class="beat step-line"><span class="step-num">DO</span><span class="step-text">What processing happened?</span></div>'+
  '<div class="beat step-line"><span class="step-num">OUT</span><span class="step-text">What output did you get?</span></div>'+
  '<div class="beat step-line"><span class="step-num">DATA</span><span class="step-text">What information was it working with?</span></div>',
  'Let {{student}} explain before revealing the labels. This is retrieval, not a second lecture.'));

 s.push(slide('Where does a program come from?',
  '<p class="q">Before a program can run, a programmer has to write instructions somewhere. Where can text like that live on your Mac?</p>'+
  '<div class="beat conclusion"><p>In a <b>file</b>.</p></div>'+
  '<div class="beat conclusion"><p>Files can be organized inside <b>folders</b>.</p></div>',
  'Connect to Finder because it is already familiar. Avoid filesystem theory.'));

 s.push(slide('Make a place for our work',
  '<p class="q">Open Finder. What should we create so our CS files have one clear home?</p>'+
  '<div class="beat step-line"><span class="step-num">01</span><span class="step-text">Create a folder named <code>CS-Learning</code>.</span></div>'+
  '<div class="beat step-line"><span class="step-num">02</span><span class="step-text">Open it.</span></div>'+
  '<div class="beat step-line"><span class="step-num">03</span><span class="step-text">Create or save a small text file inside it.</span></div>'+
  '<div class="beat conclusion"><p>The folder is not the program. It is just where we organize the files we are working with.</p></div>',
  'Do this live on the Mac. The physical action matters more than a screenshot.'));

 s.push(slide('Source code is text',
  '<pre class="code"><span class="code-line">print("Hello")</span></pre>'+
  '<p class="q">At this moment, before we run anything, what is this?</p>'+
  '<div class="beat conclusion"><p>It is <b>source code</b>: text that describes instructions for a program.</p></div>'+
  '<div class="beat conclusion"><p>When saved, that text lives inside a file.</p></div>',
  'Do not imply source code is already a running program. That distinction prepares Day 3.'));

 s.push(slide('What is the editor doing?',
  '<p class="q">If source code is text in a file, what job does an editor have?</p>'+
  '<div class="beat conclusion"><p>An <b>editor</b> lets you create and change the source-code text.</p></div>'+
  '<div class="beat equation">Editor → edits → Source file</div>'+
  '<div class="beat conclusion"><p>Saving writes those changes into the file on your Mac.</p></div>',
  'Use the editor {{student}} is actually using. Do not compare many IDEs today.'));

 s.push(slide('Finder shows the files visually',
  '<p class="q">In Finder, can you locate the folder and file you just created?</p>'+
  '<div class="beat step-line"><span class="step-num">FOLDER</span><span class="step-text"><code>CS-Learning</code></span></div>'+
  '<div class="beat step-line"><span class="step-num">FILE</span><span class="step-text">your saved source/text file</span></div>'+
  '<div class="beat conclusion"><p>Finder is one way to navigate your Mac’s files and folders.</p></div>',
  'Make {{student}} point to the actual folder and file rather than only reading the slide.'));

 s.push(slide('Terminal can look at the same place',
  '<p class="q">If Finder already exists, why might programmers also use Terminal?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">pwd</span></pre></div>'+
  '<div class="beat conclusion"><p><code>pwd</code> shows the folder Terminal is currently “in.”</p></div>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">ls</span></pre></div>'+
  '<div class="beat conclusion"><p><code>ls</code> lists what is in that folder.</p></div>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">cd CS-Learning</span></pre></div>'+
  '<div class="beat conclusion"><p><code>cd</code> changes the current folder.</p></div>',
  'Run each command live. The goal is orientation, not memorizing shell commands.'));

 s.push(slide('Two views. Same files.',
  '<p class="q">When Finder shows <code>CS-Learning</code> and Terminal also navigates into <code>CS-Learning</code>, did we create two folders?</p>'+
  '<div class="beat equation">Finder → same file system ← Terminal</div>'+
  '<div class="beat conclusion"><p><b>No.</b> Finder and Terminal are two different ways to interact with the same computer and the same files.</p></div>',
  'This is the most important mental model of Day 2. Ask {{student}} to restate it in his own words.'));

 s.push(slide('Your development environment',
  '<p class="q">What tools have we used so far?</p>'+
  '<div class="beat step-line"><span class="step-num">EDIT</span><span class="step-text">an editor changes source code</span></div>'+
  '<div class="beat step-line"><span class="step-num">STORE</span><span class="step-text">files and folders organize the work</span></div>'+
  '<div class="beat step-line"><span class="step-num">NAV</span><span class="step-text">Finder or Terminal locates those files</span></div>'+
  '<div class="beat conclusion"><p>Together, tools like these form part of a <b>development environment</b>: the setup used to create and work with programs.</p></div>',
  'Keep “development environment” as a practical umbrella term. No need for IDE taxonomy.'));

 s.push(slide('Hands-on check',
  '<p class="q">Can you prove Finder and Terminal are looking at the same work?</p>'+
  '<div class="beat step-line"><span class="step-num">01</span><span class="step-text">Open <code>CS-Learning</code> in Finder.</span></div>'+
  '<div class="beat step-line"><span class="step-num">02</span><span class="step-text">Navigate to it in Terminal.</span></div>'+
  '<div class="beat step-line"><span class="step-num">03</span><span class="step-text">Use <code>ls</code> and find the same file.</span></div>'+
  '<div class="beat step-line"><span class="step-num">04</span><span class="step-text">Edit and save the file, then inspect it again.</span></div>',
  '{{student}} should drive the Mac. If he gets lost, ask “Where are you now?” before giving the next command.'));

 s.push(slide('Exit check',
  '<p class="q">One at a time.</p>'+
  '<div class="card"><h3>01</h3><p>What is a source-code file?</p></div>'+
  '<div class="card"><h3>02</h3><p>What job does an editor do?</p></div>'+
  '<div class="card"><h3>03</h3><p>What is the relationship between Finder and Terminal?</p></div>'+
  '<div class="card"><h3>04</h3><p>What do <code>pwd</code>, <code>ls</code>, and <code>cd</code> help you do?</p></div>',
  'If Finder vs Terminal is unclear, redo the live same-folder demonstration.'));
 s.push(slide('Homework','<p class="big">'+esc(l.homework)+'</p><div class="conclusion"><p>Tomorrow, be ready to show the folder and explain the role of each tool.</p></div>','The next lesson begins with the actual workspace, not definitions.'));
 s.push(slide('Free resources',resources(l.resources),'Optional reinforcement. Keep Terminal scope narrow.'));
 return s.join('');
}

function buildSourceExecution(l){
 const s=[];
 s.push(cover(l,'From Source Code to Execution','A saved Java file is not yet a running program. What has to happen in between?','The core sequence is Java source → javac/compiler → bytecode → JVM → execution. Do not teach JVM internals.'));

 s.push(slide('Show me your workspace',
  '<p class="q">Open your <code>CS-Learning</code> folder. Can you point to a file and explain what role Finder, the editor, and Terminal each play?</p>'+
  '<div class="beat conclusion"><p>Today we start from that saved source file and follow what happens next.</p></div>',
  'Use the real Mac. Repair any confusion from Day 2 before introducing compile/run.'));

 s.push(slide('We have a Java source file',
  '<pre class="code"><span class="code-line">public class Hello {</span><span class="code-line">    public static void main(String[] args) {</span><span class="code-line">        System.out.println("Hello");</span><span class="code-line">    }</span><span class="code-line">}</span></pre>'+
  '<p class="q">If this is saved as <code>Hello.java</code>, is the source file itself already “running”?</p>'+
  '<div class="beat conclusion"><p>No. It is still source code stored in a file.</p></div>',
  'Do not teach the Java syntax yet. The code is only an object to follow through the pipeline.'));

 s.push(slide('What could transform the source?',
  '<p class="q">Java uses a tool that transforms source code into another form before execution. What kind of job is that?</p>'+
  '<div class="beat concept-reveal">Compiler</div>'+
  '<div class="beat conclusion"><p>The Java compiler we will use is called <code>javac</code>.</p></div>',
  'Introduce the compiler as a transformation tool. Avoid machine-code/JIT detail.'));

 s.push(slide('Predict what this command creates',
  '<pre class="code"><span class="code-line focus-line">javac Hello.java</span></pre>'+
  '<p class="q">After this succeeds, what new file should appear?</p>'+
  '<div class="beat equation">Hello.java → javac → ?</div>'+
  '<div class="beat concept-reveal">Hello.class</div>'+
  '<div class="beat conclusion"><p><code>Hello.class</code> contains Java <b>bytecode</b>.</p></div>',
  'Run ls before and after javac so the new file is visible evidence.'));

 s.push(slide('Source and bytecode are not the same thing',
  '<div class="step-line"><span class="step-num">.java</span><span class="step-text">source code written for people/programmers to edit</span></div>'+
  '<div class="beat step-line"><span class="step-num">.class</span><span class="step-text">Java bytecode produced by the compiler</span></div>'+
  '<div class="beat conclusion"><p>We normally edit the source file, then compile again. We do not hand-edit the bytecode.</p></div>',
  'Keep this conceptual. “Bytecode” is enough; no class-file structure.'));

 s.push(slide('Who executes the bytecode?',
  '<p class="q">We now have <code>Hello.class</code>. What still has to happen before we see output?</p>'+
  '<div class="beat concept-reveal">The JVM executes the Java bytecode.</div>'+
  '<div class="beat equation">Hello.class → JVM → execution</div>'+
  '<div class="beat conclusion"><p><b>Compiler = transform.</b> <b>JVM = execute.</b></p></div>',
  'This verb contrast is the teaching target. Ask {{student}} to say it before revealing the final line.'));

 s.push(slide('The whole pipeline',
  '<p class="q">Can you rebuild the sequence before we reveal it?</p>'+
  '<div class="beat equation">Hello.java</div>'+
  '<div class="beat equation">↓ javac / compiler</div>'+
  '<div class="beat equation">Hello.class / bytecode</div>'+
  '<div class="beat equation">↓ JVM</div>'+
  '<div class="beat equation">execution → output</div>',
  'Reveal one stage at a time. After each stage, ask “what kind of thing is this: file, tool, or execution?”'));

 s.push(slide('Where does the JDK fit?',
  '<p class="q">We used <code>javac</code>. Where did that development tool come from?</p>'+
  '<div class="beat conclusion"><p>The <b>JDK</b> is a toolkit for developing Java programs. It includes tools such as the Java compiler.</p></div>'+
  '<div class="beat conclusion"><p>For today, you do not need to memorize its internal parts.</p></div>',
  'Keep JDK at toolkit level. The point is practical orientation, not platform architecture.'));

 s.push(slide('Live experiment: before compiling',
  '<p class="q">Navigate to the folder containing <code>Hello.java</code>. What should <code>ls</code> show before we compile?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">pwd</span><span class="code-line focus-line">ls</span></pre></div>'+
  '<div class="beat terminal-box">Hello.java</div>',
  'Use {{student}}’s actual Terminal. If setup fails, narrate the intended sequence rather than losing the lesson to configuration.'));

 s.push(slide('Live experiment: compile',
  '<pre class="code"><span class="code-line focus-line">javac Hello.java</span></pre>'+
  '<p class="q">Before running <code>ls</code> again, predict what changed.</p>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">ls</span></pre></div>'+
  '<div class="beat terminal-box">Hello.java    Hello.class</div>',
  'The appearance of Hello.class is the concrete evidence that compilation produced something new.'));

 s.push(slide('Live experiment: run',
  '<pre class="code"><span class="code-line focus-line">java Hello</span></pre>'+
  '<p class="q">What job is this command asking Java to do now: compile or execute?</p>'+
  '<div class="beat terminal-box">Hello</div>'+
  '<div class="beat conclusion"><p><code>javac</code> compiles. <code>java</code> starts execution through the Java runtime/JVM.</p></div>',
  'Do not get distracted by why java uses Hello rather than Hello.class. Mention only if {{student}} asks.'));

 s.push(slide('Change the source. What must happen next?',
  '<p class="q">Suppose you edit the printed text inside <code>Hello.java</code>. Can the old <code>Hello.class</code> magically contain that new change?</p>'+
  '<div class="beat conclusion"><p>No. Compile again.</p></div>'+
  '<div class="beat equation">Edit source → compile → run</div>'+
  '<div class="beat conclusion"><p>This edit–compile–run cycle will become a normal Java programming habit.</p></div>',
  'This prepares the practical loop {{student}} will use in the AP core.'));

 s.push(slide('Exit check',
  '<p class="q">One question at a time.</p>'+
  '<div class="card"><h3>01</h3><p>What does <code>javac</code> do?</p></div>'+
  '<div class="card"><h3>02</h3><p>What file is produced from <code>Hello.java</code>?</p></div>'+
  '<div class="card"><h3>03</h3><p>What does the JVM do?</p></div>'+
  '<div class="card"><h3>04</h3><p>After changing source code, why compile again?</p></div>',
  'If compiler versus JVM is mixed up, return to the two verbs: transform versus execute.'));
 s.push(slide('Homework','<p class="big">'+esc(l.homework)+'</p><div class="conclusion"><p>Draw the pipeline from memory, then change the printed text, compile, and run again.</p></div>','The next session is practice, so bring the drawing and the working folder.'));
 s.push(slide('Free resources',resources(l.resources),'Optional reinforcement. Do not expand into JVM internals.'));
 return s.join('');
}

function buildFoundationPractice1(l){
 const s=[];
 s.push(cover(l,'Practice 1','Can you rebuild the Week 1 mental models without being retaught?','This is retrieval and transfer. Resist re-explaining too quickly; let gaps become visible.'));

 s.push(slide('Retrieval: the first model',
  '<p class="q">Complete this from memory.</p>'+
  '<div class="beat equation">INPUT</div>'+
  '<div class="beat equation">↓</div>'+
  '<div class="beat equation">PROCESSING</div>'+
  '<div class="beat equation">↓</div>'+
  '<div class="beat equation">OUTPUT</div>'+
  '<div class="beat conclusion"><p>Give a new example—not Calculator or Safari.</p></div>',
  'A transferred example is stronger evidence than repeating the original example.'));

 s.push(slide('Classify the pieces',
  '<p class="q">Which of these are files, tools, or ideas?</p>'+
  '<div class="beat card"><h3>FILE</h3><p><code>Hello.java</code></p></div>'+
  '<div class="beat card"><h3>TOOL</h3><p>editor</p></div>'+
  '<div class="beat card"><h3>TOOL / VIEW</h3><p>Finder</p></div>'+
  '<div class="beat card"><h3>TOOL / VIEW</h3><p>Terminal</p></div>'+
  '<div class="beat card"><h3>IDEA</h3><p>source code</p></div>',
  'Ask {{student}} to classify before each label appears.'));

 s.push(slide('Same folder, two ways',
  '<p class="q">Finder shows <code>CS-Learning</code>. Terminal navigates into <code>CS-Learning</code>. Are these two copies?</p>'+
  '<div class="beat equation">Finder → same files ← Terminal</div>'+
  '<div class="beat conclusion"><p>Two interfaces, one file system.</p></div>',
  'If this is not automatic, do the live proof with ls again.'));

 s.push(slide('Hands-on navigation',
  '<p class="q">Without looking back, what would you use to...</p>'+
  '<div class="beat card"><h3>01</h3><p>show the current folder?</p></div>'+
  '<div class="beat concept-reveal">pwd</div>'+
  '<div class="beat card"><h3>02</h3><p>list what is here?</p></div>'+
  '<div class="beat concept-reveal">ls</div>'+
  '<div class="beat card"><h3>03</h3><p>move into a folder?</p></div>'+
  '<div class="beat concept-reveal">cd folderName</div>',
  'The goal is functional recognition. Have {{student}} actually run the commands after answering.'));

 s.push(slide('Rebuild the Java pipeline',
  '<p class="q">Start with <code>Hello.java</code>. What comes next?</p>'+
  '<div class="beat equation">Hello.java</div>'+
  '<div class="beat equation">↓ javac / compiler</div>'+
  '<div class="beat equation">Hello.class / bytecode</div>'+
  '<div class="beat equation">↓ JVM</div>'+
  '<div class="beat equation">execution → output</div>',
  'Reveal only after {{student}} names the next stage. Ask file/tool/action classification along the way.'));

 s.push(slide('Which command has which job?',
  '<p class="q">Match the command to the job.</p>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">javac Hello.java</span></pre></div>'+
  '<div class="beat conclusion"><p><b>Compile:</b> source → bytecode</p></div>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">java Hello</span></pre></div>'+
  '<div class="beat conclusion"><p><b>Run:</b> execute the compiled program</p></div>',
  'Require the verbs compile and execute, not just “first command / second command.”'));

 s.push(slide('Mini lab',
  '<p class="q">Can you complete the full cycle on the Mac?</p>'+
  '<div class="beat step-line"><span class="step-num">01</span><span class="step-text">Locate <code>Hello.java</code>.</span></div>'+
  '<div class="beat step-line"><span class="step-num">02</span><span class="step-text">Predict what <code>javac Hello.java</code> will create.</span></div>'+
  '<div class="beat step-line"><span class="step-num">03</span><span class="step-text">Compile, then verify with <code>ls</code>.</span></div>'+
  '<div class="beat step-line"><span class="step-num">04</span><span class="step-text">Predict the output, then run <code>java Hello</code>.</span></div>'+
  '<div class="beat step-line"><span class="step-num">05</span><span class="step-text">Change the printed text and repeat.</span></div>',
  '{{student}} should drive. If setup becomes the problem, preserve the mental model and postpone environment repair.'));

 s.push(slide('Debugging thought exercise',
  '<p class="q">You edited <code>Hello.java</code>, but the output still shows the old message. What might have happened?</p>'+
  '<div class="beat conclusion"><p>You may have run the old compiled bytecode without recompiling the changed source.</p></div>'+
  '<div class="beat equation">Edit → Compile again → Run again</div>',
  'This is an early causal debugging question without needing formal debugging vocabulary yet.'));

 s.push(slide('Exit check',
  '<p class="q">Can you explain Week 1 in three connected sentences?</p>'+
  '<div class="beat conclusion"><p>Programs take input, process data, and produce output.</p></div>'+
  '<div class="beat conclusion"><p>Source code is text saved in files that we edit and navigate on the computer.</p></div>'+
  '<div class="beat conclusion"><p>Java source is compiled to bytecode, then the JVM executes that bytecode.</p></div>',
  'Ask {{student}} for his version before revealing these model sentences.'));
 s.push(slide('Next: Python On-Ramp',
  '<p class="q">Week 1 answered: “What are programs and how can code become execution?”</p>'+
  '<div class="beat conclusion"><p>Next we start writing, changing, running, and debugging tiny programs ourselves.</p></div>',
  'This transition explains why Python appears briefly before Java becomes the main language.'));
 s.push(slide('Free resources',resources(l.resources),'Optional reinforcement only.'));
 return s.join('');
}


function cover(l,title,subtitle,teacher){
  return '<section class="slide active"><div class="slidecontent"><p class="lesson-meta">WEEK '+l.week+' · '+esc(l.sessionInWeek)+' · FOUNDATION</p><h1>'+title+'</h1><p class="big muted">'+subtitle+'</p>'+note(teacher)+'</div></section>';
}

function buildPythonOnRamp(l){
 const s=[];
 s.push(cover(l,'Python On-Ramp','Write → run → notice → change → run again.','Keep Python in its role: a low-friction way to experience programming. Java remains the main AP language. Ask for a prediction before every run.'));
 s.push(slide('Bring back the big idea',
  '<p class="q">What has to happen between writing code and seeing a result?</p>'+
  '<div class="beat conclusion"><p>We write instructions, run them, observe what happened, then use that evidence to decide what to change.</p></div>',
  'Accept a simple answer. The point is to reconnect source code and execution, not to quiz JVM details.'));

 s.push(slide('One line. One prediction.',
  '<pre class="code"><span class="code-line focus-line">print("Hello, {{student}}!")</span></pre>'+
  '<p class="q">What do you expect to appear?</p>'+
  '<div class="beat console-box">Hello, {{student}}!</div>'+
  '<div class="beat conclusion"><p><code>print(...)</code> asks Python to display a value.</p></div>',
  'Do not describe print first. Ask {{student}} to predict, run it, then name what he just observed.'));

 s.push(slide('Change only the value',
  '<pre class="code"><span class="code-line">print("<span class="old">Hello, {{student}}!</span><span class="beat new">Training starts now.</span>")</span></pre>'+
  '<p class="q">If the words change, what will the output do?</p>'+
  '<div class="beat console-box">Training starts now.</div>'+
  '<div class="beat conclusion"><p>Small code changes can produce visible behavior changes immediately.</p></div>',
  'Let {{student}} say the expected output before revealing the changed text. This is the edit–run feedback loop.'));

 s.push(slide('These look similar. Are they?',
  '<pre class="code"><span class="code-line">print(7 + 8)</span></pre>'+
  '<p class="q">What will this print?</p>'+
  '<div class="beat equation">7 + 8 → 15</div>'+
  '<div class="beat console-box">15</div>'+
  '<div class="beat"><pre class="code"><span class="code-line">print("7 + 8")</span></pre></div>'+
  '<div class="beat"><p class="q">Now what will this print?</p></div>'+
  '<div class="beat console-box">7 + 8</div>'+
  '<div class="beat conclusion"><p>Without quotes, Python evaluates arithmetic. Inside quotes, the characters are text.</p></div>',
  'This contrast is more useful than a long definition of string versus number. Pause before the second output.'));

 s.push(slide('Give a value a name',
  '<pre class="code"><span class="code-line">score = 10</span><span class="code-line focus-line">print(score)</span></pre>'+
  '<p class="q">What will print?</p>'+
  '<div class="beat memory-board"><div class="name">score</div><div class="value">10</div></div>'+
  '<div class="beat console-box">10</div>'+
  '<div class="beat conclusion"><p><code>score</code> is a variable name. Right now, it refers to the value <code>10</code>.</p></div>',
  'The MEMORY view is the stored state; the CONSOLE view is what print displays. Keep those two representations visually distinct and consistent. Formal terminology comes after the student sees the relationship.'));

 s.push(slide('A variable can change',
  '<pre class="code"><span class="code-line">score = 10</span><span class="code-line focus-line">score = score + 1</span><span class="code-line">print(score)</span></pre>'+
  '<p class="q">Before we run it: what value will <code>score</code> have after line 2?</p>'+
  '<div class="stateful-example"><div class="memory-board"><div class="name">score</div><div class="value"><span class="state-old">10</span><span class="state-new">11</span></div></div>'+
  '<div class="beat eval-step">score + 1 → 10 + 1</div>'+
  '<div class="beat eval-step">10 + 1 → 11</div>'+
  '<div class="beat value-update-trigger" aria-hidden="true"></div></div>'+
  '<div class="beat console-box">11</div>'+
  '<div class="beat conclusion"><p>First the right side is evaluated. Then <code>score</code> is updated in memory. Only after that does <code>print(score)</code> display the current value.</p></div>',
  'Keep the visual language stable: MEMORY always means stored state; EVALUATION shows the calculation; CONSOLE shows printed output. The useful change is 10 → 11 in memory, not a change of container.'));

 s.push(slide('A tiny decision',
  '<pre class="code"><span class="code-line">score = 11</span><span class="code-line">if score >= 10:</span><span class="code-line">    print("Goal met")</span></pre>'+
  '<p class="q">Will the message appear?</p>'+
  '<div class="beat equation">11 >= 10 → True</div>'+
  '<div class="beat console-box">Goal met</div>'+
  '<div class="beat conclusion"><p>The <code>if</code> block runs only when its condition is true.</p></div>',
  'Keep this light. The goal is only to show that code can respond to a condition. Do not turn this into a full branching lesson.'));

 s.push(slide('Your turn: Athlete Card',
  '<p class="q">Create a tiny program that introduces an athlete.</p>'+
  '<div class="beat step-line"><span class="step-num">01</span><span class="step-text">Store a name in a variable.</span></div>'+
  '<div class="beat step-line"><span class="step-num">02</span><span class="step-text">Store a sport or event.</span></div>'+
  '<div class="beat step-line"><span class="step-num">03</span><span class="step-text">Store one number, such as sessions this week.</span></div>'+
  '<div class="beat step-line"><span class="step-num">04</span><span class="step-text">Print the values in a readable way.</span></div>'+
  '<div class="beat conclusion"><p>Then change one value. Predict the new output before running again.</p></div>',
  '{{student}} should type. If stuck, ask what information the program needs before suggesting syntax.'));

 s.push(slide('Exit check',
  '<p class="q">One question at a time.</p>'+
  '<div class="beat card"><h3>01</h3><p>What is the difference between <code>7 + 8</code> and <code>"7 + 8"</code>?</p></div>'+
  '<div class="beat card"><h3>02</h3><p>After <code>score = 10</code> and then <code>score = score + 1</code>, what is <code>score</code>?</p></div>'+
  '<div class="beat card"><h3>03</h3><p>What does changing one line and rerunning help you learn?</p></div>',
  'Reveal the next exit question only after {{student}} answers the current one.'));
 s.push(slide('Homework','<p class="big">'+esc(l.homework)+'</p><div class="beat conclusion"><p>Write your prediction before you run the changed version.</p></div>','Keep it short and independent.'));
 s.push(slide('Free resources',resources(l.resources),'Use these only after {{student}} has attempted the code himself.'));
 return s.join('');
}

function buildInputDebugging(l){
 const s=[];
 s.push(cover(l,'Input & Debugging','Let the program receive data. Then learn to use errors as evidence.','Today the habit matters more than the number of error types. Keep asking: expected? actual? clue? smallest fix?'));
 s.push(slide('Start with yesterday',
  '<p class="q">Show one change you made to your Python program. What did you predict before you ran it?</p>'+
  '<div class="beat conclusion"><p>Prediction gives us something concrete to compare against what actually happened.</p></div>',
  'If {{student}} did not write a prediction, create one now before running the program again.'));

 s.push(slide('Can a program wait for you?',
  '<pre class="code"><span class="code-line">name = input("Name: ")</span><span class="code-line focus-line">print("Hello", name)</span></pre>'+
  '<p class="q">What do you think happens when this program reaches <code>input(...)</code>?</p>'+
  '<div class="beat console-box">Name: <span class="code-em">{{student}}</span></div>'+
  '<div class="beat memory-board"><div class="name">name</div><div class="value">"{{student}}"</div></div>'+
  '<div class="beat console-box">Hello {{student}}</div>'+
  '<div class="beat conclusion"><p>The program pauses, receives keyboard input, stores it, and continues.</p></div>',
  'Have {{student}} actually type the input. Connect this back to Input → Processing → Output.'));

 s.push(slide('A trap worth discovering',
  '<pre class="code"><span class="code-line">minutes = input("Minutes: ")</span><span class="code-line focus-line">print(minutes + 10)</span></pre>'+
  '<p class="q">If we type <code>40</code>, will this print <code>50</code>?</p>'+
  '<div class="beat memory-board"><div class="name">minutes</div><div class="value">"40"</div></div>'+
  '<div class="beat error-box"><p><b>Type problem:</b> the keyboard input is text, but <code>10</code> is a number.</p></div>'+
  '<div class="beat"><pre class="code"><span class="code-line">minutes = int(input("Minutes: "))</span><span class="code-line">print(minutes + 10)</span></pre></div>'+
  '<div class="beat console-box">50</div>',
  'Let the mismatch create the need for int(). No full Python type-system lecture is needed.'));

 s.push(slide('When something goes wrong',
  '<p class="q">What should we do before changing random lines?</p>'+
  '<div class="beat step-line"><span class="step-num">01</span><span class="step-text"><b>Expected:</b> What did I think would happen?</span></div>'+
  '<div class="beat step-line"><span class="step-num">02</span><span class="step-text"><b>Actual:</b> What happened instead?</span></div>'+
  '<div class="beat step-line"><span class="step-num">03</span><span class="step-text"><b>Clue:</b> What does the computer tell me?</span></div>'+
  '<div class="beat step-line"><span class="step-num">04</span><span class="step-text"><b>Inspect:</b> Which line is most suspicious?</span></div>'+
  '<div class="beat step-line"><span class="step-num">05</span><span class="step-text"><b>Fix:</b> Make the smallest change, then test again.</span></div>',
  'This is the core debugging routine. Repeat the exact language throughout the lesson.'));

 s.push(slide('Bug 1 — read before fixing',
  '<pre class="code"><span class="code-line">name = input("Name: ")</span><span class="code-line focus-line">print("Hello, name)</span></pre>'+
  '<p class="q">Do not fix it yet. What looks unusual?</p>'+
  '<div class="beat error-box"><p>The quote starts, but it never closes.</p></div>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">print("Hello", name)</span></pre></div>'+
  '<div class="beat conclusion"><p>The useful move was not guessing. It was inspecting the line the error points us toward.</p></div>',
  'Ask {{student}} to identify the visual clue before naming it as a syntax error.'));

 s.push(slide('Bug 2 — the name matters',
  '<pre class="code"><span class="code-line">minutes = 40</span><span class="code-line focus-line">print(minute)</span></pre>'+
  '<p class="q">What variable names exist right now?</p>'+
  '<div class="beat concept-reveal">Defined variable: <code>minutes</code></div>'+
  '<div class="beat error-box"><p><code>minute</code> is a different name. Python cannot find a value stored under it.</p></div>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">print(minutes)</span></pre></div>',
  'The point is to inspect exact spelling, not memorize an error-message paragraph.'));

 s.push(slide('Bug 3 — the program runs, but...',
  '<pre class="code"><span class="code-line">minutes = 40</span><span class="code-line">sessions = 3</span><span class="code-line focus-line">total = minutes + sessions</span><span class="code-line">print(total)</span></pre>'+
  '<p class="q">The program runs. Is the result correct for total training minutes?</p>'+
  '<div class="beat equation">Expected: 40 × 3 → 120</div>'+
  '<div class="beat equation">Actual: 40 + 3 → 43</div>'+
  '<div class="beat conclusion"><p>This is a <b>logic bug</b>: the computer followed our instructions, but our instructions did not match the goal.</p></div>',
  'Important contrast: not every bug produces an error message. Expected versus actual output becomes the evidence.'));

 s.push(slide('Your debugging drill',
  '<p class="q">For each bug, say the five debugging steps out loud before fixing it.</p>'+
  '<div class="beat card"><h3>A</h3><p>missing quote or parenthesis</p></div>'+
  '<div class="beat card"><h3>B</h3><p>misspelled variable name</p></div>'+
  '<div class="beat card"><h3>C</h3><p>text used where a number is needed</p></div>'+
  '<div class="beat card"><h3>D</h3><p>wrong operator but valid code</p></div>',
  'Do not let the exercise become speed-fixing. The verbal diagnosis is the learning target.'));

 s.push(slide('Exit check',
  '<p class="q">Answer before revealing the next question.</p>'+
  '<div class="beat card"><h3>01</h3><p>What does <code>input()</code> give us first: text or a number?</p></div>'+
  '<div class="beat card"><h3>02</h3><p>Why might we use <code>int(...)</code>?</p></div>'+
  '<div class="beat card"><h3>03</h3><p>What are the first three things you check when debugging?</p></div>'+
  '<div class="beat card"><h3>04</h3><p>Can a program have a bug even if it runs?</p></div>',
  'Record where {{student}} hesitates; that becomes retrieval in Day 6.'));
 s.push(slide('Homework','<p class="big">'+esc(l.homework)+'</p><div class="beat conclusion"><p>For each bug, record <b>symptom → clue → fix</b>.</p></div>','The log is more important than the number of bugs.'));
 s.push(slide('Free resources',resources(l.resources),'Use resources for reinforcement after attempting the debugging drill.'));
 return s.join('');
}

function buildPythonChallenge(l){
 const s=[];
 s.push(cover(l,'Small Python Challenge','Turn a problem into an algorithm, then turn the algorithm into code.','Do not show the full solution at the start. Today is about decomposition and testing, not copying a finished program.'));
 s.push(slide('The challenge',
  '<p class="q">Build a program for an athlete.</p>'+
  '<div class="beat conclusion"><p>Ask for <b>minutes per training session</b>.</p></div>'+
  '<div class="beat conclusion"><p>Ask for the <b>number of sessions</b>.</p></div>'+
  '<div class="beat conclusion"><p>Display the <b>total training minutes</b>.</p></div>',
  'Reveal requirements only after {{student}} restates the problem in his own words. Do not show code.'));

 s.push(slide('Before code: identify the flow',
  '<p class="q">What are the input, processing, and output?</p>'+
  '<div class="beat step-line"><span class="step-num">IN</span><span class="step-text">minutes per session + number of sessions</span></div>'+
  '<div class="beat step-line"><span class="step-num">DO</span><span class="step-text">multiply the two numbers</span></div>'+
  '<div class="beat step-line"><span class="step-num">OUT</span><span class="step-text">total training minutes</span></div>',
  'This reconnects Day 1 IPO to real program design. {{student}} should identify each part before it appears.'));

 s.push(slide('Say the algorithm in English',
  '<p class="q">No Python yet. What steps should the program perform?</p>'+
  '<div class="beat step-line"><span class="step-num">01</span><span class="step-text">Ask for minutes per session.</span></div>'+
  '<div class="beat step-line"><span class="step-num">02</span><span class="step-text">Convert that input to a number.</span></div>'+
  '<div class="beat step-line"><span class="step-num">03</span><span class="step-text">Ask for number of sessions and convert it.</span></div>'+
  '<div class="beat step-line"><span class="step-num">04</span><span class="step-text">Multiply the two numbers.</span></div>'+
  '<div class="beat step-line"><span class="step-num">05</span><span class="step-text">Display the result.</span></div>',
  'If {{student}} cannot say the steps clearly, code will only hide the confusion.'));

 s.push(slide('Now write line 1',
  '<p class="q">How can we ask for minutes and make sure arithmetic will work?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line focus-line">minutes = int(input("Minutes per session: "))</span></pre></div>'+
  '<div class="beat conclusion"><p>One line can perform several small jobs: prompt → receive text → convert → store.</p></div>',
  'Let {{student}} attempt syntax first. Reveal only after an attempt.'));

 s.push(slide('Add the second input',
  '<pre class="code"><span class="code-line">minutes = int(input("Minutes per session: "))</span><span class="beat code-line focus-line">sessions = int(input("Number of sessions: "))</span></pre>'+
  '<p class="q">What variable name would make the second value easy to understand?</p>',
  'Names should help a reader understand the program. Do not over-focus on naming style yet.'));

 s.push(slide('Do the processing',
  '<pre class="code"><span class="code-line">minutes = int(input("Minutes per session: "))</span><span class="code-line">sessions = int(input("Number of sessions: "))</span><span class="beat code-line focus-line">total = minutes * sessions</span></pre>'+
  '<p class="q">Why is multiplication the right operation here?</p>'+
  '<div class="beat equation">40 minutes × 3 sessions → 120 minutes</div>',
  'Tie the operator back to the English algorithm.'));

 s.push(slide('Make the result readable',
  '<pre class="code"><span class="code-line">minutes = int(input("Minutes per session: "))</span><span class="code-line">sessions = int(input("Number of sessions: "))</span><span class="code-line">total = minutes * sessions</span><span class="beat code-line focus-line">print("Total training minutes:", total)</span></pre>'+
  '<p class="q">Why is this better than printing only the number?</p>'+
  '<div class="beat console-box">Total training minutes: 120</div>',
  'Output is communication. A correct number can still be unclear to the user.'));

 s.push(slide('Test before trusting it',
  '<p class="q">For each test, predict the answer before running the program.</p>'+
  '<div class="beat card"><h3>TEST 1</h3><p>30 minutes × 4 sessions</p></div>'+
  '<div class="beat equation">Expected → 120</div>'+
  '<div class="beat card"><h3>TEST 2</h3><p>60 minutes × 0 sessions</p></div>'+
  '<div class="beat equation">Expected → 0</div>'+
  '<div class="beat card"><h3>TEST 3</h3><p>45 minutes × 7 sessions</p></div>'+
  '<div class="beat equation">Expected → 315</div>',
  'The expected result must be decided before the program supplies an answer. Otherwise “it ran” may be mistaken for “it is correct.”'));

 s.push(slide('Change one thing',
  '<p class="q">Choose one improvement. Do not ask for the solution yet.</p>'+
  '<div class="beat card"><h3>A</h3><p>also show total hours</p></div>'+
  '<div class="beat card"><h3>B</h3><p>print a message when total ≥ 300</p></div>'+
  '<div class="beat card"><h3>C</h3><p>add a second type of training</p></div>'+
  '<div class="beat conclusion"><p>Say the new algorithm in English before editing the code.</p></div>',
  'Let {{student}} choose. Ownership matters; a small successful modification is enough.'));

 s.push(slide('Break it on purpose',
  '<p class="q">Create one bug. Then debug it using evidence.</p>'+
  '<div class="beat conclusion"><p>Expected → Actual → Clue → Suspicious line → Smallest fix → Test again</p></div>',
  'This integrates Day 5. Ask {{student}} to classify whether the bug prevents execution or produces wrong behavior.'));

 s.push(slide('What did you actually practice?',
  '<p class="q">Programming is more than typing syntax. What process did we use?</p>'+
  '<div class="beat equation">Problem → Algorithm</div>'+
  '<div class="beat equation">Algorithm → Code</div>'+
  '<div class="beat equation">Code → Test</div>'+
  '<div class="beat equation">Mismatch → Debug</div>'+
  '<div class="beat conclusion"><p>This workflow transfers directly into Java and AP CSA.</p></div>',
  'End on the transferable workflow, not on Python vocabulary.'));

 s.push(slide('Exit check',
  '<p class="q">Answer one at a time.</p>'+
  '<div class="beat card"><h3>01</h3><p>What are the two inputs?</p></div>'+
  '<div class="beat card"><h3>02</h3><p>What is the processing?</p></div>'+
  '<div class="beat card"><h3>03</h3><p>Why predict test results before running?</p></div>'+
  '<div class="beat card"><h3>04</h3><p>Why write the algorithm before the code?</p></div>',
  'Use the answers to decide what Practice 2 should emphasize.'));
 s.push(slide('Homework','<p class="big">'+esc(l.homework)+'</p><div class="beat conclusion"><p>Bring the improved code and one question to Practice 2.</p></div>','One independent modification is enough.'));
 s.push(slide('Free resources',resources(l.resources),'Resources come after the attempt.'));
 return s.join('');
}

function buildFoundationPractice2(l){
 const s=[];
 s.push(cover(l,'Practice 2','Python basics · debugging · small-program reasoning','Do not add new concepts. The session should expose what {{student}} can retrieve and rebuild without support.'));
 s.push(slide('Retrieval 1',
  '<p class="q">What is different about these two expressions?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">7 + 8</span></pre></div>'+
  '<div class="beat"><pre class="code"><span class="code-line">"7 + 8"</span></pre></div>'+
  '<div class="beat conclusion"><p>One is arithmetic. One is text.</p></div>',
  'Do not reveal the second expression until {{student}} explains the first.'));

 s.push(slide('Retrieval 2',
  '<p class="q">Why might this need <code>int(...)</code>?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">minutes = input("Minutes: ")</span></pre></div>'+
  '<div class="beat memory-board"><div class="name">minutes</div><div class="value">"40"</div></div>'+
  '<div class="beat conclusion"><p>Keyboard input arrives as text. Arithmetic needs a numeric value.</p></div>',
  'Ask for the reason, not just “because we learned int.”'));

 s.push(slide('Trace without running',
  '<pre class="code"><span class="code-line">score = 5</span><span class="code-line">score = score + 2</span><span class="code-line">score = score * 3</span><span class="code-line focus-line">print(score)</span></pre>'+
  '<p class="q">What will print?</p>'+
  '<div class="beat equation">5 + 2 → 7</div>'+
  '<div class="beat equation">7 × 3 → 21</div>'+
  '<div class="beat console-box">21</div>',
  'Have {{student}} keep a tiny trace table on paper.'));

 s.push(slide('Debug without rushing',
  '<pre class="code"><span class="code-line">minutes = int(input("Minutes: "))</span><span class="code-line">sessions = 3</span><span class="code-line focus-line">total = minute + sessions</span><span class="code-line">print(total)</span></pre>'+
  '<p class="q">Before fixing anything: what did we expect, and what line deserves inspection?</p>'+
  '<div class="beat conclusion"><p>First clue: <code>minute</code> was never defined; the stored name is <code>minutes</code>.</p></div>'+
  '<div class="beat conclusion"><p>Second question: even after fixing the name, is <code>+</code> the correct operation for total training minutes?</p></div>',
  'There are two layers: a name bug and a logic bug. Let {{student}} find them separately.'));

 s.push(slide('Rebuild from a specification',
  '<p class="q">Write a new program that asks for laps and minutes per lap, then prints total minutes.</p>'+
  '<div class="beat step-line"><span class="step-num">01</span><span class="step-text">Say the algorithm in English.</span></div>'+
  '<div class="beat step-line"><span class="step-num">02</span><span class="step-text">Identify input, processing, and output.</span></div>'+
  '<div class="beat step-line"><span class="step-num">03</span><span class="step-text">Write the code without looking at yesterday’s solution.</span></div>'+
  '<div class="beat step-line"><span class="step-num">04</span><span class="step-text">Choose two tests and predict both results first.</span></div>',
  'This is the strongest transfer check of the week. Give hints before code.'));

 s.push(slide('Error log',
  '<p class="q">Pick the most useful mistake from today.</p>'+
  '<div class="step-line"><span class="step-num">1</span><span class="step-text">What was I trying to do?</span></div>'+
  '<div class="step-line"><span class="step-num">2</span><span class="step-text">What did I think would happen?</span></div>'+
  '<div class="step-line"><span class="step-num">3</span><span class="step-text">What actually happened?</span></div>'+
  '<div class="step-line"><span class="step-num">4</span><span class="step-text">What clue helped me repair it?</span></div>',
  'One thoughtful entry is enough.'));

 s.push(slide('Exit check',
  '<p class="q">Can you now explain the whole week in one chain?</p>'+
  '<div class="beat equation">Write → Predict → Run</div>'+
  '<div class="beat equation">Observe → Explain → Modify</div>'+
  '<div class="beat equation">Break → Debug → Test</div>'+
  '<div class="beat conclusion"><p>If this workflow feels natural, we are ready to make Java the main language.</p></div>',
  'If one link is weak, record it and retrieve it at the beginning of the next lesson.'));
 s.push(slide('Free resources',resources(l.resources),'Optional reinforcement only.'));
 return s.join('');
}



function apCover(l,topic,title,subtitle,teacher){
 return '<section class="slide active"><div class="slidecontent"><p class="lesson-meta">WEEK '+l.week+' · '+esc(l.sessionInWeek)+' · AP TOPIC '+topic+'</p><h1>'+title+'</h1><p class="big muted">'+subtitle+'</p>'+note(teacher)+'</div></section>';
}

function buildTopic11(l){
 const s=[];

 s.push(apCover(
  l,'1.1','Algorithms, Programs<br>& Errors',
  'From an idea → to Java → to evidence about what went wrong.',
  'Keep the algorithm portion short. This lesson should quickly move into real Java reading, compiling, error messages, and debugging. Every reveal must add a new reasoning step.'
 ));

 s.push(slide('Retrieve the workflow',
  '<p class="q">Last week we used this workflow. What belongs in the missing middle?</p>'+
  '<div class="flow-step">Problem → ? → Code → Test → Debug</div>'+
  '<div class="beat concept-reveal">Problem → <b>Algorithm</b> → Code → Test → Debug</div>',
  'One reveal only. This is retrieval, not a new lecture. Ask the student to explain algorithm in their own words.'
 ));

 s.push(slide('A route with a choice',
  '<p class="q">It is raining today. Which path through this plan will actually happen?</p>'+
  '<div class="flowchart rain-route">'+
    '<div class="flow-node rain-active">Put on shoes</div><div class="flow-down rain-active">↓</div>'+
    '<div class="flow-node rain-active">Check weather</div><div class="flow-down rain-active">↓</div>'+
    '<div class="flow-node choice rain-active">Raining?</div>'+
    '<div class="flow-split">'+
      '<div class="flow-branch rain-active"><span class="flow-label">YES</span><div class="flow-node">Take indoor gear</div></div>'+
      '<div class="flow-branch rain-inactive"><span class="flow-label">NO</span><div class="flow-node">Take track bag</div></div>'+
    '</div>'+
    '<div class="flow-merge"><span class="rain-active">↘</span><span class="rain-inactive">↙</span></div>'+
    '<div class="flow-node rain-active">Fill water bottle</div><div class="flow-down rain-active">↓</div>'+
    '<div class="flow-node rain-active">Leave for training</div>'+
    '<span class="beat branch-answer" aria-hidden="true"></span>'+
  '</div>',
  'Ask first. On reveal, the YES route becomes visually dominant and the NO route fades. Do not add a second textual answer underneath—the diagram itself should carry the meaning.'
 ));

 s.push(slide('Change one fact',
  '<p class="q">Tomorrow it is <b>not raining</b>. What changes? What stays the same?</p>'+
  '<div class="beat concept-reveal"><b>Changed:</b> indoor gear → track bag<br><b>Stayed the same:</b> the execution still follows one ordered path, one step at a time.</div>',
  'Do not repeat the full diagram. The learner already has it mentally. The point is to identify the invariant.'
 ));

 s.push(slide('Now name the idea',
  '<p class="q">What simple ideas explain both days?</p>'+
  '<div class="beat concept-reveal"><p><b>Algorithm:</b> a step-by-step process for completing a task or solving a problem.</p><p><b>Sequencing:</b> the order in which the steps are completed.</p></div>',
  'One reveal, one abstraction. Do not split the two definitions into separate clicks.'
 ));

 s.push(slide('Same algorithm, different representation',
  '<p class="q">What stayed the same? What changed?</p>'+
  '<div class="representation-grid">'+
    '<div class="representation-panel"><h3>WRITTEN LANGUAGE</h3><p>1. Put on shoes<br>2. Check weather<br>3. If raining, take indoor gear; otherwise take track bag<br>4. Fill water bottle<br>5. Leave for training</p></div>'+
    '<div class="representation-panel"><h3>DIAGRAM</h3>'+
      '<div class="flowchart compact">'+
        '<div class="flow-node">Put on shoes</div><div class="flow-down">↓</div>'+
        '<div class="flow-node">Check weather</div><div class="flow-down">↓</div>'+
        '<div class="flow-node choice">Raining?</div>'+
        '<div class="flow-split">'+
          '<div class="flow-branch"><span class="flow-label">YES</span><div class="flow-node">Indoor gear</div></div>'+
          '<div class="flow-branch"><span class="flow-label">NO</span><div class="flow-node">Track bag</div></div>'+
        '</div>'+
        '<div class="flow-merge">↘ ↙</div>'+
        '<div class="flow-node">Fill water</div><div class="flow-down">↓</div><div class="flow-node">Leave</div>'+
      '</div>'+
    '</div>'+
  '</div>'+
  '<div class="beat concept-reveal"><b>Same algorithm.</b> The representation changed; the steps, order, and choice did not.</div>',
  'The two representations must be visible before asking the comparison. The answer is the only reveal.'
 ));

 s.push(slide('Now look at real Java',
  '<pre class="code"><span class="code-line">public class TrainingApp {</span><span class="code-line">    public static void main(String[] args) {</span><span class="code-line">        System.out.println("Ready to train.");</span><span class="code-line">    }</span><span class="code-line">}</span></pre>'+
  '<p class="q">Without explaining every symbol: which line do you think produces visible output?</p>'+
  '<div class="beat concept-reveal"><code>System.out.println("Ready to train.");</code></div>',
  'This is the first real Java reading scene. Do not teach every keyword. Let familiarity build before formal explanations later.'
 ));

 s.push(slide('Read the structure, not every keyword',
  '<pre class="code"><span class="code-line">public class TrainingApp {</span><span class="code-line">    public static void main(String[] args) {</span><span class="code-line">        System.out.println("Ready to train.");</span><span class="code-line">    }</span><span class="code-line">}</span></pre>'+
  '<p class="q">Find these three things in the code.</p>'+
  '<div class="practice-grid"><div class="practice-item"><h3>1</h3><p>the class name</p></div><div class="practice-item"><h3>2</h3><p>where this simple program begins executing</p></div><div class="practice-item"><h3>3</h3><p>the statement that prints</p></div></div>'+
  '<div class="beat"><div class="practice-answer-grid"><div><b>Class name</b><span>TrainingApp</span></div><div><b>Entry point</b><span>main</span></div><div><b>Output statement</b><span>System.out.println(...)</span></div></div></div>',
  'Let the student point at the code first. Reveal the answer panel once. Do not make three nearly identical clicks.'
 ));

 s.push(slide('Edit → compile → run',
  '<p class="q">If we change only the message to <code>"Ready for competition."</code>, what must happen before we see the new output?</p>'+
  '<div class="flow-step">Edit source → compile again → run again</div>'+
  '<div class="beat conclusion"><p>The compiler checks whether the source follows Java rules before execution can proceed.</p></div>',
  'This retrieves Week 1 and attaches it to a real Java program. One reveal is enough.'
 ));

 s.push(slide('Syntax error: the compiler can stop us',
  '<pre class="code"><span class="code-line">System.out.println("Warm up");</span><span class="code-line focus-line">System.out.println("Run 3 laps")</span><span class="code-line">System.out.println("Stretch");</span></pre>'+
  '<p class="q">What looks suspicious before we even compile?</p>'+
  '<div class="beat error-box"><span class="error-badge">SYNTAX ERROR</span><p>The second statement is missing <code>;</code>. The compiler can detect this before the program runs.</p></div>',
  'Ask the student to inspect punctuation first. The reveal adds the error category and compiler stage.'
 ));

 s.push(slide('Logic error: valid Java can still be wrong',
  '<p class="q">The intended order is <b>warm up → run → stretch</b>. Does this program match the plan?</p>'+
  '<pre class="code"><span class="code-line">System.out.println("Warm up");</span><span class="code-line">System.out.println("Stretch");</span><span class="code-line">System.out.println("Run 3 laps");</span></pre>'+
  '<div class="beat console-box">Warm up<br>Stretch<br>Run 3 laps</div>'+
  '<div class="beat error-box"><span class="error-badge">LOGIC ERROR</span><p>The code compiles and runs, but its behavior does not match the intended algorithm.</p></div>',
  'Two meaningful reveals: first observe actual behavior, then classify why that behavior is wrong.'
 ));

 s.push(slide('Run-time error: the problem appears during execution',
  '<pre class="code"><span class="code-line focus-line">System.out.println(10 / 0);</span></pre>'+
  '<p class="q">The statement follows Java syntax. What kind of failure appears only when execution reaches it?</p>'+
  '<div class="beat error-box"><span class="error-badge">RUN-TIME ERROR</span><p>Integer division by zero causes an <code>ArithmeticException</code> while the program is running.</p></div>',
  'Only one reveal. Topic 1.3 will later explain division in detail; here the focus is when the failure occurs.'
 ));

 s.push(slide('Three failure stages',
  '<p class="q">Use the stage to decide where to look first.</p>'+
  '<div class="stage-strip"><div><b>Before run</b><span>Compiler rejects invalid Java syntax.</span></div><div><b>Program runs</b><span>Testing reveals behavior that does not match intent.</span></div><div><b>During run</b><span>An execution problem interrupts the program.</span></div></div>'+
  '<div class="stage-strip"><div><span class="error-badge">SYNTAX</span></div><div><span class="error-badge">LOGIC</span></div><div><span class="error-badge">RUN-TIME</span></div></div>',
  'Static summary. No reveal. This page is for comparison, so the whole table must be visible together.'
 ));

 s.push(slide('Practice 1 — compile or fix?',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<p class="q">For each line: compile or fail? If it fails, what is the smallest fix?</p>'+
  '<div class="practice-grid">'+
    '<div class="practice-item"><h3>A</h3><pre class="code">System.out.println("Ready")</pre></div>'+
    '<div class="practice-item"><h3>B</h3><pre class="code">system.out.println("Ready");</pre></div>'+
    '<div class="practice-item"><h3>C</h3><pre class="code">System.out.println("Ready);</pre></div>'+
  '</div>'+
  '<div class="beat"><div class="practice-answer-grid"><div><b>A</b><span>Add <code>;</code></span></div><div><b>B</b><span><code>System</code> needs a capital S</span></div><div><b>C</b><span>Add the closing quote</span></div></div></div>',
  'All questions are visible at once. The student answers all three first. Then reveal one answer panel once.'
 ));

 s.push(slide('Practice 2 — read the compiler message',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<div class="compiler-message">TrainingApp.java:4: error: unclosed string literal\n    System.out.println("Ready);\n                       ^\n1 error</div>'+
  '<p class="q">Before fixing anything, what useful clues can you extract?</p>'+
  '<div class="beat"><div class="practice-answer-grid"><div><b>File</b><span>TrainingApp.java</span></div><div><b>Start looking near</b><span>line 4</span></div><div><b>Message</b><span>unclosed string literal</span></div><div><b>Caret</b><span>look near the quotation mark</span></div></div></div>',
  'The answer panel appears once after discussion. The habit is: read evidence before editing.'
 ));

 s.push(slide('Practice 3 — comments or instructions?',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<pre class="code"><span class="code-line">// Today\'s message</span><span class="code-line">System.out.println("Train smart");</span><span class="code-line">// System.out.println("Extra");</span></pre>'+
  '<p class="q">Exactly what will appear in OUTPUT?</p>'+
  '<div class="beat console-box">Train smart</div>'+
  '<div class="conclusion"><p>Comments help humans read source code; they are not executed as program instructions.</p></div>',
  'One prediction, one output reveal. Keep the explanation visible after the answer.'
 ));

 s.push(slide('Practice 4 — one program, two bugs',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<pre class="code"><span class="code-line">public class Warmup {</span><span class="code-line">  public static void main(String[] args) {</span><span class="code-line focus-line">    system.out.println("Start")</span><span class="code-line">  }</span><span class="code-line">}</span></pre>'+
  '<p class="q">Find one problem. Mentally fix it. Then inspect the same line again.</p>'+
  '<div class="beat concept-reveal">First: <code>system</code> → <code>System</code></div>'+
  '<div class="beat concept-reveal">Then: the statement still needs <code>;</code></div>'+
  '<div class="conclusion"><p>Debugging is iterative: one fix can expose the next problem.</p></div>',
  'Two reveals are justified here because the learning goal is iterative debugging: fix one, then re-inspect.'
 ));

 s.push(slide('AP Topic 1.1 — what matters',
  '<div class="ap-scope"><b>REPRESENT</b><span>Describe everyday algorithms with written language or diagrams.</span><b>SEQUENCE</b><span>Reason about the order in which steps occur.</span><b>COMPILE</b><span>Connect source code, compilation, and execution.</span><b>ERRORS</b><span>Distinguish syntax, logic, and run-time errors from evidence.</span></div>'+
  '<div class="conclusion"><p>The goal is not a vocabulary list. It is knowing what the program is trying to do, what Java actually does, and where a failure belongs.</p></div>',
  'Static scope summary. Do not reveal this table piece by piece.'
 ));

 s.push(slide('Exit check',
  '<p class="q">Answer without notes.</p>'+
  '<div class="cards"><div class="card"><h3>01</h3><p>Why can a compiler catch a syntax error but miss a logic error?</p></div><div class="card"><h3>02</h3><p>A program begins running and then stops abnormally. Which error category should you investigate first?</p></div><div class="card"><h3>03</h3><p>In the Java skeleton, what are the class name, <code>main</code>, and <code>println</code> doing at a practical level?</p></div></div>',
  'No answers on the slide. This is assessment, so keep the prompts visible together and listen for causal explanations.'
 ));

 s.push(slide('Homework',
  '<p class="big">Create one tiny Java program that prints two lines. Then deliberately make two different syntax mistakes, compile each version, and record the most useful clue from the compiler message.</p>'+
  '<div class="scope-note">Also write one example of a logic error that would still compile.</div>',
  'The homework now reinforces actual Java familiarity and compiler-reading habits instead of repeating the training-route diagram.'
 ));

 s.push(slide('Free resources',resources(l.resources),
  'Use the current CED as the scope check. CSAwesome and the linked free videos are reinforcement after the student has attempted the lesson activities.'
 ));

 return s.join('');
}

function buildTopic12(l){
 const s=[];

 s.push(apCover(
  l,'1.2','Variables<br>& Data Types',
  'A variable gives a value a place, a name, and a type.',
  'Scope for current AP Topic 1.2: variable mental model; data types as values + operations; primitive vs reference; int/double/boolean; declaring variables for numeric and Boolean data. Assignment/initialization belongs to Topic 1.4. Use CSAwesome for pedagogy, but preserve the current College Board topic boundaries.'
 ));

 s.push(slide('Warm-up: a program needs to remember something',
  '<pre class="code"><span class="code-line">System.out.println("Score:");</span><span class="code-line">System.out.println(12);</span></pre>'+
  '<p class="q">Printing <code>12</code> is easy. But what if the program needs to <b>remember</b> the score and use it later?</p>'+
  '<div class="beat concept-reveal">It needs a place to store the value.</div>',
  'This is the bridge from Topic 1.1 Java familiarity into variables. One question, one reveal.'
 ));

 s.push(slide('What is a variable?',
  '<p class="q">A program needs to remember a score of <code>12</code>. What identifies the stored value—and what else does Java need to know?</p>'+
  '<div class="topic12-variable-card">'+
    '<div class="topic12-variable-card-title">ONE VARIABLE IN MEMORY</div>'+
    '<div class="topic12-variable-row"><span>name</span><strong>score</strong></div>'+
    '<div class="topic12-variable-row"><span>current value</span><strong>12</strong></div>'+
    '<div class="beat topic12-variable-row topic12-variable-type-row" data-reveal-group="variable-model"><span>data type</span><strong>int <small>(whole-number values)</small></strong></div>'+
  '</div>'+
  '<div class="beat conclusion" data-reveal-group="variable-model"><p>A <b>variable</b> is named storage with an associated <b>data type</b>. Its stored value can change as the program runs.</p></div>',
  'Initial view: one memory representation, showing only name and stored value. Ask what the name identifies and whether Java can store just any kind of value there. Reveal once: a type row is added to THE SAME memory view, together with the single concise definition. Never display a second duplicate table. The next slide explains WHY types matter.'
 ));

 s.push(slide('Why does a variable need a type?',
  '<p class="q">Why should Java care whether a stored value is <code>12</code>, <code>37.8</code>, or <code>true</code>?</p>'+
  '<div class="beat concept-reveal"><p>A <b>data type</b> defines a set of possible values and the operations that make sense for those values.</p></div>',
  'This is the core AP definition of data type. Let the student give an example of an operation that makes sense for numbers but not for true/false.'
 ));

 s.push(slide('Two categories of data types',
  '<div class="two-type-grid">'+
    '<div class="type-family"><h3>PRIMITIVE TYPES</h3><p>Store primitive values such as numbers and Boolean values.</p><div class="type-family-examples"><code>int</code><code>double</code><code>boolean</code></div></div>'+
    '<div class="type-family"><h3>REFERENCE TYPES</h3><p>Used for objects that are not primitive values.</p><div class="type-family-examples"><code>String</code> <span class="muted">is one example</span></div></div>'+
  '</div>'+
  '<div class="scope-note">For Topic 1.2, know the category difference. We will work with objects and <code>String</code> in much more depth later.</div>',
  'Static explanation page. Do not reveal this piece by piece. The current CED requires primitive vs reference categories; do not introduce memory-address details.'
 ));

 s.push(slide('The three primitive types you need for AP CSA',
  '<div class="primitive-catalog">'+
    '<div><h3><code>int</code></h3><p>integer values</p><strong>12 &nbsp; 0 &nbsp; -76</strong></div>'+
    '<div><h3><code>double</code></h3><p>real-number values</p><strong>37.8 &nbsp; -0.9 &nbsp; 3.14</strong></div>'+
    '<div><h3><code>boolean</code></h3><p>true-or-false values</p><strong>true &nbsp; false</strong></div>'+
  '</div>'+
  '<div class="scope-note">Other Java primitive types such as <code>long</code>, <code>short</code>, <code>byte</code>, <code>float</code>, and <code>char</code> are outside the AP CSA exam scope.</div>',
  'This is the map of the territory. Keep all three visible together so the student can compare them.'
 ));

 s.push(slide('<code>int</code>: whole-number quantities',
  '<p class="q">Which kinds of information naturally fit <code>int</code>?</p>'+
  '<div class="example-strip"><div><b>laps</b><span>12</span></div><div><b>people</b><span>4</span></div><div><b>score</b><span>-3</span></div></div>'+
  '<div class="beat concept-reveal"><code>int</code> is appropriate when the value is an integer: no fractional part is needed.</div>',
  'Use examples that are quantities. Ask whether “2.5 people” makes sense in the intended model.'
 ));

 s.push(slide('<code>double</code>: fractional numeric values',
  '<p class="q">A 100-meter time is <code>10.42</code> seconds. Would <code>int</code> preserve the information we care about?</p>'+
  '<div class="beat concept-reveal" data-reveal-group="double-answer"><p>No. A <code>double</code> can represent real-number values with a fractional part.</p></div>'+
  '<div class="beat example-strip" data-reveal-group="double-answer"><div><b>raceTime</b><span>10.42</span></div><div><b>temperature</b><span>18.75</span></div><div><b>average</b><span>89.5</span></div></div>',
  'This mirrors the source’s average-grade and race-time reasoning: choose double when fractional information matters.'
 ));

 s.push(slide('<code>boolean</code>: a two-state fact',
  '<p class="q">What type best represents “Is it raining?”</p>'+
  '<div class="beat concept-reveal" data-reveal-group="boolean-answer"><code>boolean</code></div>'+
  '<div class="beat example-strip" data-reveal-group="boolean-answer"><div><b>isRaining</b><span>true</span></div><div><b>hasInsurance</b><span>false</span></div><div><b>goalMet</b><span>true</span></div></div>'+
  '<div class="beat conclusion" data-reveal-group="boolean-answer"><p>Java Boolean values are written <code>true</code> and <code>false</code>—not <code>1</code> or <code>0</code>.</p></div>',
  'The source contrasts boolean with using 0/1 or text. Keep the Java representation clear.'
 ));

 s.push(slide('A value can look numeric without being a quantity',
  '<p class="q">A locker code is written as <code>0042</code>. Are we going to add, subtract, or average locker codes?</p>'+
  '<div class="beat"><div class="concept-reveal"><p>It is an <b>identifier</b>, not a quantity.</p></div><pre class="code"><span class="code-line">String lockerCode;</span></pre><p><code>String</code> is a reference type used for text.</p></div>',
  'This is a modeling example, not a String lesson. Do not teach concatenation or String methods here.'
 ));

 s.push(slide('Declaring a variable in Java',
  '<p class="q">A declaration gives Java a type and a name. How would you declare these three variables?</p>'+
  '<div class="declaration-form"><span class="decl-type">type</span><span class="decl-name">name</span><span class="decl-end">;</span></div>'+
  '<div class="beat"><pre class="code"><span class="code-line">int score;</span><span class="code-line">double raceTime;</span><span class="code-line">boolean isRaining;</span></pre></div>',
  'Current Topic 1.2 requires writing declarations for numbers and Boolean values. Do not formally teach = assignment or initialization yet; that is Topic 1.4.'
 ));

 s.push(slide('Read a declaration',
  '<pre class="code"><span class="code-line focus-line">double averageTime;</span></pre>'+
  '<p class="q">What can you know from this one line?</p>'+
  '<div class="beat variable-profile"><div class="name">name</div><div class="value">averageTime</div><div class="name">type</div><div class="value">double</div><div class="name">can store</div><div class="value">real-number values</div></div>'+
  '<div class="beat conclusion"><p>The declaration does <b>not</b> tell us a current value yet.</p></div>',
  'This distinction is important because initialization belongs to Topic 1.4. Do not invent a value for an uninitialized declaration.'
 ));

 s.push(slide('Java habit: choose useful variable names',
  '<div class="naming-rules">'+
    '<div><b>Meaningful</b><span><code>gameScore</code> is clearer than <code>x</code>.</span></div>'+
    '<div><b>No spaces</b><span><code>raceTime</code>, not <code>race time</code>.</span></div>'+
    '<div><b>Case-sensitive</b><span><code>gameScore</code> and <code>gamescore</code> are different names.</span></div>'+
    '<div><b>Do not use keywords</b><span><code>int</code>, <code>class</code>, <code>if</code>, etc. are reserved.</span></div>'+
  '</div>'+
  '<div class="scope-note">Common Java style starts variable names with a lowercase letter and uses <b>camelCase</b> for multiple words.</div>',
  'This naming material comes from the CSAwesome reference as practical Java hygiene. It is useful, but it is not a separate AP Topic 1.2 learning objective.'
 ));

 s.push(slide('Practice 1 — choose the type',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<p class="q">Choose the best type for each specification. Give a reason.</p>'+
  '<div class="practice-grid">'+
    '<div class="practice-item"><h3>A</h3><p>average course grade: 89.5</p></div>'+
    '<div class="practice-item"><h3>B</h3><p>number of people in a household: 4</p></div>'+
    '<div class="practice-item"><h3>C</h3><p>first name: "Maya"</p></div>'+
    '<div class="practice-item"><h3>D</h3><p>is it raining?</p></div>'+
    '<div class="practice-item"><h3>E</h3><p>100-meter winning time: 9.81</p></div>'+
    '<div class="practice-item"><h3>F</h3><p>registration code: "007A"</p></div>'+
  '</div>'+
  '<div class="beat"><div class="practice-answer-grid">'+
    '<div><b>A</b><span><code>double</code></span></div>'+
    '<div><b>B</b><span><code>int</code></span></div>'+
    '<div><b>C</b><span>reference / <code>String</code></span></div>'+
    '<div><b>D</b><span><code>boolean</code></span></div>'+
    '<div><b>E</b><span><code>double</code></span></div>'+
    '<div><b>F</b><span>reference / <code>String</code></span></div>'+
  '</div></div>',
  'These are adapted from the reference’s type-selection activities. All prompts are visible first; reveal the entire answer panel only after the student commits.'
 ));

 s.push(slide('Practice 2 — which lines declare variables?',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<pre class="code"><span class="code-line">public class Player {</span><span class="code-line">    public static void main(String[] args) {</span><span class="code-line">        int numLives;</span><span class="code-line">        System.out.println("Start");</span><span class="code-line">        double health;</span><span class="code-line">        boolean powerUp;</span><span class="code-line">    }</span><span class="code-line">}</span></pre>'+
  '<p class="q">Which three lines are variable declarations?</p>'+
  '<div class="beat concept-reveal"><code>int numLives;</code><br><code>double health;</code><br><code>boolean powerUp;</code></div>',
  'This is modeled on the reference’s “find the declarations” exercise, but avoids assignment so we remain inside Topic 1.2.'
 ));

 s.push(slide('Practice 3 — legal name or fix it?',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<div class="practice-grid">'+
    '<div class="practice-item"><h3>A</h3><p><code>gameScore</code></p></div>'+
    '<div class="practice-item"><h3>B</h3><p><code>game score</code></p></div>'+
    '<div class="practice-item"><h3>C</h3><p><code>class</code></p></div>'+
    '<div class="practice-item"><h3>D</h3><p><code>gamescore</code></p></div>'+
  '</div>'+
  '<p class="q">Which are legal names? Which would you improve?</p>'+
  '<div class="beat"><div class="practice-answer-grid">'+
    '<div><b>A</b><span>legal + clear</span></div>'+
    '<div><b>B</b><span>illegal: no spaces</span></div>'+
    '<div><b>C</b><span>illegal: reserved keyword</span></div>'+
    '<div><b>D</b><span>legal, but <code>gameScore</code> is clearer camelCase</span></div>'+
  '</div></div>',
  'This separates legal syntax from good style. Do not imply that gamescore is illegal; it is simply less readable.'
 ));

 s.push(slide('Practice 4 — write the declarations',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<p class="q">Write one Java declaration for each piece of data.</p>'+
  '<div class="practice-grid">'+
    '<div class="practice-item"><h3>1</h3><p>number of students</p></div>'+
    '<div class="practice-item"><h3>2</h3><p>average GPA</p></div>'+
    '<div class="practice-item"><h3>3</h3><p>whether registration is open</p></div>'+
  '</div>'+
  '<div class="beat"><pre class="code"><span class="code-line">int numStudents;</span><span class="code-line">double averageGPA;</span><span class="code-line">boolean registrationOpen;</span></pre></div>',
  'Have the student write first. This directly targets AP 1.2.B: develop code to declare variables that store numbers and Boolean values.'
 ));

 s.push(slide('Practice 5 — AP-style choice',
  '<p class="practice-kicker">IN-CLASS PRACTICE</p>'+
  '<p class="q">Which pair is the most appropriate declaration for a student GPA and the number of students?</p>'+
  '<div class="choice-list">'+
    '<div>A. <code>int GPA; int numStudents;</code></div>'+
    '<div>B. <code>double GPA; int numStudents;</code></div>'+
    '<div>C. <code>double GPA; double numStudents;</code></div>'+
    '<div>D. <code>int GPA; boolean numStudents;</code></div>'+
  '</div>'+
  '<div class="beat concept-reveal"><b>B.</b> GPA may have a fractional value; the number of students is a whole-number count.</div>',
  'This mirrors the reasoning style of the reference’s AP practice without reproducing its exact exercise format.'
 ));

 s.push(slide('Scope check — what belongs to Topic 1.2?',
  '<div class="scope-columns">'+
    '<div><h3>YES — TODAY</h3><p>variable = storage + name + type</p><p>data type = values + operations</p><p>primitive vs reference</p><p><code>int</code>, <code>double</code>, <code>boolean</code></p><p>variable declarations</p></div>'+
    '<div><h3>NOT YET</h3><p><code>=</code> assignment and initialization → Topic 1.4</p><p>changing stored values with statements → Topic 1.4</p><p>casting / numeric range → Topic 1.5</p><p>String operations → Topic 1.15</p></div>'+
  '</div>',
  'This page is deliberately explicit because the CSAwesome reference includes material that the revised AP framework now places in later topics.'
 ));

 s.push(slide('Exit check',
  '<p class="q">Explain, do not just name the keyword.</p>'+
  '<div class="cards">'+
    '<div class="card"><h3>01</h3><p>What three ideas are attached to a variable?</p></div>'+
    '<div class="card"><h3>02</h3><p>Why is a data type more than a label?</p></div>'+
    '<div class="card"><h3>03</h3><p>When would you choose <code>double</code> instead of <code>int</code>?</p></div>'+
    '<div class="card"><h3>04</h3><p>Write a declaration for a true/false value named <code>goalMet</code>.</p></div>'+
  '</div>',
  'No answer reveal here. This is the teacher’s diagnostic. Listen for storage/name/type, values+operations, fractional information, and boolean goalMet.'
 ));

 s.push(slide('Homework',
  '<p class="big">Choose six pieces of real-world information. For each one: choose the best data type, explain why, and write a Java declaration when the type is <code>int</code>, <code>double</code>, or <code>boolean</code>.</p>'+
  '<div class="scope-note">Include one example that looks numeric but is really an identifier.</div>',
  'Keep the homework inside Topic 1.2. No assignment statements are required.'
 ));

 s.push(slide('Free resources',resources(l.resources),
  'The matching CSAwesome Topic 1.2 page is the primary optional reference. It contains additional assignment/initialization activities that we intentionally defer until Topic 1.4 under the revised AP framework.'
 ));

 return s.join('');
}

function buildTopic13(l){
 const s=[];
 s.push(apCover(l,'1.3','Expressions<br>& Output',
   'Predict exactly what Java prints—and explain the rule behind it.',
   'Reference alignment: CSAwesome 1.3.1 Output, 1.3.2 Expressions/Operators, 1.3.3 Compound Expressions, 1.3.4 Remainder, 1.3.5 Pay Calculator, 1.3.7 AP Practice. Official objectives 1.3.A/B/C. The order is adapted for learning, not copied. Explicitly exclude Topic 1.4 assignment, Topic 1.5 casting, Topic 1.15 concatenation.'
 ));

 // Output and string literals (reference 1.3.1).
 s.push(slide('What exactly appears on the screen?',
  '<pre class="code"><span class="code-line">System.out.print("Ready ");</span><span class="code-line">System.out.println("Go");</span><span class="code-line">System.out.print("Again");</span></pre>'+
  '<p class="q">Predict the exact output, including spaces and line breaks.</p>'+
  '<div class="beat console-box">Ready Go<br>Again</div>',
  'First require an exact prediction. Then reveal actual OUTPUT. Ask which statement moved to the next line: println prints then advances; print does not.'
 ));

 s.push(slide('Why are <code>print</code> and <code>println</code> different?',
  '<div class="lesson13-comparison"><div><h3>System.out.print(value)</h3><p>Displays the value; stays on the current line.</p></div>'+
  '<div><h3>System.out.println(value)</h3><p>Displays the value; then starts a new line.</p></div></div>'+
  '<p class="scope-note">The program can run several statements without showing anything extra between them. Line breaks are part of output behavior.</p>',
  'Static concept consolidation—not an unnecessary second reveal of the same output. This is the precise rule students use in the next edit exercise.'
 ));

 s.push(slide('Edit one method; keep three statements',
  '<pre class="code"><span class="code-line">System.out.print("Hi ");</span><span class="code-line focus-line">System.out.println("there");</span><span class="code-line">System.out.print("!");</span></pre>'+
  '<p class="q">Make the output exactly <code>Hi there!</code> on ONE line. Change as little as possible.</p>'+
  '<div class="beat"><p class="practice-kicker">SMALLEST FIX</p><pre class="code"><span class="code-line focus-line">System.out.print("there");</span></pre><p>Remove only the newline caused by the middle <code>println</code>.</p></div>',
  'Adapted from CSAwesome Activity 1.3.1. Ask the student to specify which single method to change before reveal. Do not reveal a duplicate full program.'
 ));

 s.push(slide('What is a literal?',
  '<pre class="code"><span class="code-line">System.out.println(7 + 8);</span><span class="code-line">System.out.println("7 + 8");</span></pre>'+
  '<p class="q">The characters look similar. Will the outputs be identical?</p>'+
  '<div class="beat"><div class="lesson13-output-pair"><div><span>FIRST LINE</span><strong>15</strong></div><div><span>SECOND LINE</span><strong>7 + 8</strong></div></div><p>A <b>literal</b> is a fixed value written in source code. Double quotes create a <b>string literal</b> (text), not a calculation.</p></div>',
  'One reveal adds the contrast and the concept. This lays groundwork for String literals without teaching concatenation.'
 ));

 s.push(slide('Special characters inside a String literal',
  '<p class="q">How can source code represent a quote, a backslash, or a line break as <b>text</b>?</p>'+
  '<div class="lesson13-escape-list">'+
  '<div><code>\\"</code><span>one quotation mark</span></div>'+
  '<div><code>\\\\</code><span>one backslash</span></div>'+
  '<div><code>\\n</code><span>one new line</span></div>'+
  '</div>'+
  '<p class="scope-note">These are the three escape sequences required in AP CSA Topic 1.3.</p>',
  'Static reference table, not a three-click reveal. An escape sequence begins with backslash inside a Java string literal.'
 ));

 s.push(slide('Use the escape sequences',
  '<pre class="code"><span class="code-line">System.out.println("Coach said: \\"Go!\\"");</span><span class="code-line">System.out.println("C:\\\\training");</span><span class="code-line">System.out.println("Lap 1\\nLap 2");</span></pre>'+
  '<p class="q">Predict the output. Where do the quote, slash, and new line actually appear?</p>'+
  '<div class="beat console-box">Coach said: "Go!"<br>C:\\training<br>Lap 1<br>Lap 2</div>',
  'This is direct use of all three official escape sequences. The output is actual displayed characters; the backslash before quotes does not print. No String concatenation is used.'
 ));

 // Arithmetic fundamentals (reference 1.3.2).
 s.push(slide('An expression produces a value',
  '<p class="q">An arithmetic expression uses values and operators to calculate one numeric result.</p>'+
  '<div class="lesson13-operators"><div><code>+</code><span>add</span></div><div><code>-</code><span>subtract</span></div><div><code>*</code><span>multiply</span></div><div><code>/</code><span>divide</span></div><div><code>%</code><span>remainder</span></div></div>'+
  '<div class="scope-note">Java writes multiplication as <code>*</code>, not ×, and division as <code>/</code>, not ÷.</div>',
  'Static operator reference. Do not require a reveal to learn a five-item vocabulary map. The next slides show what these operators actually do.'
 ));

 s.push(slide('An expression can use variables',
  '<div class="lesson13-givens"><span>Given</span><code>sessions = 4</code><code>minutes = 35</code></div>'+
  '<pre class="code"><span class="code-line">System.out.println(sessions * minutes);</span></pre>'+
  '<p class="q">What is evaluated before <code>println</code> displays anything?</p>'+
  '<div class="beat eval-step">sessions * minutes → 4 * 35</div>'+
  '<div class="beat console-box">140</div>',
  'Values are given as a state snapshot. Do not teach assignment/initialization syntax here; that belongs to 1.4. Show that evaluation happens before output, which connects to Topic 1.2.'
 ));

 s.push(slide('Two integers: a surprising division',
  '<pre class="code"><span class="code-line">System.out.println(7 / 2);</span></pre>'+
  '<p class="q">Will this display <code>3.5</code>? Both numbers are <code>int</code>.</p>'+
  '<div class="beat"><div class="console-box">3</div><p>In <code>int / int</code>, Java discards the fractional part of the quotient. This is called <b>integer division</b>.</p></div>',
  'One reveal adds the output and the reason, rather than repeating the answer across multiple boxes.'
 ));

 s.push(slide('Change only the type of one operand',
  '<pre class="code"><span class="code-line">System.out.println(7.0 / 2);</span></pre>'+
  '<p class="q">Only one character changed. What happens to the result?</p>'+
  '<div class="beat"><div class="console-box">3.5</div><p>At least one <code>double</code> operand means this arithmetic calculation produces a <code>double</code>.</p></div>',
  'Deliberate contrast with the previous slide: 7 / 2 versus 7.0 / 2. Ask what stayed constant and what changed.'
 ));

 s.push(slide('Type rules survive a longer expression',
  '<div class="lesson13-givens"><span>Given</span><code>total = 18.0</code><code>groups = 5</code></div>'+
  '<p class="scope-note"><code>total</code> is <code>double</code>; <code>groups</code> is <code>int</code>.</p>'+
  '<pre class="code"><span class="code-line">System.out.println(total / groups);</span></pre>'+
  '<p class="q">Would integer division apply just because one variable is an <code>int</code>?</p>'+
  '<div class="beat"><div class="console-box">3.6</div><p>No. One operand is <code>double</code>, so the operation uses <code>double</code> arithmetic.</p></div>',
  'Transfer from literal operands to variables, explicitly required by 1.3.C. This is a new skill, not another decorative version of 7 / 2.'
 ));

 s.push(slide('A program can run and still calculate the wrong answer',
  '<p class="q">100 centimeters is how many inches? (1 inch = 2.54 cm)</p>'+
  '<pre class="code"><span class="code-line">System.out.println(100 * 2.54);</span></pre>'+
  '<p class="q">The code compiles. What is the <b>logic</b> problem?</p>'+
  '<div class="beat"><p class="practice-kicker">REPAIR THE FORMULA</p><pre class="code"><span class="code-line">System.out.println(100 / 2.54);</span></pre><p>The result is approximately <b>39.37 inches</b>. We divide centimeters by centimeters-per-inch.</p></div>',
  'Inspired by CSAwesome Activity 1.3.4. Classify it correctly as a logic error, NOT a Java exception. The displayed approximation is not labeled OUTPUT because Java prints more digits.'
 ));

 s.push(slide('A different division problem stops execution',
  '<pre class="code"><span class="code-line">System.out.println(10 / 0);</span></pre>'+
  '<p class="q">Syntax problem, wrong numeric result, or failure while running?</p>'+
  '<div class="beat error-box"><span class="error-badge">RUN-TIME ERROR</span><p>Integer division by zero throws <code>ArithmeticException</code> during execution.</p></div>',
  'Connect to Topic 1.1 error categories. The current AP CED excludes double divide-by-zero behavior. Do not extend into Infinity or NaN.'
 ));

 // Compound expressions (reference 1.3.3).
 s.push(slide('Longer expression, same few rules',
  '<pre class="code"><span class="code-line">System.out.println(2 + 3 * 4);</span></pre>'+
  '<p class="q">Will Java print <code>20</code> or <code>14</code>? Which operation is evaluated first?</p>'+
  '<div class="beat eval-step">3 * 4 → 12</div>'+
  '<div class="beat"><div class="console-box">14</div><p><code>*</code>, <code>/</code>, and <code>%</code> have higher precedence than <code>+</code> and <code>-</code>.</p></div>',
  'Reveal the grouping first, then the final output and rule. These two steps are genuinely different; avoid additional decorative clicks.'
 ));

 s.push(slide('Parentheses change the grouping',
  '<pre class="code"><span class="code-line">System.out.println((2 + 3) * 4);</span></pre>'+
  '<p class="q">Only parentheses changed. Which operation now happens first?</p>'+
  '<div class="beat eval-step">(2 + 3) → 5</div>'+
  '<div class="beat console-box">20</div>',
  'A causal comparison to the previous scene. Once the student sees grouping, do not require another redundant “definition” reveal.'
 ));

 s.push(slide('Equal precedence means left to right',
  '<p class="q">These look similar. Will they give the same output?</p>'+
  '<div class="lesson13-comparison"><div><h3>A</h3><p><code>18 / 3 * 2</code></p></div><div><h3>B</h3><p><code>18 / (3 * 2)</code></p></div></div>'+
  '<div class="beat"><div class="lesson13-output-pair"><div><span>A — LEFT TO RIGHT</span><strong>12</strong></div><div><span>B — PARENTHESES FIRST</span><strong>3</strong></div></div><p>With equal precedence, <code>/</code> and <code>*</code> group left to right unless parentheses change the grouping.</p></div>',
  'This slide isolates a new source of mistakes (same-precedence grouping) rather than repeating multiplication-before-addition.'
 ));

 // Remainder (reference 1.3.4).
 s.push(slide('The remainder answers a different question',
  '<p class="q">Seventeen cones. Five per rack. After filling full racks, how many are left over?</p>'+
  '<pre class="code"><span class="code-line">System.out.println(17 % 5);</span></pre>'+
  '<div class="beat"><div class="lesson13-remainder"><span>● ● ● ● ●</span><span>● ● ● ● ●</span><span>● ● ● ● ●</span><b>● ●</b></div><p>Three full racks of five, with <b>2 left over</b>.</p><div class="console-box">2</div></div>',
  'One meaningful visual reveal shows physical grouping + Java output. Here % computes remainder, not a percentage.'
 ));

 s.push(slide('Remainder when the first number is smaller',
  '<pre class="code"><span class="code-line">System.out.println(3 % 8);</span></pre>'+
  '<p class="q">Can you form even one complete group of eight? What remains?</p>'+
  '<div class="beat"><div class="console-box">3</div><p>Zero full groups fit, so all <b>3</b> remain.</p></div>',
  'Matches the important edge case in CSAwesome 1.3.4. Use positive operands in the AP scope.'
 ));

 // Classroom exercises with answers truly concealed.
 s.push(slide('Practice 1 — exact output',
  '<p class="practice-kicker">IN-CLASS · OUTPUT</p>'+
  '<pre class="code"><span class="code-line">System.out.print("Team ");</span><span class="code-line">System.out.println("A");</span><span class="code-line">System.out.print("Start");</span></pre>'+
  '<p class="q">Write the exact two lines that appear. Check every space and newline.</p>'+
  '<div class="beat console-box">Team A<br>Start</div>',
  'All prompts visible first. Teacher should collect answer before one reveal. It tests formatting on an unfamiliar example.'
 ));

 s.push(slide('Practice 2 — remainder sprint',
  '<p class="practice-kicker">IN-CLASS · REMAINDER</p>'+
  '<p class="q">Predict all three before revealing any answer.</p>'+
  '<div class="lesson13-quiz-grid"><div><code>23 % 10</code></div><div><code>4 % 9</code></div><div><code>20 % 5</code></div></div>'+
  '<div class="beat lesson13-answer-bar"><span><b>23 % 10</b> → 3</span><span><b>4 % 9</b> → 4</span><span><b>20 % 5</b> → 0</span></div>',
  'One answer key for all three, NOT one reveal per answer. These deliberately cover remainder, smaller dividend, and exact multiple.'
 ));

 s.push(slide('Practice 3 — read a mixed expression',
  '<p class="practice-kicker">IN-CLASS · TRACE</p>'+
  '<pre class="code"><span class="code-line">System.out.println(5 + 18 / 4 * 2);</span></pre>'+
  '<p class="q">Name the rules first. Then predict exactly what is printed.</p>'+
  '<div class="beat eval-step">18 / 4 → 4 <span class="muted">(int division)</span></div>'+
  '<div class="beat eval-step">4 * 2 → 8 <span class="muted">(left to right)</span></div>'+
  '<div class="beat console-box">13</div>',
  'Three meaningful reasoning moves: integer division, equal precedence, final printed result. Have the student articulate each before clicking.'
 ));

 s.push(slide('Practice 4 — modify one expression',
  '<p class="practice-kicker">IN-CLASS · TRANSFER</p>'+
  '<pre class="code"><span class="code-line">System.out.println((5 + 18) / 4 * 2);</span></pre>'+
  '<p class="q">Only the parentheses changed. What will print now?</p>'+
  '<div class="beat"><div class="eval-step">(5 + 18) / 4 * 2 → 23 / 4 * 2 → 5 * 2</div><div class="console-box">10</div></div>',
  'Single reveal combines the short new evaluation and result. This checks whether the learner can transfer all earlier rules.'
 ));

 s.push(slide('Practice 5 — AP-style multiple choice',
  '<p class="practice-kicker">IN-CLASS · AP REASONING</p>'+
  '<pre class="code"><span class="code-line">System.out.println(5 + 5 / 2 * 3 - 1);</span></pre>'+
  '<p class="q">Which output is correct? Explain why the other choices fail.</p>'+
  '<div class="lesson13-mcq"><div>A. 9</div><div>B. 10</div><div>C. 11.5</div><div>D. 14</div></div>'+
  '<div class="beat"><p><b>Answer: B</b></p><div class="eval-step">5 / 2 → 2; 2 * 3 → 6; 5 + 6 - 1 → 10</div><p><code>int / int</code> and precedence are the drivers.</p></div>',
  'Adapted in reasoning difficulty from the reference AP Practice; do not reveal the key until students select and defend a choice.'
 ));

 s.push(slide('Coding challenge — build a pay calculator',
  '<p class="practice-kicker">IN-CLASS · WRITE JAVA</p>'+
  '<p class="q">Write <code>System.out.println(...)</code> statements that calculate:</p>'+
  '<div class="lesson13-tasks"><div><b>1</b> Pay for 4 hours at $10/hour</div><div><b>2</b> Hours represented by $120 at $15/hour</div><div><b>3</b> Pay for 12 hours at $7.50/hour</div><div><b>4</b> Whole hours and leftover dollars from $100 at $9/hour</div></div>'+
  '<p class="scope-note">Type and run the code. Predict outputs first. You may work with a partner.</p>',
  'Reference alignment: CSAwesome Project 1.3.9 pay calculator. Give 8–10 minutes. No answers on this scene, and no new variables or assignment syntax required.'
 ));

 s.push(slide('Review the pay calculator',
  '<p class="q">Show your working Java statements before looking at a possible solution.</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">System.out.println(4 * 10);</span><span class="code-line">System.out.println(120 / 15);</span><span class="code-line">System.out.println(12 * 7.50);</span><span class="code-line">System.out.println(100 / 9);</span><span class="code-line">System.out.println(100 % 9);</span></pre><div class="lesson13-answer-bar"><span>40</span><span>8</span><span>90.0</span><span>11</span><span>1</span></div></div>',
  'Reveal this complete worked answer key only after students have actually written code. The final two lines deliberately distinguish integer quotient and remainder.'
 ));

 s.push(slide('Topic 1.3 — exit check',
  '<p class="q">Answer without looking at previous slides.</p>'+
  '<div class="lesson13-tasks"><div><b>1</b> Why do <code>print</code> and <code>println</code> produce different line breaks?</div>'+
  '<div><b>2</b> Write a Java string literal that contains a quotation mark.</div>'+
  '<div><b>3</b> Explain why <code>11 / 4</code> and <code>11.0 / 4</code> differ.</div>'+
  '<div><b>4</b> Predict <code>2 + 13 % 5 * 2</code> and identify the driver.</div></div>',
  'Teacher diagnostic: answers are 1) newline behavior, 2) use \\" within quotes, 3) int vs double arithmetic, 4) 8 (13 % 5=3; 3*2=6; 2+6=8). Do not display the solutions to students.'
 ));

 s.push(slide('Homework and reference',
  '<p class="big">Create a Java program that prints a short two-line report and calculates one quantity using <code>/</code>, one using <code>%</code>, and one compound expression with parentheses.</p>'+
  '<div class="scope-note">Before you run it, predict every output. Bring one mistake or surprising result to our next lesson.</div>'+
  '<div class="beat"><p class="practice-kicker">FREE FOLLOW-UP MATERIAL</p>'+resources(l.resources)+'</div>',
  'CSAwesome2 Topic 1.3 is the matching reference. Optional practice follows student attempt. AP Topic 1.3 includes print/println, literals and three escapes, arithmetic expressions/int/double, remainder, precedence, and int divide-by-zero. Deferred: assignment (1.4), casting (1.5), concatenation (1.15).'
 ));
 return s.join('');
}

function buildTopic14(l){
 const s=[];
 s.push(apCover(l,'1.4','Assignment Statements<br>& Input',
  'A program changes state by evaluating an expression, then storing its result.',
  'Align with CSAwesome2 1.4.1–1.4.7 and College Board 1.4.A/B. Progression: initialize → directional assignment → update existing memory → copy → trace → swap → compatible types → reference/null → user input → independent debugging and dog-years challenge. Do not teach compound assignment (1.6) or casting (1.5). Keyboard-input API syntax is optional enrichment, not tested.'
 ));

 s.push(slide('Retrieve: a name and a type are not enough',
  '<pre class="code"><span class="code-line">int laps;</span><span class="code-line">System.out.println(laps);</span></pre>'+
  '<p class="q">Will this Java program compile? What does <code>laps</code> actually store so far?</p>'+
  '<div class="beat"><div class="error-box"><span class="error-badge">COMPILER ERROR</span><p>The local variable <code>laps</code> has not been initialized before it is used.</p></div></div>',
  'Link to Topic 1.2. A declaration creates a name and type, but local variables must be assigned before use. Do not claim that every variable in Java, including fields, always has no default—our example is specifically a local variable.'
 ));

 s.push(slide('Initialize a variable',
  '<p class="q">What changes if we give <code>laps</code> its first value?</p>'+
  '<pre class="code"><span class="code-line">int laps = 4;</span><span class="code-line">System.out.println(laps);</span></pre>'+
  '<div class="beat"><div class="memory-board"><div class="name">laps</div><div class="value">4</div></div><p>The first assignment of a value is called <b>initialization</b>.</p><div class="console-box">4</div></div>',
  'One reveal adds initial stored value, term initialization, and printed evidence. This is a true extension of the previous slide.'
 ));

 s.push(slide('Assignment is not mathematical equality',
  '<pre class="code"><span class="code-line">int score = 5;</span><span class="code-line">score = 9;</span></pre>'+
  '<p class="q">After the second statement, what value is in <code>score</code>?</p>'+
  '<div class="stateful-example"><div class="memory-board"><div class="name">score</div><div class="value"><span class="state-old">5</span><span class="state-new">9</span></div></div>'+
  '<span class="beat value-update-trigger" data-reveal-group="assignment-result" aria-hidden="true"></span></div>'+
  '<p class="beat scope-note" data-reveal-group="assignment-result">Read <code>=</code> as <b>gets</b>: the variable on the left receives the value on the right.</p>',
  'Ask before clicking. In the same memory container, 5 becomes 9 when the teacher reveals. Not two diagrams and not a mathematical equation.'
 ));

 s.push(slide('First evaluate the RIGHT side',
  '<pre class="code"><span class="code-line">int score = 10;</span><span class="code-line">score = score + 1;</span><span class="code-line">System.out.println(score);</span></pre>'+
  '<p class="q">In <code>score = score + 1</code>, which value does the RIGHT-hand <code>score</code> use?</p>'+
  '<div class="stateful-example"><div class="memory-board"><div class="name">score</div><div class="value"><span class="state-old">10</span><span class="state-new">11</span></div></div>'+
  '<div class="beat eval-step">10 + 1 → 11</div>'+
  '<span class="beat value-update-trigger" aria-hidden="true"></span></div>'+
  '<div class="beat console-box">11</div>',
  'Three meaningful steps: evaluate using OLD score 10, store NEW score 11 in the same memory location, then observe printed output. The left-hand score is the destination, not a second value.'
 ));

 s.push(slide('Change the rule, not the mental model',
  '<p class="q">Starting from <code>points = 8</code>, what will this new statement store?</p>'+
  '<pre class="code"><span class="code-line">int points = 8;</span><span class="code-line">points = points * 2 + 3;</span></pre>'+
  '<div class="beat eval-step">8 * 2 + 3 → 19</div>'+
  '<div class="beat"><div class="memory-board"><div class="name">points</div><div class="value">19</div></div></div>',
  'Transfer: longer right-hand expression, same directional model. If the student gets 22, revisit multiplication precedence from 1.3. No second variable table on this page.'
 ));

 s.push(slide('Copy a value; do not link two boxes',
  '<pre class="code"><span class="code-line">int x = 3;</span><span class="code-line">int y = x;</span><span class="code-line">x = 8;</span><span class="code-line">System.out.println(y);</span></pre>'+
  '<p class="q">Will changing <code>x</code> also change <code>y</code>?</p>'+
  '<div class="beat"><div class="assignment-pair"><div><span>x</span><strong>8</strong></div><div><span>y</span><strong>3</strong></div></div><p>The assignment <code>y = x</code> copied the value <code>3</code> at that moment. The variables remain independent.</p></div>',
  'Reference 1.4.1 value-copy exercise. Ask before reveal. This does not teach reference aliasing; x and y are both primitive int variables.'
 ));

 s.push(slide('Trace a sequence of assignments',
  '<pre class="code"><span class="code-line">int x = 0;</span><span class="code-line">int y = 1;</span><span class="code-line">int z = 2;</span><span class="code-line">x = y;</span><span class="code-line">y = y * 2;</span><span class="code-line">z = 3;</span></pre>'+
  '<p class="q">Write the FINAL values of <code>x</code>, <code>y</code>, and <code>z</code> before clicking.</p>'+
  '<div class="beat assignment-trace"><div><span>x</span><strong>1</strong></div><div><span>y</span><strong>2</strong></div><div><span>z</span><strong>3</strong></div></div>',
  'Based on CSAwesome Activity 1.4.2. The student must trace on paper. Reveal the final state in one click rather than making three separate answer animations.'
 ));

 s.push(slide('The tempting but incorrect swap',
  '<div class="assignment-pair"><div><span>a</span><strong>3</strong></div><div><span>b</span><strong>5</strong></div></div>'+
  '<pre class="code"><span class="code-line">a = b;</span><span class="code-line">b = a;</span></pre>'+
  '<p class="q">Did these two statements successfully exchange <code>a</code> and <code>b</code>?</p>'+
  '<div class="beat"><div class="assignment-pair"><div><span>a</span><strong>5</strong></div><div><span>b</span><strong>5</strong></div></div><p>The original <code>3</code> was overwritten before we could save it.</p></div>',
  'This slide shows a counterexample that justifies the need for a temporary variable. The two rows are a before-vs-after comparison, not decorative reveal.'
 ));

 s.push(slide('A temporary variable saves the old value',
  '<p class="q">How can we keep the original <code>3</code> safe while changing <code>a</code>?</p>'+
  '<pre class="code"><span class="code-line">int a = 3;</span><span class="code-line">int b = 5;</span><span class="code-line">int temp = a;</span><span class="code-line">a = b;</span><span class="code-line">b = temp;</span></pre>'+
  '<div class="beat"><div class="assignment-trace"><div><span>a</span><strong>5</strong></div><div><span>b</span><strong>3</strong></div><div><span>temp</span><strong>3</strong></div></div><p><code>temp</code> preserved the value that would otherwise have been lost.</p></div>',
  'Reference 1.4.3 mixed-up blocks. Ask the student to explain why temp=a must happen before a=b. This is not a duplicate of the previous page: it supplies the missing mechanism.'
 ));

 s.push(slide('The expression has a type, too',
  '<pre class="code"><span class="code-line">int amount = 1;</span><span class="code-line">double multiplier = 2.2;</span><span class="code-line">amount = 2 * multiplier;</span></pre>'+
  '<p class="q">What is the type of <code>2 * multiplier</code>? Can Java store it in <code>int amount</code>?</p>'+
  '<div class="beat error-box"><span class="error-badge">INCOMPATIBLE TYPES</span><p>The expression produces a <code>double</code>, but <code>amount</code> was declared <code>int</code>.</p></div>',
  'CSAwesome 1.4.4 incompatible-type debugging. Recall 1.2 type and 1.3 double arithmetic. Casting belongs to the next AP topic: do NOT teach casting to hide this error.'
 ));

 s.push(slide('Repair the type mismatch',
  '<p class="q">Change just one declaration so the calculation can keep its fractional value.</p>'+
  '<pre class="code"><span class="code-line">double amount = 1;</span><span class="code-line">double multiplier = 2.2;</span><span class="code-line">amount = 2 * multiplier;</span><span class="code-line">System.out.println(amount);</span></pre>'+
  '<div class="beat"><div class="console-box">4.4</div><p>The receiving variable now has a compatible type.</p></div>',
  'This is a genuine repair, not another definition slide. We only changed the type of the destination variable. No explicit casting.'
 ));

 s.push(slide('An expression needs a value before it can run',
  '<pre class="code"><span class="code-line">int total;</span><span class="code-line">total = total + 1;</span></pre>'+
  '<p class="q">What is the RIGHT-hand <code>total</code> supposed to mean here?</p>'+
  '<div class="beat"><div class="error-box"><span class="error-badge">UNINITIALIZED LOCAL</span><p>No current value exists for the expression to read. Give <code>total</code> its first value before using it.</p></div><pre class="code"><span class="code-line">int total = 0;</span><span class="code-line">total = total + 1;</span></pre></div>',
  'Unlike the opening slide, the error is now embedded in self-update; diagnosing it requires understanding the right-hand side. Do not say there is an implicit zero.'
 ));

 s.push(slide('Reference types can hold <code>null</code>',
  '<pre class="code"><span class="code-line">String message = null;</span><span class="code-line">message = "Ready";</span></pre>'+
  '<p class="q">Does <code>null</code> mean the same thing as an empty string <code>""</code>?</p>'+
  '<div class="beat concept-reveal"><b>No.</b> <code>null</code> means this reference is not associated with an object. The later assignment gives <code>message</code> a String object.</div>',
  'Required 1.4.A.1. Only the conceptual meaning is needed here. Do not present null as a primitive value or delve into NullPointerException; that is later.'
 ));

 s.push(slide('Input lets a program work with new data',
  '<p class="q">So far we typed the values into source code. Can a running program receive information without rewriting its source?</p>'+
  '<div class="assignment-input-map"><div><span>KEYBOARD</span><strong>Sam</strong></div><div><span>CAMERA</span><strong>image</strong></div><div><span>TOUCH</span><strong>tap</strong></div><div><span>MICROPHONE</span><strong>speech</strong></div></div>'+
  '<p class="scope-note">The same program can process new data without changing its source code.</p>',
  'Required 1.4.B.1. This revisits the input→processing→output model from Week 1. Static input map: no answer-only reveal is needed. Ask students to name devices beyond these examples.'
 ));

 s.push(slide('In Java, <code>Scanner</code> can read text',
  '<pre class="code code-compact"><span class="code-line">import java.util.Scanner;</span><span class="code-line"></span><span class="code-line">public class HelloInput {</span><span class="code-line">  public static void main(String[] args) {</span><span class="code-line">    Scanner input = new Scanner(System.in);</span><span class="code-line">    String name = input.nextLine();</span><span class="code-line">    System.out.println(name);</span><span class="code-line">    input.close();</span><span class="code-line">  }</span><span class="code-line">}</span></pre>'+
  '<p class="q">If the user types <code>Sam</code>, what will the last print statement display?</p>'+
  '<div class="beat console-box">Sam</div>'+
  '<div class="scope-note">The specific keyboard-input API is useful Java practice, but its syntax is <b>not tested</b> on AP CSA.</div>',
  'CSAwesome 1.4.4 Scanner demonstration. Explain only the working idea: nextLine reads typed text into the String variable. Avoid teaching concatenation early. This is optional enrichment; teachers may demonstrate it rather than require setup.'
 ));

 s.push(slide('Practice 1 — three short traces',
  '<p class="practice-kicker">IN-CLASS · PREDICT FIRST</p>'+
  '<div class="assignment-exercise-grid"><div><h3>A</h3><code>int n = 5;<br>n = n * 2;<br>n = n - 3;</code></div>'+
  '<div><h3>B</h3><code>int x = 4;<br>int y = x;<br>x = 10;</code></div>'+
  '<div><h3>C</h3><code>int p = 7;<br>p = p / 2;<br>p = p + 4;</code></div></div>'+
  '<p class="q">Find the final values of <code>n</code>, <code>y</code>, and <code>p</code>.</p>'+
  '<div class="beat assignment-answer-grid"><div><b>A — n</b><strong>7</strong></div><div><b>B — y</b><strong>4</strong></div><div><b>C — p</b><strong>7</strong></div></div>',
  'All three prompts are visible before answer reveal. Student should work independently, then teacher reveals the answer key once. Checks self-updates, copying, and integer division.'
 ));

 s.push(slide('Practice 2 — diagnose two different errors',
  '<p class="practice-kicker">IN-CLASS · DEBUG</p>'+
  '<div class="assignment-exercise-grid"><div><h3>A</h3><code>int tickets;<br>tickets = tickets + 2;</code></div>'+
  '<div><h3>B</h3><code>int result = 1;<br>double rate = 1.5;<br>result = rate * 4;</code></div></div>'+
  '<p class="q">Why does each fail to compile? What is the smallest sensible fix?</p>'+
  '<div class="beat"><div class="assignment-repair-grid"><div><b>A</b><p>Initialize <code>tickets</code> before reading it.</p><code>int tickets = 0;</code></div><div><b>B</b><p>Use a compatible destination type.</p><code>double result = 1;</code></div></div></div>',
  'Distinguish uninitialized local from type mismatch; do not offer casting. Avoid a title or visible color that gives away the diagnosis before students answer.'
 ));

 s.push(slide('Practice 3 — repair a broken swap',
  '<p class="practice-kicker">IN-CLASS · REASON ABOUT STATE</p>'+
  '<pre class="code"><span class="code-line">int left = 20;</span><span class="code-line">int right = 50;</span><span class="code-line">left = right;</span><span class="code-line">right = left;</span></pre>'+
  '<p class="q">Write the <b>three</b> assignment statements needed to really exchange the two values.</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">int saved = left;</span><span class="code-line">left = right;</span><span class="code-line">right = saved;</span></pre><p>Replace the two wrong assignment lines with these steps.</p></div>',
  'Reveal after student writes on paper. The initializer for saved is a new declaration, so the solution contains three statements. Ask why saving comes first.'
 ));

 s.push(slide('Practice 4 — AP-style code analysis',
  '<p class="practice-kicker">IN-CLASS · MULTI-TOPIC</p>'+
  '<pre class="code"><span class="code-line">int a = 7;</span><span class="code-line">int b = a / 3;</span><span class="code-line">double c = a / 2.0;</span><span class="code-line">double total = 4 + a / b * c - 1;</span><span class="code-line">System.out.println(total);</span></pre>'+
  '<p class="q">What is printed? Name where integer division matters.</p>'+
  '<div class="assignment-mcq"><div>A. 10.5</div><div>B. 13.5</div><div>C. 14.0</div><div>D. Compiler error</div></div>'+
  '<div class="beat"><p><b>Answer: B — 13.5</b></p><div class="eval-step"><code>b = 2</code>, <code>c = 3.5</code>, then <code>a / b = 3</code></div><div class="eval-step">4 + 3 * 3.5 - 1 → 13.5</div></div>',
  'Adapted from CSAwesome 1.4.8 style rather than copying the numeric values. Teacher must require a commitment before revealing. Note output is a double.'
 ));

 s.push(slide('Coding challenge — Pet Years',
  '<p class="practice-kicker">WRITE JAVA · 8–10 MINUTES</p>'+
  '<p class="q">Write a complete <code>PetYears</code> Java program. Use these sample years:</p>'+
  '<div class="assignment-exercise-grid"><div><h3>CURRENT YEAR</h3><p>2026</p></div><div><h3>YOUR BIRTH YEAR</h3><p>2011</p></div><div><h3>PET BIRTH YEAR</h3><p>2020</p></div></div>'+
  '<div class="assignment-tasks"><div><b>1</b> Initialize three variables with these years.</div><div><b>2</b> Calculate the person’s age and pet’s age.</div><div><b>3</b> Calculate “pet years” using <code>petAge * 7</code>.</div><div><b>4</b> Print the three results with clear labels.</div></div>'+
  '<p class="scope-note">For this simplified exercise, age = difference in years; exact birthdays are not considered. You may change the input years.</p>',
  'Adapted from CSAwesome Project 1.4.7 Dog Years, to test actual Java writing. The factor of seven is a simple classroom convention, not a biological claim. No answer appears in the assignment scene. Accept multiple valid implementations.'
 ));

 s.push(slide('Review the Pet Years program',
  '<p class="q">Compare this example only <b>after</b> you have attempted your own code.</p>'+
  '<div class="beat"><pre class="code code-compact"><span class="code-line">public class PetYears {</span><span class="code-line">  public static void main(String[] args) {</span><span class="code-line">    int currentYear = 2026;</span><span class="code-line">    int birthYear = 2011;</span><span class="code-line">    int petBirthYear = 2020;</span><span class="code-line">    int age = currentYear - birthYear;</span><span class="code-line">    int petAge = currentYear - petBirthYear;</span><span class="code-line">    int petYears = petAge * 7;</span><span class="code-line">    System.out.println("Person age:");</span><span class="code-line">    System.out.println(age);</span><span class="code-line">    System.out.println("Pet age:");</span><span class="code-line">    System.out.println(petAge);</span><span class="code-line">    System.out.println("Pet years:");</span><span class="code-line">    System.out.println(petYears);</span><span class="code-line">  }</span><span class="code-line">}</span></pre><div class="assignment-answer-grid"><div><b>PERSON</b><strong>15</strong></div><div><b>PET</b><strong>6</strong></div><div><b>PET YEARS</b><strong>42</strong></div></div></div>',
  'Only one answer reveal. The example prints all three calculated values. Different valid programs may use different variable names and output labels.'
 ));

 s.push(slide('Exit check — explain, do not guess',
  '<p class="q">Answer these independently.</p>'+
  '<div class="assignment-tasks"><div><b>1</b> In <code>n = n + 4</code>, which <code>n</code> is read, and which one receives the result?</div>'+
  '<div><b>2</b> Why can copying <code>y = x</code> leave <code>y</code> unchanged after a later update to <code>x</code>?</div>'+
  '<div><b>3</b> What two distinct Java problems can prevent an assignment from compiling?</div>'+
  '<div><b>4</b> What does <code>null</code> mean for a reference variable?</div></div>',
  'No answers on screen. Expected: right read/left destination; primitive copy snapshot; uninitialized variable or incompatible type; reference not associated with object. Note which concept needs retrieval next lesson.'
 ));

 s.push(slide('Homework and free reference',
  '<p class="big">Trace five Java assignments on paper. Then change the sample Pet Years code so it works with another pair of birth years, and predict all outputs before running.</p>'+
  '<p class="scope-note">Next: Topic 1.5 teaches casting and numeric ranges. Topic 1.6 introduces compound assignment operators such as <code>+=</code>.</p>'+
  '<div class="beat"><p class="practice-kicker">FREE FOLLOW-UP</p>'+resources(l.resources)+'</div>',
  'Primary follow-up: CSAwesome2 Topic 1.4 — Assignment and Input, plus Colleen Lewis’s free variable video. Map 1.4.1 through 1.4.7 to this lesson; Scanner input details are enrichment and user-specific input APIs are outside AP exam scope.'
 ));
 return s.join('');
}

function buildTopic15(l){
 const s=[];
 s.push(apCover(l,'1.5','Casting and<br>Range of Variables',
   'Types shape a calculation. Finite storage puts limits on the result.',
   'Reference: CSAwesome2 1.5.1 Casting; 1.5.2 Rounding; 1.5.3 Ranges of Values; 1.5.4 Average 3 Numbers challenge; AP-style questions. Official CED 1.5.A: cast/widen/round; 1.5.B: int range and overflow; 1.5.C: double round-off. Unicode and printf are out-of-scope enrichment and are deferred. Keep each concept distinct; outputs hidden before prediction.'
 ));

 s.push(slide('Retrieve: type still matters at the moment of division',
  '<pre class="code"><span class="code-line">System.out.println(7 / 2);</span><span class="code-line">System.out.println(7.0 / 2);</span></pre>'+
  '<p class="q">Before we introduce anything new, predict BOTH output lines.</p>'+
  '<div class="beat"><div class="lesson13-output-pair"><div><span>int / int</span><strong>3</strong></div><div><span>double / int</span><strong>3.5</strong></div></div></div>',
  'Retrieval from 1.3. The difference is operand types, not the println method. Reveal the paired result in one click.'
 ));

 s.push(slide('A new problem: average from integer counts',
  '<div class="casting-givens"><span>Two scores</span><strong>7</strong><strong>8</strong></div>'+
  '<pre class="code"><span class="code-line">int sum = 7 + 8;</span><span class="code-line">int count = 2;</span><span class="code-line">System.out.println(sum / count);</span></pre>'+
  '<p class="q">The real average is 7.5. What will Java actually print, and what is missing?</p>'+
  '<div class="beat"><div class="console-box">7</div><p>Both operands are <code>int</code>, so integer division loses the fractional portion.</p></div>',
  'This introduces a genuine reason for casting: obtain a precise average without changing the original integer variables.'
 ));

 s.push(slide('A cast converts a value to another type',
  '<div class="casting-kind-grid"><div><h3>(double) expression</h3><p>Produce a <code>double</code> from a numeric value.</p><code>(double) 7 → 7.0</code></div>'+
  '<div><h3>(int) expression</h3><p>Produce an <code>int</code> from a numeric value.</p><code>(int) 7.9 → 7</code></div></div>'+
  '<p class="scope-note">The cast operator appears <b>before</b> the value or expression being converted.</p>',
  'Static definition and contrast. There is no prediction on this reference page, so no reveal. Teacher should say that casting returns a converted value rather than changing a previously declared variable by itself.'
 ));

 s.push(slide('Casting a double to int does NOT round',
  '<p class="q">What does Java print for each conversion?</p>'+
  '<pre class="code"><span class="code-line">System.out.println((int) 4.9);</span><span class="code-line">System.out.println((int) -4.9);</span></pre>'+
  '<div class="beat"><div class="casting-result-grid"><div><span>positive</span><strong>4</strong></div><div><span>negative</span><strong>-4</strong></div></div><p><b>Truncation</b> removes the fractional part, moving toward zero; it is not ordinary rounding.</p></div>',
  'Negative conversion is a useful counterexample: -4.9 truncates to -4, not -5. Students must distinguish truncate from round.'
 ));

 s.push(slide('Cast BEFORE division',
  '<p class="q">Will this repair the average calculation?</p>'+
  '<pre class="code"><span class="code-line">int sum = 15;</span><span class="code-line">int count = 2;</span><span class="code-line">System.out.println((double) sum / count);</span></pre>'+
  '<div class="beat eval-step">(double) sum → 15.0</div>'+
  '<div class="beat"><div class="eval-step">15.0 / 2 → 7.5</div><div class="console-box">7.5</div></div>',
  'Two meaningful steps: conversion of one operand, then floating-point division. Only two clicks, no duplicate output.'
 ));

 s.push(slide('Casting AFTER division is too late',
  '<p class="q">The cast moved outside the parentheses. Does the program still print 7.5?</p>'+
  '<pre class="code"><span class="code-line">int sum = 15;</span><span class="code-line">int count = 2;</span><span class="code-line">System.out.println((double) (sum / count));</span></pre>'+
  '<div class="beat"><div class="casting-compare-strip"><div><b>First</b><code>15 / 2 → 7</code></div><div><b>Then</b><code>(double) 7 → 7.0</code></div></div><div class="console-box">7.0</div></div>',
  'Central transfer example: casts cannot restore a fraction already removed by integer division. Contrast with previous slide, but do not repeat its layout or output.'
 ));

 s.push(slide('Sometimes Java widens automatically',
  '<p class="q">Does this require an explicit <code>(double)</code> cast?</p>'+
  '<pre class="code"><span class="code-line">int laps = 6;</span><span class="code-line">double distance = laps;</span><span class="code-line">System.out.println(distance);</span></pre>'+
  '<div class="beat"><div class="console-box">6.0</div><p><b>Widening:</b> Java can automatically convert an <code>int</code> value to <code>double</code> when needed.</p></div>',
  'This is official EK 1.5.A.3, not a new assignment operator. The destination type double accepts the int. Do not claim all numeric conversions are implicit.'
 ));

 s.push(slide('Which arithmetic expression really uses double?',
  '<p class="q">Choose the versions that compute 5 divided by 2 as 2.5.</p>'+
  '<div class="casting-questions"><div><b>A</b><code>5 / 2</code></div><div><b>B</b><code>(double) 5 / 2</code></div>'+
  '<div><b>C</b><code>(double) (5 / 2)</code></div><div><b>D</b><code>5 / (double) 2</code></div></div>'+
  '<div class="beat"><p><b>B and D.</b> Cast an operand before division. A is integer division; C casts only after the fraction is discarded.</p></div>',
  'One answer key for all four choices after learner commits. This is also a quick diagnosis of the central misconception.'
 ));

 s.push(slide('Truncation and rounding are different goals',
  '<div class="casting-kind-grid"><div><h3>Truncate</h3><p>Remove the fractional part.</p><code>(int) 3.8 → 3</code></div>'+
  '<div><h3>Round to nearest</h3><p>For non-negative x, add 0.5 before casting.</p><code>(int) (3.8 + 0.5) → 4</code></div></div>'+
  '<p class="scope-note">Use the AP formula for values in the <code>int</code> range. This is not a general-purpose rounding library.</p>',
  'Teach why add 0.5, not simply memorize a recipe. This page deliberately shows both methods side by side; it is static because both values are evidence, not a quiz.'
 ));

 s.push(slide('Rounding a positive number',
  '<p class="q">Predict the result of the formula, then explain WHY it changes.</p>'+
  '<pre class="code"><span class="code-line">double time = 7.6;</span><span class="code-line">int nearest = (int) (time + 0.5);</span><span class="code-line">System.out.println(nearest);</span></pre>'+
  '<div class="beat eval-step">7.6 + 0.5 → 8.1</div>'+
  '<div class="beat"><div class="console-box">8</div><p>Truncating 8.1 leaves the nearest whole number, 8.</p></div>',
  'Two meaningful steps: shift by half, then truncate. The student must predict first.'
 ));

 s.push(slide('Negative numbers need a different shift',
  '<p class="q">Does <code>+ 0.5</code> also give the intended rounding of -7.6?</p>'+
  '<pre class="code"><span class="code-line">double time = -7.6;</span><span class="code-line">int nearest = (int) (time - 0.5);</span><span class="code-line">System.out.println(nearest);</span></pre>'+
  '<div class="beat"><div class="casting-compare-strip"><div><b>Subtract half</b><code>-7.6 - 0.5 = -8.1</code></div><div><b>Truncate</b><code>(int) -8.1 = -8</code></div></div><div class="console-box">-8</div></div>',
  'Contrast the negative sign. The current official CED explicitly includes the negative formula. These formulas round exact .5 ties away from zero; keep scope to standard AP examples.'
 ));

 s.push(slide('A type uses finite storage',
  '<p class="q">How large a value can Java store in a 32-bit <code>int</code>?</p>'+
  '<div class="casting-range"><div><span>Integer.MIN_VALUE</span><strong>-2,147,483,648</strong></div><div><span>Integer.MAX_VALUE</span><strong>2,147,483,647</strong></div></div>'+
  '<p class="scope-note">An <code>int</code> uses 4 bytes (32 bits). Its values must stay in this inclusive range.</p>',
  'Static reference fact, not an animation. These exact built-in constant names are on the AP CED. Later scenes use the boundary as a causal model.'
 ));

 s.push(slide('An out-of-range integer literal fails compilation',
  '<pre class="code"><span class="code-line">int record = 2147483648;</span></pre>'+
  '<p class="q">The last digit is just 1 above the max. Does this even compile?</p>'+
  '<div class="beat error-box"><span class="error-badge">COMPILE-TIME</span><p>The decimal integer literal is outside the allowed <code>int</code> range. Java rejects it as written.</p></div>',
  'Distinguish illegal literal from a legal arithmetic expression that overflows during execution. No runtime output in this example.'
 ));

 s.push(slide('Valid integers can produce overflow',
  '<pre class="code"><span class="code-line">int maximum = Integer.MAX_VALUE;</span><span class="code-line">System.out.println(maximum + 1);</span></pre>'+
  '<p class="q">Both the variable and the literal 1 are legal. What happens when the result is too large for int?</p>'+
  '<div class="beat"><div class="console-box">-2147483648</div><p><b>Integer overflow:</b> arithmetic wraps into the allowed range rather than giving the mathematical answer. It does not throw an exception here.</p></div>',
  'A new distinction from the prior slide. The actual output for MAX+1 is MIN. This is not a compiler failure or ArithmeticException; ask why.'
 ));

 s.push(slide('The lower boundary can overflow, too',
  '<pre class="code"><span class="code-line">int minimum = Integer.MIN_VALUE;</span><span class="code-line">System.out.println(minimum - 1);</span></pre>'+
  '<p class="q">Can you apply the same range rule in the opposite direction?</p>'+
  '<div class="beat console-box">2147483647</div>',
  'Transfer to the lower boundary; one answer reveal only. Students should explain wraparound, not memorize two magic numbers.'
 ));

 s.push(slide('A double has finite precision',
  '<p class="q">If computers have finite storage, can every decimal fraction be represented exactly?</p>'+
  '<pre class="code"><span class="code-line">System.out.println(0.1 + 0.2);</span></pre>'+
  '<div class="beat"><div class="console-box">0.30000000000000004</div><p><b>Round-off error:</b> a <code>double</code> stores a nearby representable value when the exact result cannot be stored.</p></div>',
  'Official learning objective 1.5.C. Explain limited precision at a conceptual level; no need to teach binary floating-point internals. Do not imply this affects every decimal expression in the same way.'
 ));

 s.push(slide('Choose the representation for your task',
  '<p class="q">Which value should be stored as <code>int</code>, and which needs <code>double</code>?</p>'+
  '<div class="casting-questions"><div><b>A</b><span>number of tickets = 5</span></div><div><b>B</b><span>measured lap time = 53.42</span></div>'+
  '<div><b>C</b><span>number of full groups = 7</span></div><div><b>D</b><span>average grade = 94.67</span></div></div>'+
  '<div class="beat"><p><b>A/C: int. B/D: double.</b> Match the type to the meaning and acceptable precision. For exact integer quantities, an <code>int</code> avoids decimal round-off.</p></div>',
  'This revisits Topic 1.2 in a deeper way: representation is a design choice with trade-offs, not a rote label.'
 ));

 s.push(slide('Practice 1 — cast and predict',
  '<p class="practice-kicker">IN-CLASS · ANSWERS ONLY AFTER STUDENT ATTEMPT</p>'+
  '<div class="casting-questions"><div><b>A</b><code>(int) 6.9</code></div><div><b>B</b><code>(int) -6.9</code></div>'+
  '<div><b>C</b><code>(double) (9 / 4)</code></div><div><b>D</b><code>(double) 9 / 4</code></div></div>'+
  '<p class="q">Write every result AND identify the rule behind it.</p>'+
  '<div class="beat casting-answer-grid"><div><b>A</b><strong>6</strong></div><div><b>B</b><strong>-6</strong></div><div><b>C</b><strong>2.0</strong></div><div><b>D</b><strong>2.25</strong></div></div>',
  'One answer reveal. A/B truncation toward zero, C cast too late, D cast before division. Students should explain each independently.'
 ));

 s.push(slide('Practice 2 — nearest integer',
  '<p class="practice-kicker">IN-CLASS · TWO SIGNS</p>'+
  '<p class="q">Use the appropriate AP rounding formula for both numbers.</p>'+
  '<div class="casting-questions"><div><b>A</b><span>Round <code>4.3</code> to nearest integer.</span></div>'+
  '<div><b>B</b><span>Round <code>-4.7</code> to nearest integer.</span></div></div>'+
  '<div class="beat"><pre class="code"><span class="code-line">(int) (4.3 + 0.5)   // 4</span><span class="code-line">(int) (-4.7 - 0.5)  // -5</span></pre></div>',
  'Hide the solutions until both predictions are committed. Important contrast: negative numbers subtract 0.5.'
 ));

 s.push(slide('Practice 3 — out of range or legal?',
  '<p class="practice-kicker">IN-CLASS · DEBUG</p>'+
  '<div class="casting-questions"><div><b>A</b><code>int n = 2147483648;</code></div>'+
  '<div><b>B</b><code>int n = Integer.MAX_VALUE + 1;</code></div></div>'+
  '<p class="q">Which fails to compile, and which produces an unexpected int?</p>'+
  '<div class="beat"><div class="casting-compare-strip"><div><b>A — fails</b><p>Integer literal is out of range.</p></div>'+
  '<div><b>B — compiles</b><p>Arithmetic overflow gives <code>-2147483648</code>.</p></div></div></div>',
  'This checks a nontrivial distinction and directly aligns with 1.5.B. Use explicit compiler vs overflow language.'
 ));

 s.push(slide('Practice 4 — AP-style choice',
  '<p class="practice-kicker">IN-CLASS · ANALYZE CODE</p>'+
  '<pre class="code"><span class="code-line">int a = 11;</span><span class="code-line">int b = 4;</span><span class="code-line">double result = (double) (a / b);</span><span class="code-line">System.out.println(result);</span></pre>'+
  '<p class="q">What is printed? Why?</p>'+
  '<div class="casting-mcq"><div>A. 2.0</div><div>B. 2.75</div><div>C. 3.0</div><div>D. Compiler error</div></div>'+
  '<div class="beat"><p><b>A — 2.0.</b> Parentheses force <code>11 / 4</code> to evaluate as <code>int</code> division first. Then <code>(double)</code> converts the integer 2 to 2.0.</p></div>',
  'Teacher diagnostic: if students choose B, they are casting conceptually before division. The deliberate distractor tests sequencing of evaluation.'
 ));

 s.push(slide('Coding challenge — average 3 scores',
  '<p class="practice-kicker">WRITE JAVA · 8–10 MINUTES</p>'+
  '<p class="q">Write a complete <code>ScoreAverage</code> Java program.</p>'+
  '<div class="casting-tasks"><div><b>1</b> Create three <code>int</code> scores: 90, 100, 94.</div>'+
  '<div><b>2</b> Store their sum in an <code>int</code> variable.</div>'+
  '<div><b>3</b> Compute a <code>double</code> average using an explicit cast.</div>'+
  '<div><b>4</b> Print the average; predict the first digits before running.</div></div>'+
  '<p class="scope-note">Do not change all three scores to double. The point is choosing where casting belongs.</p>',
  'Reference 1.5.4 Average 3 Numbers. Do not show example code yet. Observe whether they write (double) sum / 3 or (double) (sum / 3).'
 ));

 s.push(slide('Review — average 3 scores',
  '<p class="q">Compare only after writing and running your version. Where did the cast go?</p>'+
  '<div class="beat"><pre class="code code-compact"><span class="code-line">public class ScoreAverage {</span><span class="code-line">  public static void main(String[] args) {</span><span class="code-line">    int a = 90;</span><span class="code-line">    int b = 100;</span><span class="code-line">    int c = 94;</span><span class="code-line">    int sum = a + b + c;</span><span class="code-line">    double average = (double) sum / 3;</span><span class="code-line">    System.out.println(average);</span><span class="code-line">  }</span><span class="code-line">}</span></pre>'+
  '<div class="console-box">94.66666666666667</div></div>',
  'One consolidated answer reveal after student attempt. Correct Java output verified as double division 284.0 / 3. Explicit cast is applied to sum before division.'
 ));

 s.push(slide('Exit check — explain the cause',
  '<p class="q">Answer independently, without previous slides.</p>'+
  '<div class="casting-tasks"><div><b>1</b> Why do <code>(double) 5 / 2</code> and <code>(double) (5 / 2)</code> differ?</div>'+
  '<div><b>2</b> How do you round negative <code>double</code> values to nearest <code>int</code> in the AP formula?</div>'+
  '<div><b>3</b> What happens at <code>Integer.MAX_VALUE + 1</code>?</div>'+
  '<div><b>4</b> Why might <code>0.1 + 0.2</code> not display exactly <code>0.3</code>?</div></div>',
  'No answers on slide. The teacher listens for order of cast/operation, subtract 0.5 for negatives, overflow wraparound, and finite double precision.'
 ));

 s.push(slide('Homework and matching free reference',
  '<p class="big">Write another three-score average program. Predict the result of the version with the cast <b>before</b> division and the version with the cast <b>after</b> division.</p>'+
  '<p class="scope-note">Then explain one integer-overflow example and one floating-point round-off example in your own words.</p>'+
  '<div class="beat"><p class="practice-kicker">FREE FOLLOW-UP</p>'+resources(l.resources)+'</div>',
  'Use CSAwesome2 Topic 1.5 as the exact reference. Unicode and printf formatting examples are identified as enrichment and not part of required 1.5.A/B/C objectives.'
 ));

 return s.join('');
}

function buildTopic16(l){
 const s=[];
 s.push(apCover(l,'1.6','Compound Assignment<br>Operators',
  'A shorter statement still reads, calculates, and updates the same variable.',
  'Source: CSAwesome2 1.6 Compound Assignment Operators; Activity 1.6.1 code lens, Activities 1.6.2/1.6.3, Code Tracing Challenge/Operators Maze, end-of-Unit-1A practice. CED 2025 Topic 1.6.A.1 and 1.6.A.2. Postfix increments only as standalone statements; prefix and ++ inside expressions excluded. Connections: 1.4 assignment, 1.3 division/remainder, 1.5 types. Answers must start hidden.'
 ));

 s.push(slide('Retrieve: how does an assignment update memory?',
  '<pre class="code"><span class="code-line">int score = 10;</span><span class="code-line">score = score + 3;</span></pre>'+
  '<p class="q">What is the value of <code>score</code> AFTER line 2?</p>'+
  '<div class="beat"><div class="memory-board"><div class="name">score</div><div class="value">13</div></div><p>Read the current value, add 3, and store the result back in <code>score</code>.</p></div>',
  'Retrieve Topic 1.4. Use MEMORY for stored state because nothing was printed. The answer appears only on reveal.'
 ));

 s.push(slide('A shorter way to express the SAME update',
  '<pre class="code"><span class="code-line">score = score + 3;</span></pre>'+
  '<p class="q">What if Java could combine the arithmetic and assignment into one symbol?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">score += 3;</span></pre><p>These two statements have the <b>same effect</b> on <code>score</code>.</p></div>',
  'Reference 1.6 introduction. One reveal introduces the new spelling and semantics. This is new syntax, not a second memory page.'
 ));

 s.push(slide('Follow the variable, not the abbreviation',
  '<pre class="code"><span class="code-line">int score = 40;</span><span class="code-line">score += 12;</span></pre>'+
  '<p class="q">What should happen to the SAME stored value?</p>'+
  '<div class="stateful-example"><div class="memory-board"><div class="name">score</div><div class="value"><span class="state-old">40</span><span class="state-new">52</span></div></div>'+
  '<span class="beat value-update-trigger" data-reveal-group="compound-add" aria-hidden="true"></span></div>'+
  '<div class="beat conclusion" data-reveal-group="compound-add"><p><code>score += 12</code> means <code>score = score + 12</code>. The new value replaces 40.</p></div>',
  'An in-place update: initial state 40, then 52 and one causal sentence on the same reveal. Never show a second duplicated MEMORY box.'
 ));

 s.push(slide('The five compound arithmetic operators',
  '<div class="compound-catalog"><div><b>OPERATOR</b><b>LONG FORM</b><b>MEANING</b></div>'+
  '<div><code>x += 4;</code><code>x = x + 4;</code><span>add and store</span></div>'+
  '<div><code>x -= 4;</code><code>x = x - 4;</code><span>subtract and store</span></div>'+
  '<div><code>x *= 4;</code><code>x = x * 4;</code><span>multiply and store</span></div>'+
  '<div><code>x /= 4;</code><code>x = x / 4;</code><span>divide and store</span></div>'+
  '<div><code>x %= 4;</code><code>x = x % 4;</code><span>remainder and store</span></div></div>'+
  '<p class="scope-note">The operator comes <b>before</b> the equals sign: <code>+=</code>, not <code>=+</code>.</p>',
  'Static reference table from CSAwesome 1.6, adapted with one consistent RHS. No reveal on a complete catalog page.'
 ));

 s.push(slide('One shortcut can update the same variable twice',
  '<pre class="code"><span class="code-line">int points = 20;</span><span class="code-line">points -= 7;</span><span class="code-line">points *= 2;</span></pre>'+
  '<p class="q">Predict the result after EACH statement, not only the final value.</p>'+
  '<div class="beat compound-trace"><div><span>START</span><strong>20</strong></div><div><span>AFTER -= 7</span><strong>13</strong></div><div><span>AFTER *= 2</span><strong>26</strong></div></div>',
  'This moves from one update to sequential state, not a repeat of a single-value example. Ask student to trace on paper before one answer reveal.'
 ));

 s.push(slide('Division is still integer division',
  '<pre class="code"><span class="code-line">int tokens = 17;</span><span class="code-line">tokens /= 5;</span><span class="code-line">System.out.println(tokens);</span></pre>'+
  '<p class="q">Does <code>/=</code> magically preserve the fraction?</p>'+
  '<div class="beat"><div class="console-box">3</div><p><code>tokens /= 5</code> performs <code>17 / 5</code> with two <code>int</code> values, then stores <code>3</code>.</p></div>',
  'Transfer Topic 1.3 integer division to /=. No separate explanation page needed.'
 ));

 s.push(slide('Remainder is still the remainder',
  '<p class="q">A rack holds 5 cones. What value remains stored after this statement?</p>'+
  '<pre class="code"><span class="code-line">int cones = 17;</span><span class="code-line">cones %= 5;</span></pre>'+
  '<div class="beat"><div class="compound-trace"><div><span>FULL GROUPS</span><strong>3</strong></div><div><span>REMAINDER STORED</span><strong>2</strong></div></div><p><code>cones %= 5</code> means <code>cones = cones % 5</code>. It stores the leftover count.</p></div>',
  'This separates division quotient from remainder in an authentic model. No claim that a value was printed.'
 ));

 s.push(slide('A compound assignment uses the entire RIGHT side',
  '<pre class="code"><span class="code-line">int x = 4;</span><span class="code-line">int y = 3;</span><span class="code-line">x *= y + 2;</span></pre>'+
  '<p class="q">Is the final <code>x</code> equal to 14 or 20?</p>'+
  '<div class="beat eval-step">y + 2 → 3 + 2 → 5</div>'+
  '<div class="beat"><div class="memory-board"><div class="name">x</div><div class="value">20</div></div><p>Equivalent to <code>x = x * (y + 2)</code>, not <code>x = x * y + 2</code>.</p></div>',
  'Two real steps: evaluate the complete RHS, then update. The update is a MEMORY state, not program OUTPUT.'
 ));

 s.push(slide('The right side can use the same variable',
  '<pre class="code"><span class="code-line">int n = 6;</span><span class="code-line">n += n;</span></pre>'+
  '<p class="q">Do we add 1, add 6, or create another variable?</p>'+
  '<div class="beat"><div class="memory-board"><div class="name">n</div><div class="value">12</div></div><p>Use the <b>old</b> value of <code>n</code> for both sides of the arithmetic: <code>6 + 6</code>.</p></div>',
  'This is new complexity: RHS can refer to the same variable. No new variable is created.'
 ));

 s.push(slide('Why programmers write <code>count++;</code>',
  '<p class="q">Counting one more event is extremely common. Which of these means the same thing?</p>'+
  '<pre class="code"><span class="code-line">count = count + 1;</span><span class="code-line">count += 1;</span></pre>'+
  '<div class="beat"><pre class="code"><span class="code-line">count++;</span></pre><p>As a standalone statement, <code>count++;</code> increases the stored numeric value by <b>one</b>.</p></div>',
  'Reference 1.6: introduce post-increment as a third concise spelling for +1. Do not discuss its expression value or prefix notation.'
 ));

 s.push(slide('Decrement moves the value in the other direction',
  '<pre class="code"><span class="code-line">int lives = 3;</span><span class="code-line">lives--;</span><span class="code-line">System.out.println(lives);</span></pre>'+
  '<p class="q">If a player loses one life, what does Java print?</p>'+
  '<div class="beat"><div class="console-box">2</div><p><code>lives--;</code> is equivalent to <code>lives = lives - 1;</code>.</p></div>',
  'New direction: post-decrement, with actual output. One reveal.'
 ));

 s.push(slide('One mental model, three equivalent forms',
  '<div class="compound-equivalence"><div><span>LONG FORM</span><code>steps = steps + 1;</code></div>'+
  '<div><span>COMPOUND</span><code>steps += 1;</code></div>'+
  '<div><span>POST-INCREMENT</span><code>steps++;</code></div></div>'+
  '<p class="scope-note">In this lesson, <code>++</code> and <code>--</code> are always <b>standalone statements</b> updating a variable.</p>',
  'Static consolidation after introducing all three. Explicit AP scope: prefix forms and increments inside other expressions are excluded.'
 ));

 s.push(slide('Use a trace table to see EVERY change',
  '<pre class="code"><span class="code-line">int x = 0;</span><span class="code-line">int y = 1;</span><span class="code-line">int z = 2;</span><span class="code-line">x--;</span><span class="code-line">y++;</span><span class="code-line">z += y;</span></pre>'+
  '<p class="q">Draw three columns, trace the code, and state the FINAL <code>x</code>, <code>y</code>, and <code>z</code>.</p>'+
  '<div class="beat compound-trace"><div><span>x</span><strong>-1</strong></div><div><span>y</span><strong>2</strong></div><div><span>z</span><strong>4</strong></div></div>',
  'Adapted from reference Activity 1.6.2. Student writes intermediate table on paper. Reveal final values in ONE step.'
 ));

 s.push(slide('Practice 1 — expand the shortcuts',
  '<p class="practice-kicker">IN CLASS · WRITE THE LONG FORM</p>'+
  '<div class="compound-quiz"><div><b>A</b><code>score -= 5;</code></div><div><b>B</b><code>price *= 3;</code></div>'+
  '<div><b>C</b><code>total /= 2;</code></div><div><b>D</b><code>left %= 4;</code></div></div>'+
  '<p class="q">Rewrite all four statements using <code>=</code> and an arithmetic operator.</p>'+
  '<div class="beat"><div class="compound-answers"><div><b>A</b><code>score = score - 5;</code></div><div><b>B</b><code>price = price * 3;</code></div><div><b>C</b><code>total = total / 2;</code></div><div><b>D</b><code>left = left % 4;</code></div></div></div>',
  'One hidden answer panel revealed after students complete every line. Focus on the destination being the same variable.'
 ));

 s.push(slide('Practice 2 — the shortcut spelling matters',
  '<p class="practice-kicker">IN CLASS · DEBUG</p>'+
  '<pre class="code"><span class="code-line">int score = 12;</span><span class="code-line">score =+ 4;</span><span class="code-line">System.out.println(score);</span></pre>'+
  '<p class="q">The programmer expected 16. What ACTUALLY prints, and what one-character change fixes the logic?</p>'+
  '<div class="beat"><div class="console-box">4</div><p><code>=+</code> is parsed as <code>= +4</code>: assign positive 4. Use <code>score += 4;</code> to add to the current score.</p></div>',
  'This catches an authentic bug without falsely calling =+ a syntax error: it is valid Java, but assigns a positive number instead of incrementing.'
 ));

 s.push(slide('Practice 3 — do the arithmetic in order',
  '<p class="practice-kicker">IN CLASS · INTEGER BEHAVIOR</p>'+
  '<pre class="code"><span class="code-line">int value = 19;</span><span class="code-line">value /= 4;</span><span class="code-line">value %= 3;</span><span class="code-line">value++;</span></pre>'+
  '<p class="q">Predict the stored value after each update and the FINAL value.</p>'+
  '<div class="beat compound-trace"><div><span>AFTER /= 4</span><strong>4</strong></div><div><span>AFTER %= 3</span><strong>1</strong></div><div><span>AFTER ++</span><strong>2</strong></div></div>',
  'Sequence checks integer division, remainder, then increment. Answers initially hidden, one reveal after paper trace.'
 ));

 s.push(slide('Practice 4 — AP-style reasoning',
  '<p class="practice-kicker">IN CLASS · MULTIPLE CHOICE</p>'+
  '<pre class="code"><span class="code-line">int a = 5;</span><span class="code-line">int b = 3;</span><span class="code-line">a *= b + 2;</span><span class="code-line">a %= 7;</span></pre>'+
  '<p class="q">What value is stored in <code>a</code> at the end?</p>'+
  '<div class="compound-mcq"><div>A. 2</div><div>B. 4</div><div>C. 5</div><div>D. 25</div></div>'+
  '<div class="beat"><p><b>B — 4.</b> First <code>a = 5 * (3 + 2) = 25</code>. Then <code>a = 25 % 7 = 4</code>.</p></div>',
  'Official objective 1.6.A.1, with full right-side expression and remainder. Check each distractor causally.'
 ));

 s.push(slide('Operators Maze — trace without a computer',
  '<p class="practice-kicker">CHALLENGE · 5 MINUTES</p>'+
  '<pre class="code"><span class="code-line">int x = 0;</span><span class="code-line">int y = 5;</span><span class="code-line">int z = 1;</span><span class="code-line">x++;</span><span class="code-line">y -= 3;</span><span class="code-line">z += x;</span><span class="code-line">x = y * z;</span><span class="code-line">y %= 2;</span><span class="code-line">z--;</span></pre>'+
  '<p class="q">Trace ALL updates in your notebook. What are the final three values?</p>'+
  '<div class="beat compound-trace"><div><span>x</span><strong>4</strong></div><div><span>y</span><strong>0</strong></div><div><span>z</span><strong>1</strong></div></div>',
  'Adapted from CSAwesome Code Tracing Challenge and Operators Maze. Complete independent dry run before one reveal; then ask which exact line was most error-prone.'
 ));

 s.push(slide('Coding challenge — training scorekeeper',
  '<p class="practice-kicker">WRITE & RUN JAVA · 8–10 MINUTES</p>'+
  '<p class="q">Create a complete <code>TrainingScore</code> program.</p>'+
  '<div class="compound-tasks"><div><b>1</b> Start with an <code>int score</code> of 10.</div>'+
  '<div><b>2</b> Add 5, double it, then subtract 7.</div>'+
  '<div><b>3</b> Divide the stored value by 3 using <code>/=</code>.</div>'+
  '<div><b>4</b> Keep the remainder when divided by 4 using <code>%=</code>.</div>'+
  '<div><b>5</b> Apply <code>++</code>, then <code>--</code>. Print the final value.</div></div>'+
  '<p class="scope-note">Use the shortcuts directly. Predict the result on paper BEFORE compiling.</p>',
  'Source Activity 1.6.1 adaptation: extend an existing score with all core operators. Do not leak the completed code on the task slide.'
 ));

 s.push(slide('Review — training scorekeeper',
  '<p class="q">Compare a possible working solution only AFTER you wrote and ran yours.</p>'+
  '<div class="beat"><pre class="code code-compact"><span class="code-line">public class TrainingScore {</span><span class="code-line">  public static void main(String[] args) {</span><span class="code-line">    int score = 10;</span><span class="code-line">    score += 5;</span><span class="code-line">    score *= 2;</span><span class="code-line">    score -= 7;</span><span class="code-line">    score /= 3;</span><span class="code-line">    score %= 4;</span><span class="code-line">    score++;</span><span class="code-line">    score--;</span><span class="code-line">    System.out.println(score);</span><span class="code-line">  }</span><span class="code-line">}</span></pre>'+
  '<div class="console-box">3</div></div>',
  'One answer reveal containing full Java solution and actual output, after student attempt. Trace: 10→15→30→23→7→3→4→3.'
 ));

 s.push(slide('AP scope — what is required today?',
  '<div class="compound-scope"><div><h3>IN SCOPE</h3><p><code>+=</code> <code>-=</code> <code>*=</code> <code>/=</code> <code>%=</code></p><p>Standalone <code>x++;</code> and <code>x--;</code></p><p>Trace changing numeric values and write equivalent long forms.</p></div>'+
  '<div><h3>NOT ON THIS AP EXAM</h3><p>Prefix increment/decrement</p><p>Using <code>++</code>/<code>--</code> inside a larger expression</p><p>Code relying on those excluded expression-value rules.</p></div></div>',
  'Match CED 1.6.A.1–2 and exclusions verbatim in meaning. Avoid demo code for prefix or postfix-in-expression; do not teach excluded syntax.'
 ));

 s.push(slide('Exit check',
  '<p class="q">Explain each answer without looking back.</p>'+
  '<div class="compound-tasks"><div><b>1</b> What does <code>n *= 2 + 3;</code> do when <code>n</code> starts at 4?</div>'+
  '<div><b>2</b> Why might <code>int x = 17; x /= 5;</code> store 3 instead of 3.4?</div>'+
  '<div><b>3</b> When are <code>n = n + 1;</code>, <code>n += 1;</code>, and <code>n++;</code> equivalent?</div>'+
  '<div><b>4</b> Explain why <code>n =+ 3;</code> is different from <code>n += 3;</code>.</div></div>',
  'Teacher diagnostic. No answers on slide. Answers 20; int division; standalone +1 update; assignment of positive 3 vs add 3. Note the error patterns for next retrieval.'
 ));

 s.push(slide('Homework & matching free reference',
  '<p class="big">Create a fresh sequence of at least eight numeric updates. Use all five compound operators plus both standalone increment/decrement forms. Trace every change in a table, then confirm by running Java.</p>'+
  '<p class="scope-note">Optional: use the CSAwesome Code Lens and its Operators Maze for extra tracing practice.</p>'+
  '<div class="beat"><p class="practice-kicker">REFERENCE & PRACTICE</p>'+resources(l.resources)+'</div>',
  'Link exactly to CSAwesome2 1.6. Source also provides Unit 1A review practice. Suggest it after students finish their own trace and code, not as an answer substitute.'
 ));
 return s.join('');
}

function buildTopic17(l){
 const s=[];
 s.push(apCover(l,'1.7','APIs and<br>Libraries','Use a class by reading what its documentation promises.',
  'Reference CSAwesome2 1.7: Turtle example, classes, attributes, behaviors, packages, code challenge, AP-style identification. Official scope 1.7.A; do not teach creating your own classes or detailed constructors today. Turtle examples require CSAwesome Turtle environment.'));
 s.push(slide('A program does not need to invent every tool',
  '<p class="q">If we want to draw a square, must we write all the screen-drawing code ourselves?</p>'+
  '<div class="beat concept-reveal"><b>No.</b> A <b>library</b> is a collection of classes written for reuse. Our program can use a class someone else provides.</div>',
  'Reveal the library concept after the question. Reference Turtle drawing motivation.'));
 s.push(slide('From library to the features you can use',
  '<div class="api-hierarchy"><div>LIBRARY</div><div>PACKAGE</div><div>CLASS</div><div>ATTRIBUTES + METHODS</div></div>'+
  '<p class="scope-note">An <b>API specification</b> describes how to use classes and what their methods and data mean.</p>',
  'One static hierarchy. The library groups classes, packages organize them, and an API describes usable features.'));
 s.push(slide('A class defines a reference type',
  '<p class="q">In a turtle drawing program, what does <code>Turtle</code> mean compared with <code>yertle</code>?</p>'+
  '<pre class="code"><span class="code-line">Turtle yertle = new Turtle(world);</span></pre>'+
  '<div class="beat api-pair"><div><b>Turtle</b><span>class / reference type</span></div><div><b>yertle</b><span>variable referring to an object</span></div></div>'+
  '<p class="scope-note">This Turtle line runs inside the reference lesson’s provided environment; creating objects is taught in Topic 1.13.</p>',
  'Do not explain constructors or memory addresses; identify class and object variable only.'));
 s.push(slide('Attributes describe what an object knows',
  '<div class="api-spec"><h3>Turtle — illustrated API excerpt</h3><p><code>int xPosition</code> — horizontal location</p><p><code>int yPosition</code> — vertical location</p><p><code>String color</code> — pen color</p></div>'+
  '<p class="q">Which parts describe the turtle’s stored information?</p>'+
  '<div class="beat concept-reveal">The <b>attributes</b>: position and color. Attributes are data stored in variables associated with the class or its objects.</div>',
  'This is a teaching illustration, not a claim of exact Turtle API field names. No need to teach access control.'));
 s.push(slide('Behaviors describe what the object can do',
  '<div class="api-spec"><h3>Turtle — example documented methods</h3><p><code>forward(100)</code> — move ahead 100 units</p><p><code>turnRight()</code> — rotate right</p><p><code>penUp()</code> — stop drawing while moving</p></div>'+
  '<p class="q">Which entries change what the turtle does?</p>'+
  '<div class="beat concept-reveal">They are <b>methods</b> — named behaviors defined in a class. You use documentation to learn what each one does.</div>',
  'These are actual Turtle-style method calls used by the reference. Avoid implying the preceding illustrative attribute fields are part of its exact implementation.'));
 s.push(slide('Read one API entry instead of guessing',
  '<div class="api-spec"><h3>forward(int steps)</h3><p><b>Purpose:</b> move the turtle ahead</p><p><b>Input:</b> number of steps</p><p><b>Effect:</b> updates turtle position</p></div>'+
  '<p class="q">If the goal is to move exactly 80 units, which call makes sense?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">yertle.forward(80);</span></pre></div>',
  'This is the core skill: select and use documented behavior. Do not demand knowledge of a library by memory.'));
 s.push(slide('Two kinds of information in the same API',
  '<div class="api-two"><div><h3>ATTRIBUTE</h3><p><code>xPosition</code></p><p>What state is stored?</p></div><div><h3>BEHAVIOR</h3><p><code>turnRight()</code></p><p>What action can happen?</p></div></div>'+
  '<p class="scope-note">Recognize an attribute as data and a method as behavior. Method signatures get their full lesson in Topic 1.9.</p>',
  'A concise comparison, not a second copy of the previous full API excerpts.'));
 s.push(slide('Packages organize Java classes',
  '<div class="api-two"><div><h3>java.lang</h3><p>Common core classes — available without an explicit import.</p><code>String</code></div>'+
  '<div><h3>java.util</h3><p>Utility classes — normally imported when needed.</p><code>Scanner</code></div></div>',
  'Reference 1.7 packages. No new Scanner syntax required; this reinforces what 1.4 showed.'));
 s.push(slide('What does an import do?',
  '<pre class="code"><span class="code-line">import java.util.Scanner;</span></pre>'+
  '<p class="q">Does this statement create a Scanner object or tell Java which class name we want to use?</p>'+
  '<div class="beat concept-reveal">It makes the named class accessible by its simple name. It does <b>not</b> construct an object by itself.</div>',
  'One conceptual distinction. Object instantiation belongs to Topic 1.13.'));
 s.push(slide('How programmers use an unfamiliar API',
  '<div class="api-hierarchy"><div>Find the class</div><div>Read method purpose</div><div>Check parameters</div><div>Call the method</div></div>'+
  '<p class="scope-note">Do not guess method names or requirements — rely on the API specification.</p>',
  'A reusable process, not a replacement for actual Java documentation.'));
 s.push(slide('Trace a turtle path from documented behavior',
  '<pre class="code"><span class="code-line">yertle.forward(50);</span><span class="code-line">yertle.turnRight();</span><span class="code-line">yertle.forward(50);</span></pre>'+
  '<p class="q">Starting facing north, where are the turtle’s two movements directed?</p>'+
  '<div class="beat api-pair"><div><b>FIRST</b><span>north, 50 units</span></div><div><b>SECOND</b><span>east, 50 units</span></div></div>',
  'The Turtle environment starts facing north in the source. First trace on paper before revealing directions.'));
 s.push(slide('Practice 1 — what does the API contain?',
  '<p class="practice-kicker">IN CLASS · RECOGNIZE</p>'+
  '<p class="q">Which of the following is a behavior, not an attribute?</p>'+
  '<div class="lesson-choice-grid"><div>A. x-coordinate</div><div>B. pen color</div><div>C. turnLeft()</div><div>D. y-coordinate</div></div>'+
  '<div class="beat concept-reveal"><b>C.</b> <code>turnLeft()</code> is a method: something the turtle can do.</div>',
  'Single answer reveal after student commits.'));
 s.push(slide('Practice 2 — read documentation',
  '<p class="practice-kicker">IN CLASS · APPLY API</p>'+
  '<div class="api-spec"><h3>void jump(int distance)</h3><p>Moves a character forward by the specified distance.</p></div>'+
  '<p class="q">What call requests a jump of 12 units on object <code>player</code>?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">player.jump(12);</span></pre></div>',
  'Practice documentation transfer using a fictional API; do not confuse with a Java built-in.'));
 s.push(slide('Coding challenge — draw with Turtle',
  '<p class="practice-kicker">REFERENCE ENVIRONMENT · 8–10 MINUTES</p>'+
  '<p class="q">Open the matching CSAwesome Turtle activity and make the turtle draw a square.</p>'+
  '<div class="api-task-list"><p>Use the documented <code>forward</code> and <code>turnRight</code> calls.</p><p>Predict its path BEFORE running.</p><p>Then try a rectangle using different forward distances.</p></div>'+
  '<p class="scope-note">Use the built-in Turtle world provided by CSAwesome. The stand-alone Java site does not bundle this Turtle library.</p>',
  'Reference 1.7.3 Coding Challenge: Turtle Drawing. The actual free link is on final resources page.'));
 s.push(slide('Check one possible square command sequence',
  '<p class="q">Did your first attempt return to its starting location and direction?</p>'+
  '<div class="beat"><pre class="code code-compact"><span class="code-line">yertle.forward(80);</span><span class="code-line">yertle.turnRight();</span><span class="code-line">yertle.forward(80);</span><span class="code-line">yertle.turnRight();</span><span class="code-line">yertle.forward(80);</span><span class="code-line">yertle.turnRight();</span><span class="code-line">yertle.forward(80);</span><span class="code-line">yertle.turnRight();</span></pre></div>',
  'Solution appears only after students have attempted the reference challenge. Includes all four turns.'));
 s.push(slide('Exit question — classify, then choose',
  '<p class="q">Given the fictional Robot API, identify one attribute and the best method to move forward.</p>'+
  '<div class="api-spec"><h3>Robot</h3><p><code>int batteryLevel</code></p><p><code>void move(int steps)</code></p><p><code>void beep()</code></p></div>'+
  '<div class="beat concept-reveal">Attribute: <code>batteryLevel</code>. Behavior: <code>move</code>. For 5 steps, call <code>robot.move(5);</code>.</div>',
  'Transfer to an unfamiliar class using documentation rather than memorizing Turtle.'));
 s.push(slide('Free reference — CSAwesome Topic 1.7',resources(l.resources),
  'Primary source includes Turtle coding activity and AP practice. Java docs may show far more class detail than the exam requires.'));
 return s.join('');
}

function buildTopic18(l){
 const s=[];
 s.push(apCover(l,'1.8','Documentation<br>with Comments','Comments explain a contract; they do not change what Java executes.',
  'Match CSAwesome2 1.8 comments, pre-/postconditions, use-case context, documenting methods and AP practice. Official 1.8.A focuses comments, precondition and postcondition. Agile/waterfall/use cases are context enrichment only, not separate AP objectives.'));
 s.push(slide('Two audiences read your Java code',
  '<pre class="code"><span class="code-line">int total = price * count;</span></pre>'+
  '<p class="q">The compiler can run this code. What might a future human reader still need to know?</p>'+
  '<div class="beat concept-reveal">What the variables represent and WHY this calculation belongs here. Comments communicate intent to people.</div>',
  'Motivate comments before teaching syntax.'));
 s.push(slide('A comment does not execute',
  '<pre class="code"><span class="code-line">// System.out.println(100);</span><span class="code-line">System.out.println(7);</span></pre>'+
  '<p class="q">What actually prints?</p>'+
  '<div class="beat"><div class="console-box">7</div><p>Java ignores the comment when compiling; the commented-out statement is not run.</p></div>',
  'One answer reveal, no answer before question.'));
 s.push(slide('Three kinds of Java comments',
  '<div class="comment-types"><div><code>// text</code><p>Single-line comment</p></div>'+
  '<div><code>/* text */</code><p>Block comment</p></div>'+
  '<div><code>/** text */</code><p>Javadoc — documentation for APIs</p></div></div>',
  'Static comparison. All three forms required by 1.8.A.1.'));
 s.push(slide('A block can cover several lines',
  '<pre class="code"><span class="code-line">/* The score is based on the</span><span class="code-line">   results of three rounds. */</span><span class="code-line">int score = 12;</span><span class="code-line">System.out.println(score);</span></pre>'+
  '<p class="q">Does the text inside the block affect the output?</p>'+
  '<div class="beat console-box">12</div>',
  'Specific observation for block comment syntax, no repeated definition.'));
 s.push(slide('Javadoc is a special block comment',
  '<pre class="code"><span class="code-line">/**</span><span class="code-line"> * Returns the total cost.</span><span class="code-line"> * @param price price of one item</span><span class="code-line"> * @param count number purchased</span><span class="code-line"> * @return total amount</span><span class="code-line"> */</span></pre>'+
  '<p class="scope-note">Javadoc can generate readable API documentation from structured comments.</p>',
  'Teach purpose, not tooling or full Javadoc tag specification.'));
 s.push(slide('Useful comments explain intent',
  '<div class="api-two"><div><h3>Weak</h3><pre class="code"><span class="code-line">// adds one</span><span class="code-line">count++;</span></pre></div>'+
  '<div><h3>Useful</h3><pre class="code"><span class="code-line">// Include the latest lap</span><span class="code-line">count++;</span></pre></div></div>'+
  '<p class="q">Which comment gives the next programmer information not obvious from the Java syntax?</p>'+
  '<div class="beat concept-reveal">The second. A good comment adds meaning instead of narrating an obvious operator.</div>',
  'Do not make students click for obvious classifications; one prompt + one reason.'));
 s.push(slide('A method has a promise to its caller',
  '<div class="contract-steps"><div>BEFORE METHOD</div><div>METHOD RUNS</div><div>AFTER METHOD</div></div>'+
  '<p class="q">Which facts must hold beforehand, and what result should the caller be able to rely on afterward?</p>',
  'Conceptual transition: contracts. Questions motivate pre/post conditions.'));
 s.push(slide('Precondition: something true BEFORE',
  '<div class="api-spec"><h3>int share(int items, int groups)</h3><p>Computes the whole-item count per group.</p></div>'+
  '<p class="q">What must be true about <code>groups</code> so integer division makes sense?</p>'+
  '<div class="beat concept-reveal"><b>Precondition:</b> <code>groups > 0</code>. The method assumes its inputs meet the requirement; it is not required to check them itself.</div>',
  'Precondition belongs immediately prior to method execution; choose simple int division example.'));
 s.push(slide('Calling a method with an invalid argument',
  '<pre class="code"><span class="code-line">int result = share(15, 0);</span></pre>'+
  '<p class="q">The documented precondition is <code>groups > 0</code>. Did the caller satisfy the contract?</p>'+
  '<div class="beat concept-reveal"><b>No.</b> The caller violated the precondition. The contract does not guarantee the intended result for this input.</div>',
  'Avoid claiming arbitrary implementations always throw; the method implementation is unspecified.'));
 s.push(slide('Postcondition: something true AFTER',
  '<div class="api-spec"><h3>int doubleValue(int n)</h3><p>Returns twice the supplied integer, assuming the result fits in int.</p></div>'+
  '<p class="q">If the input is 6, what does the caller know about the returned result?</p>'+
  '<div class="beat concept-reveal"><b>Postcondition:</b> the return value is <code>12</code>. A postcondition describes the result or changed object state after a method finishes.</div>',
  'Simple result postcondition before deeper method signature in 1.9.'));
 s.push(slide('Do not confuse before and after',
  '<div class="api-two"><div><h3>Before</h3><p><code>denominator != 0</code></p></div>'+
  '<div><h3>After</h3><p><code>result * denominator == numerator</code></p></div></div>'+
  '<p class="scope-note">For this illustration, assume numerator is divisible by denominator exactly.</p>',
  'Comparison of condition timing. The == operator is previewed only in a documented condition; no Boolean unit lesson yet.'));
 s.push(slide('Document the contract in Javadoc',
  '<pre class="code code-compact"><span class="code-line">/**</span><span class="code-line"> * Returns the integer quotient.</span><span class="code-line"> * Precondition: divisor != 0.</span><span class="code-line"> * Postcondition: returns a / divisor.</span><span class="code-line"> */</span><span class="code-line">public static int quotient(int a, int divisor) {</span><span class="code-line">    return a / divisor;</span><span class="code-line">}</span></pre>',
  'An authentic complete method with documentation. Explain the declaration lightly; detailed method signatures and calls occur in 1.9.'));
 s.push(slide('Practice 1 — what is actually printed?',
  '<p class="practice-kicker">IN CLASS · COMMENT BEHAVIOR</p>'+
  '<pre class="code"><span class="code-line">System.out.print("A");</span><span class="code-line">/* System.out.print("B"); */</span><span class="code-line">System.out.print("C");</span></pre>'+
  '<p class="q">Predict the exact output.</p>'+
  '<div class="beat console-box">AC</div>',
  'Answer hidden until student predicts.'));
 s.push(slide('Practice 2 — which is a precondition?',
  '<p class="practice-kicker">IN CLASS · CONTRACTS</p>'+
  '<div class="api-spec"><h3>int average(int total, int count)</h3><p>Returns an integer average.</p></div>'+
  '<div class="lesson-choice-grid"><div>A. The result has been printed</div><div>B. count is positive</div><div>C. The result equals total / count</div><div>D. The code has no comments</div></div>'+
  '<p class="q">Which statement must hold BEFORE the method executes?</p>'+
  '<div class="beat concept-reveal"><b>B.</b> A positive count is a precondition. Choice C describes an expected result after execution.</div>',
  'One reveal with explanation.'));
 s.push(slide('Practice 3 — fix the documentation',
  '<p class="practice-kicker">IN CLASS · WRITE JAVADOC</p>'+
  '<pre class="code"><span class="code-line">public static int triple(int n) {</span><span class="code-line">    return 3 * n;</span><span class="code-line">}</span></pre>'+
  '<p class="q">Write a brief Javadoc comment describing the outcome. Assume the result fits in <code>int</code>.</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">/** Returns 3 times n.</span><span class="code-line"> * Postcondition: return value == 3 * n.</span><span class="code-line"> */</span></pre></div>',
  'Exercise focuses documentation, not creation of new conditional algorithms.'));
 s.push(slide('Coding challenge — document a method',
  '<p class="practice-kicker">WRITE JAVA · 7 MINUTES</p>'+
  '<div class="api-spec"><h3>Method provided</h3><p><code>public static int ticketsPerBus(int tickets, int buses)</code></p></div>'+
  '<p class="q">Write a Javadoc comment stating the purpose, a valid precondition on <code>buses</code>, and the postcondition for the return value.</p>'+
  '<p class="scope-note">The implementation is <code>return tickets / buses;</code>. Assume <code>tickets >= 0</code> and <code>buses > 0</code>.</p>',
  'Student creates comment without an answer leak. Reference CSAwesome activity on preconditions.'));
 s.push(slide('Review the documented method',
  '<p class="q">Compare your contract to this possible answer after writing your own.</p>'+
  '<div class="beat"><pre class="code code-compact"><span class="code-line">/**</span><span class="code-line"> * Whole tickets assigned to each bus.</span><span class="code-line"> * Precondition: buses > 0; tickets >= 0.</span><span class="code-line"> * Postcondition: returns tickets / buses.</span><span class="code-line"> */</span><span class="code-line">public static int ticketsPerBus(</span><span class="code-line">        int tickets, int buses) {</span><span class="code-line">    return tickets / buses;</span><span class="code-line">}</span></pre></div>',
  'One reveal, after student attempt.'));
 s.push(slide('Reference context: teams and software process',
  '<p class="q">Why do clear comments and contracts matter in a multi-person project?</p>'+
  '<div class="beat concept-reveal">They communicate intended behavior across programmers and iterations, whether a team uses agile or another development process.</div>'+
  '<p class="scope-note">CSAwesome also discusses use-case diagrams, waterfall and agile. These are useful context, not additional examinable Topic 1.8 objectives.</p>',
  'Light treatment of extra reference sections. Do not give a full agile unit.'));
 s.push(slide('Exit check — what does the contract promise?',
  '<div class="api-spec"><h3>int square(int n)</h3><p>Returns n × n, provided the result fits in int.</p></div>'+
  '<p class="q">Write one reasonable precondition and one postcondition in English.</p>'+
  '<div class="beat concept-reveal">Precondition: <code>n * n</code> fits in <code>int</code>. Postcondition: the result equals <code>n * n</code>.</div>',
  'This tests transfer and causes from 1.5 int range.'));
 s.push(slide('Free reference — CSAwesome Topic 1.8',resources(l.resources),
  'Provide the aligned 1.8 chapter. Reference extras about process are optional.'));
 return s.join('');
}

function buildTopic19(l){
 const s=[];
 s.push(apCover(l,'1.9','Method<br>Signatures','Use a method by understanding its promise, inputs, and return.',
  'CSAwesome2 1.9.1–1.9.7: abstraction, calling methods, parameter/argument, signature, overloads, Song with Parameters, AP Practice. CED 1.9.A/B includes void vs nonvoid, call-by-value and control flow. Move more advanced Math API usage to 1.10/1.11.'));
 s.push(slide('A method is code that runs WHEN CALLED',
  '<pre class="code"><span class="code-line">public static void greet() {</span><span class="code-line">    System.out.println("Hello");</span><span class="code-line">}</span></pre>'+
  '<p class="q">Will Java print Hello merely because this method has been declared?</p>'+
  '<div class="beat concept-reveal"><b>No.</b> A method is a named block of code. Its body runs when the method is <b>called</b>.</div>',
  'Begin with the difference between defining and calling. Code shown as a method inside a class.'));
 s.push(slide('A caller can use behavior without knowing internals',
  '<div class="api-two"><div><h3>CALLER KNOWS</h3><p><code>greet()</code> says hello.</p></div><div><h3>IMPLEMENTATION</h3><p>Statements in the method body.</p></div></div>'+
  '<p class="scope-note"><b>Procedural abstraction:</b> use the promised behavior without having to understand how every statement was written.</p>',
  'Clear conceptual distinction from reference 1.9.1.'));
 s.push(slide('Find the method header and body',
  '<pre class="code"><span class="code-line">public static int doubleIt(int x) {</span><span class="code-line">    return x * 2;</span><span class="code-line">}</span></pre>'+
  '<p class="q">Which part declares how to call the method? Which part implements its work?</p>'+
  '<div class="beat api-pair"><div><b>HEADER</b><span>return type, name, parameters</span></div><div><b>BODY</b><span>statements inside braces</span></div></div>',
  'Use a real Java method and distinguish bracketed body from header.'));
 s.push(slide('The signature is NOT the entire header',
  '<pre class="code"><span class="code-line">public static int doubleIt(int x)</span></pre>'+
  '<div class="signature-anatomy"><div><span>NAME</span><strong>doubleIt</strong></div><div><span>ORDERED TYPES</span><strong>(int)</strong></div></div>'+
  '<p class="scope-note">For AP Topic 1.9, a method signature consists of its <b>name and ordered parameter types</b>. Access modifiers, parameter names, and return type are not part of it.</p>',
  'Important official definition; do not incorrectly include return type in signature.'));
 s.push(slide('Parameters live in the method header',
  '<pre class="code"><span class="code-line">public static void report(int laps, double pace) {</span><span class="code-line">    System.out.println(laps);</span><span class="code-line">    System.out.println(pace);</span><span class="code-line">}</span></pre>'+
  '<p class="q">Identify both parameter names and their types.</p>'+
  '<div class="beat api-pair"><div><b>laps</b><span>int</span></div><div><b>pace</b><span>double</span></div></div>',
  'Distinguish local parameter names from the type list used in a signature.'));
 s.push(slide('Arguments are actual values in a CALL',
  '<div class="api-spec"><h3>Documented method</h3><p><code>report(int laps, double pace)</code></p></div>'+
  '<p class="q">Which argument values should be passed to report 4 laps at a pace of 12.5?</p>'+
  '<div class="beat"><pre class="code"><span class="code-line">report(4, 12.5);</span></pre><p>Arguments are values at the call site; parameters are variables in the method header.</p></div>',
  'One reveal shows a correct match.'));
 s.push(slide('Quantity, order, and type MUST match',
  '<div class="api-spec"><h3>Method signature</h3><p><code>record(int, double)</code></p></div>'+
  '<div class="lesson-choice-grid"><div>A. record(3, 7.5)</div><div>B. record(7.5, 3)</div><div>C. record(3)</div><div>D. record("3", 7.5)</div></div>'+
  '<p class="q">Which call matches the documented signature?</p>'+
  '<div class="beat concept-reveal"><b>A.</b> Exactly two compatible arguments in the correct order. C omits one; D supplies text where an int is expected.</div>',
  'Note B is not valid because first double cannot implicitly narrow to int. Second int would widen, but the first is wrong.'));
 s.push(slide('Call by value creates a copy',
  '<pre class="code"><span class="code-line">public static void addTen(int n) {</span><span class="code-line">    n = n + 10;</span><span class="code-line">}</span><span class="code-line">int score = 4;</span><span class="code-line">addTen(score);</span></pre>'+
  '<p class="q">After calling <code>addTen</code>, did the original <code>score</code> become 14?</p>'+
  '<div class="beat"><div class="api-pair"><div><b>PARAMETER n</b><span>14 inside the method</span></div><div><b>CALLER score</b><span>still 4</span></div></div><p>Call by value passes a <b>copy</b> of the argument value.</p></div>',
  'Primitive copy example from official 1.9.B.3; avoid reference aliasing complexity.'));
 s.push(slide('A void method performs work without a return value',
  '<pre class="code"><span class="code-line">public static void cheer() {</span><span class="code-line">    System.out.println("Go!");</span><span class="code-line">}</span><span class="code-line">cheer();</span></pre>'+
  '<p class="q">Can we store the result of this <code>void</code> method in an int variable?</p>'+
  '<div class="beat concept-reveal"><b>No.</b> A <code>void</code> method does not return a value. Its call is a statement, not a numeric expression.</div>',
  'The method call is intended to appear inside a containing class/method; later coding sample is complete.'));
 s.push(slide('A non-void method gives a value back',
  '<pre class="code"><span class="code-line">public static int doubleIt(int n) {</span><span class="code-line">    return n * 2;</span><span class="code-line">}</span><span class="code-line">int answer = doubleIt(7);</span></pre>'+
  '<p class="q">What value goes into <code>answer</code>?</p>'+
  '<div class="beat"><div class="memory-board"><div class="name">answer</div><div class="value">14</div></div><p><code>return</code> sends a value of the declared return type to the caller.</p></div>',
  'Nonvoid result used in assignment; method call inside a containing method in a class.'));
 s.push(slide('Use returned values in an expression',
  '<pre class="code"><span class="code-line">int total = doubleIt(3) + doubleIt(4);</span></pre>'+
  '<p class="q">Evaluate each call first. What is <code>total</code>?</p>'+
  '<div class="beat eval-step">doubleIt(3) → 6, doubleIt(4) → 8</div>'+
  '<div class="beat"><div class="memory-board"><div class="name">total</div><div class="value">14</div></div></div>',
  'Two reasoning beats: two calls produce values, expression adds them.'));
 s.push(slide('A method call changes the control flow',
  '<pre class="code"><span class="code-line">System.out.print("A");</span><span class="code-line">cheer();</span><span class="code-line">System.out.print("B");</span></pre>'+
  '<p class="q">If <code>cheer()</code> prints <code>Go!</code> with println, what appears and in what order?</p>'+
  '<div class="beat"><div class="console-box">AGo!<br>B</div><p>Execution enters the called method, completes it, then resumes after the call.</p></div>',
  'Call interrupts and returns; output exact: A then Go! with newline, B.'));
 s.push(slide('Overloading: same NAME, different signatures',
  '<pre class="code"><span class="code-line">void show(int n) { ... }</span><span class="code-line">void show(double n) { ... }</span><span class="code-line">void show(int n, int m) { ... }</span></pre>'+
  '<p class="q">Can Java distinguish these calls by the types and number of arguments?</p>'+
  '<div class="beat concept-reveal">Yes. These are <b>overloads</b>: one method name with different ordered parameter-type lists.</div>',
  'Pseudocode ellipses inside braces are illustrative, not compilable; avoid treating as full Java example.'));
 s.push(slide('Changing only the return type is NOT overloading',
  '<pre class="code"><span class="code-line">int pick(int n) { return n; }</span><span class="code-line">double pick(int n) { return n; }</span></pre>'+
  '<p class="q">Do these two declarations have different method signatures?</p>'+
  '<div class="beat error-box"><span class="error-badge">DUPLICATE SIGNATURE</span><p>Both are <code>pick(int)</code>. Different return types alone cannot distinguish the methods.</p></div>',
  'Critical official definition. These are not valid overloads.'));
 s.push(slide('Overload resolution — which version?',
  '<div class="api-spec"><h3>Available signatures</h3><p><code>send(int)</code></p><p><code>send(double)</code></p><p><code>send(int, int)</code></p></div>'+
  '<p class="q">Which overload is the exact match for <code>send(3, 4)</code>?</p>'+
  '<div class="beat concept-reveal"><code>send(int, int)</code>. The call supplies two integers in order.</div>',
  'No advanced promotion hierarchy; exact signature match.'));
 s.push(slide('Practice 1 — identify a signature',
  '<p class="practice-kicker">IN CLASS · DECLARATION</p>'+
  '<pre class="code"><span class="code-line">public static boolean ready(int level, double time)</span></pre>'+
  '<p class="q">Write the method signature without return type or parameter names.</p>'+
  '<div class="beat concept-reveal"><code>ready(int, double)</code></div>',
  'One answer reveal.'));
 s.push(slide('Practice 2 — arguments vs parameters',
  '<p class="practice-kicker">IN CLASS · MATCH</p>'+
  '<div class="api-spec"><h3>Signature: scale(double, int)</h3></div>'+
  '<div class="lesson-choice-grid"><div>A. scale(2, 2.5)</div><div>B. scale(2.5, 2)</div><div>C. scale(2.5)</div><div>D. scale("2.5", 2)</div></div>'+
  '<p class="q">Which call is an exact type match?</p>'+
  '<div class="beat concept-reveal"><b>B.</b> One double argument followed by one int argument.</div>',
  'Check original argument types, number and order.'));
 s.push(slide('Practice 3 — what does the caller keep?',
  '<p class="practice-kicker">IN CLASS · CALL BY VALUE</p>'+
  '<pre class="code"><span class="code-line">public static void raise(int x) {</span><span class="code-line">    x += 5;</span><span class="code-line">}</span><span class="code-line">int n = 10;</span><span class="code-line">raise(n);</span></pre>'+
  '<p class="q">What is stored in <code>n</code> after the call?</p>'+
  '<div class="beat"><div class="memory-board"><div class="name">n</div><div class="value">10</div></div><p>Only the parameter copy was changed.</p></div>',
  'Independent trace beyond the introduction.'));
 s.push(slide('Practice 4 — follow method execution',
  '<p class="practice-kicker">IN CLASS · OUTPUT</p>'+
  '<pre class="code"><span class="code-line">public static int plusTwo(int n) {</span><span class="code-line">    return n + 2;</span><span class="code-line">}</span><span class="code-line">System.out.println(plusTwo(5) * 2);</span></pre>'+
  '<p class="q">What appears on the console?</p>'+
  '<div class="beat console-box">14</div>',
  'Nonvoid method returns 7, caller multiplies by 2.'));
 s.push(slide('Coding challenge — song with parameters',
  '<p class="practice-kicker">WRITE JAVA · 8–10 MINUTES</p>'+
  '<p class="q">Write a complete class <code>Song</code> with a method <code>sing(String word, int count)</code>.</p>'+
  '<div class="api-task-list"><p>Make <code>sing</code> print its two arguments on separate lines.</p><p>In <code>main</code>, call <code>sing("Go", 2)</code> and <code>sing("Run", 3)</code>.</p><p>Predict the four output lines before running.</p></div>',
  'Adapted from CSAwesome 1.9 Song with Parameters. No String concatenation required; that is Topic 1.15.'));
 s.push(slide('Review the parameterized song',
  '<p class="q">Compare only after you have written your own complete Java class.</p>'+
  '<div class="beat"><pre class="code code-compact"><span class="code-line">public class Song {</span><span class="code-line">  public static void sing(String word, int count) {</span><span class="code-line">    System.out.println(word);</span><span class="code-line">    System.out.println(count);</span><span class="code-line">  }</span><span class="code-line">  public static void main(String[] args) {</span><span class="code-line">    sing("Go", 2);</span><span class="code-line">    sing("Run", 3);</span><span class="code-line">  }</span><span class="code-line">}</span></pre><div class="console-box">Go<br>2<br>Run<br>3</div></div>',
  'Complete executable reference solution with one answer reveal.'));
 s.push(slide('Exit check — method contracts',
  '<p class="q">A method has signature <code>compute(int, double)</code> and returns an <code>int</code>.</p>'+
  '<div class="api-task-list"><p>Which part of the header determines its signature?</p><p>What is an argument? What is a parameter?</p><p>How is a <code>void</code> method different from a non-void method?</p><p>What returns to the caller after the method finishes?</p></div>',
  'Teacher diagnostic only: no answer page.'));
 s.push(slide('Free reference — CSAwesome Topic 1.9',resources(l.resources),
  'Link matching 1.9 including real AP-style questions and Song with Parameters.'));
 return s.join('');
}

function buildWeek5Practice(l){
 const questions=[
 // Original AP-style questions, not verbatim College Board questions.
 ['1.7','API contract','Which statement best explains why an API specification is useful?','',
 ['It automatically tests all program input','It describes how to use classes and their members','It replaces the Java compiler','It contains only source-code comments'],1,'An API describes documented features a programmer can use.'],
 ['1.7','Reusable classes','A library primarily provides which resource?','',
 ['Reusable classes written by programmers','New Java syntax rules','Only a single method','A compiler'],0,'A library contains reusable classes.'],
 ['1.7','Package organization','What is a Java package used for?','',
 ['To store only int variables','To group related classes','To replace all imports with comments','To display program output'],1,'Packages group related classes.'],
 ['1.7','Reference type','In the declaration below, what does Turtle name?','Turtle t;',
 ['A numeric literal','A method call','A class defining a reference type','An integer attribute'],2,'Turtle denotes a class/reference type; t is a variable.'],
 ['1.7','Stored state','Which is most clearly an attribute of a robot?','',
 ['moveForward()','beep()','batteryLevel','turnLeft()'],2,'Attributes are data stored as part of a class or object.'],
 ['1.7','Behavior','Which is most clearly a behavior?','',
 ['color','xPosition','yPosition','turnRight()'],3,'Methods describe what an object can do.'],
 ['1.7','Reading method docs','The API says void move(int steps) moves the object by the given number of steps. Which call moves object player by 7 steps?','',
 ['player.move(7);','player.move();','player.steps(7);','move.player(7);'],0,'Use the documented name and required int argument.'],
 ['1.7','java.lang package','Which package is available automatically without an explicit import for the listed core classes?','',
 ['java.util','java.lang','java.awt','java.io'],1,'Core java.lang classes are available without an explicit import.'],
 ['1.7','Import statement','What is the effect of the following Java statement?','import java.util.Scanner;',
 ['Create a Scanner object','Read one input line','Allow Scanner to be used by its simple class name','Print the full package'],2,'An import does not instantiate an object.'],
 ['1.7','API excerpt','A class documentation lists int temperature and void heat(). Which is correct?','',
 ['Both are methods','Both are attributes','temperature is a behavior; heat is data','temperature is data; heat is behavior'],3,'Fields hold state; methods define behavior.'],
 ['1.7','Turtle trace','A turtle faces north; forward(40) and turnRight() each behave as documented. Which direction does the SECOND forward movement use?','t.forward(40);\nt.turnRight();\nt.forward(20);',
 ['North','South','East','West'],2,'After turning right from north, the turtle faces east.'],
 ['1.7','Documentation vs guessing','You are given an unfamiliar Sensor API. What should you check first to determine the arguments accepted by read()?','',
 ['The monitor brightness','The current battery percentage','The library API method documentation','A random similarly named method'],2,'Documentation supplies the expected method contract.'],
 ['1.7','Package, class, method','Which ordering best describes the usual Java API organization?','',
 ['method → class → package','package → class → method','attribute → package → library','argument → class → package'],1,'Packages organize classes; methods are members of classes.'],
 ['1.7','Class vs object variable','Given a reference Turtle t = new Turtle(world);, which name refers to the variable for a particular object?','',
 ['Turtle','world only','t','new'],2,'t is the variable that holds an object reference.'],
 // Topic 1.8
 ['1.8','Ignored line','What is printed?','// System.out.println(5);\nSystem.out.println(8);',
 ['5','8','5 and 8','Nothing'],1,'The comment line is not executed.'],
 ['1.8','Block comments','What is printed?','System.out.print("A");\n/* System.out.print("B"); */\nSystem.out.print("C");',
 ['ABC','AB','AC','BC'],2,'A block comment is ignored; print does not add newlines.'],
 ['1.8','Three comment forms','Which syntax starts a Javadoc comment?','',
 ['//','/**','/*','##'],1,'Javadoc begins with /** and ends with */.'],
 ['1.8','Purpose of comments','Which statement about Java comments is correct?','',
 ['Comments change arithmetic precedence','Comments are executed before main','Comments are ignored by the compiler and communicate intent','Comments always have to document each statement'],2,'Comments are for human understanding, not execution.'],
 ['1.8','Precondition timing','When must a method precondition hold?','',
 ['Just after a method returns','Before the method executes','Only during compilation','Only after the program terminates'],1,'Preconditions must be satisfied immediately before execution.'],
 ['1.8','Division precondition','A method returns total / count using integer division. Which precondition is essential?','',
 ['count != 0','count == 0','total is always 0','The method is public'],0,'Division by zero is invalid for int arithmetic.'],
 ['1.8','Postcondition definition','Which statement best characterizes a postcondition?','',
 ['The type of the class','A fact guaranteed after method execution when its preconditions are met','An argument passed by the caller','A Java package name'],1,'Postconditions describe guaranteed outcomes of valid method calls.'],
 ['1.8','Return result','A method doubleIt(int n) promises to return 2*n (assuming no overflow). Which postcondition is most precise?','',
 ['The argument must be negative','The method does not return','The return value is twice n','The program has an import statement'],2,'The postcondition describes the returned value.'],
 ['1.8','Broken precondition','A method requires divisor > 0. Which call violates that precondition?','',
 ['divide(18, 3)','divide(18, 1)','divide(18, 2)','divide(18, 0)'],3,'Zero is not positive, so the documented condition is violated.'],
 ['1.8','Caller responsibility','A valid method precondition is documented. Which statement is correct?','',
 ['The method must always check it at runtime','Java automatically checks it','The caller should satisfy it; the method is not required to check','Preconditions apply only to constructors'],2,'The AP framework does not require methods to check documented preconditions.'],
 ['1.8','Javadoc purpose','Why do programmers write Javadoc comments?','',
 ['To create API documentation','To perform division','To construct objects','To change method return types'],0,'Javadoc is the special documentation comment format.'],
 ['1.8','Good documentation','Which comment communicates the most useful information above count++?','',
 ['// plus-plus operator','// count increases','// Include the latest recorded event in the tally','// count is a variable'],2,'Useful comments explain purpose beyond the obvious syntax.'],
 ['1.8','Code behavior vs comment','Consider this code. Which is the final value of x?','int x = 4;\n// x = 50;\nx += 3;',
 ['4','7','50','53'],1,'The commented assignment has no effect, so 4+3=7.'],
 ['1.8','Pre and post','A method returns a / b using int arithmetic. Which pair best matches its contract?','',
 ['Pre: b != 0; Post: result equals the Java integer quotient a / b','Pre: result printed; Post: b != 0','Pre: return is a class; Post: method is public','Pre: a = 0; Post: b is changed'],0,'The precondition constrains inputs; the postcondition specifies the returned result.'],
 // Topic 1.9
 ['1.9','Method execution','When does a normal named Java method body run?','',
 ['When declared','Whenever a class name is printed','When the method is called','Only during compilation'],2,'Declaring a method does not execute its body.'],
 ['1.9','Signature components','What is the AP definition of a method signature?','',
 ['Name and ordered parameter types','Return type and name only','Access modifier and method body','All Java statements between braces'],0,'Return type and parameter names are not part of the signature.'],
 ['1.9','Read the signature','What is the method signature?','public static double average(int first, int second)',
 ['double average(int, int)','average(int, int)','average(first, second)','public static average'],1,'Keep the name and parameter types in order.'],
 ['1.9','Zero-parameter method','What is the signature of void reset()?','',
 ['void reset','reset(void)','reset()','reset(null)'],2,'An empty parameter list is part of the signature.'],
 ['1.9','Parameters vs arguments','In the call below, which tokens are arguments?','report(3, 2.5);',
 ['3 and 2.5','report and void','int and double','main and report'],0,'Arguments are actual values supplied at a call site.'],
 ['1.9','Correct number','Given void send(int a, double b), which call has the correct number and types of arguments?','',
 ['send(3);','send(3, 2.5);','send(2.5, 3);','send("3", 2.5);'],1,'The first input is int and the second double.'],
 ['1.9','Argument order','Given void set(double rate, int count), which call is an exact match?','',
 ['set(2, 2.5);','set(2.5);','set(2.5, 2);','set("2.5", 2);'],2,'Order matters: double first, int second.'],
 ['1.9','Void method return','Which statement about a void method is true?','',
 ['It always returns 0','It returns double by default','It cannot be called','It has no return value'],3,'Void methods do not return values for expressions.'],
 ['1.9','Nonvoid return','Which result does this method call produce?','public static int triple(int n) {\n    return n * 3;\n}\nint x = triple(4);',
 ['0','3','12','Compiler error'],2,'triple(4) evaluates to 12, stored in x.'],
 ['1.9','Method in expression','What gets printed?','public static int plusOne(int n) {\n    return n + 1;\n}\nSystem.out.println(plusOne(4) * 2);',
 ['5','8','9','10'],3,'plusOne(4) returns 5; 5*2=10.'],
 ['1.9','Call by value','What is the final value of count in the caller?','public static void update(int n) {\n    n = n + 4;\n}\nint count = 6;\nupdate(count);',
 ['6','10','4','Compiler error'],0,'The primitive argument value is copied; the original variable remains 6.'],
 ['1.9','Overloading','Which pair defines different method signatures?','',
 ['test(int x) and test(int y)','test(int x) and test(double x)','int test(int x) and double test(int x)','public test(int x) and private test(int x)'],1,'Changing parameter type creates an overload; changing name/return/access alone does not.'],
 ['1.9','Return type only','Why is this invalid as an overloaded pair?','int pick(int n) { return n; }\ndouble pick(int n) { return n; }',
 ['They have the same signature','They need a Scanner import','The methods use different return types','They have different parameter types'],0,'Both signatures are pick(int), which conflicts.'],
 ['1.9','Control flow','Which output appears, given say() prints X with print (no newline)?','System.out.print("A");\nsay();\nSystem.out.print("B");',
 ['ABX','AXB','XAB','AXB on three lines'],1,'Control enters say, prints X, then resumes and prints B.'],
 ['1.9','Overload resolution','Which overload is an exact match to play(3, 4)?','',
 ['play(double)','play(int, int)','play(int)','play(int, double, int)'],1,'Two integer arguments match play(int, int).'],
 ['1.9','Copy of argument','What is the local parameter n initially when receive(score) is called?','public static void receive(int n) { /* ... */ }\nint score = 9;\nreceive(score);',
 ['0','9','null','It has no value'],1,'Call-by-value initializes n with a copy of 9.']
 ];
 const s=[];
 s.push(slide('Official AP questions — teacher access',
  '<p class="practice-kicker">OFFICIAL QUESTION SOURCE · NOT REPRODUCED</p>'+
  '<p class="q">Open <a target="_blank" rel="noopener" href="https://apclassroom.collegeboard.org/">AP Classroom</a> and assign the <b>Unit 1 Part 2 Progress Check</b> (Topics 1.5–1.9). Select questions relevant to Topics 1.7–1.9.</p>'+
  '<p class="scope-note">These are official College Board questions. They require authorized AP Classroom access and are not copied into this public deck.</p>',
  'Practice only. Official Progress Check is normally around 15 MCQs and covers 1.5–1.9, not all of which belong to this week.'));
 s.push(slide('Public practice questions — matching sections',
  '<p class="practice-kicker">OPEN THE FREE QUESTION BANKS</p>'+
  '<div class="resources-grid">'+
  '<div class="resourcecard"><span class="kind">Topic 1.7 quiz</span><p><a target="_blank" rel="noopener" href="https://runestone.academy/ns/books/published/csawesome2/topic-1-7-APIs-and-libraries.html">CSAwesome 1.7 AP Practice ↗</a></p></div>'+
  '<div class="resourcecard"><span class="kind">Topic 1.8 quiz</span><p><a target="_blank" rel="noopener" href="https://runestone.academy/ns/books/published/csawesome2/topic-1-8-comments.html">CSAwesome 1.8 AP Practice ↗</a></p></div>'+
  '<div class="resourcecard"><span class="kind">Topic 1.9 quiz</span><p><a target="_blank" rel="noopener" href="https://runestone.academy/ns/books/published/csawesome2/topic-1-9-method-signatures.html">CSAwesome 1.9 AP Practice ↗</a></p></div>'+
  '<div class="resourcecard"><span class="kind">55 free AP-style questions</span><p><a target="_blank" rel="noopener" href="https://compsci.rocks/learn/ap-csa/practice/topics-1-7-to-1-9/">CompSci.Rocks Topics 1.7–1.9 ↗</a></p></div>'+
  '</div>',
  'These are independently hosted practice sources, not College Board official released exam questions.'));
 questions.forEach((q,j)=>{
  const [topic,subject,prompt,code,options,correct,reason]=q;
  const opts=options.map((v,k)=>'<div><b>'+String.fromCharCode(65+k)+'.</b> '+esc(v)+'</div>').join('');
  s.push(slide('Q'+String(j+1).padStart(2,'0')+' — '+esc(subject),
    '<p class="practice-kicker">ORIGINAL AP-STYLE · TOPIC '+esc(topic)+'</p>'+
    '<p class="q">'+esc(prompt)+'</p>'+
    (code?'<pre class="code code-compact">'+esc(code)+'</pre>':'')+
    '<div class="week5-options">'+opts+'</div>'+
    '<div class="beat week5-answer"><b>ANSWER '+String.fromCharCode(65+correct)+'</b><p>'+esc(reason)+'</p></div>',
    'Question-only practice. Require an independent commitment first. The answer panel and rationale must never appear before a reveal.'
   ));
 });
 return s.join('');
}

function buildWeek3Practice(l){
 const s=[];
 s.push(apCover(l,'1.1–1.3','Week 3 Practice','Can you find the simple rule inside a mixed problem?','This practice should not reteach the lessons. It should expose whether the learner can transfer the three mental models: execution/error stage, type/model choice, and expression evaluation.'));

 s.push(slide('Challenge 1 — trace the path',
  '<p class="q">A training plan says: check weather; if raining, choose indoor gear; otherwise choose track gear; then fill water and leave. Today it is dry.</p>'+
  '<div class="beat flow-step">Check weather → track gear → water → leave</div>'+
  '<div class="conclusion"><p>What simple concept lets you describe the actual run? <b>Sequencing along the chosen path.</b></p></div>'+
  '<div class="scope-note">You are not being tested on Java conditionals yet.</div>',
  'The surface includes a choice, but the required Week 3 insight is ordered execution.'));

 s.push(slide('Challenge 2 — what kind of failure?',
  '<p class="q">Classify each from evidence, not from memorized definitions.</p>'+
  '<div class="card"><h3>A</h3><p>Compiler reports a missing semicolon.</p></div>'+
  '<div class="beat concept-reveal" data-reveal-group="answers">syntax</div>'+
  '<div class="card"><h3>B</h3><p>Program runs but prints Stretch before Run, against the specification.</p></div>'+
  '<div class="beat concept-reveal" data-reveal-group="answers">logic</div>'+
  '<div class="card"><h3>C</h3><p>Program begins, reaches <code>10 / 0</code>, and stops.</p></div>'+
  '<div class="beat concept-reveal" data-reveal-group="answers">run-time / exception</div>',
  'Require the detection stage: compiler, testing/behavior, execution.'));

 s.push(slide('Challenge 3 — choose the representation',
  '<p class="q">A registration system needs these four pieces of information. Choose types and explain the non-obvious one.</p>'+
  '<div class="type-choice"><div class="type-label">laps</div><div>12</div><div>?</div></div>'+
  '<div class="type-choice"><div class="type-label">time</div><div>37.8</div><div>?</div></div>'+
  '<div class="type-choice"><div class="type-label">qualified</div><div>true / false</div><div>?</div></div>'+
  '<div class="type-choice"><div class="type-label">bib</div><div>007</div><div>?</div></div>'+
  '<div class="beat conclusion" data-reveal-group="answers"><p>The bib is the trap: appearance does not determine meaning. An identifier should not be modeled as a quantity merely because it contains digits.</p></div>',
  'Look for reasoning: whole number → int; fractional number → double; two-state logic → boolean; identifier → reference/text category.'));

 s.push(slide('Challenge 4 — a longer expression',
  '<pre class="code"><span class="code-line focus-line">System.out.println(3 + 14 / 5 * 2);</span></pre>'+
  '<p class="q">Do not calculate randomly. Name the rules first.</p>'+
  '<div class="beat eval-step">14 / 5 → 2 <span class="muted">(int division)</span></div>'+
  '<div class="beat eval-step">2 * 2 → 4 <span class="muted">(same precedence, left to right)</span></div>'+
  '<div class="beat eval-step">3 + 4 → 7</div>'+
  '<div class="beat console-box">7</div>',
  'This is a transfer test: the expression looks longer than lesson examples, but no new rule is needed.'));

 s.push(slide('Challenge 5 — change one thing',
  '<p class="q">What if only <code>14</code> becomes <code>14.0</code>?</p>'+
  '<pre class="code"><span class="code-line focus-line">System.out.println(3 + 14.0 / 5 * 2);</span></pre>'+
  '<div class="beat eval-step">14.0 / 5 → 2.8</div>'+
  '<div class="beat eval-step">2.8 * 2 → 5.6</div>'+
  '<div class="beat eval-step">3 + 5.6 → 8.6</div>'+
  '<div class="beat console-box">8.6</div>'+
  '<div class="beat conclusion"><p>One type change can propagate through the entire expression.</p></div>',
  'This connects Topic 1.2 type choice to Topic 1.3 arithmetic behavior.'));

 s.push(slide('Build a tiny Java report',
  '<p class="q">Write code that declares three primitive variables and prints three separate lines.</p>'+
  '<div class="step-line"><span class="step-num">1</span><span class="step-text">an <code>int</code> for completed laps</span></div>'+
  '<div class="step-line"><span class="step-num">2</span><span class="step-text">a <code>double</code> for race time</span></div>'+
  '<div class="step-line"><span class="step-num">3</span><span class="step-text">a <code>boolean</code> for whether a goal was met</span></div>'+
  '<div class="step-line"><span class="step-num">4</span><span class="step-text">use <code>println</code> to display each value on its own line</span></div>'+
  '<div class="conclusion"><p>Stay inside Week 3 scope: declarations + output. No assignment updates, conditionals, or String concatenation needed.</p></div>',
  'This is a genuine code-production task with a deliberate scope boundary.'));

 s.push(slide('Error log',
  '<p class="q">Choose the mistake that taught you the most.</p>'+
  '<div class="beat step-line"><span class="step-num">1</span><span class="step-text">What did I predict?</span></div>'+
  '<div class="beat step-line"><span class="step-num">2</span><span class="step-text">What rule did I forget or misuse?</span></div>'+
  '<div class="beat step-line"><span class="step-num">3</span><span class="step-text">What evidence corrected me?</span></div>'+
  '<div class="beat step-line"><span class="step-num">4</span><span class="step-text">What new example would test the same idea?</span></div>',
  'The last prompt turns an error into a transfer problem.'));

 s.push(slide('Week 3 exit',
  '<p class="q">Can you connect all three topics?</p>'+
  '<div class="conclusion"><p><b>1.1:</b> execution follows an algorithm; failures occur at different stages.</p></div>'+
  '<div class="conclusion"><p><b>1.2:</b> types model what values mean and which operations fit them.</p></div>'+
  '<div class="conclusion"><p><b>1.3:</b> expressions follow deterministic evaluation rules before output is displayed.</p></div>'+
  '<div class="conclusion"><p>Longer code becomes manageable when you can identify which small rule is driving each part.</p></div>',
  'This is the Week 3 north star. Ask the learner to give a fresh example for one of the three statements.'));

 s.push(slide('Free resources',resources(l.resources),'Use practice resources to reinforce weak points discovered in the error log.'));
 return s.join('');
}


function buildVariablesLesson(l){
  const currentIndex=D.lessons.findIndex(x=>x.id===l.id);
  const prev=currentIndex>0?D.lessons[currentIndex-1]:null;
  const prevTask=prev?.homework||'Review the previous lesson.';
  const s=[];

  s.push('<section class="slide active"><div class="slidecontent"><p class="lesson-meta">WEEK '+l.week+' · '+esc(l.sessionInWeek)+' · AP TOPIC 1.2</p><h1>Variables<br>and Data Types</h1><p class="big muted">A lesson about values, names, and choosing the right kind of data.</p>'+note('Today, do not begin with definitions. Let {{student}} experience variables as changing stored values first. The formal vocabulary comes after the first prediction cycle.')+'</div></section>');

  s.push(slide('Before we start',
    '<p class="prompt-label">FROM THE PREVIOUS LESSON</p><p class="q">'+esc(prevTask)+'</p><div class="beat conclusion"><p>Show one example before explaining it.</p></div>',
    'Ask to see the previous work. If the compiler/error distinction from Topic 1.1 is shaky, repair it briefly. Then move on.'));

  s.push(slide('What will this print?',
    '<pre class="code"><span class="code-line">int a = 5;</span><span class="code-line">int b = 3;</span><span class="code-line focus-line">System.out.println(a + b);</span></pre><p class="q">Make a prediction before we reveal anything.</p>'+
    '<div class="beat memory-board"><div class="name">a</div><div class="value">5</div></div>'+
    '<div class="beat memory-board"><div class="name">b</div><div class="value">3</div></div>'+
    '<div class="beat equation">a + b → 5 + 3</div>'+
    '<div class="beat equation">5 + 3 → 8</div>'+
    '<div class="beat console-box">8</div>',
    'Do not reveal until {{student}} commits to an answer. After each reveal, ask what changed in his mental picture. The goal is to connect the variable name to the value currently stored there.'));

  s.push(slide('Change one thing',
    '<pre class="code"><span class="code-line">int a = <span class="old">5</span><span class="beat new">8</span>;</span><span class="code-line">int b = 3;</span><span class="code-line focus-line">System.out.println(a + b);</span></pre>'+
    '<p class="q">Now what will the program print?</p>'+
    '<div class="beat equation">a + b → 8 + 3</div>'+
    '<div class="beat equation">8 + 3 → 11</div>'+
    '<div class="beat conclusion"><p>The expression uses the <b>current values</b> stored in the variables.</p></div>',
    'Pause after revealing the new 8. Ask whether the println line changed. The important insight: behavior changes because stored state changed, not because the output statement changed.'));

  s.push(slide('So what is a variable?',
    '<p class="q">Based on what you just saw, how would you describe <code>a</code>?</p>'+
    '<div class="beat conclusion"><p>A variable is a <b>named storage location</b> whose value can be used and, in many cases, changed.</p></div>'+
    '<div class="beat variable-profile"><div class="name">name</div><div class="value">a</div><div class="name">type</div><div class="value">int</div><div class="name">current value</div><div class="value">8</div></div>',
    'Let {{student}} propose wording first. Then reveal the formal language. Avoid treating the definition as the beginning of learning; it is a label for the experience he just had.'));

  s.push(slide('Can every value go into every variable?',
    '<pre class="code"><span class="code-line focus-line">int raceTime = 37.8;</span></pre><p class="q">Do you think this compiles?</p>'+
    '<div class="beat conclusion"><p><b>No.</b> <code>int</code> represents whole-number values. <code>37.8</code> has a fractional part.</p></div>'+
    '<div class="beat"><pre class="code"><span class="code-line focus-line">double raceTime = 37.8;</span></pre></div>'+
    '<div class="beat conclusion"><p>The <b>type</b> tells Java what kind of value the variable is meant to store and which operations make sense.</p></div>',
    'Ask for a prediction before revealing the compile issue. Keep the rule practical: int for whole numbers; double when fractional numeric values matter.'));

  s.push(slide('Choose the type',
    '<p class="prompt-label">ONE AT A TIME</p><p class="q">What type would you choose for each value?</p>'+
    '<div class="beat card"><h3>NUMBER OF LAPS</h3><p>12</p><p class="muted">Choose before the next reveal.</p></div>'+
    '<div class="beat conclusion"><p><code>int laps = 12;</code></p></div>'+
    '<div class="beat card"><h3>RACE TIME</h3><p>37.8 seconds</p></div>'+
    '<div class="beat conclusion"><p><code>double time = 37.8;</code></p></div>'+
    '<div class="beat card"><h3>PERSONAL BEST?</h3><p>yes / no</p></div>'+
    '<div class="beat conclusion"><p><code>boolean personalBest = true;</code></p></div>',
    'Each reveal is a fresh question. Do not race through them. Ask “why this type?” after the student chooses.'));

  s.push(slide('One more kind of value',
    '<p class="q">What about a name such as <b>{{student}}</b>?</p>'+
    '<div class="beat"><pre class="code"><span class="code-line focus-line">String athlete = "{{student}}";</span></pre></div>'+
    '<div class="beat conclusion"><p><code>String</code> stores text. Notice that it begins with a capital letter because it is a class type, not one of Java’s primitive types.</p></div>',
    'Keep the distinction light. Today {{student}} only needs to recognize int/double/boolean as primitive types and String as a commonly used reference type. Do not expand into memory-model details yet.'));

  s.push(slide('Predict before running',
    '<pre class="code"><span class="code-line">int laps = 4;</span><span class="code-line">laps = 6;</span><span class="code-line focus-line">System.out.println(laps);</span></pre><p class="q">What prints: 4 or 6?</p>'+
    '<div class="beat equation">laps → 6</div>'+
    '<div class="beat conclusion"><p>Assignment replaces the variable’s previous value with a new compatible value.</p></div>',
    'This is the key state-change check. If {{student}} says 4, go back to the variable box idea rather than explaining assignment abstractly.'));

  s.push(slide('Your turn',
    '<p class="q">Model a training session with four variables.</p>'+
    '<div class="beat cards"><div class="card"><h3>01</h3><p>athlete name</p></div><div class="card"><h3>02</h3><p>laps completed</p></div><div class="card"><h3>03</h3><p>average lap time</p></div></div>'+
    '<div class="beat card"><h3>04</h3><p>whether today was a personal best</p></div>'+
    '<div class="beat conclusion"><p>For each variable: choose a name, choose a type, choose a sample value, and explain your choice.</p></div>',
    '{{student}} should do the typing. Prompt with “What kind of information is this?” rather than giving the Java type.'));

  s.push(slide('AP connection',
    '<p class="big">AP questions often hide a simple type or state question inside a longer code segment.</p>'+
    '<div class="beat conclusion"><p>When tracing code, keep asking: <b>What value is stored here right now?</b></p></div>'+
    '<div class="beat conclusion"><p>And: <b>Does this value match the variable’s type?</b></p></div>',
    'Make the AP link after the concept is understood. Do not let exam terminology become the lesson itself.'));

  s.push(slide('Exit check',
    '<p class="q">Answer without looking back.</p>'+
    '<div class="beat card"><h3>01</h3><p>What does a variable store?</p></div>'+
    '<div class="beat card"><h3>02</h3><p>Why is <code>double</code> better than <code>int</code> for 37.8?</p></div>'+
    '<div class="beat card"><h3>03</h3><p>If <code>int x = 3;</code> then <code>x = 9;</code>, what is x now?</p></div>',
    'Do not reveal all exit questions at once. Let each one appear after the previous answer. Record hesitation for the next retrieval warm-up.'));

  s.push(slide('Homework',
    '<p class="big">'+esc(l.homework)+'</p><div class="beat conclusion"><p>Bring one example you are unsure about. The next lesson will start there.</p></div>',
    'Keep it short. Consistency matters more than volume.'));

  s.push(slide('Free resources',resources(l.resources),
    'Use these after the lesson for reinforcement. Do not substitute watching for predicting, tracing, and writing code.'));

  return s.join('');
}

function buildLesson(l){
 const s=[];const currentIndex=D.lessons.findIndex(x=>x.id===l.id);const prev=currentIndex>0?D.lessons[currentIndex-1]:null;
 s.push('<section class="slide active"><div class="slidecontent"><p class="lesson-meta">Week '+(l.week||'Optional')+' · '+esc(l.sessionInWeek||'Enrichment')+' · '+esc(l.apTopic)+'</p><h1>'+esc(l.title)+'</h1><p class="big muted">'+esc(l.subtitle||'')+'</p>'+note('Start by checking the previous work before explaining anything new.')+'</div></section>');
 if(prev){const prevTask=prev.homework||'Review the previous session and bring one question or uncertainty.';s.push(slide('Previous work','<p class="q">'+esc(prevTask)+'</p><div class="beat conclusion"><p>Show → Explain → Repair</p></div>','Treat this as a diagnostic conversation. Repair one misconception before moving on.'));}
 s.push(slide('Retrieval warm-up','<p class="q">Without notes: what idea from the previous lesson could help with today’s topic?</p>','Use 3–5 minutes diagnostically.'));
 s.push(slide('Today’s mental model','<p class="big">'+esc(l.model)+'</p>','Keep the mental model short enough to restate in the student’s own words.'));
 if(l.code)s.push(slide('Predict first','<pre class="code">'+esc(l.code)+'</pre><p class="q">What will happen? Commit to a prediction before moving on.</p><div class="beat conclusion"><p>Now trace the program state line by line.</p></div>','Do not explain the code before the prediction.'));
 s.push(slide('Core ideas',cards(l.points||[]),'Ask why after each point. Prefer a concrete example over a definition.'));
 s.push(slide('Think','<p class="q">'+esc(l.think)+'</p><div class="beat conclusion"><p>Use a tiny test case if you are unsure.</p></div>','Wait for a prediction and reason before revealing the prompt.'));
 s.push(slide('Hands-on activity','<p class="big">'+esc(l.activity)+'</p>','{{student}} should do the typing or tracing. Give hints before code.'));
 s.push(slide('AP connection','<p class="big">'+esc(l.apConnection||'This supports current AP CSA code reasoning.')+'</p>','Connect to AP after the underlying concept is understood.'));
 s.push(slide('Exit check',cards(['Explain the mental model in your own words.','Give one common mistake.','What would you test to know the code is correct?']),'Reveal one question at a time if the slide contains beats in future revisions.'));
 s.push(slide('Homework','<p class="big">'+esc(l.homework)+'</p>','The next lesson should begin by checking this.'));
 s.push(slide('Free resources',resources(l.resources),'Use resources for reinforcement after an attempt.'));
 return s.join('');
}

/* Re-take banks for the first four weeks: questions and verifiable sources only.
   Official AP items stay on authorized/public original websites; the MCQs below
   are independently authored AP-style (or Foundation) questions. */
function buildEarlierPracticeBank(l){
 const bank=window.REVIEW_PRACTICE_BANKS?.[l.id];
 if(!bank)return slide('Missing question bank','<p class="q">Question bank not loaded.</p>','Review practice-banks.js script ordering.');
 const s=[];
 if(bank.sources?.length){
   const chunks=[];
   for(let i=0;i<bank.sources.length;i+=3)chunks.push(bank.sources.slice(i,i+3));
   chunks.forEach((group,i)=>{
    const label=bank.official ? 'AP exam question sources' : 'Reference sources — Foundation';
    let html='<p class="practice-kicker">'+(bank.official?'OFFICIAL & PUBLIC QUESTION SOURCES':'FOUNDATION QUESTIONS · NOT OFFICIAL AP EXAM ITEMS')+'</p>';
    html+='<p class="q">'+esc(bank.scope)+'</p><div class="api-task-list">';
    for(const [title,url,detail] of group){
     html+='<p><a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(title)+' ↗</a><span class="muted" style="display:block;font-size:.75em">'+esc(detail)+'</span></p>';
    }
    html+='</div>';
    s.push(slide(label+' '+(i+1),html,
     'Present the authentic source labels accurately. AP Classroom requires authorized login and cannot be republished. CSAwesome questions are textbook practice. The following in-deck questions are original. Do not substitute linked later-topic FRQs for this week.'
    ));
   });
 }
 bank.questions.forEach(([topic,prompt,code,options,key,why],j)=>{
  if(!Array.isArray(options)||options.length!==4||key<0||key>3)throw Error(l.id+' invalid question '+(j+1));
  const letters='ABCD';
  const choices=options.map((v,k)=>'<div><b>'+letters[k]+'.</b> '+esc(v)+'</div>').join('');
  const html='<p class="practice-kicker">'+(bank.official?'ORIGINAL AP-STYLE · ':'FOUNDATION REVIEW · ')+esc(topic)+'</p>'+
    '<p class="q">'+esc(prompt)+'</p>'+
    (code?'<pre class="code code-compact">'+esc(code)+'</pre>':'')+
    '<div class="week5-options">'+choices+'</div>'+
    '<div class="beat week5-answer"><b>ANSWER '+letters[key]+'</b><p>'+esc(why)+'</p></div>';
  s.push(slide('Q'+String(j+1).padStart(2,'0')+' — '+esc(topic),html,
   'Require students to choose and justify an option before any reveal. A single click shows the correct choice and the causal explanation. Log missed rule types for spaced retrieval; do not lecture between every MCQ.'));
 });
 return s.join('');
}

function buildPractice(l){
 const cover=l.covers||[],s=[];
 s.push('<section class="slide active"><div class="slidecontent"><p class="lesson-meta">Week '+l.week+' · Practice</p><h1>'+esc(l.title)+'</h1><p class="big muted">'+esc(l.subtitle||'')+'</p>'+note('This is diagnostic practice. Record repeated hesitation instead of turning every miss into a lecture.')+'</div></section>');
 s.push(slide('Retrieval — no notes',cards(cover.map(x=>'Explain the key idea from: '+x)),'Ask for examples and reasoning.'));
 s.push(slide('Trace','<p class="q">Choose one recent code example. Predict every important variable value or output before running it.</p>','Have {{student}} use a trace table.'));
 s.push(slide('Debug','<p class="q">Introduce one bug on purpose. Diagnose it from evidence.</p><div class="beat conclusion"><p>Expected → Actual → Clue → Cause → Smallest fix</p></div>','Name the error category before fixing it.'));
 s.push(slide('Write','<p class="q">Rebuild one small solution from a specification without looking at the old code.</p>','Say the algorithm in English first.'));
 s.push(slide('Error log','<p class="big">For every miss: what was tested, what did I think, why was it wrong, and what mental model fixes it?</p>','One good error-log entry is more valuable than ten rushed questions.'));
 s.push(slide('Resources',resources(l.resources),'Use resources after the attempt.'));
 s.push(slide('Exit check',cards(['What was strongest today?','What mistake repeated?','What should the next lesson retrieve first?']),'Record one specific weak point.'));
 return s.join('');
}

if(!L){
 deck.innerHTML='<section class="slide active"><div class="slidecontent"><h1>Lesson not found</h1><p><a href="index.html">Return to course</a></p></div></section>';
}else{
 document.title=L.title+' • AP CSA Foundations';
 if(L.id==='f1') deck.innerHTML=buildWhatIsComputer(L);
 else if(L.id==='f2') deck.innerHTML=buildFilesEnvironment(L);
 else if(L.id==='f3') deck.innerHTML=buildSourceExecution(L);
 else if(L.id==='p-foundation-1') deck.innerHTML=buildEarlierPracticeBank(L);
 else if(L.id==='f4') deck.innerHTML=buildPythonOnRamp(L);
 else if(L.id==='f5') deck.innerHTML=buildInputDebugging(L);
 else if(L.id==='f6') deck.innerHTML=buildPythonChallenge(L);
 else if(L.id==='p-foundation-2') deck.innerHTML=buildEarlierPracticeBank(L);
 else if(L.id==='u1-1') deck.innerHTML=buildTopic11(L);
 else if(L.id==='u1-2') deck.innerHTML=buildTopic12(L);
 else if(L.id==='u1-3') deck.innerHTML=buildTopic13(L);
 else if(L.id==='u1-4') deck.innerHTML=buildTopic14(L);
 else if(L.id==='u1-5') deck.innerHTML=buildTopic15(L);
 else if(L.id==='u1-6') deck.innerHTML=buildTopic16(L);
 else if(L.id==='u1-7') deck.innerHTML=buildTopic17(L);
 else if(L.id==='u1-8') deck.innerHTML=buildTopic18(L);
 else if(L.id==='u1-9') deck.innerHTML=buildTopic19(L);
 else if(L.id==='u1-10') deck.innerHTML=buildTopic110(L);
 else if(L.id==='u1-11') deck.innerHTML=buildTopic111(L);
 else if(L.id==='u1-12') deck.innerHTML=buildTopic112(L);
 else if(L.id==='p-1-10-1-12') deck.innerHTML=buildWeek6Practice(L);
 else if(L.id==='u1-13') deck.innerHTML=buildTopic113(L);
 else if(L.id==='u1-14') deck.innerHTML=buildTopic114(L);
 else if(L.id==='u1-15') deck.innerHTML=buildTopic115(L);
 else if(L.id==='p-1-13-1-15') deck.innerHTML=buildWeek7Practice(L);
 else if(L.id==='u2-1') deck.innerHTML=buildTopic21(L);
 else if(L.id==='u2-2') deck.innerHTML=buildTopic22(L);
 else if(L.id==='u2-3') deck.innerHTML=buildTopic23(L);
 else if(L.id==='p-2-1-2-3') deck.innerHTML=buildWeek8Practice(L);
 else if(L.id==='u2-4') deck.innerHTML=buildTopic24(L);
 else if(L.id==='u2-5') deck.innerHTML=buildTopic25(L);
 else if(L.id==='u2-6') deck.innerHTML=buildTopic26(L);
 else if(L.id==='p-2-4-2-6') deck.innerHTML=buildWeek9Practice(L);
 else if(L.id==='u2-7') deck.innerHTML=buildTopic27(L);
 else if(L.id==='u2-8') deck.innerHTML=buildTopic28(L);
 else if(L.id==='u2-9') deck.innerHTML=buildTopic29(L);
 else if(L.id==='p-10') deck.innerHTML=buildWeek10Practice(L);
 else if(L.id==='u2-10') deck.innerHTML=buildTopic210(L);
 else if(L.id==='u2-11') deck.innerHTML=buildTopic211(L);
 else if(L.id==='u2-12') deck.innerHTML=buildTopic212(L);
 else if(L.id==='p-11') deck.innerHTML=buildWeek11Practice(L);
 else if(L.id==='p-1-7-1-9') deck.innerHTML=buildWeek5Practice(L);
 else if(L.id==='p-1-1-1-3') deck.innerHTML=buildEarlierPracticeBank(L);
 else if(L.id==='p-1-4-1-6') deck.innerHTML=buildEarlierPracticeBank(L);
 else deck.innerHTML=L.kind==='practice'?buildPractice(L):buildLesson(L);
}

deck.innerHTML=deck.innerHTML.replaceAll('{{student}}',esc(studentName()));
const slides=[...document.querySelectorAll('.slide')];
const panel=document.querySelector('#teacherPanel');
const teacherText=document.querySelector('#teacherText');

function currentSlide(){return slides[i];}
function hiddenBeats(slide=currentSlide()){return [...slide.querySelectorAll('.beat:not(.revealed)')];}
function revealedBeats(slide=currentSlide()){return [...slide.querySelectorAll('.beat.revealed')];}
function updateTeacher(){
 const t=currentSlide()?.querySelector('.teacher')?.textContent?.trim()||'No teacher note for this scene.';
 teacherText.textContent=t;
}

function markRevealHistory(){
 const shown=revealedBeats();
 shown.forEach((el,idx)=>el.classList.toggle('past-beat',idx<shown.length-1));
}

function fitCurrentSlide(){
 const slide=currentSlide();
 const content=slide?.querySelector('.slidecontent');
 if(!slide||!content)return;

 // Start large. Only compact when the current reveal state actually needs it.
 slide.classList.remove('fit-compact','fit-dense');
 content.style.zoom='1';

 requestAnimationFrame(()=>{
   const style=getComputedStyle(slide);
   const availableH=slide.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
   const availableW=slide.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);

   const over=()=>content.scrollHeight>availableH*0.985 || content.scrollWidth>availableW*0.995;

   if(over()) slide.classList.add('fit-compact');

   requestAnimationFrame(()=>{
     if(over()) slide.classList.add('fit-dense');

     requestAnimationFrame(()=>{
       const h=content.scrollHeight;
       const w=content.scrollWidth;
       let scale=Math.min(1,availableH/Math.max(h,1),availableW/Math.max(w,1));

       // Keep text readable on a TV; dense spacing usually prevents needing
       // more than this. Still allow enough reduction to avoid scrolling.
       scale=Math.max(0.68,Math.min(1,scale));
       content.style.zoom=String(scale);
     });
   });
 });
}

function render(){
 slides.forEach((s,j)=>s.classList.toggle('active',j===i));
 const hidden=hiddenBeats();
 const revealed=revealedBeats();
 markRevealHistory();
 document.querySelector('#counter').textContent='Scene '+(i+1)+' / '+slides.length+(hidden.length?' · '+revealed.length+'/'+(hidden.length+revealed.length)+' reveals':'');
 document.querySelector('#nextBtn').textContent=hidden.length?'Reveal →':'Next →';
 updateTeacher();
 fitCurrentSlide();
}
function next(){
 const hidden=hiddenBeats();
 if(hidden.length){
   const first=hidden[0];
   const group=first.dataset.revealGroup;
   if(group) hidden.filter(x=>x.dataset.revealGroup===group).forEach(x=>x.classList.add('revealed'));
   else first.classList.add('revealed');
   render();return;
 }
 if(i<slides.length-1){i++;render();}
}
function prev(){
 const shown=revealedBeats();
 if(shown.length){
   const last=shown[shown.length-1];
   const group=last.dataset.revealGroup;
   if(group) shown.filter(x=>x.dataset.revealGroup===group).forEach(x=>x.classList.remove('revealed'));
   else last.classList.remove('revealed');
   render();return;
 }
 if(i>0){i--;render();}
}
function toggleTeacher(){panel.hidden=!panel.hidden;updateTeacher();}
function toggleFullscreen(){if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();}

document.querySelector('#completeBtn').onclick=toggleComplete;
updateCompleteButton();
document.querySelector('#nextBtn').onclick=next;
document.querySelector('#backBtn').onclick=prev;
document.querySelector('#notesBtn').onclick=toggleTeacher;
document.querySelector('#fullBtn').onclick=toggleFullscreen;
document.addEventListener('keydown',e=>{
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next();}
 if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();prev();}
 if(e.key.toLowerCase()==='t'||e.key.toLowerCase()==='n')toggleTeacher();
 if(e.key.toLowerCase()==='f')toggleFullscreen();
});
window.addEventListener('resize',fitCurrentSlide);
document.addEventListener('fullscreenchange',()=>requestAnimationFrame(fitCurrentSlide));
if(document.fonts?.ready) document.fonts.ready.then(fitCurrentSlide);
render();