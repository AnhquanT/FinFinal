import test from'node:test';import assert from'node:assert/strict';import vm from'node:vm';import fs from'node:fs';import{webcrypto}from'node:crypto';
const source=fs.readFileSync(new URL('./combined.js',import.meta.url),'utf8');
function harness(initial=[]){const nodes=new Map(),handlers={},storage=new Map(initial);const node=k=>{if(!nodes.has(k))nodes.set(k,{innerHTML:'',textContent:'',value:'',hidden:k==='#reference'||k==='#reference-shade',open:false,querySelector:k=>node(k),classList:{add(){},remove(){},toggle(){}},addEventListener(t,f){handlers[k+':'+t]=f;},showModal(){this.open=true;},close(){this.open=false;},focus(){},select(){},click(){},remove(){},setAttribute(){},scrollIntoView(){}});return nodes.get(k);};const doc={querySelector:node,querySelectorAll:()=>[],getElementById:node,documentElement:{dataset:{}},body:{classList:{add(){},remove(){}},append(){}},addEventListener:(t,f,c)=>{handlers[t+(c?':capture':'')]=f;},createElement:()=>node('created')};const context={console,structuredClone,URL,URLSearchParams,Intl,Uint32Array,crypto:webcrypto,document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},sessionStorage:{getItem:()=>null,setItem:()=>{}},location:{href:'https://exam.example/',origin:'https://exam.example',pathname:'/',protocol:'https:',search:''},history:{replaceState(){}},matchMedia:()=>({matches:false}),navigator:{clipboard:{writeText:async()=>{}}},window:{scrollTo(){},addEventListener(){},print(){}},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,Blob,Date};context.globalThis=context;vm.createContext(context);vm.runInContext(source+'\nglobalThis.qa={makeExam,completeAnswer:undefined,startAttempt,renderHome,renderExam,renderReport,response,current,gradeQuestion,check,hint,complete,persist,examParams,validAttempt,get active(){return active},get db(){return db},get screen(){return screen},get profiles(){return learnProfiles}};',context);return{context,qa:context.qa,node,handlers,storage,click:async(action,data={})=>handlers.click({target:{closest:()=>({dataset:{action,...data},disabled:false})}})};}
test('portable app opens the mode menu and full-exam controls are on Practice',async()=>{const h=harness();assert.match(h.node('#app').innerHTML,/Open Learn/);assert.match(h.node('#app').innerHTML,/Open Practice/);assert.doesNotMatch(h.node('#app').innerHTML,/Generate a fresh exam/);await h.click('open-practice');assert.equal(h.qa.screen,'practice');assert.match(h.node('#app').innerHTML,/45/);assert.match(h.node('#app').innerHTML,/Generate a fresh exam/);assert.match(h.node('#app').innerHTML,/107-page final review/);});
test('practice UI enters a full exam, tracks a response, hints, flags, and feedback',async()=>{const h=harness();await h.click('start');assert.equal(h.qa.active.exam.questions.length,45);assert.match(h.node('#floating').innerHTML,/Check answer/);const q=h.qa.current();h.qa.response(q).answers.choice=q.options.find(x=>x.correct).id;h.qa.check();assert.match(h.node('#app').innerHTML,/Correct\. Nice work/);assert.equal(h.qa.response(q).first.score,5);h.qa.hint();assert.match(h.node('#app').innerHTML,/Hint for this question/);await h.click('flag');assert.equal(h.qa.response(q).flag,true);});
test('written question UI leaves unknown unmarked and supports an exact expression check',async()=>{const h=harness();h.qa.startAttempt(h.qa.makeExam('UI'),'practice');await h.click('jump',{index:'30'});const q=h.qa.current(),a=h.qa.response(q);for(const f of q.fields)a.answers[f.id]=f.kind==='blank'?'':f.display;h.qa.check();assert.match(h.node('#app').innerHTML,/Correct\. Nice work/);assert.equal(h.qa.response(q).first.score,10);assert.match(h.node('#app').innerHTML,/Leave only the unknown cell blank/);});
test('finish builds an extensive report with questions, options, source pages, and exact-set retry',()=>{const h=harness();h.qa.startAttempt(h.qa.makeExam('REPORT'),'practice');h.qa.complete();const out=h.node('#app').innerHTML;for(const s of['Your next study priorities','Every topic at a glance','All questions & answers','Retry exact set','Correct answer','Review PDF pp.'])assert.ok(out.includes(s),s);assert.ok(h.qa.active.finished);assert.ok(h.qa.validAttempt(h.qa.active));});
test('exact retry clears responses but preserves full question snapshots',async()=>{const h=harness();h.qa.startAttempt(h.qa.makeExam('RETRY'),'practice');const before=JSON.stringify(h.qa.active.exam.questions);h.qa.complete();await h.click('retry');assert.equal(JSON.stringify(h.qa.active.exam.questions),before);assert.equal(h.qa.active.finished,false);assert.equal(Object.values(h.qa.active.responses).filter(a=>Object.keys(a.answers).length).length,0);});
test('timed mode disables hint and check buttons until submission',()=>{const h=harness();h.qa.startAttempt(h.qa.makeExam('TIMED'),'exam');assert.match(h.node('#app').innerHTML,/disabled title="Hints are available in practice mode"/);assert.match(h.node('#floating').innerHTML,/disabled title="Submit the exam/);});
test('cheat-sheet drawer includes both sides of the provided reference',async()=>{const h=harness();await h.click('cheat');assert.equal(h.node('#reference').hidden,false);for(const s of['Quick ratio','Free cash flow','Stand-alone risk','CAPM','Dividend discount model','WACC','NPV and IRR'])assert.ok(h.node('#reference').innerHTML.includes(s),s);await h.click('close-cheat');assert.equal(h.node('#reference').hidden,true);});
test('source questions and user input are escaped in the rendered report',()=>{const h=harness();const e=h.qa.makeExam('ESCAPE');e.questions[0].stem='<img src=x onerror=alert(1)>';h.qa.startAttempt(e,'practice');h.qa.complete();assert.ok(h.node('#app').innerHTML.includes('&lt;img'));assert.ok(!h.node('#app').innerHTML.includes('<img src=x'));});
test('Quick Study starts 5 questions, numbers them locally, and builds a complete short-set report',async()=>{const h=harness();await h.click('open-practice');assert.match(h.node('#app').innerHTML,/Start 5 questions/);await h.click('quick-start');const e=h.qa.active.exam;assert.equal(e.kind,'quick');assert.equal(e.questions.length,5);assert.equal(h.qa.active.mode,'practice');assert.match(e.seed,/^QS5-[A-Z0-9]{4}-[A-Z0-9]{4}-ALL-C[1-5]$/);assert.match(h.node('#app').innerHTML,/Question 1 of 5/);assert.ok(h.node('#app').innerHTML.includes('id="question-title">1.'));h.qa.complete();assert.match(h.node('#app').innerHTML,/have not been assessed/);assert.equal((h.node('#app').innerHTML.match(/class="review-question"/g)||[]).length,5);const before=JSON.stringify(e);await h.click('retry');assert.equal(JSON.stringify(h.qa.active.exam),before);assert.equal(h.qa.active.position,0);assert.ok(h.qa.validAttempt(h.qa.active));});
test('Quick Study codes reopen the same set independently of the full-exam mode setting',async()=>{const h=harness();await h.click('mode',{mode:'exam'});h.node('#seed-input').value='qs-ab12-cd34';await h.click('seed-start');assert.equal(h.qa.active.exam.kind,'quick');assert.equal(h.qa.active.mode,'practice');assert.equal(h.qa.active.deadline,null);assert.equal(h.qa.active.exam.questions.length,10);assert.equal(h.qa.examParams(h.qa.active.exam).get('m'),'quick');});
test('confidence is empty without an answer and a selected confidence can be cleared',async()=>{const h=harness();await h.click('start');const q=h.qa.current(),a=h.qa.response(q);assert.equal(a.confidence,'');assert.match(h.node('#app').innerHTML,/disabled title="Enter an answer first"/);await h.click('confidence',{value:'Confident'});assert.equal(a.confidence,'');a.answers.choice=q.options[0].id;await h.click('confidence',{value:'Confident'});assert.equal(a.confidence,'Confident');assert.match(h.node('#app').innerHTML,/aria-pressed="true" class="active"/);await h.click('confidence',{value:'Confident'});assert.equal(a.confidence,'');});
test('navigator control visibly hides and shows questions; home and finish are easy to reach',async()=>{const h=harness();await h.click('start');assert.match(h.node('#app').innerHTML,/nav-is-open/);assert.match(h.node('#app').innerHTML,/class="nav-home wide"/);assert.match(h.node('#app').innerHTML,/class="footer-finish" data-action="finish"/);await h.click('nav-toggle');assert.match(h.node('#app').innerHTML,/nav-is-closed/);assert.match(h.node('#app').innerHTML,/aria-label="Exam questions" hidden/);await h.click('nav-toggle');assert.match(h.node('#app').innerHTML,/aria-expanded="true"/);await h.click('flag');assert.equal(h.qa.response(h.qa.current()).flag,true);assert.match(h.node('#app').innerHTML,/aria-label="Unflag this question"/);await h.click('home');assert.equal(h.qa.screen,'home');});

test('Quick Study mix works in every supported module; all-MCQ modules stay disabled',async()=>{
 const h=harness(),withSetups=new Set(['','m3','m4','m5','m7','m10','m11']);
 const select=value=>h.handlers.change({target:{id:'practice-module',value}});
 const slider=(event,value)=>h.handlers[event]({target:{id:'quick-mcq',value:String(value)}});
 const markup=()=>h.node('#app').innerHTML;
 const range=()=>markup().match(/<input id="quick-mcq"[^>]*>/)?.[0]||'';
 await h.click('open-practice');
 for(const scope of ['',...Array.from({length:14},(_,i)=>'m'+(i+1))]){
  select(scope);
  if(withSetups.has(scope)){
   assert.doesNotMatch(range(),/ disabled/);
   for(let n=1;n<=5;n++){
    if(n===1)await h.click('quick-mix-count',{value:String(n)});
    else slider(n%2?'change':'input',n);
    assert.equal(h.node('#quick-mix-value').textContent,n+' / 5');
    assert.match(h.node('#quick-mix-summary').textContent,new RegExp(n+' multiple choice'));
    await h.click('quick-start');
    const e=h.qa.active.exam;
    assert.equal(e.questions.length,5);
    assert.equal(e.questions.filter(q=>q.type==='mcq').length,n);
    assert.ok(e.questions.every(q=>!scope||q.topic===scope));
    await h.click('open-practice');
   }
   await h.click('quick-mix-count',{value:'2'});
  }else{
   assert.match(range(),/value="5" disabled/);
   assert.match(markup(),/No written setups in this module/);
   assert.equal((markup().match(/data-action="quick-mix-count"[^>]* disabled/g)||[]).length,5);
   // A disabled control must not overwrite the saved mix for other modules.
   slider('input',1);
   await h.click('quick-mix-count',{value:'1'});
   await h.click('quick-start');
   assert.equal(h.qa.active.exam.questions.length,5);
   assert.ok(h.qa.active.exam.questions.every(q=>q.type==='mcq'&&q.topic===scope));
   await h.click('open-practice');
  }
 }
 select('m5');assert.match(range(),/value="2" aria-/);
});

test('first launch offers an empty animal picker and only unused animals can create profiles',async()=>{
 const h=harness();
 assert.match(h.node('#modal').innerHTML,/Who’s studying/);
 assert.doesNotMatch(h.node('#modal').innerHTML,/aria-label="Monkey profile"/);
 await h.click('profile-create');
 assert.equal((h.node('#modal').innerHTML.match(/data-action="profile-create-choice"/g)||[]).length,26);
 await h.click('profile-create-choice',{profile:'B'});
 assert.equal(h.qa.profiles.active,'B');
 assert.match(h.node('#app').innerHTML,/current profile Cat/);
 await h.click('study-profiles');
 await h.click('profile-create');
 assert.match(h.node('#modal').innerHTML,/data-profile="B" disabled/);
 await h.click('profile-create-choice',{profile:'B'});
 assert.equal(Object.keys(h.qa.profiles.profiles).length,1);
});
test('existing letter A is Monkey, and deleting a profile requires confirmation',async()=>{
 const h=harness([['exam-studio.learn-profiles.v1',JSON.stringify({active:'A',profiles:{A:{reviewed:['term-1']}}})]]);
 assert.match(h.node('#modal').innerHTML,/Monkey profile/);
 await h.click('profile-select',{profile:'A'});
 assert.deepEqual(Array.from(h.qa.profiles.profiles.A.reviewed),['term-1']);
 await h.click('study-profiles');
 await h.click('profile-manage',{manage:'true'});
 await h.click('profile-delete',{profile:'A'});
 assert.match(h.node('#modal').innerHTML,/Delete Monkey profile/);
 assert.ok(h.qa.profiles.profiles.A);
 await h.click('confirm');
 assert.equal(Object.keys(h.qa.profiles.profiles).length,0);
 assert.match(h.node('#modal').innerHTML,/Who’s studying/);
});

test('official final is separate, immutable, and includes all exam source tables',async()=>{
 const h=harness();await h.click('open-practice');assert.match(h.node('#app').innerHTML,/Official practice final/);
 await h.click('official-start');assert.equal(h.qa.active.exam.kind,'official');assert.equal(h.qa.active.exam.questions.length,45);
 assert.equal(h.qa.active.exam.questions.reduce((n,q)=>n+q.points,0),300);
 assert.doesNotMatch(h.node('#app').innerHTML,/data-action="replace"/);
 await h.click('jump',{index:'23'});assert.match(h.node('#app').innerHTML,/Project A cash flow/);assert.match(h.node('#app').innerHTML,/3,750/);
 await h.click('jump',{index:'40'});assert.match(h.node('#app').innerHTML,/Joe’s Pizza/);assert.match(h.node('#app').innerHTML,/22,800/);assert.match(h.node('#app').innerHTML,/17,700/);
 const original=JSON.stringify(h.qa.active.exam.questions);h.qa.complete();
 assert.ok(h.qa.validAttempt(h.qa.active));assert.match(h.node('#app').innerHTML,/Official practice final/);
 await h.click('retry');assert.equal(JSON.stringify(h.qa.active.exam.questions),original);
});
test('formula blocks append, undo, clear, grade and explain inline in official practice',async()=>{
 const h=harness();await h.click('official-start');await h.click('jump',{index:'34'});
 await h.click('setup-format',{format:'blocks'});assert.match(h.node('#app').innerHTML,/Formula blocks/);
 await h.click('block-focus',{setupId:'N'});assert.match(h.node('#app').innerHTML,/Tap or drag blocks/);
 for(const token of ['10','*','2'])await h.click('block-add',{setupId:'N',token});
 const entry=h.qa.response(h.qa.current());assert.equal(entry.answers.N,'10 * 2');
 await h.click('block-undo',{setupId:'N'});assert.equal(entry.answers.N,'10 *');
 await h.click('block-add',{setupId:'N',token:'2'});await h.click('formula-guide',{setupId:'N'});
 assert.match(h.node('#app').innerHTML,/Correct setup/);assert.match(h.node('#app').innerHTML,/twice per year/);assert.equal(entry.revealed,true);
 assert.equal(h.qa.gradeQuestion(h.qa.current(),entry.answers).fields.find(f=>f.id==='N').correct,true);
 await h.click('block-clear',{setupId:'N'});assert.equal(entry.answers.N,'');
 await h.click('setup-format',{format:'typed'});assert.match(h.node('#app').innerHTML,/data-field="N"/);
 await h.click('official-timed');await h.click('jump',{index:'34'});assert.doesNotMatch(h.node('#app').innerHTML,/data-action="formula-guide"/);
});

test('official practice sections launch, number written questions separately, and replay exact sets',async()=>{
 const h=harness();await h.click('open-practice');const markup=h.node('#app').innerHTML;
 assert.match(markup,/data-part="mcq"/);assert.match(markup,/data-part="written"/);
 await h.click('official-part',{part:'mcq'});assert.equal(h.qa.active.exam.questions.length,30);
 assert.match(h.node('#app').innerHTML,/Official final · Multiple choice/);
 h.qa.complete();await h.click('retry');assert.equal(h.qa.active.exam.questions.length,30);
 await h.click('open-practice');await h.click('official-part',{part:'written'});
 assert.equal(h.qa.active.exam.questions.length,15);assert.equal(h.qa.current().index,30);
 assert.match(h.node('#app').innerHTML,/Official final · Written setups/);
 assert.match(h.node('#app').innerHTML,/id="question-title">1\./);
 const snapshot=JSON.stringify(h.qa.active.exam.questions);h.qa.complete();await h.click('retry');
 assert.equal(JSON.stringify(h.qa.active.exam.questions),snapshot);
});

test('floating controls keep previous and next above check while hint and finish remain in page footer',async()=>{
 const h=harness();await h.click('official-part',{part:'written'});
 const dock=()=>h.node('#floating').innerHTML,body=()=>h.node('#app').innerHTML;
 assert.match(dock(),/data-action="previous" class="dock-previous" disabled/);
 assert.match(dock(),/data-action="next" class="dock-next"/);
 assert.ok(dock().indexOf('data-action="check"')>dock().indexOf('data-action="next"'));
 assert.doesNotMatch(dock(),/data-action="(?:hint|finish)"/);
 assert.match(body(),/class="question-foot"><button data-action="hint"/);
 assert.match(body(),/class="footer-finish" data-action="finish"/);
 await h.click('next');assert.equal(h.qa.active.position,1);assert.doesNotMatch(dock(),/class="dock-previous" disabled/);
 await h.click('previous');assert.equal(h.qa.active.position,0);
 await h.click('jump',{index:'14'});assert.match(dock(),/data-action="next" class="dock-next" disabled/);
 assert.match(body(),/data-action="finish"/);
});
