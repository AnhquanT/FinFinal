import {makeOfficialExam,makeOfficialSection,officialSectionName} from './official.js';
import {formulaFacts,formulaTokens,formulaTokenColor,formulaPalette,formulaRule,formulaClue} from './formula-blocks.js';
import {COURSE,TOPICS,BANK} from './bank.js';
import {backupToState,mergeStates} from './cloud-merge.js?v=sync1';
import {ANIMALS,animalName,animalGlyph,animalAvatar} from './animals.js?v=1';
import {makeExam,makeQuickExam,newQuickSeed,newSeed,examParams,examFromParams,newConfiguredQuickSeed,quickSetupSlots,practiceModuleCounts} from './finance.js?v=3-official';
import {cleanPracticeProgress,practiceEntry,reconcilePracticeAttempts,mergePracticeProgress,practiceSummary} from './practice-progress.js?v=3-official';
import {prismMarkup,initLanding} from './prism.js?v=2';
import {asSetupQuestion,setupExam} from './setup.js?v=2-fixes';
import {gradeQuestion,summarize,fmt,pct} from './engine.js';
import {CHEAT} from './cheat.js';
import {TERMS,matchesTerm,linkCourseTerms} from './terms.js?v=3-official';
import {questionHints,studyStem,setupValue,setupReason,setupConclusion,fieldOperationClue} from './question-coaching.js?v=3-official';
import {setupChoiceLists} from './setup-choices.js?v=2-choices';
import {guidedPrompt,studyExample} from './bottom-up.js?v=2-guided';
import {termExample} from './term-examples.js?v=2-menu';
import {LEARN_PROFILES_KEY,MATCH_SIZE,LEARN_TABS,profileLetter,readLearnProfiles,restoreDeckOrder,mixLearnItems,createMatchRound,restoreMatchRound,chooseMatch,revealMatchHint,restoreModuleRuns,recordModuleTerm,restartModulePasses,modulePassCount,numberedMatchPick,clearMatchPick} from './learn-progress.js?v=2-complete';

