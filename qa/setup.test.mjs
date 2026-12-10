import test from 'node:test';import assert from 'node:assert/strict';
import {makeExam,makeQuickExam,newQuickSeed,examParams,examFromParams,newConfiguredQuickSeed,quickSetupSlots} from '../dist/finance.js';
import {TOPICS} from '../dist/bank.js';
import {setupExam,asSetupQuestion} from '../dist/setup.js';
import {completeAnswer,gradeQuestion} from '../dist/engine.js';
test('all written setups accept their unevaluated display expressions across 200 finals',()=>{for(let i=0;i<200;i++){const e=setupExam(makeExam('SETUP-'+i));for(const q of e.questions){assert.equal(gradeQuestion(q,completeAnswer(q)).correct,true,JSON.stringify({i,q:q.id,fields:q.fields}));if(q.type!=='mcq')assert.match(q.stem,/no calculations required/);assert.deepEqual(asSetupQuestion(q),q);}}});
test('five-question Quick Study varies from one to three conceptuals and replays exactly',()=>{const counts=new Set();for(let i=0;i<200;i++){const e=makeQuickExam(`QS5-TEST-${i.toString(36).toUpperCase().padStart(4,'0')}`);assert.equal(e.questions.length,5);assert.equal(new Set(e.questions.map(q=>q.id)).size,5);const n=e.questions.filter(q=>q.type==='mcq').length;assert.ok(n>=1&&n<=3);counts.add(n);assert.equal(e.questions.filter(q=>q.type!=='mcq').length,5-n);assert.deepEqual(examFromParams(examParams(e)),e);for(const q of e.questions)assert.equal(gradeQuestion(q,completeAnswer(q)).correct,true);}assert.deepEqual([...counts].sort(),[1,2,3]);for(let i=0;i<20;i++)assert.match(newQuickSeed(),/^QS5-[A-Z0-9]{4}-[A-Z0-9]{4}$/);});
test('five-question replacements and focused retries preserve the original selection',()=>{const a=makeQuickExam('QS5-AB12-CD34'),index=a.questions[0].index,b=makeQuickExam(a.seed,{[index]:'NEW'});assert.deepEqual(a.questions.map(q=>q.id),b.questions.map(q=>q.id));for(const q of a.questions)if(q.index!==index)assert.deepEqual(q,b.questions.find(x=>x.id===q.id));assert.deepEqual(examFromParams(examParams(b)),b);const c=makeQuickExam(a.seed,b.overrides,a.questions.slice(1,3).map(q=>q.index));assert.deepEqual(examFromParams(examParams(c)),c);assert.equal(c.questions.length,2);});
test('periodic-rate concept uses expressions instead of calculated answer choices',()=>{let q;for(let i=0;i<100&&!q;i++)q=setupExam(makeExam('PERIOD-'+i)).questions.find(q=>q.bankId==='quarterly-convert');assert.ok(q);assert.equal(q.options.find(o=>o.correct).text,'8% / 4');assert.ok(q.options.every(o=>o.text!=='2% per quarter'));});

test('configured Quick Study honors the selected module and mix, including all-MCQ modules',()=>{
 const supported=new Set(['','m3','m4','m5','m7','m10','m11']);
 for(const module of ['',...Object.keys(TOPICS)]){
  assert.equal(quickSetupSlots(module).length>0,supported.has(module));
  for(let count=1;count<=5;count++){
   if(!supported.has(module)&&count<5){assert.throws(()=>newConfiguredQuickSeed(module,count));continue;}
   for(let i=0;i<8;i++){
    const seed='QS5-TEST-'+String(i).padStart(4,'0')+'-'+(module||'ALL').toUpperCase()+'-C'+count;
    const e=makeQuickExam(seed);
    assert.equal(e.questions.length,5);
    assert.equal(e.questions.filter(q=>q.type==='mcq').length,count);
    assert.ok(e.questions.every(q=>!module||q.topic===module));
    assert.equal(new Set(e.questions.filter(q=>q.type==='mcq').map(q=>q.bankId)).size,count);
    for(const q of e.questions)assert.equal(gradeQuestion(q,completeAnswer(q)).correct,true);
    assert.deepEqual(examFromParams(examParams(e)),e);
   }
  }
 }
});
