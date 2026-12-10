import test from 'node:test';import assert from 'node:assert/strict';
import {makeOfficialExam,makeOfficialSection,officialSectionName} from '../dist/official.js';
import {gradeQuestion,completeAnswer} from '../dist/engine.js';
import {makeExam,examParams,examFromParams} from '../dist/finance.js';
import {formulaFacts,formulaPalette,formulaTokens,formulaTokenColor} from '../dist/formula-blocks.js';
import {asSetupQuestion} from '../dist/setup.js';
test('official final preserves 30 conceptual and 15 written questions with correct solution grading',()=>{
 const e=makeOfficialExam();assert.equal(e.questions.length,45);assert.equal(e.questions.filter(q=>q.type==='mcq').length,30);assert.equal(e.questions.reduce((n,q)=>n+q.points,0),300);
 for(const q of e.questions){assert.ok(q.official);assert.equal(gradeQuestion(q,completeAnswer(q)).correct,true,q.id);assert.equal(asSetupQuestion(q),q);}
 assert.deepEqual(examFromParams(examParams(e)),e);const focused=makeOfficialExam([34,44]);assert.deepEqual(examFromParams(examParams(focused)),focused);
 assert.deepEqual(makeExam('OFFICIAL-FALL-2026'),e);
});
test('every official setup is constructible using only the question facts, constants, and operators',()=>{
 for(const q of makeOfficialExam().questions.filter(q=>q.fields)){
  const answer={};
  for(const f of q.fields){
   const tokens=f.kind==='blank'?[]:formulaTokens(f.display),p=formulaPalette(q,f),allowed=new Set([...p.facts.map(x=>x.token),...p.extras.map(x=>x.token),...p.operators]);
   for(const t of tokens)assert.ok(allowed.has(t),q.id+': '+f.id+': '+t);
   answer[f.id]=tokens.join(' ');
  }
  assert.ok(gradeQuestion(q,answer).correct,q.id);
 }
});
test('source colors are consistent across dollar, decimal and percent representations; average balances accepted',()=>{
 const e=makeOfficialExam(),q=e.questions[37],facts=formulaFacts(q);
 assert.equal(formulaTokenColor(facts,'$1,000'),formulaTokenColor(facts,'1000'));
 assert.equal(formulaTokenColor(facts,'10%'),formulaTokenColor(facts,'.10'));
 const ratio=e.questions[40],answers=completeAnswer(ratio);answers.inventory='18200/((2200+1900)/2)';assert.ok(gradeQuestion(ratio,answers).correct);
});

test('official sections contain exact original disjoint question sets and preserve shared links',()=>{
 const all=makeOfficialExam(),mcq=makeOfficialSection('mcq'),written=makeOfficialSection('written');
 assert.equal(mcq.questions.length,30);assert.ok(mcq.questions.every(q=>q.type==='mcq'));
 assert.equal(written.questions.length,15);assert.ok(written.questions.every(q=>q.type!=='mcq'));
 assert.equal(mcq.questions.reduce((n,q)=>n+q.points,0),150);assert.equal(written.questions.reduce((n,q)=>n+q.points,0),150);
 assert.deepEqual([...mcq.questions,...written.questions],all.questions);
 for (const e of [mcq,written])assert.deepEqual(examFromParams(examParams(e)),e);
 assert.equal(officialSectionName(mcq.questions),'Multiple choice');assert.equal(officialSectionName(written.questions),'Written setups');
 assert.throws(()=>makeOfficialSection('invalid'));
});