// The hosted version supplies cloud-backed storage. Portable / static copies
// keep the existing browser-local behavior.
const cloudSync=globalThis.examStudioSync;
const studyStorage=cloudSync?.storage??localStorage;
const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${({book:'<path d="M4 4h12a4 4 0 0 1 4 4v13H7a3 3 0 0 1-3-3V4Z"/><path d="M4 17h16M9 8h6M9 12h4"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',hint:'<path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-1 .7-1.5 1.5-1.5 3.5h-4c0-2-.5-2.8-1.5-3.5Z"/>',check:'<path d="m5 12 4 4L19 6"/>',flag:'<path d="M5 21V3h13l-3 5 3 5H5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',share:'<path d="M12 16V3m-4 4 4-4 4 4M5 12v8h14v-8"/>',home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'})[name]||''}</svg>`;
const LEGACY_STORAGE='exam-studio.bus170.v1',LEGACY_PREFS='exam-studio.practice-preferences.v1';
const PROFILE_STORAGE='exam-studio.practice-profile.v1:',LEGACY_MIGRATED='exam-studio.practice-migrated.v1';
let learnProfiles;
function hasExistingProfiles(){
 try{
  const registry=JSON.parse(studyStorage.getItem(LEARN_PROFILES_KEY)||'null');
  if(registry&&Object.keys(registry.profiles||{}).length)return true;
  for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){
   const saved=JSON.parse(studyStorage.getItem(PROFILE_STORAGE+letter)||'null');
   if(saved?.attempts?.length||Object.keys(saved?.practiceProgress||{}).length)return true;
  }
  if(JSON.parse(studyStorage.getItem(LEGACY_STORAGE)||'null')?.attempts?.length)return true;
 }catch{}
 return false;
}
let profileChosen=hasExistingProfiles(),profileLaunchRequired=false,profilePickerMode='select';
const profileSessionKey='exam-studio.profile-picked:'+(cloudSync?.accountKey||'local');
function rememberProfileChoice(){
 profileLaunchRequired=false;profileChosen=true;
 try{sessionStorage.setItem(profileSessionKey,'yes');}catch{}
 $('#modal')?.classList.remove('profile-picker-required');
}
try { learnProfiles=readLearnProfiles(studyStorage); } catch { learnProfiles={active:'A',profiles:{A:{}}}; }
if(!profileChosen)learnProfiles={active:'A',profiles:{}};
const profilePracticeCache=new Map();
let db,active=null,screen='home',homeMode='practice',shared=null,saveTimer,toastTimer,modalConfirm=null,storageWarned=false,navOpen=null;
let practiceModule='',quickMCQPreference=3,practiceClock=null,lastPracticeSave=0;
function saveProfileRegistry(){
 try{studyStorage.setItem(LEARN_PROFILES_KEY,JSON.stringify(learnProfiles));return true;}catch{return false;}
}
function loadPracticeProfile(letter){
 let data=profilePracticeCache.get(letter);
 if(!data){
  let x={},prefs={};
  try{
   const raw=studyStorage.getItem(PROFILE_STORAGE+letter);
   if(raw)x=JSON.parse(raw)||{};
   else if(letter==='A'&&!studyStorage.getItem(LEGACY_MIGRATED)){
    x=JSON.parse(studyStorage.getItem(LEGACY_STORAGE)||'{}')||{};
    prefs=JSON.parse(studyStorage.getItem(LEGACY_PREFS)||'{}')||{};
   }
  }catch{}
  data={attempts:Array.isArray(x.attempts)?x.attempts.filter(validAttempt):[],activeId:x.activeId??null,
   practiceProgress:cleanPracticeProgress(x.practiceProgress),preferences:x.preferences||prefs};
  for(const attempt of data.attempts)attempt.exam=setupExam(attempt.exam);
  reconcilePracticeAttempts(data.practiceProgress,data.attempts);
  profilePracticeCache.set(letter,data);
  try{studyStorage.setItem(PROFILE_STORAGE+letter,JSON.stringify(data));if(letter==='A')studyStorage.setItem(LEGACY_MIGRATED,'yes');}catch{}
 }
 db=data;active=db.attempts.find(a=>a.id===db.activeId)||null;
 practiceModule=Object.hasOwn(TOPICS,db.preferences?.module)?db.preferences.module:'';
 quickMCQPreference=Number.isInteger(db.preferences?.mcq)&&db.preferences.mcq>=1&&db.preferences.mcq<=5?db.preferences.mcq:3;
 homeMode='practice';practiceClock=null;lastPracticeSave=0;
}
function storePracticeProfile(){
 profilePracticeCache.set(learnProfiles.active,db);
 try{studyStorage.setItem(PROFILE_STORAGE+learnProfiles.active,JSON.stringify(db));return true;}catch{return false;}
}
function savePracticePreferences(){
 db.preferences={module:practiceModule,mcq:quickMCQPreference};
 if(!storePracticeProfile()&&!storageWarned){storageWarned=true;toast('Profile storage is full or unavailable. Export your progress to keep it.');}
}
// Existing global Practice attempts are migrated to A, regardless of which Learn profile was last open.
try{if(studyStorage.getItem(LEGACY_STORAGE)&&!studyStorage.getItem(LEGACY_MIGRATED)){
 if(!Object.hasOwn(learnProfiles.profiles,'A'))learnProfiles.profiles.A={};
 loadPracticeProfile('A');saveProfileRegistry();
}}catch{}
loadPracticeProfile(learnProfiles.active);
if(cloudSync?.signedIn&&profileChosen)saveProfileRegistry();
function trackPracticeTime(now=Date.now()){
 if(practiceClock)practiceClock.entry.ms+=Math.min(5000,Math.max(0,now-practiceClock.at));
 const q=screen==='exam'&&active&&!active.finished&&document.visibilityState!=='hidden'?current():null;
 practiceClock=q?{entry:practiceEntry(db.practiceProgress,active,q),at:now}:null;
}
function canMixQuickQuestions(){return quickSetupSlots(practiceModule).length>0;}
function quickCount(){return canMixQuickQuestions()?quickMCQPreference:5;}
function quickMixDescription(){
 const count=quickCount();
 return count+' multiple choice · '+(5-count)+' written setup'+(5-count===1?'':'s')+
  (canMixQuickQuestions()?'':' · No written setups in this module.');
}
function setQuickMix(value){
 if(!canMixQuickQuestions())return;
 const count=Number(value);
 if(!Number.isInteger(count)||count<1||count>5)return;
 if(quickMCQPreference!==count){quickMCQPreference=count;savePracticePreferences();}
 updateQuickMix();
}
function freshModuleExam(){
 const ex=makeExam(newSeed());
 if(practiceModule){ex.questions=ex.questions.filter(q=>q.topic===practiceModule);ex.only=ex.questions.map(q=>q.index);ex.title=TOPICS[practiceModule].title+' practice';}
 return ex;
}
function formatPracticeTime(ms){
 const seconds=Math.floor(ms/1000);if(seconds<60)return seconds+'s';
 const minutes=Math.floor(seconds/60),hours=Math.floor(minutes/60);
 return hours?hours+'h '+(minutes%60)+'m':minutes+'m';
}
function practiceScopePanel(){
 const info=practiceSummary(db.practiceProgress,practiceModule);
 const label=practiceModule?TOPICS[practiceModule].title:'All modules';
 const mastery=info.mastery===null?'Not assessed':info.mastery+'%';
 return '<section class="card glass-card practice-scope" aria-labelledby="practice-scope-title"><div class="practice-scope-select"><div class="eyebrow">Practice scope</div><h2 id="practice-scope-title">Choose a module</h2>'+
  '<label for="practice-module" class="visually-hidden">Practice module</label><select id="practice-module" class="reference-jump">'+
  '<option value=""'+(!practiceModule?' selected':'')+'>All modules</option>'+Object.entries(TOPICS).map(([id,t])=>'<option value="'+E(id)+'"'+(practiceModule===id?' selected':'')+'>'+t.module+'. '+E(t.title)+(quickSetupSlots(id).length?'':' · MCQ only')+'</option>').join('')+
  '</select><p class="smalltext muted">Applies to new practice sets; shared and saved sets stay unchanged.</p></div>'+
  '<div class="practice-progress-metrics" aria-label="'+E(label)+' progress"><div class="practice-progress-item"><div class="practice-progress-label"><span>Mastery</span><strong>'+mastery+'</strong></div><div class="practice-meter" role="progressbar" aria-label="Unassisted first-check points" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+(info.mastery??0)+'"><span style="width:'+(info.mastery??0)+'%"></span></div><p class="smalltext muted">'+info.graded+' graded question'+(info.graded===1?'':'s')+' · First-check points without help</p></div>'+
  '<div class="practice-progress-item"><div class="practice-progress-label"><span>Time spent</span><strong>'+formatPracticeTime(info.ms)+'</strong></div><div class="practice-meter time-meter" role="progressbar" aria-label="Share of total practice time" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+info.timeShare+'"><span style="width:'+info.timeShare+'%"></span></div><p class="smalltext muted">'+(practiceModule?info.timeShare+'% of all practice time':'Total active practice time')+'</p></div></div>'+
  '<details class="practice-metric-help"><summary>How progress is measured</summary><p>Mastery is the percentage of points earned on first checks or submitted answers, with hints or revealed answers counted as assisted (zero mastery points). Time counts while a question is open in a visible tab. Prior first checks are included; time tracking starts with this update.</p></details></section>';
}
function quickMixMarkup(){
 const count=quickCount(),available=canMixQuickQuestions(),disabled=available?'':' disabled';
 return '<div class="quick-mix'+(available?'':' quick-mix-unavailable')+'"><div class="quick-mix-label"><label for="quick-mcq">Multiple-choice questions</label><output id="quick-mix-value" for="quick-mcq">'+count+' / 5</output></div>'+
 '<input id="quick-mcq" type="range" min="1" max="5" step="1" value="'+count+'"'+disabled+' aria-valuetext="'+E(quickMixDescription())+'" aria-describedby="quick-mix-summary">'+
 '<div class="quick-mix-ticks" role="group" aria-label="Choose multiple-choice count">'+[1,2,3,4,5].map(n=>'<button class="quick-mix-tick" type="button" data-action="quick-mix-count" data-value="'+n+'" aria-label="'+n+' multiple choice out of 5" aria-pressed="'+(count===n)+'"'+disabled+'>'+n+'</button>').join('')+'</div>'+
 '<p class="smalltext muted" id="quick-mix-summary">'+E(quickMixDescription())+'</p></div>';
}
function updateQuickMix(){
 const count=quickCount(),value=$('#quick-mix-value'),summary=$('#quick-mix-summary'),slider=$('#quick-mcq');
 if(value)value.textContent=count+' / 5';
 if(summary)summary.textContent=quickMixDescription();
 if(slider){slider.value=String(count);slider.setAttribute('aria-valuetext',quickMixDescription());}
 document.querySelectorAll('[data-action="quick-mix-count"]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.value)===count)));
}
const SETUP_FORMAT = 'exam-studio.setup-format';
let setupFormat = 'typed';
try { if (['choices','blocks'].includes(studyStorage.getItem(SETUP_FORMAT))) setupFormat = studyStorage.getItem(SETUP_FORMAT); } catch {}
const BOTTOM_UP = 'exam-studio.bottom-up';
let bottomUp = false;
try { bottomUp = studyStorage.getItem(BOTTOM_UP) === 'on'; } catch {}
document.documentElement.dataset.studyLayout = bottomUp ? 'bottom-up' : 'standard';
try{shared=examFromParams(new URLSearchParams(location.search));}catch(err){setTimeout(()=>toast(err.message),100);}
try{document.documentElement.dataset.theme=studyStorage.getItem('exam-studio.theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');}catch{}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3800);}
function persist(now=false){clearTimeout(saveTimer);const run=()=>{trackPracticeTime();if(active){const i=db.attempts.findIndex(a=>a.id===active.id);active.updated=Date.now();if(i>=0)db.attempts[i]=active;else db.attempts.unshift(active);db.activeId=active.id;}reconcilePracticeAttempts(db.practiceProgress,db.attempts);db.attempts.sort((a,b)=>(b.updated||0)-(a.updated||0));if(!storePracticeProfile()&&!storageWarned){storageWarned=true;toast('Profile storage is unavailable or full. Export a backup to keep your sessions.');}};if(now)run();else saveTimer=setTimeout(run,220);}
function setUrl(exam){const url=new URL(location.href);url.search=examParams(exam).toString();url.hash='';history.replaceState({},'',url);}
function link(exam=active?.exam){if(!exam)return location.origin+location.pathname;const url=new URL(location.href);url.search=examParams(exam).toString();url.hash='';return url.href;}
function response(q){return active.responses[q.id]??={answers:{},hints:0,checks:0,confidence:'',flag:false,shown:false,dirty:false};}
function current(){return active?.exam.questions[active.position||0];}
function questionNo(q,exam=active?.exam){return exam?.kind==='quick'?exam.questions.findIndex(x=>x.id===q.id)+1:exam?.kind==='official'&&officialSectionName(exam.questions)==='Written setups'?(q.officialNumber??q.index-29):q.index+1;}
function goHome(){closeCheat(false);screen='home';persist(true);shared=null;const url=new URL(location.href);url.search='';url.hash='';history.replaceState({},'',url);screen='home';renderHome();window.scrollTo(0,0);}
function isNavOpen(){return navOpen??!matchMedia('(max-width:720px)').matches;}
function hasAnswer(q,a){return q.type==='mcq'?q.options.some(o=>o.id===a.answers.choice):q.fields.some(f=>String(a.answers[f.id]??'').trim());}
function syncConfidence(){const q=current(),a=response(q),answered=hasAnswer(q,a);if(!answered)a.confidence='';document.querySelectorAll('[data-action=confidence]').forEach(b=>{const on=a.confidence===b.dataset.value;b.disabled=!answered;b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on);});}
function header(exam=false){
 const cheatOpen = !$('#reference').hidden;
 const cheatButton = `<button class="small" data-action="cheat" aria-label="Cheat sheet" aria-controls="reference" aria-expanded="${cheatOpen}">${icon('book')}<span class="button-text">Cheat sheet</span></button>`;
 const actions = exam
  ? `<span id="timer" class="timer smalltext"></span>${cheatButton}<button class="small" data-action="finish"><span>Finish<span class="wide-label"> & review</span></span></button>`
  : `${screen==='practice'||screen==='report'?`<button class="small" data-action="notebook" aria-label="Mistake notebook">${icon('book')}<span class="button-text">Mistake notebook</span></button>`:''}${cheatButton}`;
 return `<header class="topbar"><button class="brand" data-action="home" aria-label="Exam Studio home"><img src="./icon.svg" alt=""><span>Exam Studio<small>BUS1 170 · FINANCE FINAL</small></span></button><div class="top-actions">${actions}<button class="iconbtn ghost" data-action="theme" aria-label="Toggle light or dark mode" title="Toggle light or dark mode" aria-pressed="${document.documentElement.dataset.theme==='dark'}">${icon('sun')}</button><button class="iconbtn header-profile" data-action="study-profiles" aria-label="Switch profile, current profile ${E(animalName(learnProfiles.active))}" title="${E(animalName(learnProfiles.active))} profile">${animalAvatar(learnProfiles.active)}</button></div></header>`;
}
function date(t){return new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'})+' · '+new Date(t).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});}
function studyPreference(description='Study from concrete examples and build up to the concept.') {
 return '<div class="study-preference"><div><strong id="study-layout-label">Bottom-up learning</strong>' +
  '<p class="smalltext muted" id="study-layout-description">' + E(description) + '</p></div>' +
  '<button type="button" class="small study-switch" role="switch" data-action="toggle-bottom-up" aria-labelledby="study-layout-label" aria-describedby="study-layout-description" aria-checked="' + bottomUp + '">' +
  '<span class="study-switch-track" aria-hidden="true"></span><span data-study-layout-state aria-hidden="true">' + (bottomUp ? 'On' : 'Off') + '</span></button></div>';
}

function sectionHeading(name, description) {
 return '<div class="section-heading"><div><button class="small" data-action="home">' + icon('home') + 'Home</button>' +
  '<h1>' + E(name) + '</h1><p class="muted">' + E(description) + '</p></div>' +
  studyPreference(name === 'Learn' ? 'Recall terms from concrete examples first.' : 'Use a worked example and break each practice question into steps.') + '</div>';
}

function renderHome(){
 screen = 'home';
 $('#floating').innerHTML = '';
 $('#app').innerHTML = header() + `<main id="main" class="wrap start-menu">
  <div class="menu-preference">${studyPreference()}</div>
  <section class="hero hero-prism menu-hero" data-prism>
   <div class="hero-copy"><h1>Ready to study?</h1><p>Choose how you want to prepare for your finance final.</p></div>
   ${prismMarkup()}
  </section>
  <div class="mode-tiles">
   <button class="card glass-card mode-tile" data-action="terms-review">
    <span class="feature-icon">${icon('book')}</span><span class="mode-name">Learn</span>
    <span class="mode-description">Study ${TERMS.length} terms with flashcards, matching, and examples.</span>
    <span class="mode-open">Open Learn <span aria-hidden="true">→</span></span>
   </button>
   <button class="card glass-card mode-tile" data-action="open-practice">
    <span class="feature-icon">${icon('grid')}</span><span class="mode-name">Practice</span>
    <span class="mode-description">Try questions, written setups, and mock exams.</span>
    <span class="mode-open">Open Practice <span aria-hidden="true">→</span></span>
   </button>
  </div>
  ${cloudStatusPanel()}
  ${homeHistory()}
  <div class="menu-footer"><p class="smalltext muted">Based on the 107-page final review.</p><button class="small" data-action="share-home">${icon('share')}Share fresh session</button></div>
 </main>`;
 linkCourseTerms($('#app'));
 initLanding();
}

function openPractice(){
 closeCheat(false);
 persist(true);
 const url = new URL(location.href);
 if (!shared) { url.search = ''; url.hash = 'practice'; }
 history.replaceState({}, '', url);
 renderPractice();
 window.scrollTo(0, 0);
}

function renderPractice(){
 screen='practice';trackPracticeTime();$('#floating').innerHTML='';
 const moduleInfo=practiceModuleCounts(practiceModule),moduleName=practiceModule?TOPICS[practiceModule].title:'All modules';
 const unfinished=db.attempts.find(a=>!a.finished),recent=db.attempts.filter(a=>a.finished).slice(0,4),isQuick=shared?.kind==='quick';
 $('#app').innerHTML=header()+`<main id="main" class="wrap main-home practice-page">
 ${sectionHeading('Practice','Choose your module, question mix, and practice session.')}
 <section class="card glass-card official-final-card landing-reveal"><div><div class="eyebrow">Professor's practice test · Fall 2026</div><h2>Official practice final</h2><p class="muted">Choose one section to focus on, or take the full original exam.</p></div>
 <div class="official-part-grid" role="group" aria-label="Official practice exam sections">
  <button class="official-part-option" data-action="official-part" data-part="mcq"><span class="official-part-icon">${icon('check')}</span><span class="official-part-copy"><span class="eyebrow">Part 1</span><strong>Multiple choice</strong><small>30 questions · 150 points</small></span><span class="official-part-arrow" aria-hidden="true">↗</span></button>
  <button class="official-part-option" data-action="official-part" data-part="written"><span class="official-part-icon">${icon('grid')}</span><span class="official-part-copy"><span class="eyebrow">Part 2</span><strong>Written setups</strong><small>15 questions · 150 points</small></span><span class="official-part-arrow" aria-hidden="true">↗</span></button>
 </div>
 <div class="official-full-actions"><span class="smalltext muted">All 45 questions · 300 points</span><div class="official-final-actions"><button class="small" data-action="official-start">Study full exam</button><button class="small" data-action="official-timed">Timed full exam</button></div></div></section>
 ${practiceScopePanel()}
 ${shared?`<div class="notice shared-notice"><strong>Shared ${shared?.kind==='official'?'official final · '+E(officialSectionName(shared.questions)):isQuick?'Quick Study':'exam'} ${shared?.kind==='official'?'':E(shared.seed)} is ready.</strong> Try the same ${shared.questions.length} questions. Your answers stay separate.</div>`:''}
 <div class="home-grid"><section class="card start-card glass-card landing-reveal"><div class="card-title"><div><div class="eyebrow">${shared?.kind==='official'?'Shared official final · '+E(officialSectionName(shared.questions)):isQuick?'Shared Quick Study':shared?.only?'Focused review':!shared&&practiceModule?'Module practice':'Full practice final'}</div><h2 style="margin-top:8px">${!shared&&practiceModule?E(moduleName):'Ready when you are.'}</h2></div><span class="chip">V2</span></div>
 <p class="muted">${shared?'Open the exact shared question set.':practiceModule?`${moduleInfo.conceptual} conceptual questions and ${moduleInfo.written} written setups from this module.`:"30 conceptual questions and 15 written setups, modeled on your professor's exam."}</p>
 <div class="metric-row"><div class="metric"><strong>${shared?.questions.length??(moduleInfo.conceptual+moduleInfo.written)}</strong><span>questions</span></div><div class="metric"><strong>${shared?shared.questions.reduce((n,q)=>n+q.points,0):moduleInfo.conceptual*5+moduleInfo.written*10}</strong><span>points</span></div><div class="metric"><strong>${shared?new Set(shared.questions.map(q=>q.topic)).size:practiceModule?1:14}</strong><span>modules covered</span></div></div>
 ${(isQuick||(!shared&&practiceModule))?'<div class="quick-mode-note">Untimed · Hints and checks as you go</div>':`<div class="segmented" role="group" aria-label="Practice mode"><button data-action="mode" data-mode="practice" class="${homeMode==='practice'?'active':''}" aria-pressed="${homeMode==='practice'}">Practice<span>Hints and checks as you go</span></button><button data-action="mode" data-mode="exam" class="${homeMode==='exam'?'active':''}" aria-pressed="${homeMode==='exam'}">Exam<span>120 minutes, review at the end</span></button></div>`}
 <div class="landing-actions"><button class="primary" data-action="start">${shared?'Start this '+(isQuick?'Quick Study':'exam'):practiceModule?'Start module practice':'Generate a fresh exam'}</button><button data-action="share-home">${icon('share')}Share fresh session</button></div><div class="home-foot">${icon('check')}<span>No login required. Progress follows your linked devices.</span></div>
 <details class="seed-details"><summary>Have an exam code?</summary><div class="seed-entry"><input id="seed-input" aria-label="Exam code" placeholder="Full exam or QS5-AB12-CD34" maxlength="40" autocapitalize="characters" spellcheck="false"><button data-action="seed-start">Open set</button></div><p class="smalltext muted code-help">Quick Study codes preserve your exact mix and module. Previous QS5-, QS-, and full exam codes still work.</p></details>
 <div class="source-note">Content comes from the <strong>107-page final review</strong>. Explanations point back to its pages. <button class="linkbtn" data-action="coverage">See coverage</button></div></section>
 <aside class="stack home-aside"><section class="card quick-card glass-card landing-reveal"><div class="quick-card-heading"><span class="feature-icon">${icon('clock')}</span><span class="chip">A shorter round</span></div><div class="eyebrow">Quick Study</div><h2>Five questions. <br>Fresh every time.</h2><p class="muted">Choose the mix of conceptual questions and written setups. Always five questions, no calculations.</p>${quickMixMarkup()}<button class="primary wide" data-action="quick-start">Start 5 questions <span aria-hidden="true">↗</span></button><p class="quick-code">${E(moduleName)} · Shareable exact set</p></section>
 ${unfinished?`<section class="card action-card landing-reveal"><span class="eyebrow">Pick up where you left off</span><h3 style="margin-top:8px">${unfinished.exam.kind==='official'?E(practiceHistoryName(unfinished)):(unfinished.exam.kind==='quick'?'Quick Study':'Exam')+' '+E(unfinished.exam.seed)}</h3><p>${summarize(unfinished.exam,unfinished.responses).answered} of ${unfinished.exam.questions.length} questions attempted. Inputs and flags are saved.</p><button data-action="resume" data-id="${E(unfinished.id)}">Resume attempt</button></section>`:''}

 </aside></div>
 <section class="home-bottom card landing-reveal"><div class="row between"><div><span class="eyebrow">Your attempts</span><h2 style="margin-top:7px">A record of your progress</h2></div><button class="small" data-action="notebook">Mistake notebook</button></div>${recent.length?`<div class="history-list">${recent.map(a=>{const t=summarize(a.exam,a.responses);return`<div class="history-item"><div><strong>${a.exam.kind==='official'?E(practiceHistoryName(a)):(a.exam.kind==='quick'?'Quick Study':'Exam')+' '+E(a.exam.seed)}</strong><p>${date(a.finishedAt)} · ${fmt(t.score,1)}/${t.max} · ${a.mode==='exam'?'Exam':'Practice'}</p></div><button class="small" data-action="report-history" data-id="${E(a.id)}">View report</button></div>`;}).join('')}</div>`:'<p class="muted" style="margin-top:16px">Completed attempts and study reports will appear here.</p>'}</section>
 <section class="home-bottom card transfer-card landing-reveal"><div><h3>Your practice, wherever you study</h3><p class="muted">Share an exact-set link. Move your answers and reports between devices with a backup.</p><p class="smalltext muted">Your progress is cached locally and automatically synced when connected.</p></div><div class="row"><button class="small" data-action="import">Import backup</button><button class="small" data-action="export-all">Export progress</button></div></section><p class="footer-note">BUS1 170 · ${BANK.length} question templates + generated written problems · Private profile sync · No analytics</p></main>`;
 linkCourseTerms($('#app'));
 initLanding();
}
let termsTab = 'study';
let termModule = '';
let termQuery = '';
let termDeck = [];
let termDeckReady = false;
let termPosition = 0;
let termRevealed = false;
let termReviewed = new Set();
let moduleRuns;
const moduleTermGroups = new Map(Object.keys(TOPICS).map(id=>[id,TERMS.filter(term=>term.topic===id).map(term=>term.id)]).filter(([,ids])=>ids.length));
let matchRound = null;
let learnStorageWarned = false;
const termById = new Map(TERMS.map(term=>[term.id,term]));
let learnHistory=[],learnSessionId=null,learnReplayRounds=[];

function filteredTerms() {
 return TERMS.filter(term => (!termModule || term.topic === termModule) && matchesTerm(term, termQuery));
}


function sanitizeLearnHistory(value){
 if(!Array.isArray(value))return [];
 const seenIds=new Set(),out=[];
 for(const record of value){
  if(!record||typeof record.id!=='string'||seenIds.has(record.id)||!['study','cards','match'].includes(record.mode)||!Number.isFinite(record.started))continue;
  const deck=[...new Set((Array.isArray(record.deck)?record.deck:[]).filter(id=>termById.has(id)))];
  if(!deck.length)continue;
  const ids=new Set(deck),seen=[...new Set((Array.isArray(record.seen)?record.seen:[]).filter(id=>ids.has(id)))];
  const terms=deck.map(id=>termById.get(id)),rounds=[];
  for(const saved of Array.isArray(record.rounds)?record.rounds:[]){
   const r=restoreMatchRound(saved,terms);
   if(r&&!rounds.some(x=>x.offset===r.offset))rounds.push({offset:r.offset,terms:r.terms,clues:r.clues,matched:r.matched});
  }
  seenIds.add(record.id);
  out.push({id:record.id,mode:record.mode,module:Object.hasOwn(TOPICS,record.module)?record.module:'',query:typeof record.query==='string'?record.query.slice(0,200):'',deck,seen,rounds,started:record.started,updated:Number.isFinite(record.updated)?record.updated:record.started,bottomUp:record.bottomUp===true,position:Math.max(0,Math.min(deck.length-1,Number(record.position)||0))});
 }
 return out;
}
function beginLearnSession(){learnSessionId=null;learnReplayRounds=[];}
function historyMatchRound(offset=0){
 const saved=learnReplayRounds.find(r=>r.offset===offset);
 const round=saved?restoreMatchRound({...saved,matched:[],selected:null,hint:null,wrong:null,feedback:''},termDeck):null;
 return round||createMatchRound(termDeck,offset);
}
function captureLearnSession(){
 if(!['study','cards','match'].includes(termsTab)||!termDeck.length)return;
 const ids=termDeck.map(t=>t.id);
 let record=learnHistory.find(r=>r.id===learnSessionId);
 if(!record||record.mode!==termsTab||record.module!==termModule||record.query!==termQuery||record.bottomUp!==bottomUp||record.deck.join('|')!==ids.join('|')){
  const now=Date.now();
  record={id:newSeed()+'-'+now,mode:termsTab,module:termModule,query:termQuery,bottomUp,deck:ids,seen:[],rounds:[],started:now,updated:now,position:0};
  learnHistory.unshift(record);learnSessionId=record.id;
 }
 const seen=new Set(record.seen);
 if(termsTab==='match'&&matchRound){
  for(const id of matchRound.matched)seen.add(id);
  const snapshot={offset:matchRound.offset,terms:[...matchRound.terms],clues:[...matchRound.clues],matched:[...matchRound.matched]};
  const i=record.rounds.findIndex(r=>r.offset===snapshot.offset);
  if(i<0)record.rounds.push(snapshot);else record.rounds[i]=snapshot;
 }else if(termsTab==='study'||termRevealed){const term=termDeck[termPosition];if(term)seen.add(term.id);}
 record.seen=[...seen];record.position=termsTab==='match'?(matchRound?.offset??0):termPosition;record.updated=Date.now();
}
function learningHistoryForProfile(){
 return sanitizeLearnHistory(learnProfiles.profiles[learnProfiles.active]?.history);
}
function moduleHistoryName(module){return module&&TOPICS[module]?'Module '+TOPICS[module].module+' · '+TOPICS[module].title:'All modules';}
function practiceHistoryName(attempt){
 const exam=attempt.exam,topics=[...new Set(exam.questions.map(q=>q.topic))];
 if(exam.kind==='official')return 'Official final · '+officialSectionName(exam.questions);
 const kind=exam.kind==='quick'?'Quick Study':attempt.mode==='exam'?'Timed exam':'Practice';
 return kind+' · '+(topics.length===1?moduleHistoryName(topics[0]):topics.length===Object.keys(TOPICS).length?'All modules':topics.length+' modules');
}
function homeHistory(){
 const entries=[];
 for(const attempt of db.attempts){
  entries.push({id:attempt.id,kind:'practice',time:attempt.started||attempt.updated||0,title:practiceHistoryName(attempt),detail:attempt.exam.questions.length+' questions · '+(attempt.finished?'Completed':'Saved in progress'),status:attempt.finished?'Completed':'In progress'});
 }
 for(const record of learningHistoryForProfile()){
  const name=record.mode==='cards'?'Flashcards':record.mode==='match'?'Match':'Study';
  entries.push({id:record.id,kind:'learn',time:record.started,title:name+' · '+moduleHistoryName(record.module),detail:record.seen.length+' / '+record.deck.length+' '+(record.mode==='match'?'pairs matched':'cards reviewed'),status:record.seen.length===record.deck.length?'Completed':'In progress'});
 }
 entries.sort((a,b)=>b.time-a.time);
 const rows=list=>list.map(item=>'<button class="history-session-row" data-action="history-view" data-kind="'+item.kind+'" data-id="'+E(item.id)+'"><span class="history-session-icon">'+icon(item.kind==='practice'?'grid':'book')+'</span><span class="history-session-text"><strong>'+E(item.title)+'</strong><small>'+E(item.detail)+' · '+E(date(item.time))+'</small></span><span class="history-session-status">'+E(item.status)+'</span><span class="history-session-chevron" aria-hidden="true">›</span></button>').join('');
 return '<section class="card glass-card home-session-history"><div class="row between"><div><div class="eyebrow">' + E(animalName(learnProfiles.active))+'</div><h2>Study history</h2></div><span class="chip">'+entries.length+' session'+(entries.length===1?'':'s')+'</span></div>'+
  (entries.length?'<div class="session-history-list">'+rows(entries.slice(0,6))+'</div>'+
   (entries.length>6?'<details class="older-history"><summary>Show '+(entries.length-6)+' older sessions</summary><div class="session-history-list">'+rows(entries.slice(6))+'</div></details>':''):
   '<p class="muted history-empty">Your Study, Flashcards, Match and Practice sessions will appear here after you start.</p>')+'</section>';
}
function historyActions(kind,id,resume=false){
 return '<div class="session-detail-actions"><button class="primary" data-action="history-replay" data-kind="'+kind+'" data-id="'+E(id)+'">Replay exact set</button>'+
  (resume?'<button data-action="resume" data-id="'+E(id)+'">Resume saved attempt</button>':'')+'</div>';
}
function showSessionHistory(kind,id){
 if(kind==='practice'){
  const attempt=db.attempts.find(a=>a.id===id);if(!attempt)return;
  const summary=summarize(attempt.exam,attempt.responses);
  const items=summary.rows.map((row,i)=>{
   const q=row.q,canReview=attempt.finished||row.first||row.revealed;
   const body=canReview?reviewBody(row):'<p>'+E(studyStem(q).split(/\n\s*\nSetup only\b/i)[0])+'</p>'+
    (q.type==='mcq'?'<div class="review-options">'+q.options.map(opt=>'<div class="review-option">'+E(opt.text)+(row.answers.choice===opt.id?' <span class="chip">Your choice</span>':'')+'</div>').join('')+'</div>':
     '<div class="saved-inputs">'+q.fields.map(field=>'<p><strong>'+E(field.label)+'</strong> · '+E(row.answers[field.id]||'Not entered')+'</p>').join('')+'</div>')+
     '<p class="smalltext muted">Not checked yet.</p>';
   return '<details class="session-detail-item"><summary><strong>Question '+(i+1)+' · '+E(q.title)+'</strong><span>'+E(TOPICS[q.topic].title)+'</span></summary><div class="session-detail-body">'+body+'</div></details>';
  }).join('');
  showModal(practiceHistoryName(attempt),'<p class="muted">'+E(date(attempt.started||attempt.updated))+' · '+summary.answered+' / '+summary.rows.length+' attempted'+(attempt.finished?' · '+fmt(summary.score,1)+' / '+summary.max+' points':' · In progress')+'</p>'+
   historyActions(kind,id,!attempt.finished)+'<div class="session-detail-list">'+items+'</div>');
 }else if(kind==='learn'){
  const record=learningHistoryForProfile().find(r=>r.id===id);if(!record)return;
  const name=record.mode==='cards'?'Flashcards':record.mode==='match'?'Match':'Study';
  const seen=new Set(record.seen);
  const items=record.deck.map((termId,i)=>{
   const term=termById.get(termId);
   return '<details class="session-detail-item"><summary><strong>'+(i+1)+'. '+E(term.name)+'</strong><span>'+(seen.has(termId)?(record.mode==='match'?'✓ Matched':'✓ Reviewed'):'Not completed')+'</span></summary><div class="session-detail-body">'+
    (record.bottomUp?'<p><strong>Example:</strong> '+E(termExample(term))+'</p>':'')+'<p>'+E(term.definition)+'</p><p class="smalltext muted">'+E(termReference(term))+'</p></div></details>';
  }).join('');
  showModal(name+' · '+moduleHistoryName(record.module),'<p class="muted">'+E(date(record.started))+' · '+record.seen.length+' / '+record.deck.length+' '+(record.mode==='match'?'pairs matched':'cards reviewed')+(record.bottomUp?' · Bottom-up':'')+(record.query?' · Search: '+E(record.query):'')+'</p>'+
   historyActions(kind,id)+'<div class="session-detail-list">'+items+'</div>');
 }
}
function replaySession(kind,id){
 if(kind==='practice'){
  const attempt=db.attempts.find(a=>a.id===id);if(!attempt)return;
  $('#modal').close();startAttempt(structuredClone(attempt.exam),attempt.mode);return;
 }
 const record=learningHistoryForProfile().find(r=>r.id===id);if(!record)return;
 closeCheat(false);$('#modal').close();persistLearnProgress();
 if(!termDeckReady)restoreLearnProgress();
 beginLearnSession();termsTab=record.mode;termModule=record.module;termQuery=record.query;
 termDeck=record.deck.map(id=>termById.get(id)).filter(Boolean);termDeckReady=true;
 termPosition=0;termRevealed=false;matchRound=null;learnReplayRounds=record.rounds.map(r=>({...r,matched:[]}));
 bottomUp=record.bottomUp;document.documentElement.dataset.studyLayout=bottomUp?'bottom-up':'standard';
 try{studyStorage.setItem(BOTTOM_UP,bottomUp?'on':'off');}catch{}
 restartModulePasses(moduleRuns,termsTab,termDeck,moduleTermGroups);
 const url=new URL(location.href);url.search='';url.hash='learn';history.replaceState({},'',url);
 renderTermsReview();window.scrollTo(0,0);
}

function restoreLearnProgress() {
 const saved = learnProfiles.profiles[learnProfiles.active] || {};
 termsTab = LEARN_TABS.includes(saved.tab) ? saved.tab : 'study';
 termModule = Object.hasOwn(TOPICS,saved.module) ? saved.module : '';
 termQuery = typeof saved.query === 'string' ? saved.query.slice(0,200) : '';
 termDeck = restoreDeckOrder(filteredTerms(),saved);
 const savedPosition = termDeck.findIndex(term=>term.id===saved.current);
 termPosition = savedPosition >= 0 ? savedPosition : 0;
 termRevealed = termsTab === 'cards' && saved.bottomUp === bottomUp && saved.revealed === true;
 termReviewed = new Set(Array.isArray(saved.reviewed) ? saved.reviewed.filter(id=>termById.has(id)) : []);
 moduleRuns = restoreModuleRuns(saved.moduleRuns,moduleTermGroups);
 matchRound = restoreMatchRound(saved.match,termDeck);
 learnHistory = sanitizeLearnHistory(saved.history);
 learnSessionId = learnHistory.some(entry=>entry.id===saved.sessionId)?saved.sessionId:null;
 learnReplayRounds = Array.isArray(saved.replayRounds)?saved.replayRounds:[];
 termDeckReady = true;
}

function persistLearnProgress() {
 if (!termDeckReady) return;
 learnProfiles.profiles[learnProfiles.active] = {
  ...learnProfiles.profiles[learnProfiles.active],
  tab:termsTab,module:termModule,query:termQuery,deck:termDeck.map(term=>term.id),
  current:termDeck[termPosition]?.id ?? null,revealed:termRevealed,bottomUp,
  reviewed:[...termReviewed],match:matchRound,moduleRuns,history:learnHistory,sessionId:learnSessionId,replayRounds:learnReplayRounds
 };
 try { studyStorage.setItem(LEARN_PROFILES_KEY, JSON.stringify(learnProfiles)); }
 catch {
  if (!learnStorageWarned) {
   learnStorageWarned = true;
   toast('Study progress cannot be saved on this device.');
  }
 }
 const status = $('#learn-progress');
 if (status) status.textContent = termReviewed.size + ' / ' + TERMS.length + ' terms reviewed';
 updateModuleCompletions();
}

const LEARN_MODE_NAMES = {study:'Study',cards:'Flashcards',match:'Match',glossary:'All modes'};
function completionMarks(count) {
 return count <= 5 ? Array(count).fill('✓').join(' ') : '✓ ×' + count;
}
function moduleOptionLabel(id,topic) {
 const count = modulePassCount(moduleRuns,termsTab,id);
 return topic.module + '. ' + topic.title + (count ? '  ' + completionMarks(count) : '');
}
function updateModuleCompletions() {
 const select = $('#term-module'), summary = $('#module-completion-summary');
 if (!select || !summary || !moduleRuns) return;
 for (const option of select.options) {
  if (!option.value || !TOPICS[option.value]) continue;
  const label = moduleOptionLabel(option.value,TOPICS[option.value]);
  if (option.textContent !== label) option.textContent = label;
 }
 const name = LEARN_MODE_NAMES[termsTab];
 if (termModule) {
  const count = modulePassCount(moduleRuns,termsTab,termModule);
  const run = moduleRuns[termsTab]?.[termModule];
  const seen = run?.seen?.length ?? 0, total = moduleTermGroups.get(termModule)?.length ?? 0;
  const progress = termsTab === 'glossary' ? '' : ' · ' + seen + '/' + total + ' this pass';
  summary.textContent = name + ' · ' + (count ? completionMarks(count) + ' ' : '') + count +
   (count === 1 ? ' completed pass' : ' completed passes') + progress;
 } else {
  const counts = [...moduleTermGroups.keys()].map(id=>modulePassCount(moduleRuns,termsTab,id));
  const completed = counts.filter(c=>c>0).length;
  const passes = counts.reduce((sum,c)=>sum+c,0);
  summary.textContent = name + ' · ' + completed + '/' + counts.length + ' modules completed · ' + passes +
   (passes === 1 ? ' pass' : ' passes');
 }
}
function recordLearnTerm(term) {
 termReviewed.add(term.id);
 recordModuleTerm(moduleRuns,termsTab,term,moduleTermGroups);
}
function restartLearnPass() {
 beginLearnSession();
 restartModulePasses(moduleRuns,termsTab,termDeck,moduleTermGroups);
 if (termsTab === 'match') matchRound = createMatchRound(termDeck);
 else { termPosition = 0; termRevealed = false; }
 renderTermResults();
 (termsTab === 'match' ? $('.match-card') : $('.term-flashcard'))?.focus({preventScroll:true});
}

function learnProfileBar() {
 return '<div class="learn-profile-bar"><p class="smalltext muted">' + E(animalName(learnProfiles.active))+'</p>'+
 '<p class="smalltext muted" id="learn-progress">'+termReviewed.size+' / '+TERMS.length+' terms reviewed</p></div>';
}
function cloudStatusPanel(){
 if(!cloudSync?.signedIn)return '<section class="card sync-status-panel"><div><strong>Cloud sync unavailable</strong><p class="smalltext muted">You can continue studying locally, then reconnect.</p></div><button class="small" data-action="sync-reload">Reconnect</button></section>';
 return '<section class="card sync-status-panel"><div><strong><span data-cloud-status data-state="'+E(cloudSync.state)+'">'+E(cloudSync.status)+'</span></strong><p class="smalltext muted">Your profiles and study history follow you between linked devices.</p></div><button class="small" data-action="device-link">Link another device</button></section>';
}
function cloudProfileControls(){
 return '<div class="sync-profile-controls"><div class="row between"><strong data-cloud-status data-state="'+E(cloudSync?.state||'error')+'">'+E(cloudSync?.status||'Device only')+'</strong>'+
  (cloudSync?.signedIn?'<button class="small" data-action="sync-now">Sync now</button>':'<button class="small" data-action="sync-reload">Reconnect</button>')+'</div>'+
  '<p class="smalltext muted">'+(cloudSync?.signedIn?'No username or password needed. Use your private device link to open these same profiles on another device.':'Your progress is currently saved on this device.')+'</p>'+
  '<div class="row">'+(cloudSync?.signedIn?'<button class="small" data-action="device-link">Link another device</button>':'')+'<button class="small" data-action="export-profiles">Export profiles</button><button class="small" data-action="import-profiles">Import profiles</button></div></div>';
}
function showDeviceLink(){
 if(!cloudSync?.signedIn)return toast('Reconnect to cloud sync first.');
 showModal('Link another device','<p class="muted">Open this private link on your phone, tablet, or another computer. Your existing profiles, answers, history, and completions will load automatically. No sign-in or password.</p>'+
  '<label class="profile-letter-label" for="device-link-input">Your private device link</label><input id="device-link-input" class="device-link-input" readonly value="'+E(cloudSync.deviceLink())+'">'+
  '<p class="smalltext muted sync-warning">Keep this link private. Anyone who opens it can access the same study profiles. Regular exam and fresh-session share links never include it.</p>'+
  (cloudSync.remembered?'':'<p class="smalltext muted">This browser could not remember your link. Save it before closing this tab.</p>'),
  '<button data-action="study-profiles">Back</button><button data-action="copy-device-link" class="primary">Copy private link</button>');
}
function fullProfileBackup(){
 persistLearnProgress();persist(true);
 const practice={};
 for(const name of Object.keys(learnProfiles.profiles)){
  try{const raw=studyStorage.getItem(PROFILE_STORAGE+name);if(raw)practice[name]=JSON.parse(raw);}catch{}
 }
 const settings={};
 for(const key of ['exam-studio.setup-format','exam-studio.bottom-up','exam-studio.theme']){try{const val=studyStorage.getItem(key);if(val!==null)settings[key]=val;}catch{}}
 return {kind:'exam-studio-account-backup',schema:1,course:COURSE.id,registry:structuredClone(learnProfiles),practice,settings};
}
function refreshSyncedAccount(){
 const previous=screen,oldLetter=learnProfiles.active,attemptId=active?.id;
 clearTimeout(saveTimer);practiceClock=null;termDeckReady=false;profilePracticeCache.clear();
 profileChosen=hasExistingProfiles();learnProfiles=readLearnProfiles(studyStorage);if(!profileChosen)learnProfiles={active:'A',profiles:{}};loadPracticeProfile(learnProfiles.active);
 try{bottomUp=studyStorage.getItem(BOTTOM_UP)==='on';setupFormat=['choices','blocks'].includes(studyStorage.getItem(SETUP_FORMAT))?studyStorage.getItem(SETUP_FORMAT):'typed';const t=studyStorage.getItem('exam-studio.theme');if(t)document.documentElement.dataset.theme=t;}catch{}
 document.documentElement.dataset.studyLayout=bottomUp?'bottom-up':'standard';
 if(oldLetter===learnProfiles.active&&['exam','report'].includes(previous)){
  const old=db.attempts.find(a=>a.id===attemptId);if(old){active=old;setUrl(active.exam);if(active.finished)renderReport();else renderExam();return;}
 }
 if(previous==='terms'){restoreLearnProgress();renderTermsReview();}
 else if(previous==='practice'||previous==='exam'||previous==='report')renderPractice();
 else renderHome();
 if(!profileChosen||profileLaunchRequired)showStudyProfiles(true);
}
function ingestProfileBackup(backup){
 if(!cloudSync?.signedIn)throw Error('Connect to cloud sync before importing profiles.');
 const incoming=backupToState(backup,validAttempt);
 persistLearnProgress();persist(true);clearTimeout(saveTimer);
 cloudSync.mergeBackup(incoming);refreshSyncedAccount();
 $('#modal').close();if(profileLaunchRequired)showStudyProfiles(true);toast('Profiles imported. Syncing to your linked devices.');
 cloudSync.sync();
}
function profileDialog(title,body,mode='select'){
 profilePickerMode=mode;
 showModal(title,body);
 const dialog=$('#modal');
 dialog.classList.add('profile-picker-dialog');
 dialog.classList.toggle('profile-picker-required',profileLaunchRequired);
}
function showStudyProfiles(launch=profileLaunchRequired,manage=false){
 profileLaunchRequired=launch;
 const names=Object.keys(learnProfiles.profiles).sort();
 const buttons=names.map(name=>'<div class="profile-choice"><button type="button" class="profile-tile animal-tile" data-action="profile-select" data-profile="'+
  E(name)+'" aria-pressed="'+(profileChosen&&learnProfiles.active===name)+'" aria-label="'+E(animalName(name))+' profile">'+animalAvatar(name)+
  '<span>'+E(animalName(name))+'</span></button>'+(manage?'<button class="small danger profile-delete" data-action="profile-delete" data-profile="'+
  E(name)+'" aria-label="Delete '+E(animalName(name))+' profile">Delete</button>':'')+'</div>').join('');
 const plus=names.length<ANIMALS.length?'<div class="profile-choice"><button type="button" class="profile-tile animal-tile new-profile" data-action="profile-create"><span class="profile-avatar add-animal" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M24 12v24M12 24h24"/></svg></span><span>New profile</span></button></div>':'';
 profileDialog(launch?'Who’s studying?':'Study profiles','<p class="muted profile-lede">'+(names.length?'Choose your animal to continue.':'Create a profile to save your study progress.')+'</p>'+
  '<div class="profile-grid animal-profile-grid">'+buttons+plus+'</div>'+
  '<div class="profile-picker-tools">'+(names.length?'<button class="small" data-action="profile-manage" data-manage="'+(!manage)+'">'+(manage?'Done managing':'Manage profiles')+'</button>':'')+
  (cloudSync?.signedIn?'<button class="small" data-action="device-link">Link another device</button>':'')+'</div>'+((!launch||manage)?cloudProfileControls():'<p class="smalltext muted profile-sync-foot" data-cloud-status data-state="'+E(cloudSync?.state||'error')+'">'+E(cloudSync?.status||'Device only')+'</p>'),'select');
}
function showAnimalChoices(){
 const cards=ANIMALS.map(a=>{
  const taken=Object.hasOwn(learnProfiles.profiles,a.id);
  return '<button type="button" class="profile-tile animal-tile animal-option" data-action="profile-create-choice" data-profile="'+a.id+'" '+(taken?'disabled':'')+
   ' aria-label="'+E(a.name)+(taken?' (already taken)':'')+'">'+animalAvatar(a.id)+'<span>'+E(a.name)+'</span>'+(taken?'<small class="animal-taken">Taken</small>':'')+'</button>';
 }).join('');
 profileDialog('Choose your animal','<p class="muted profile-lede">Each animal can be used by only one profile in your group.</p><div class="animal-picker-grid">'+cards+'</div>'+
  '<div class="profile-picker-tools"><button class="small" data-action="study-profiles">Back to profiles</button></div>','create');
}
function routeAfterProfileChange(previous){
 closeCheat(false);$('#modal').close();
 const url=new URL(location.href),keepShared=previous==='practice'&&Boolean(shared);
 if(!keepShared){url.search='';shared=null;}
 url.hash=previous==='terms'?'learn':previous==='practice'||previous==='exam'||previous==='report'?'practice':'';
 history.replaceState({},'',url);
 if(previous==='terms'){restoreLearnProgress();renderTermsReview();}
 else if(url.hash==='#practice'||url.hash==='practice')renderPractice();
 else renderHome();
 window.scrollTo(0,0);
 $('[data-action=study-profiles]')?.focus({preventScroll:true});
}
function switchStudyProfile(value){
 const letter=profileLetter(value),launch=profileLaunchRequired;
 if(!letter)return toast('Choose an available animal.');
 if(!profileChosen){
  clearTimeout(saveTimer);practiceClock=null;active=null;termDeckReady=false;
  learnProfiles={active:letter,profiles:{[letter]:{syncEpoch:newSeed()+'-'+Date.now()}}};profilePracticeCache.clear();
  if(letter!=='A')studyStorage.removeItem(PROFILE_STORAGE+'A');
  loadPracticeProfile(letter);rememberProfileChoice();saveProfileRegistry();
  $('#modal').close();renderLandingRoute();window.scrollTo(0,0);return;
 }
 if(letter===learnProfiles.active){rememberProfileChoice();$('#modal').close();if(launch)renderLandingRoute();return;}
 const previous=screen;
 persistLearnProgress();
 screen='home';persist(true);clearTimeout(saveTimer);
 if(!Object.hasOwn(learnProfiles.profiles,letter))learnProfiles.profiles[letter]={syncEpoch:newSeed()+'-'+Date.now()};
 learnProfiles.active=letter;termDeckReady=false;rememberProfileChoice();
 loadPracticeProfile(letter);saveProfileRegistry();
 if(launch){$('#modal').close();renderLandingRoute();window.scrollTo(0,0);}else routeAfterProfileChange(previous);
}
function requestDeleteProfile(value){
 const letter=profileLetter(value);
 if(!letter||!Object.hasOwn(learnProfiles.profiles,letter))return;
 showModal('Delete '+animalName(letter)+' profile?','<p>This permanently removes '+E(animalName(letter))+'’s Learn progress, practice attempts, mastery, time spent, and session history '+(cloudSync?.signedIn?'from all linked devices when synced.':'from this device.')+' This cannot be undone.</p>',
  '<button data-action="study-profiles">Cancel</button><button class="danger" data-action="confirm">Delete profile</button>');
 modalConfirm=()=>deleteStudyProfile(letter);
}
function deleteStudyProfile(letter){
 if(!Object.hasOwn(learnProfiles.profiles,letter))return;
 const previous=screen,wasActive=learnProfiles.active===letter;
 if(wasActive){clearTimeout(saveTimer);practiceClock=null;active=null;screen='home';termDeckReady=false;}
 try{
  studyStorage.removeItem(PROFILE_STORAGE+letter);
  if(letter==='A'){studyStorage.removeItem(LEGACY_STORAGE);studyStorage.removeItem(LEGACY_PREFS);studyStorage.setItem(LEGACY_MIGRATED,'yes');}
 }catch{if(wasActive){loadPracticeProfile(letter);routeAfterProfileChange(previous);}return toast('Could not delete this profile from browser storage.');}
 delete learnProfiles.profiles[letter];profilePracticeCache.delete(letter);
 if(wasActive){
  const next=Object.keys(learnProfiles.profiles).sort()[0];
  if(!next){
   profileChosen=false;profileLaunchRequired=true;learnProfiles.active='A';
   loadPracticeProfile('A');saveProfileRegistry();renderHome();showStudyProfiles(true);return;
  }
  learnProfiles.active=next;loadPracticeProfile(next);
 }
 if(!saveProfileRegistry())toast('Could not save the updated profile list.');
 if(wasActive)routeAfterProfileChange(previous);else showStudyProfiles();
}

function resetTermDeck() {
 beginLearnSession();
 termDeckReady = true;
 termDeck = filteredTerms();
 termPosition = 0;
 termRevealed = false;
 matchRound = null;
}

function showTerm(id) {
 const term = TERMS.find(entry => entry.id === id);
 if (!term) return;
 const dialog = $('#term-dialog');
 dialog.innerHTML = '<div class="modal-head"><h2 id="term-title">' + E(term.name) + '</h2>' +
  '<button class="iconbtn ghost" data-action="close-term" aria-label="Close definition">' + icon('close') + '</button></div>' +
  '<p class="term-description">' + E(term.definition) + '</p>' +
  '<p class="smalltext muted term-source">' + E(termReference(term)) + '</p>';
 if (!dialog.open) dialog.showModal();
}

function termReference(term) {
 return 'Module ' + TOPICS[term.topic].module + ' · Review PDF ' + (/[-,]/.test(term.pages) ? 'pp. ' : 'p. ') + term.pages;
}

function matchButton(round,side,id) {
 const term = termById.get(id);
 const pair = round.matched.indexOf(id) + 1;
 const matched = pair > 0;
 const number = (side === 'term' ? round.terms : round.clues).indexOf(id) + 1;
 const selected = round.selected?.side===side && round.selected.id===id;
 const hinted = round.hint?.side===side && round.hint.id===id;
 const wrong = round.wrong?.side===side && round.wrong.id===id;
 const label = side==='term' ? term.name : bottomUp ? termExample(term) : term.definition;
 return '<button type="button" class="match-option' + (matched?' match-matched':'') +
  (hinted?' match-hinted':'') + (wrong?' match-wrong':'') + '" data-action="match-select" data-side="' +
  side + '" data-term-id="' + E(id) + '"' + (matched?' data-pair="' + pair + '"':'') + ' aria-pressed="' + selected + '"' + (matched?' disabled':'') + '>' +
  '<span class="match-key">' + number + '</span><span class="match-option-label">' + E(label) +
  (matched?'<span class="match-tag">✓ Pair ' + pair + '</span>':hinted?'<span class="match-tag">Hint</span>':'') + '</span></button>';
}

function renderMatching(root) {
 if (!termDeck.length) {
  root.innerHTML = '<p class="empty-state" role="status">No matching terms. Try another search or module.</p>';
  return;
 }
 if (!matchRound) matchRound = historyMatchRound(0);
 const round = matchRound;
 const complete = round.matched.length===round.terms.length;
 const done = complete && round.offset + round.terms.length >= termDeck.length;
 const status = done ? 'All terms in this deck matched!' : complete ? 'Round complete. Continue when ready.' :
  round.feedback==='wrong' ? 'Try another match. Your first selection is still active.' :
  round.feedback==='hint' ? 'The highlighted card is the match.' :
  round.feedback==='correct' ? 'Correct match!' :
  round.selected ? 'Choose the matching ' + (round.selected.side==='term'?(bottomUp?'example':'definition'):'term') + ', or press Space to clear.' :
  'Select a term and its ' + (bottomUp?'example':'definition') + '.';
 root.innerHTML = '<article class="card glass-card match-card" aria-label="Matching game" tabindex="-1">' +
  '<div class="match-head"><div><h2>Match the pairs</h2><p class="smalltext muted">Round ' +
  (Math.floor(round.offset/MATCH_SIZE)+1) + ' · ' + round.matched.length + ' / ' + round.terms.length +
  ' pairs · Deck ' + (round.offset+round.matched.length) + ' / ' + termDeck.length + '</p></div>' +
  '<div class="match-head-actions"><button class="small" data-action="match-clear"' + (!round.selected?' disabled':'') + '>Clear</button>' +
  '<button class="small" data-action="match-hint"' + (complete?' disabled':'') + '>' + icon('hint') + 'Hint</button></div></div>' +
  '<div class="match-columns"><section class="match-column" aria-label="Terms"><h3>Terms</h3>' +
  round.terms.map(id=>matchButton(round,'term',id)).join('') + '</section>' +
  '<section class="match-column" aria-label="' + (bottomUp?'Examples':'Definitions') + '"><h3>' +
  (bottomUp?'Examples':'Definitions') + '</h3>' + round.clues.map(id=>matchButton(round,'clue',id)).join('') +
  '</section></div><p class="match-status ' + (round.feedback==='wrong'?'match-status-wrong':'') + '" role="status">' + E(status) + '</p>' +
  '<div class="match-footer"><p class="smalltext muted card-shortcuts"><kbd>1</kbd>–<kbd>4</kbd> Select term, then match · <kbd>Space</kbd> Clear</p>' +
  (complete?'<button class="primary" data-action="match-next">'+(done?'Restart matching':'Next round')+'</button>':'') +
  (!done?'<button class="small match-restart" data-action="learn-restart">Restart matching</button>':'') +
  '</div></article>';
}

function updateMatch(action,side,id) {
 if (!matchRound) return;
 if (action==='match-hint') matchRound = revealMatchHint(matchRound);
 if (action==='match-clear') matchRound = clearMatchPick(matchRound);
 if (action==='match-select') {
  matchRound = chooseMatch(matchRound,side,id);
  for (const matched of matchRound.matched) recordLearnTerm(termById.get(matched));
 }
 if (action==='match-next') {
  const offset = matchRound.offset + matchRound.terms.length;
  if (offset >= termDeck.length) {beginLearnSession();restartModulePasses(moduleRuns,termsTab,termDeck,moduleTermGroups);}
  matchRound = historyMatchRound(offset>=termDeck.length?0:offset);
 }
 renderTermResults();
 const previous = action==='match-select' ? $('[data-action=match-select][data-side="' + side + '"][data-term-id="' + E(id) + '"]') : $('[data-action='+action+']');
 const target = previous && !previous.disabled ? previous : $('[data-action=match-select]:not(:disabled)') ?? $('[data-action=match-next]');
 target?.focus({preventScroll:true});
}


function renderTermResults(saveHistory=true) {
 const root = $('#term-results');
 if (termsTab === 'match') {
  renderMatching(root);
  if(saveHistory)captureLearnSession();
  persistLearnProgress();
  return;
 }
 if (termsTab === 'glossary') {
  const sorted = [...termDeck].sort((a, b) => a.name.localeCompare(b.name));
  root.innerHTML = '<p class="muted term-result-count" role="status">' + sorted.length + ' ' + (sorted.length === 1 ? 'term' : 'terms') + '</p>' +
   (sorted.length ? '<ul class="glossary-list">' + sorted.map(term =>
    '<li class="card" data-glossary-id="' + E(term.id) + '"><h3>' + E(term.name) + '</h3><p>' + E(term.definition) + '</p><p class="smalltext muted">' + E(termReference(term)) + '</p></li>'
   ).join('') + '</ul>' : '<p class="empty-state">No matching terms. Try a shorter search or choose all modules.</p>');
  linkCourseTerms(root);
  persistLearnProgress();
  return;
 }
 const term = termDeck[termPosition];
 if (!term) {
  root.innerHTML = '<p class="empty-state" role="status">No matching terms. Try a shorter search or choose all modules.</p>';
  persistLearnProgress();
  return;
 }
 const reading = termsTab === 'study';
 const showAnswer = reading || termRevealed;
 if (showAnswer) recordLearnTerm(term);
 const front = bottomUp
  ? '<p class="term-front-label">Example</p><p class="term-example">' + E(termExample(term)) + '</p>'
  : '<p class="term-front-label">Term</p><h2 data-skip-terms>' + E(term.name) + '</h2>';
 const revealPrompt = bottomUp ? 'Which finance term describes this situation?' : 'Recall the meaning, then show the definition.';
 const revealLabel = bottomUp ? 'Show term' : 'Show definition';
 const revealed = (bottomUp ? '<h2>' + E(term.name) + '</h2>' : '') +
  '<p>' + E(term.definition) + '</p>';
 root.innerHTML = '<article class="card glass-card term-flashcard" data-glossary-id="' + E(term.id) + '" aria-label="' + (reading?'Study card':'Review flashcard') + '" tabindex="-1">' +
  '<div class="term-progress-row"><p class="smalltext muted term-progress">Card ' + (termPosition + 1) + ' of ' + termDeck.length + '</p>' +
  '<p class="smalltext muted">' + E(termReference(term)) + '</p></div>' +
  '<div class="term-progress-track" role="progressbar" aria-label="Position in flashcards" aria-valuemin="0" aria-valuemax="' + termDeck.length + '" aria-valuenow="' + (termPosition + 1) + '">' +
  '<span style="width:' + ((termPosition + 1) / termDeck.length * 100).toFixed(2) + '%"></span></div>' +
  '<div class="term-front">' + front + '</div><div id="flash-definition" class="flash-definition" aria-live="polite">' +
  (showAnswer ? '<div class="term-reveal">' + revealed + '</div>' : '<p class="muted">' + E(revealPrompt) + '</p>') +
  '</div><div class="term-card-actions">' +
  '<button data-action="term-previous" ' + (termPosition === 0 ? 'disabled' : '') + '>Previous</button>' +
  (reading ? '' : '<button class="primary" data-action="term-flip" aria-controls="flash-definition" aria-expanded="' + termRevealed + '">' +
  (termRevealed ? 'Hide answer' : revealLabel) + '</button>') +
  '<button data-action="term-next" ' + (termPosition + 1 === termDeck.length ? 'disabled' : '') + '>Next</button></div></article>' +
  '<div class="term-footer"><div class="term-restart-actions"><button class="small terms-shuffle" data-action="term-shuffle" ' + (termDeck.length < 2 ? 'disabled' : '') + '>Shuffle cards</button>' +
  '<button class="small" data-action="learn-restart">Restart deck</button></div>' +
  '<p class="smalltext muted card-shortcuts"><kbd>A</kbd> / <kbd>←</kbd> Previous · <kbd>D</kbd> / <kbd>→</kbd> Next' +
  (reading?'':' · <kbd>Space</kbd> Flip') + '</p></div>';
 linkCourseTerms(root);
 if(saveHistory)captureLearnSession();
 persistLearnProgress();
}

function renderTermsReview() {
 screen = 'terms';
 $('#floating').innerHTML = '';
 const moduleOptions = Object.entries(TOPICS).map(([id, topic]) => '<option value="' + E(id) + '"' +
  (id === termModule ? ' selected' : '') + '>' + E(moduleOptionLabel(id,topic)) + '</option>').join('');
 $('#app').innerHTML = header() + '<main id="main" class="wrap terms-review">' +
  sectionHeading('Learn','Study terms, test your recall, or match pairs.') +
  learnProfileBar() +
  '<div class="term-controls"><div class="segmented term-mode" role="group" aria-label="Terms review format">' +
  LEARN_TABS.map(tab => '<button data-action="terms-tab" data-tab="' + tab +
   '" aria-pressed="' + (termsTab === tab) + '">' + ({study:'Study',cards:'Flashcards',match:'Match',glossary:'Glossary'}[tab]) + '</button>').join('') +
  '</div><label for="term-module">Module<select class="reference-jump" id="term-module"><option value="">All modules</option>' +
  moduleOptions + '</select><span class="module-completion-summary smalltext muted" id="module-completion-summary" role="status"></span></label><label for="term-search">Find a term<input id="term-search" type="search" placeholder="Example: ROE" value="' +
  E(termQuery) + '"></label></div><div id="term-results"></div></main>';
 renderTermResults();
}

function openTermsReview() {
 closeCheat(false);
 persist(true);
 const url = new URL(location.href);
 url.search = '';
 url.hash = 'learn';
 history.replaceState({}, '', url);
 if (!termDeckReady) restoreLearnProgress();
 renderTermsReview();
 window.scrollTo(0, 0);
}

function redrawTermCard(action) {
 if (!termDeck.length || !['study','cards'].includes(termsTab)) return;
 if (action === 'term-flip') {
  if (termsTab !== 'cards') return;
  termRevealed = !termRevealed;
 } else {
  if (action === 'term-next') {
   if (termPosition + 1 === termDeck.length) return;
   termPosition++;
  }
  if (action === 'term-previous') {
   if (termPosition === 0) return;
   termPosition--;
  }
  if (action === 'term-shuffle') {
   beginLearnSession();
   termDeck = mixLearnItems(termDeck);
   termPosition = 0;
   matchRound = null;
  }
  termRevealed = false;
 }
 renderTermResults();
 const target = action === 'term-flip' ? $('[data-action=term-flip]') : $('.term-flashcard');
 target?.focus({preventScroll:true});
}

function operationHints(q) {
 if (q.type === 'mcq') return '';
 const clues = q.fields.map(field => [field.label, fieldOperationClue(q, field)]).filter(([, clue]) => clue);
 if (!clues.length) return '';
 return '<details class="operation-hints"><summary>How to set up each operation</summary><ul>' +
  clues.map(([label, clue]) => '<li><strong>' + E(label) + '</strong><p>' + E(clue) + '</p></li>').join('') +
  '</ul></details>';
}

function setupSummary(q) {
 const points = setupConclusion(q);
 return points.length ? '<ul class="setup-summary">' + points.map(point => '<li>' + E(point) + '</li>').join('') + '</ul>' : '';
}

function setupBreakdown(q, answers) {
 return '<section class="setup-breakdown" aria-label="Worked setup"><h3>Why each value goes there</h3><dl>' +
  q.fields.map(field => '<div class="setup-step"><dt>' + E(field.label) + '</dt><dd><code>' + formulaMarkup(setupValue(field),formulaFacts(q)) + '</code>' +
   (answers ? '<p class="smalltext muted">Your entry: ' + E(String(answers[field.id] ?? '').trim() || 'Left blank') + '</p>' : '') +
   '<p>' + E(setupReason(q, field)) + '</p></dd></div>').join('') + '</dl></section>';
}

function mcqOptions(q, a) {
 return '<fieldset class="answer-options"><legend class="visually-hidden">Select one answer</legend>' +
  q.options.map((option, index) => {
   const id = 'option-' + index;
   const checked = a.answers.choice === option.id;
   return '<div class="answer-option ' + (checked ? 'selected' : '') + '">' +
    '<input type="radio" name="choice" id="' + id + '" aria-labelledby="' + id + '-text" value="' + E(option.id) + '"' +
    (checked ? ' checked' : '') + '><label class="answer-hit" for="' + id + '" aria-hidden="true"></label>' +
    '<span class="letter" aria-hidden="true">' + String.fromCharCode(65 + index) + '</span>' +
    '<span class="option-text" id="' + id + '-text">' + E(option.text) + '</span></div>';
  }).join('') + '</fieldset>';
}

function startAttempt(exam,mode=homeMode){closeCheat(false);exam=setupExam(exam);navOpen=null;if(exam.kind==='quick')mode='practice';persist(true);active={id:newSeed()+'-'+Date.now(),exam:structuredClone(exam),responses:{},mode,position:0,started:Date.now(),updated:Date.now(),deadline:mode==='exam'?Date.now()+COURSE.examMinutes*60000:null,finished:false};screen='exam';shared=null;setUrl(exam);persist(true);renderExam();window.scrollTo(0,0);}
function nav(){const qs=active.exam.questions,attempted=qs.filter(q=>gradeQuestion(q,response(q).answers).answered).length;return`<h2>Question navigator</h2><p class="smalltext muted">${attempted} of ${qs.length} attempted</p><div class="progress-track" role="progressbar" aria-label="Questions attempted" aria-valuenow="${attempted}" aria-valuemin="0" aria-valuemax="${qs.length}"><span style="width:${attempted/qs.length*100}%"></span></div>${['mcq','written'].map(type=>{const group=qs.map((q,i)=>({q,i})).filter(x=>type==='mcq'?x.q.type==='mcq':x.q.type!=='mcq');return group.length?`<div class="nav-label">${type==='mcq'?'Conceptual':'Written setups'}</div><div class="question-grid">${group.map(({q,i})=>{const a=response(q),g=gradeQuestion(q,a.answers);const status=a.shown&&!a.dirty?(g.correct?'checked-good':'checked-bad'):g.answered?'answered':'';return`<button data-action="jump" data-index="${i}" class="${status} ${i===active.position?'current':''} ${a.flag?'flagged':''}" aria-label="Question ${questionNo(q)}${a.flag?', flagged':''}${a.shown&&!a.dirty?g.correct?', correct':', needs review':''}" ${i===active.position?'aria-current="step"':''}>${questionNo(q)}</button>`;}).join('')}</div>`:'';}).join('')}<p class="nav-legend">Outlined: current · Shaded: attempted<br>Green: correct · Red: review · Corner dot: flagged</p><button class="small wide" data-action="share" style="margin-top:13px">Copy this exam link</button>`;}
function statementHTML(d,q=null){
 const p=d.prior,facts=q?formulaFacts(q):[],cell=v=>formulaHighlight(fmt(v),facts);
 const income=[['Sales','sales'],['Cost of goods sold','cogs'],['EBITDA','ebitda'],['Depreciation & amortization','dep'],['EBIT','ebit'],['Interest expense','interest'],['EBT','ebt'],['Taxes ('+pct(d.tax)+')','taxes'],['Net income','ni']];
 const rows=[['Cash and cash equivalents','cash'],['Accounts receivable','ar'],['Inventories','inv'],['Total current assets','ca',true],['Net property, plant & equipment','ppe'],['Total assets','assets',true],['Accounts payable','ap'],['Accruals','accr'],['Notes payable','notes'],['Total current liabilities','cl',true],['Long-term debt','ltd'],...(q?.official?[['Total liabilities','liabilities',true]]:[]),['Common stock','common'],['Retained earnings','retained'],['Total common equity','equity',true],...(q?.official?[['Total liabilities and equity','assets',true]]:[])];
 return '<h3>'+E(d.name)+' · income statement</h3><p class="smalltext muted">Amounts in thousands of dollars. Use 2026 values for current-year ratios.</p><table><thead><tr><th>Income statement</th><th class="num">2026</th>'+(q?.official?'<th class="num">2025</th>':'')+'</tr></thead><tbody>'+income.map(([label,key])=>'<tr><td>'+formulaHighlight(label,facts)+'</td><td class="num">'+cell(d[key])+'</td>'+(q?.official?'<td class="num">'+cell(p[key])+'</td>':'')+'</tr>').join('')+'</tbody></table>'+(d.shares?'<p class="smalltext" style="margin-top:15px"><strong>Market inputs:</strong> '+cell(d.shares)+' thousand common shares outstanding; share price '+cell(d.price)+'. Income and equity amounts above are in thousands.</p>':'')+'<h3>Balance sheet</h3><table><thead><tr><th>Balance sheet</th><th class="num">2026</th><th class="num">2025</th></tr></thead><tbody>'+rows.map(([label,key,total])=>'<tr '+(total?'class="total"':'')+'><td>'+E(label)+'</td><td class="num">'+cell(d[key])+'</td><td class="num">'+cell(p[key])+'</td></tr>').join('')+'</tbody></table>';
}
function officialTableMarkup(q){return q.officialTables?'<div class="official-tables">'+q.officialTables.map(t=>'<div class="statement-wrap"><table><thead><tr>'+t.headers.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(r=>'<tr>'+r.map(v=>'<td>'+E(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>').join('')+'</div>':'';}
function formulaHighlight(str,facts){
 return String(str??'').split(/(\$?\d[\d,]*(?:\.\d+)?%?)/g).map((x,i)=>{const c=i%2?formulaTokenColor(facts,x):undefined;return c===undefined?E(x):'<span class="formula-value fact-'+c+'">'+E(x)+'</span>';}).join('');
}
function formulaMarkup(raw,facts){return formulaTokens(raw).map(t=>{const c=formulaTokenColor(facts,t);return '<span class="formula-token '+(c===undefined?'':'fact-'+c)+'">'+E(t==='*'?'×':t==='/'?'÷':t)+'</span>';}).join(' ');}
function formulaHelp(q,f,a){
 if(!a.formulaHelp?.[f.id]||active?.mode==='exam')return '';
 const facts=formulaFacts(q);
 return '<div class="formula-coach" aria-live="polite"><div class="eyebrow">How to recognize it</div><p>'+E(formulaClue(q,f))+'</p><div class="eyebrow">Formula / rule</div><p class="formula-rule">'+E(formulaRule(q,f))+'</p><div class="eyebrow">Correct setup</div><div class="formula-expression" data-skip-terms>'+(f.kind==='blank'?'Leave blank':formulaMarkup(setupValue(f),facts))+'</div><div class="eyebrow">Why these values?</div><p>'+formulaHighlight(setupReason(q,f),facts)+'</p></div>';
}
function formulaBuilder(q,f,a){
 const {facts,extras,operators}=formulaPalette(q,f),tokens=formulaTokens(a.answers[f.id]),id=E(f.id);
 const open=a.builderField===f.id;
 const tokenButton=(token,label,color)=>'<button type="button" draggable="true" class="formula-palette-token '+(color===undefined?'':'fact-'+color)+'" data-action="block-add" data-setup-id="'+id+'" data-token="'+E(token)+'"><b>'+E(token==='*'?'×':token==='/'?'÷':token)+'</b>'+(label?'<small>'+E(label)+'</small>':'')+'</button>';
 return '<div class="formula-builder"><button id="answer-'+id+'" class="formula-drop" type="button" data-action="block-focus" data-setup-id="'+id+'" aria-expanded="'+open+'">'+(tokens.length?formulaMarkup(a.answers[f.id],facts):'<span class="muted">Build an input…</span>')+'<span class="formula-build-label"> '+(open?'Close':'Build')+' ›</span></button>'+
 (open?'<div class="formula-palette"><div class="row between"><strong>Build '+E(f.label)+'</strong><span class="smalltext muted">Tap or drag blocks</span></div><div class="formula-drop-zone" data-setup-id="'+id+'" aria-label="Drop formula blocks here">'+(tokens.length?tokens.map((t,i)=>'<button class="formula-token token-remove '+(formulaTokenColor(facts,t)===undefined?'':'fact-'+formulaTokenColor(facts,t))+'" data-action="block-remove" data-setup-id="'+id+'" data-index="'+i+'" title="Remove '+E(t)+'">'+E(t)+' <small>×</small></button>').join(''):'<span class="muted smalltext">Drop values and operators here</span>')+'</div><div class="row formula-edit-tools"><button class="small" data-action="block-undo" data-setup-id="'+id+'">Undo</button><button class="small" data-action="block-clear" data-setup-id="'+id+'">Clear / leave blank</button></div><div class="formula-palette-controls"><div class="eyebrow">Operators</div><div class="formula-operators">'+operators.map(t=>tokenButton(t,'')).join('')+'</div><div class="eyebrow">Constants and references</div><div class="formula-palette-grid">'+extras.map(x=>tokenButton(x.token,x.label)).join('')+'</div></div><div class="eyebrow">Values from the question</div><div class="formula-palette-grid">'+facts.map(x=>tokenButton(x.token,x.label,x.color)).join('')+'</div></div>':'')+'</div>';
}
function setupInput(qField, answers, describedBy, choices) {
 const id = E(qField.id);
 const value = String(answers[qField.id] ?? '');
 const attributes = ' id="answer-' + id + '" aria-labelledby="label-' + id;
 if (!choices) {
  return '<input' + attributes + '" data-field="' + id + '" class="' + (qField.kind === 'formula' ? 'formula-input' : '') +
   '" aria-describedby="' + describedBy + '" type="text" autocomplete="off" spellcheck="false" value="' + E(value) +
   '" placeholder="' + (qField.kind === 'formula' ? 'Excel formula' : 'Value or expression') + '">';
 }
 const entered = Object.hasOwn(answers, qField.id);
 const selected = entered ? choices.find(option => option.value === value) : null;
 const shownValue = selected?.label ?? (entered ? (value || 'Leave blank') : 'Choose an input');
 return '<details class="setup-choice-menu"><summary' + attributes + ' choice-' + id +
  '" aria-describedby="' + describedBy + '"><span id="choice-' + id + '">' + E(shownValue) + '</span></summary>' +
  '<div class="setup-option-list" role="group" aria-labelledby="label-' + id + '">' +
  choices.map(option => '<button type="button" data-action="setup-select" data-setup-id="' + id +
   '" data-value="' + E(option.value) + '" aria-pressed="' + (entered && value === option.value) + '">' + E(option.label) + '</button>').join('') +
  (entered ? '<button type="button" class="linkbtn setup-clear" data-action="setup-clear" data-setup-id="' + id + '">Clear selection</button>' : '') +
  '</div></details>';
}

function setupFormatControl() {
 return '<div class="setup-format" role="group" aria-label="Setup answer format">' +
  '<button type="button" class="small" data-action="setup-format" data-format="typed" aria-pressed="' + (setupFormat === 'typed') + '">Type inputs</button>' +
  '<button type="button" class="small" data-action="setup-format" data-format="choices" aria-pressed="' + (setupFormat === 'choices') + '">Multiple choice</button>' +
  '<button type="button" class="small" data-action="setup-format" data-format="blocks" aria-pressed="' + (setupFormat === 'blocks') + '">Formula blocks</button></div>';
}

function inputs(q,a,g){
 const choosing = setupFormat === 'choices',building=setupFormat==='blocks';
 const choices = choosing ? setupChoiceLists(q) : null;
 const guidance = building ? 'Select each row, then tap or drag given values and operators to build an unevaluated expression.' : choosing
  ? q.type === 'table' ? 'Choose an input for each row. Select Leave blank for the one unknown.' : 'Choose a value or unevaluated setup for each row.'
  : q.type === 'table'
  ? 'Leave only the unknown cell blank. Use 0 for a known absent payment or balance. Rates accept 5%, .05, or 5.'
  : q.type === 'project' ? 'Use 0 for zero-flow years. In Excel formulas, enter numbers without thousands commas.'
  : 'Enter numerical expressions with parentheses where needed. Equivalent expressions are accepted.';
 return setupFormatControl() + '<p id="input-guidance" class="smalltext muted setup-input-guidance">' + E(guidance) + '</p>' +
  '<div class="input-grid"><div class="input-grid-header"><span>' + (q.type === 'table' ? 'Variable' : 'Component') +
  '</span><span>Your input</span></div>' + q.fields.map(field => {
   const id = E(field.id);
   const grade = g?.fields.find(item => item.id === field.id);
   const note = grade?.message === field.reason ? '' : (grade?.message ?? '').replace(field.reason ?? '', '').trim();
   const feedback = grade ? '<div id="feedback-' + id + '" class="field-message ' + (grade.correct ? 'correct' : '') + '">' +
    '<strong>' + (grade.correct ? '✓ Correct.' : 'Review.') + '</strong> ' + E(note) +
    '<span class="field-setup-line"><b>Formula</b> '+E(formulaRule(q,field))+'</span><span class="field-setup-line"><b>Setup</b> <code>' + (field.kind==='blank'?'Leave blank':formulaMarkup(setupValue(field),formulaFacts(q))) + '</code></span>' +
    '<span class="field-setup-line">' + formulaHighlight(setupReason(q, field),formulaFacts(q)) + '</span></div>' : '';
   return '<div class="input-row ' + (grade ? (grade.correct ? 'good' : 'bad') : '') + '">' +
    '<span id="label-' + id + '" class="setup-field-label">' + E(field.label) + (active?.mode==='exam'?'':' <button type="button" class="formula-guide-button" data-action="formula-guide" data-setup-id="'+id+'" aria-label="Explain '+E(field.label)+'" aria-expanded="'+!!a.formulaHelp?.[field.id]+'">'+icon('hint')+'<span>Guide</span></button>') + '</span>' +
    (building?formulaBuilder(q,field,a):setupInput(field, a.answers, grade ? 'feedback-' + id : 'input-guidance', choices?.get(field.id))) + formulaHelp(q,field,a) + feedback + '</div>';
  }).join('') + '</div>';
}
function financialStatements(question) {
 if (!question.data) return '';
 return '<details class="statement-details" open><summary>View the financial statements</summary><div class="statement-wrap">' +
  statementHTML(question.data,question) + '</div></details>';
}

function freezeQuestion(content) {
 return '<section class="question-freeze" aria-label="Pinned question"><div class="question-prompt-scroll" tabindex="0">' +
  content + '</div></section>';
}

function setupNotice(q) {
 const text = q.type === 'mcq' ? 'Choose the concept or correct setup.' :
  q.type === 'table' ? 'Enter known inputs; leave only the target blank. Keep arithmetic unevaluated.' :
  q.type === 'project' ? 'Set up the timeline and Excel formula; leave arithmetic unevaluated.' :
  'Enter each input or expression; leave arithmetic unevaluated.';
 return '<p class="setup-notice">' + icon('check') + '<span><strong>' +
  (q.type === 'mcq' ? 'No calculations.' : 'Setup only.') + '</strong> ' + E(text) + '</span></p>';
}

let questionFreezeObserver;
function syncFrozenQuestion() {
 questionFreezeObserver?.disconnect();
 const freeze = $('.question-freeze');
 if (!freeze?.getBoundingClientRect || !document.documentElement.style) return;
 const measure = () => document.documentElement.style.setProperty('--question-freeze-height',
  Math.ceil(freeze.getBoundingClientRect().height) + 'px');
 measure();
 if (typeof ResizeObserver !== 'undefined') {
  questionFreezeObserver = new ResizeObserver(measure);
  questionFreezeObserver.observe(freeze);
 }
}

function questionBody(q, entry, grade, guided) {
 // Setup instructions are already shown in the compact notice above the prompt.
 const stem = studyStem(q).split(/\n\s*\nSetup only\b/i)[0].trim();
 const answer = q.type === 'mcq' ? mcqOptions(q, entry) : inputs(q, entry, grade);
 const statements = financialStatements(q);
 if (!guided||q.officialTables) return freezeQuestion('<p class="question-stem formula-prompt">' + formulaHighlight(stem,formulaFacts(q)) + '</p>') + officialTableMarkup(q) + statements + answer;
 const {facts, task, statement} = guidedPrompt(q, stem);
 const example = studyExample(q);
 const hasDetails = facts.length > 0 || Boolean(statements);
 const firstHeading = statement ? 'Read the statement' : hasDetails ? 'Start with the details' : 'Read the prompt';
 const detailText = facts.length > 1
  ? '<ul class="guided-facts">' + facts.map(fact => '<li>' + formulaHighlight(fact,formulaFacts(q)) + '</li>').join('') + '</ul>'
  : facts.length ? '<p class="guided-prompt">' + formulaHighlight(facts[0],formulaFacts(q)) + '</p>' : '';
 const exampleMarkup = example ? '<details class="guided-example"><summary>See a small worked example</summary>' +
  '<div class="guided-example-body"><p><strong>Example</strong> ' + E(example[0]) +
  '</p><p><strong>What to notice</strong> ' + E(example[1]) + '</p></div></details>' : '';
 const prompt = '<h2 class="guided-freeze-heading">1. ' + firstHeading + '</h2>' + detailText +
  '<p class="guided-prompt' + (hasDetails && detailText ? ' guided-freeze-task' : '') + '">' +
  (hasDetails && detailText ? '<strong>Task: </strong>' : '') + formulaHighlight(task,formulaFacts(q)) + '</p>';
 // The pinned prompt is a direct child of the question card, so it stays
 // visible during answer entry, hints, explanations and worked solutions.
 return exampleMarkup + freezeQuestion(prompt) + '<div class="guided-question">' +
  statements + '<section class="guided-step guided-inputs" aria-labelledby="guided-try"><h2 id="guided-try">2. Try it</h2>' +
  answer + '</section></div>';
}

function solution(q){
 if (q.type === 'mcq') return '<p><strong>Correct answer:</strong> ' + E(q.options.find(o=>o.correct).text) + '</p><p>' + E(q.explanation) + '</p>';
 return setupBreakdown(q) + setupSummary(q);
}
function feedback(q,a,g,guided=false){const cls=g.correct?'good':g.score>0?'partial':'bad';return`<section class="feedback ${cls}" aria-label="Answer feedback">${guided?'<h2 class="guided-feedback-heading">3. Connect it to the rule</h2>':''}<div class="feedback-title"><strong>${g.correct?'✓ Correct. Nice work.':g.score>0?'Partly correct. Check the highlighted inputs.':'Let’s look at the reasoning.'}</strong><span class="chip">${fmt(g.score,2)} / ${q.points}</span></div><p>${E(q.type==='mcq'?g.explanation:'The setup and reason for each entry are shown under the inputs.')}</p>${q.type==='mcq'?'':setupSummary(q)}<p id="edited-feedback" class="smalltext" hidden>Answer edited since this check. Check again to update the feedback.</p><details class="solution" ${a.revealed?'open':''}><summary>${q.type==='mcq'?'See the correct answer and worked explanation':'See the full worked setup'}</summary><div class="solution-content">${solution(q)}</div></details></section>`;}
function renderExam(){screen='exam';if(!active)return renderHome();const q=current(),a=response(q);const guided=bottomUp&&active.mode==='practice';if(!hasAnswer(q,a))a.confidence='';const g=a.shown&&!a.dirty?gradeQuestion(q,a.answers):null;$('#app').innerHTML=header(true)+`<main id="main" class="wrap exam-layout ${isNavOpen()?'nav-is-open':'nav-is-closed'}"><aside class="left-rail"><button class="nav-home wide" data-action="home">${icon('home')}Home</button><nav id="question-navigator" class="exam-nav ${isNavOpen()?'open':''}" aria-label="Exam questions" ${isNavOpen()?'':'hidden'}>${nav()}</nav></aside><section class="exam-main"><div class="exam-overline"><button class="small mobile-nav-toggle" data-action="nav-toggle" aria-controls="question-navigator" aria-expanded="${isNavOpen()}">${icon('grid')}Questions</button><span>Question ${active.position+1} of ${active.exam.questions.length}</span><span id="timer-mobile" class="timer mobile-timer"></span><span>${active.exam.kind==='official'?E(practiceHistoryName(active)):active.exam.kind==='quick'?'Quick Study':active.mode==='exam'?'Exam mode':'Practice mode'} · <strong>${q.points} points</strong></span></div><article class="card question-card" aria-labelledby="question-title"><div class="question-heading"><div><span class="eyebrow">Module ${TOPICS[q.topic].module} · ${E(TOPICS[q.topic].title)}</span><h1 id="question-title">${questionNo(q)}. ${E(q.title)}</h1></div><button class="iconbtn ${a.flag?'active':''}" data-action="flag" aria-pressed="${!!a.flag}" aria-label="${a.flag?'Unflag':'Flag'} this question" title="Flag for review">${icon('flag')}</button></div>${setupNotice(q)}${questionBody(q,a,g,guided)}<div class="confidence" role="group" aria-label="Confidence in this answer"><span>How sure are you? <span class="smalltext">Optional</span></span>${['Confident','Unsure','Guessing'].map(c=>`<button data-action="confidence" data-value="${c}" aria-pressed="${a.confidence===c}" class="${a.confidence===c?'active':''}" ${hasAnswer(q,a)?'':'disabled title="Enter an answer first"'}>${c}</button>`).join('')}</div>${a.hints?`<section class="hint-box" aria-label="Question hints"><h3>Hint${a.hints>1?'s':''} for this question</h3>${questionHints(q).slice(0,a.hints).map((h,i)=>`<p><strong>${i+1}.</strong> ${E(h)}</p>`).join('')}${operationHints(q)}${a.hints<questionHints(q).length?'<button class="small" data-action="hint" style="margin-top:14px">Another hint</button>':'<button class="small" data-action="reveal" style="margin-top:14px">Show worked solution</button>'}</section>`:''}${g?feedback(q,a,g,guided):a.revealed?`<section class="feedback partial">${guided?'<h2 class="guided-feedback-heading">3. Connect it to the rule</h2>':'<h3>Worked solution</h3>'}<div class="solution-content" style="margin-top:15px">${solution(q)}</div></section>`:''}<div class="question-meta"><span>${q.official?'Official practice final':'Review PDF'} · pp. ${E(q.source.pages)}</span><button class="linkbtn question-source" data-action="source">What to review</button>${active.mode==='practice'&&!q.official?'<button class="linkbtn" data-action="replace">Fresh variation of this question</button>':''}</div></article><div class="question-foot"><button data-action="hint" ${active.mode==='exam'?'disabled title="Hints are available in practice mode"':''}>${icon('hint')}Hint${a.hints?' ('+a.hints+')':''}</button><span class="smalltext muted"><span data-cloud-status>${E(cloudSync?.status||'Saved on this device')}</span></span><button class="footer-finish" data-action="finish">${icon('flag')}Finish & review</button></div></section></main>`;$('#floating').innerHTML=`<div class="floating-dock" role="group" aria-label="Current question navigation and check"><button data-action="previous" class="dock-previous" ${active.position===0?'disabled':''}><span aria-hidden="true">‹</span> Previous</button><button data-action="next" class="dock-next" ${active.position===active.exam.questions.length-1?'disabled':''}>Next question <span aria-hidden="true">›</span></button><button class="primary dock-check" data-action="check" ${active.mode==='exam'?'disabled title="Submit the exam to see answers and explanations"':''}>${icon('check')}Check answer</button></div>`;linkCourseTerms($('#app'));syncFrozenQuestion();updateTimer();}
function showModal(title,body,actions=''){const d=$('#modal');d.classList.remove('profile-picker-dialog','profile-picker-required');modalConfirm=null;d.innerHTML=`<div class="modal-head"><h2 id="modal-title">${E(title)}</h2><button class="iconbtn ghost" data-action="close-modal" aria-label="Close dialog">${icon('close')}</button></div>${body}${actions?`<div class="modal-actions">${actions}</div>`:''}`;linkCourseTerms(d);if(!d.open)d.showModal();}
function confirmAction(title,body,label,fn){showModal(title,`<p>${body}</p>`,`<button data-action="close-modal">Cancel</button><button class="primary" data-action="confirm">${E(label)}</button>`);modalConfirm=fn;}
function check(){
 if (active.mode !== 'practice') return;
 const q = current(), a = response(q);
 const g = gradeQuestion(q, a.answers);
 if (!g.answered) return toast('Enter an answer first. Leave only the requested unknown blank.');
 a.first ??= {score:g.score,max:g.max,assisted:!!(a.hints||a.revealed)};
 a.shown = true;
 a.dirty = false;
 a.checks++;
 persist();
 renderExam();
 const review = bottomUp && q.type !== 'mcq'
  ? $('.field-message:not(.correct)') ?? $('.field-message')
  : $('.feedback');
 review?.scrollIntoView({behavior:bottomUp?'instant':'smooth',block:'nearest'});
}

function hint(){if(active.mode!=='practice')return;const q=current(),a=response(q);a.hints=Math.min((a.hints||0)+1,questionHints(q).length);persist();renderExam();$('.hint-box')?.scrollIntoView({behavior:'smooth',block:'nearest'});}
function finish(){const s=summarize(active.exam,active.responses);confirmAction('Finish this attempt?',`You have attempted ${s.answered} of ${active.exam.questions.length} questions. ${s.answered<active.exam.questions.length?'Unanswered questions receive zero points. ':''}Your report will include every question, answer choice, explanation, and an exact-set retry link.`,'Finish & build report',()=>complete());}
function complete(expired=false){for(const q of active.exam.questions){const a=response(q),g=gradeQuestion(q,a.answers);a.first??={score:g.score,max:g.max,assisted:!!(a.hints||a.revealed)};}active.finished=true;active.finishedAt=Date.now();active.expired=expired;persist(true);renderReport();window.scrollTo(0,0);}
function reviewBody(row){const {q,answers,grade}=row;return`<p class="formula-prompt">${formulaHighlight(studyStem(q),formulaFacts(q))}</p>${officialTableMarkup(q)}${q.data?`<details class="statement-details" style="margin-top:17px"><summary>Financial statements for this question</summary><div class="statement-wrap">${statementHTML(q.data,q)}</div></details>`:''}${q.type==='mcq'?`<div class="review-options">${q.options.map((o,i)=>`<div class="review-option ${o.correct?'good':answers.choice===o.id?'bad':''}"><strong>${String.fromCharCode(65+i)}.</strong> ${E(o.text)} ${o.correct?'<span class="chip good">Correct answer</span>':''}${answers.choice===o.id?'<span class="chip">Your choice</span>':''}</div>`).join('')}</div>${!answers.choice?'<p class="muted">No answer selected.</p>':''}`:setupBreakdown(q,answers)}<div class="review-explanation"><strong>Why:</strong> ${q.type==='mcq'?E(q.explanation):'Review how the inputs fit the setup above.'}${q.type==='mcq'&&answers.choice&&!grade.correct?`<p><strong>Your selected option:</strong> ${E(q.options.find(o=>o.id===answers.choice)?.why||'')}</p>`:''}${grade.fields.filter(f=>!f.correct).map(f=>`<p><strong>${E(f.label)}:</strong> ${E(f.message)}</p>`).join('')}</div>${q.type==='mcq'?'':setupSummary(q)}<p class="smalltext muted" style="margin-top:12px">${q.official?'Official practice final':'Review PDF'} pp. ${E(q.source.pages)} · ${row.hints} hint${row.hints===1?'':'s'}${row.revealed?' · Solution revealed':''}${row.confidence?' · '+E(row.confidence):''}${row.first?' · First check '+fmt(row.first.score,2)+'/'+q.points:''}</p>`;}
function reportData(){const s=summarize(active.exam,active.responses);const priorities=Object.entries(s.topics).map(([id,t])=>({id,...t,weak:(t.max-t.firstScore)+t.max*.15*t.hints/Math.max(1,t.questionIds.length)+t.max*.1*s.rows.filter(r=>r.q.topic===id&&r.confidence==='Guessing').length/Math.max(1,t.questionIds.length)})).sort((a,b)=>b.weak-a.weak);return{s,priorities};}
function renderReport(){closeCheat(false);screen='report';$('#floating').innerHTML='';const{s,priorities}=reportData();const weak=s.rows.filter(r=>!r.grade.correct||r.hints||r.revealed||r.confidence==='Guessing'||(r.first&&r.first.score<r.q.points));$('#app').innerHTML=header()+`<main id="main" class="wrap report"><section class="report-header"><span class="eyebrow">Your study report · Exam ${E(active.exam.seed)}</span><h1>Know what to work on next.</h1><p class="muted">${active.exam.kind==='official'?E(practiceHistoryName(active)):active.exam.kind==='quick'?'Quick Study':active.mode==='exam'?'Timed exam':'Practice'} completed ${date(active.finishedAt)}${active.expired?' · Time expired':''}. Use the first-check results to spot what needs another independent attempt.</p></section><div class="score-grid"><div class="score-card"><strong>${fmt(s.score,1)}<span class="muted" style="font-size:1rem"> / ${s.max}</span></strong><p>Latest-answer score · ${fmt(s.score/s.max*100,1)}%</p></div><div class="score-card"><strong>${fmt(s.rows.reduce((x,r)=>x+(r.first?.score??r.grade.score),0),1)}</strong><p>First-check points out of ${s.max}</p></div><div class="score-card"><strong>${s.assisted}</strong><p>Questions using hints / solutions</p></div><div class="score-card"><strong>${s.answered}<span class="muted" style="font-size:1rem"> / ${s.rows.length}</span></strong><p>Questions attempted</p></div></div><div class="notice">Written groups are each worth 10 points, split equally across their inputs for practice feedback. This is a practice rubric, not the professor’s detailed grading rubric. Blank unanswered groups score zero.</div><div class="report-toolbar row"><button class="primary" data-action="retry">Retry exact set</button><button data-action="retry-missed" ${weak.length?'':'disabled'}>Review ${weak.length} to revisit</button><button data-action="share">Copy exam link</button><button data-action="new-exam">Fresh full exam</button><button data-action="quick-start">Fresh Quick Study</button></div><section class="report-section"><h2>Your next study priorities</h2><div class="priority-grid">${priorities.slice(0,3).map((t,i)=>`<article class="card priority-card"><span class="eyebrow">${t.weak>0?['Start here','Then review','Reinforce next'][i]:'Keep it fresh'}</span><h3 style="margin-top:9px">${E(TOPICS[t.id].title)}</h3><span class="chip ${t.firstScore/t.max>=.8?'good':'warn'}">First check ${fmt(t.firstScore,1)} / ${t.max}</span><ul>${TOPICS[t.id].study.map(x=>`<li>${E(x)}</li>`).join('')}</ul>${t.mistakes.length?`<p class="smalltext"><strong>Inputs to revisit:</strong> ${E([...new Set(t.mistakes)].slice(0,6).join(', '))}.</p>`:''}<p class="smalltext muted" style="margin:14px 0">Read review PDF pp. ${E(TOPICS[t.id].pages)}, then retry without hints.</p><button class="small" data-action="retry-topic" data-topic="${t.id}">Retry these questions</button></article>`).join('')}</div></section><section class="report-section"><h2>Every topic at a glance</h2>${active.exam.kind==='quick'?`<p class="muted sample-note">This short set assessed ${priorities.length} of 14 modules. Topics absent from this report have not been assessed; use a full exam for broader coverage.</p>`:''}<div class="topic-table table-scroll"><table><thead><tr><th>Topic / review pages</th><th>Latest score</th><th>First check</th><th>Help used</th><th>Review</th></tr></thead><tbody>${priorities.map(t=>`<tr><td><strong>${E(TOPICS[t.id].title)}</strong><br><span class="muted">pp. ${E(TOPICS[t.id].pages)}</span></td><td><div class="scorebar"><span><i style="width:${t.score/t.max*100}%"></i></span>${fmt(t.score,1)}/${t.max}</div></td><td>${fmt(t.firstScore,1)}/${t.max}</td><td>${t.hints}</td><td><button class="small" data-action="topic-report" data-topic="${t.id}">Study notes</button></td></tr>`).join('')}</tbody></table></div></section><section class="report-section"><div class="row between" style="margin-bottom:16px"><div><h2>All questions & answers</h2><p class="muted smalltext" style="margin-top:7px">The complete set is preserved, including every answer option and your inputs.</p></div><div class="row"><button class="small" data-action="expand-reviews">Expand all</button><button class="small" data-action="print-report">Print report / PDF</button></div></div>${s.rows.map(r=>`<details class="review-question" ${!r.grade.correct||r.hints?'open':''}><summary><span class="chip ${r.grade.correct?'good':'bad'}">${r.grade.correct?'✓':'Review'}</span><span><strong>${questionNo(r.q)}. ${E(r.q.title)}</strong><small>${E(TOPICS[r.q.topic].title)} · ${fmt(r.grade.score,2)}/${r.q.points}${r.confidence==='Guessing'?' · Guessed':''}</small></span></summary><div class="review-body">${reviewBody(r)}</div></details>`).join('')}</section><section class="report-section card"><h2>Keep this set. Take it anywhere.</h2><p class="muted" style="margin-top:12px">The exam link reproduces the same question text, option order, numbers, and variations. It contains no answers you entered. Your backup includes this report and your progress for import on another device.</p><div class="row" style="margin-top:20px"><button data-action="share">Copy exact-set link</button><button data-action="export-attempt">Download this attempt</button><button data-action="print-exam">Print blank exam</button><button data-action="export-all">Back up all progress</button></div></section></main>`;linkCourseTerms($('#app'));}
function showTopic(id){const t=TOPICS[id];showModal(t.title,`<p class="muted">Module ${t.module} · 107-page review, pp. ${E(t.pages)}</p><p style="margin-top:16px"><strong>${E(t.rule)}</strong></p><ul class="tip-list">${t.study.map(x=>`<li>${E(x)}</li>`).join('')}</ul><p class="smalltext muted">Review the underlying idea, then redo the matching questions with hints closed. A correct answer after help is useful practice; an independent retry is the stronger check.</p>`);}
function showCheat(){
 const panel = $('#reference');
 panel.innerHTML = `<div class="reference-head">
  <div class="row between"><h2 id="reference-title">Cheat sheet</h2><button class="iconbtn" data-action="close-cheat" aria-label="Close cheat sheet">${icon('close')}</button></div>
  <select id="cheat-jump" class="reference-jump" aria-label="Jump to formula section">
   <option value="" disabled selected>Jump to formula section</option>
   ${CHEAT.map(([name], i) => `<option value="ref-${i}">${E(name)}</option>`).join('')}
  </select>
 </div>
 <div class="reference-scroll">${CHEAT.map(([name, formulas], i) => `<section class="reference-section" id="ref-${i}"><h3>${E(name)}</h3>${formulas.map(([label, value]) => `<div class="formula"><strong>${E(label)}</strong><p>${E(value)}</p></div>`).join('')}</section>`).join('')}</div>`;
 linkCourseTerms(panel);
 panel.hidden = false;
 $('[data-action=cheat]')?.setAttribute('aria-expanded', 'true');
 $('#reference-shade').hidden = false;
 panel.querySelector('button').focus({preventScroll: true});
}
function closeCheat(restoreFocus=true){
 const panel = $('#reference');
 if (panel.hidden) return;
 panel.hidden = true;
 $('#reference-shade').hidden = true;
 const trigger = $('[data-action=cheat]');
 trigger?.setAttribute('aria-expanded', 'false');
 if (restoreFocus) trigger?.focus({preventScroll: true});
}
function jumpToFormula(id){
 const section = document.getElementById(id);
 if (!section) return;
 const scrollArea = $('.reference-scroll');
 const top = scrollArea.scrollTop + section.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top;
 scrollArea.scrollTo({top: Math.max(0, top - 16), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
function download(name,data,type='application/json'){const url=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function copyShareUrl(url, success, title, description){
 try {
  await navigator.clipboard.writeText(url);
  toast(success);
 } catch {
  showModal(title, `<p>${E(description)}</p><textarea id="copy-url" aria-label="Share link" readonly style="width:100%;margin-top:16px" rows="4">${E(url)}</textarea>`);
  $('#copy-url').select();
 }
}
async function copyLink(){
 if(location.protocol==='file:'){showModal('Share an offline set',`<p>You opened the portable HTML copy. Share the HTML file and exam code <strong>${E(active?.exam.seed||'')}</strong> to reproduce a standard set. To preserve replaced questions, focused sets, and answers exactly, download an attempt backup and import it on the other device.</p>`,`<button data-action="export-attempt">Download this attempt</button><button data-action="close-modal">Done</button>`);return;}
 await copyShareUrl(link(), 'Exact exam link copied. Your responses are not included.', 'Share this exact set', 'Copy this link to open the same questions and option order on any device.');
}
async function copyHomeLink(){
 const url = location.protocol === 'file:' ? 'https://anhquant.github.io/FinFinal/' : link(null);
 await copyShareUrl(url, 'Fresh session link copied.', 'Share a fresh session', 'Copy this link to let someone start their own exam or Quick Study.');
}
function retry(indices=null){const e=structuredClone(active.exam);if(indices){e.questions=e.questions.filter(q=>indices.includes(q.index));e.only=e.questions.map(q=>q.index);e.title='Focused review';}startAttempt(e,'practice');}
function printExam(report=false){const s=report?reportData().s:null;$('#print-root').innerHTML=`<h1>Exam Studio · ${report?'Study report':'Blank practice final'}</h1><p>BUS1 170 · Set ${E(active.exam.seed)} · ${active.exam.questions.length} questions · ${active.exam.questions.reduce((s,q)=>s+q.points,0)} points</p><p>Exact-set retry link: ${E(link())}</p>${report?`<p><strong>Latest score: ${fmt(s.score,1)}/${s.max}.</strong> Written partial credit is a practice rubric.</p>${reportData().priorities.map(t=>`<h3>${E(TOPICS[t.id].title)} · review pp. ${E(TOPICS[t.id].pages)}</h3><ul>${TOPICS[t.id].study.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`).join('')}`:''}${active.exam.questions.map((q,i)=>`<section class="print-question"><h2>${questionNo(q)}. ${E(q.title)} (${q.points} points)</h2>${report?reviewBody(s.rows[i]):`<p class="formula-prompt">${formulaHighlight(studyStem(q),formulaFacts(q))}</p>${officialTableMarkup(q)}${q.data?statementHTML(q.data,q):''}${q.type==='mcq'?q.options.map((o,j)=>`<div class="print-choice">${String.fromCharCode(65+j)}. ${E(o.text)}</div>`).join(''):`<table><thead><tr><th>Component</th><th>Your input</th></tr></thead><tbody>${q.fields.map(f=>`<tr><td>${E(f.label)}</td><td style="width:50%"><div class="print-blank"></div></td></tr>`).join('')}</tbody></table>`}`}</section>`).join('')}`;window.print();}
function notebook(){const rows=[];for(const a of db.attempts){for(const r of summarize(a.exam,a.responses).rows){if(r.first&&r.first.score<r.q.points)rows.push({a,r});}}showModal('Mistake notebook',rows.length?`<p class="muted">First-check mistakes from your saved attempts. Open a report to see the full question, answer options, and retry controls.</p><div class="history-list">${rows.slice(0,40).map(({a,r})=>`<div class="history-item"><div><strong>${E(TOPICS[r.q.topic].title)}</strong><p>Set ${E(a.exam.seed)} · Q${questionNo(r.q,a.exam)} · First check ${fmt(r.first.score,1)}/${r.q.points}</p></div><button class="small" data-action="report-history" data-id="${E(a.id)}">Review</button></div>`).join('')}</div>`:'<p class="muted">Your first-check mistakes will collect here as you practice. Hints and later improvements stay recorded separately.</p>');}
function updateTimer(){
 trackPracticeTime();
 if(screen!=='exam'||!active)return;
 if(practiceClock&&Date.now()-lastPracticeSave>=15000){lastPracticeSave=Date.now();persist(true);}
 const timed=active.mode==='exam',left=timed?Math.max(0,active.deadline-Date.now()):0;
 const text=timed?`${Math.floor(left/60000).toString().padStart(2,'0')}:${Math.floor(left/1000%60).toString().padStart(2,'0')}`:'Untimed';
 for(const id of ['#timer','#timer-mobile']){const t=$(id);if(t){t.textContent=text;t.classList.toggle('urgent',timed&&left<10*60000);}}
 if(timed&&!left&&!active.finished){$('#modal').close();complete(true);toast('Time is up. Your answers were saved and your report is ready.');}
}
function navigate(n){if(matchMedia('(max-width:720px)').matches)navOpen=false;active.position=Math.min(active.exam.questions.length-1,Math.max(0,n));persist();renderExam();window.scrollTo(0,0);$('#question-title')?.setAttribute('tabindex','-1');$('#question-title')?.focus({preventScroll:true});}
function saveSetupEntry(id, value) {
 const entry = response(current());
 if (value === undefined) delete entry.answers[id];
 else entry.answers[id] = value;
 entry.dirty = true;
 syncConfidence();
 const note = $('#edited-feedback');
 if (note) note.hidden = false;
 persist();
}

let formulaDrag=null;
document.addEventListener('dragstart',e=>{const b=e.target.closest?.('[data-action="block-add"]');if(!b)return;formulaDrag={id:b.dataset.setupId,token:b.dataset.token};e.dataTransfer?.setData('text/plain',b.dataset.token);if(e.dataTransfer)e.dataTransfer.effectAllowed='copy';});
document.addEventListener('dragover',e=>{if(formulaDrag&&e.target.closest?.('.formula-drop-zone,.formula-drop'))e.preventDefault();});
document.addEventListener('drop',e=>{const target=e.target.closest?.('.formula-drop-zone,.formula-drop');if(!formulaDrag||!target||screen!=='exam')return;e.preventDefault();const id=target.dataset.setupId,field=current()?.fields?.find(f=>f.id===id);if(!field)return;const palette=formulaPalette(current(),field);if([...palette.facts.map(x=>x.token),...palette.extras.map(x=>x.token),...palette.operators].includes(formulaDrag.token)){const entry=response(current());entry.builderField=id;saveSetupEntry(id,[...formulaTokens(entry.answers[id]),formulaDrag.token].join(' '));renderExam();}formulaDrag=null;});
document.addEventListener('dragend',()=>{formulaDrag=null;});
document.addEventListener('input',e=>{
 if(screen==='practice'&&e.target.id==='quick-mcq'){setQuickMix(e.target.value);return;}
 if (screen === 'terms' && e.target.id === 'term-search') {
  termQuery = e.target.value;
  resetTermDeck();
  renderTermResults(false);
 }
 if (screen === 'exam' && e.target.matches('[data-field]')) saveSetupEntry(e.target.dataset.field, e.target.value);
});
document.addEventListener('change',e=>{if(screen==='practice'&&e.target.id==='quick-mcq'){setQuickMix(e.target.value);return;}if(screen==='practice'&&e.target.id==='practice-module'){practiceModule=Object.hasOwn(TOPICS,e.target.value)?e.target.value:'';savePracticePreferences();renderPractice();$('#practice-module')?.focus({preventScroll:true});return;}if(screen==='terms'&&e.target.id==='term-module'){termModule=e.target.value;resetTermDeck();renderTermResults();return;}if(e.target.name==='choice'&&screen==='exam'){const a=response(current());a.answers.choice=e.target.value;a.dirty=true;persist();renderExam();}if(e.target.id==='cheat-jump')jumpToFormula(e.target.value);});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action;try{switch(a){
 case'home':goHome();break;
 case'toggle-bottom-up':{
  bottomUp = !bottomUp;
  document.documentElement.dataset.studyLayout = bottomUp ? 'bottom-up' : 'standard';
  b.setAttribute('aria-checked', String(bottomUp));
  const state = b.querySelector('[data-study-layout-state]');
  if (state) state.textContent = bottomUp ? 'On' : 'Off';
  try { studyStorage.setItem(BOTTOM_UP, bottomUp ? 'on' : 'off'); } catch {}
  if (termDeckReady) {
   termRevealed = false;
   if (screen === 'terms') {beginLearnSession();renderTermResults();}
   else persistLearnProgress();
  }
  break;
 }
 case'open-practice':openPractice();break;
 case'terms-review':openTermsReview();break;
 case'terms-tab':{
  if (!LEARN_TABS.includes(b.dataset.tab)) break;
  if(termsTab!==b.dataset.tab){beginLearnSession();termsTab=b.dataset.tab;}
  renderTermsReview();
  (termsTab === 'cards' ? $('.term-flashcard') ?? $('[data-action=terms-tab][aria-pressed=true]') : $('[data-action=terms-tab][aria-pressed=true]'))?.focus({preventScroll:true});
  break;
 }
 case'term-flip':case'term-next':case'term-previous':case'term-shuffle':redrawTermCard(a);break;
 case'study-profiles':showStudyProfiles();break;
 case'profile-create':showAnimalChoices();break;
 case'profile-manage':showStudyProfiles(profileLaunchRequired,b.dataset.manage==='true');break;
 case'profile-create-choice':if(Object.hasOwn(learnProfiles.profiles,b.dataset.profile))toast('That animal is already taken.');else switchStudyProfile(b.dataset.profile);break;
 case'device-link':if(cloudSync?.signedIn){cloudSync.sync();showDeviceLink();}else toast('Reconnect to cloud sync first.');break;
 case'copy-device-link':{const value=cloudSync?.deviceLink();if(!value)break;try{await navigator.clipboard.writeText(value);toast('Private device link copied.');}catch{$('#device-link-input')?.focus();$('#device-link-input')?.select();toast('Select and copy the private link.');}break;}
 case'sync-now':if(cloudSync?.signedIn){const ok=await cloudSync.sync(true);toast(ok?'Your profiles are synced.':cloudSync.status);}break;
 case'sync-reload':location.reload();break;
 case'export-profiles':download('Exam_Studio_all_profiles.json',fullProfileBackup());break;
 case'import-profiles':$('#import-profiles-file').click();break;
 case'profile-select':switchStudyProfile(b.dataset.profile);break;
 case'profile-delete':requestDeleteProfile(b.dataset.profile);break;
 case'history-view':showSessionHistory(b.dataset.kind,b.dataset.id);break;
 case'history-replay':replaySession(b.dataset.kind,b.dataset.id);break;
 case'profile-open':showAnimalChoices();break;
 case'match-select':case'match-hint':case'match-next':case'match-clear':updateMatch(a,b.dataset.side,b.dataset.termId);break;
 case'learn-restart':restartLearnPass();break;
 case'define-term':showTerm(b.dataset.termId);break;
 case'close-term':$('#term-dialog').close();break;
 case'theme':{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;b.setAttribute('aria-pressed',String(t==='dark'));try{studyStorage.setItem('exam-studio.theme',t);}catch{}break;}
 case'mode':homeMode=b.dataset.mode;renderPractice();break;
 case'start':startAttempt(shared||freshModuleExam(),!shared&&practiceModule?'practice':homeMode);break;
 case'quick-mix-count':if(screen==='practice')setQuickMix(b.dataset.value);break;
 case'official-part':if(['mcq','written'].includes(b.dataset.part))startAttempt(makeOfficialSection(b.dataset.part),'practice');break;
 case'official-start':startAttempt(makeOfficialExam(),'practice');break;
 case'official-timed':startAttempt(makeOfficialExam(),'exam');break;
 case'quick-start':startAttempt(makeQuickExam(newConfiguredQuickSeed(practiceModule,quickCount())),'practice');break;
 case'seed-start':{const val=$('#seed-input').value.trim();if(!/^[a-z0-9-]{1,40}$/i.test(val))return toast('Use an exam code containing letters, numbers, or hyphens.');startAttempt(/^QS5?-/i.test(val)?makeQuickExam(val):makeExam(val));break;}
 case'topic-start':{const id=$('#topic-select').value,ex=makeExam(newSeed());ex.only=ex.questions.filter(q=>q.topic===id).map(q=>q.index);ex.questions=ex.questions.filter(q=>q.topic===id);ex.title=TOPICS[id].title+' practice';startAttempt(ex,'practice');break;}
 case'resume':case'report-history':{const found=db.attempts.find(x=>x.id===b.dataset.id);if(!found)break;$('#modal').close();persist(true);active=found;setUrl(active.exam);persist(true);if(active.finished)renderReport();else renderExam();window.scrollTo(0,0);break;}
 case'next':navigate(active.position+1);break;case'previous':navigate(active.position-1);break;case'jump':navigate(+b.dataset.index);break;
 case'nav-toggle':navOpen=!isNavOpen();renderExam();if(navOpen)$('#question-navigator')?.scrollIntoView({behavior:'smooth',block:'start'});else $('[data-action=nav-toggle]')?.focus();break;
 case'flag':{const a=response(current());a.flag=!a.flag;persist();renderExam();break;}
 case'confidence':{const q=current(),a=response(q);a.confidence=hasAnswer(q,a)?a.confidence===b.dataset.value?'':b.dataset.value:'';persist();renderExam();break;}
 case'setup-format':{
  if (setupFormat === b.dataset.format) break;
  setupFormat = b.dataset.format;
  try { studyStorage.setItem(SETUP_FORMAT, setupFormat); } catch {}
  renderExam();
  $('[data-action=setup-format][aria-pressed=true]')?.focus({preventScroll:true});
  break;
 }
 case'formula-guide':{
  if(active.mode==='exam')break;
  const entry=response(current()),id=b.dataset.setupId;
  entry.formulaHelp??={};entry.formulaHelp[id]=!entry.formulaHelp[id];
  if(entry.formulaHelp[id]){entry.revealed=true;entry.hints=Math.max(1,entry.hints||0);}
  persist();renderExam();break;
 }
 case'block-focus':{const entry=response(current());entry.builderField=entry.builderField===b.dataset.setupId?'':b.dataset.setupId;renderExam();break;}
 case'block-add':case'block-remove':case'block-undo':case'block-clear':{
  const id=b.dataset.setupId;
  if(!current()?.fields?.some(f=>f.id===id))break;
  const entry=response(current()),tokens=formulaTokens(entry.answers[id]);
  if(a==='block-add')tokens.push(b.dataset.token);else if(a==='block-remove')tokens.splice(+b.dataset.index,1);else if(a==='block-undo')tokens.pop();else tokens.length=0;
  saveSetupEntry(id,tokens.join(' '));renderExam();break;
 }
 case'setup-select':case'setup-clear':{
  const id = b.dataset.setupId;
  if (!current()?.fields?.some(field => field.id === id)) break;
  saveSetupEntry(id, a === 'setup-clear' ? undefined : b.dataset.value);
  renderExam();
  const summary = document.getElementById('answer-' + id);
  summary?.focus({preventScroll:true});
  summary?.scrollIntoView({block:'nearest'});
  break;
 }
 case'check':check();break;case'hint':hint();break;
 case'reveal':{response(current()).revealed=true;persist();renderExam();$('.feedback')?.scrollIntoView({behavior:'smooth',block:'nearest'});break;}
 case'cheat':if ($('#reference').hidden) showCheat(); else closeCheat(); break;
 case'close-cheat':closeCheat();break;
 case'finish':finish();break;
 case'confirm':{const fn=modalConfirm;$('#modal').close();modalConfirm=null;fn?.();break;}
 case'close-modal':if(profileLaunchRequired)showStudyProfiles(true);else $('#modal').close();break;
 case'source':showTopic(current().topic);break;case'topic-report':showTopic(b.dataset.topic);break;
 case'coverage':showModal('Based on your 107-page review',`<p class="muted">The full-exam blueprint covers all 14 modules. The written section preserves five TVM tables, five bond tables, ratios, FCF, WACC, and two project timelines.</p><div class="coverage-grid" style="margin-top:20px">${Object.values(TOPICS).map(t=>`<div class="coverage-card"><strong>Module ${t.module} · ${E(t.title)}</strong><p>Review pp. ${E(t.pages)}</p></div>`).join('')}</div>`);break;
 case'replace':if(active.exam.kind==='official')break;confirmAction('Try a fresh variation?',`This replaces only Question ${questionNo(current())} and resets its current answer, hints, and first-check score. All other questions stay the same.`,'Replace question',()=>{const q=current(),overrides={...active.exam.overrides,[q.index]:newSeed()},updated=(active.exam.kind==='quick'?makeQuickExam:makeExam)(active.exam.seed,overrides,active.exam.only);active.exam.questions[active.position]=asSetupQuestion(updated.questions.find(x=>x.index===q.index));active.exam.overrides=overrides;delete active.responses[q.id];setUrl(active.exam);persist(true);renderExam();});break;
 case'share':await copyLink();break;
 case'share-home':await copyHomeLink();break;
 case'retry':retry();break;
 case'retry-topic':retry(active.exam.questions.filter(q=>q.topic===b.dataset.topic).map(q=>q.index));break;
 case'retry-missed':{const ids=reportData().s.rows.filter(r=>!r.grade.correct||r.hints||r.revealed||r.confidence==='Guessing'||(r.first&&r.first.score<r.q.points)).map(r=>r.q.index);if(ids.length)retry(ids);break;}
 case'new-exam':startAttempt(makeExam(newSeed()),'practice');break;
 case'expand-reviews':document.querySelectorAll('.review-question').forEach(x=>x.open=true);break;
 case'print-report':printExam(true);break;case'print-exam':printExam(false);break;
 case'export-attempt':persist(true);download(`Exam_Studio_${active.exam.seed}_attempt.json`,{schema:1,kind:'exam-studio-backup',course:COURSE.id,attempts:[active],activeId:active.id});break;
 case'export-all':persist(true);download('Exam_Studio_progress.json',{schema:1,kind:'exam-studio-backup',course:COURSE.id,...db});break;
 case'import':$('#import-file').click();break;case'notebook':notebook();break;
 }}catch(err){console.error(err);toast('Something needs attention: '+err.message);}});
$('#reference-shade').addEventListener('click',()=>closeCheat());document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').open&&!$('#term-dialog').open)closeCheat();});
document.addEventListener('keydown',e=>{
 if (e.key === 'Enter' && e.target?.id === 'profile-letter' && $('#modal').open) {
  e.preventDefault();
  switchStudyProfile(e.target.value);
  return;
 }
 if (screen !== 'terms' || !['study','cards','match'].includes(termsTab) ||
  e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || e.defaultPrevented ||
  $('#modal').open || $('#term-dialog').open || !$('#reference').hidden ||
  e.target?.closest?.('input,textarea,select,[contenteditable=true]')) return;
 const key = e.key.toLowerCase();
 if (termsTab === 'match') {
  if (/^[1-4]$/.test(key)) {
   e.preventDefault();
   const pick = numberedMatchPick(matchRound,key);
   if (pick) updateMatch('match-select',pick.side,pick.id);
  } else if (key === ' ' && matchRound?.selected) {
   e.preventDefault();
   updateMatch('match-clear');
  }
  return;
 }
 let action;
 if (key === 'a' || key === 'arrowleft') action='term-previous';
 if (key === 'd' || key === 'arrowright') action='term-next';
 if (key === ' ' && termsTab === 'cards') {
  const interactive = e.target?.closest?.('button,a,summary,[role=button]');
  if (interactive && (!interactive.closest('.term-flashcard') || interactive.dataset.action==='define-term')) return;
  action='term-flip';
 }
 if (action) {
  e.preventDefault();
  redrawTermCard(action);
 }
});
document.addEventListener('toggle',e=>{if(screen==='exam'&&e.target.matches('details.solution')&&e.target.open&&!response(current()).revealed){response(current()).revealed=true;persist();}},true);
function validAttempt(a){return a&&typeof a.id==='string'&&a.exam?.version==='1'&&a.exam?.course==='bus170'&&Array.isArray(a.exam.questions)&&a.exam.questions.length>0&&a.exam.questions.length<=45&&a.exam.questions.every(q=>/^q\d+$/.test(q.id)&&TOPICS[q.topic]&&Number.isFinite(q.points)&&q.points>0&&['mcq','table','ratios','fcf','wacc','project'].includes(q.type)&&typeof q.stem==='string'&&(q.type==='mcq'?Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=5&&q.options.filter(o=>o.correct).length===1:Array.isArray(q.fields)&&q.fields.length<=20&&q.fields.every(f=>/^[A-Za-z0-9_-]+$/.test(f.id)&&['blank','type','rate','number','expression','formula'].includes(f.kind))))&&a.responses&&typeof a.responses==='object';}
$('#import-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>8e6)throw Error('Choose a backup smaller than 8 MB.');const x=JSON.parse(await f.text());if(x.kind!=='exam-studio-backup'||!Array.isArray(x.attempts)||!x.attempts.length||!x.attempts.every(validAttempt))throw Error('This is not a compatible Exam Studio finance backup.');persist(true);mergePracticeProgress(db.practiceProgress,x.practiceProgress);for(const a of x.attempts){a.exam=setupExam(a.exam);const i=db.attempts.findIndex(b=>b.id===a.id);if(i>=0)db.attempts[i]=a;else db.attempts.push(a);}active=db.attempts.find(a=>a.id===x.activeId)||x.attempts[0];persist(true);setUrl(active.exam);if(active.finished)renderReport();else renderExam();toast('Backup imported. Your questions, answers, and report are restored.');}catch(err){toast(err.message);}e.target.value='';});
function renderLandingRoute() {
 if (shared || location.hash === '#practice') renderPractice();
 else if (location.hash === '#learn') {
  if (!termDeckReady) restoreLearnProgress();
  renderTermsReview();
 } else renderHome();
}
document.addEventListener('visibilitychange',()=>{if(practiceClock||screen==='exam')persist(true);});
window.addEventListener('beforeunload',()=>persist(true));window.addEventListener('pagehide',()=>{persistLearnProgress();persist(true);});setInterval(updateTimer,1000);
try{profileLaunchRequired=!sessionStorage.getItem(profileSessionKey)||!profileChosen;}catch{profileLaunchRequired=!profileChosen;}
if(profileLaunchRequired)renderHome();else renderLandingRoute();
if(profileLaunchRequired&&location.hash!=='#import-profiles')showStudyProfiles(true);
$('#modal').addEventListener('cancel',event=>{
 if(profileLaunchRequired){event.preventDefault();showStudyProfiles(true);}
});
if(cloudSync?.signedIn){
 cloudSync.beforeSnapshot=()=>{if(screen==='terms')persistLearnProgress();if(screen==='exam')persist(true);};
 cloudSync.onMerge=refreshSyncedAccount;
 cloudSync.start();
 // One-time migration from the original GitHub-hosted app. No data is
 // transmitted without the user explicitly choosing to move profiles.
 if(location.hash==='#import-profiles'&&window.opener){
  const oldOrigin='https://anhquant.github.io';
  const importFromOld=event=>{
   if(event.origin!==oldOrigin||event.source!==window.opener||event.data?.kind!=='exam-studio-profile-transfer')return;
   window.removeEventListener('message',importFromOld);
   try{ingestProfileBackup(event.data.backup);history.replaceState({},'',location.pathname);window.opener?.postMessage({kind:'exam-studio-imported'},oldOrigin);}catch(error){toast(error.message);}
  };
  window.addEventListener('message',importFromOld);
  window.opener.postMessage({kind:'exam-studio-import-ready'},oldOrigin);
 }
}
$('#import-profiles-file')?.addEventListener('change',async event=>{
 const file=event.target.files?.[0];if(!file)return;
 try{if(file.size>8_000_000)throw Error('Choose a backup smaller than 8 MB.');ingestProfileBackup(JSON.parse(await file.text()));}
 catch(error){toast(error.message);}event.target.value='';
});
// Original, lightweight PRISM-inspired cursor lens. No WebGL loop or external assets.
function initPrismButtonHover(){
 const motion=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
 let layer,circle,target,frame=0,lastEvent,lastPoint=null;
 const resetTarget=()=>{lastPoint=null;if(target){target.style.removeProperty('--prism-x');target.style.removeProperty('--prism-y');target=null;}};
 const hide=()=>{if(frame)cancelAnimationFrame(frame);frame=0;lastEvent=null;resetTarget();layer?.classList.remove('is-active');};
 const update=()=>{
  frame=0;const ev=lastEvent;
  if(!motion.matches||!ev||ev.pointerType==='touch')return hide();
  const button=ev.target?.closest?.('button:not(:disabled):not(.term-link)');
  if(!button||!button.isConnected)return hide();
  const rect=button.getBoundingClientRect();
  if(rect.width<20||rect.height<20||ev.clientX<rect.left||ev.clientX>rect.right||ev.clientY<rect.top||ev.clientY>rect.bottom)return hide();
  if(button!==target){resetTarget();target=button;button.classList.add('prism-follow');}
  const x=ev.clientX-rect.left,y=ev.clientY-rect.top;
  button.style.setProperty('--prism-x',((x/rect.width-.5)*3).toFixed(2)+'px');
  button.style.setProperty('--prism-y',((y/rect.height-.5)*3).toFixed(2)+'px');
  if(!layer){
   layer=document.createElement('span');layer.className='prism-hover-layer';layer.setAttribute('aria-hidden','true');
   circle=document.createElement('span');circle.className='prism-hover-circle';layer.append(circle);
  }
  const parent=button.closest('dialog[open]')||document.body;
  if(layer.parentNode!==parent)parent.append(layer);
  layer.style.left=rect.left+'px';layer.style.top=rect.top+'px';
  layer.style.width=rect.width+'px';layer.style.height=rect.height+'px';
  layer.style.borderRadius=getComputedStyle(button).borderRadius;
  circle.style.left=x+'px';circle.style.top=y+'px';
  const speed=lastPoint?Math.min(1,Math.hypot(ev.clientX-lastPoint.x,ev.clientY-lastPoint.y)/28):0;
  const horizontal=Math.abs(x/rect.width-.5),vertical=Math.abs(y/rect.height-.5);
  circle.style.setProperty('--lens-width',(32+speed*11+horizontal*7).toFixed(1)+'px');
  circle.style.setProperty('--lens-height',(31+speed*5+vertical*8).toFixed(1)+'px');
  lastPoint={x:ev.clientX,y:ev.clientY};
  layer.classList.add('is-active');
 };
 document.addEventListener('pointermove',ev=>{
  if(!motion.matches)return;
  lastEvent=ev;
  if(!frame)frame=requestAnimationFrame(update);
 },{passive:true});
 document.addEventListener('pointerdown',hide,{passive:true});
 document.addEventListener('pointerout',ev=>{
  if(!ev.relatedTarget||!ev.relatedTarget.closest?.('button:not(:disabled):not(.term-link)'))hide();
 },{passive:true});
 window.addEventListener('scroll',hide,{passive:true,capture:true});
 window.addEventListener('blur',hide);
 motion.addEventListener?.('change',hide);
}

initPrismButtonHover();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
