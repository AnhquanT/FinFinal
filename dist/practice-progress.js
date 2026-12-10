// Durable module practice history, independent of the 12 saved attempt snapshots.
export function cleanPracticeProgress(value) {
 const result=Object.create(null);
 if(!value||typeof value!=='object')return result;
 for(const [key,entry] of Object.entries(value)){
  if(!entry||!/^m(?:[1-9]|1[0-4])$/.test(entry.topic)||key.length>256)continue;
  let ids;try{ids=JSON.parse(key);}catch{continue;}
  if(!Array.isArray(ids)||ids.length!==3||ids.some(x=>typeof x!=='string'))continue;
  const ms=Number.isFinite(entry.ms)&&entry.ms>0?Math.min(entry.ms,Number.MAX_SAFE_INTEGER):0;
  const max=Number.isFinite(entry.max)&&entry.max>0?entry.max:0;
  const score=max&&Number.isFinite(entry.score)?Math.max(0,Math.min(max,entry.score)):0;
  result[key]={topic:entry.topic,ms,max,score};
 }
 return result;
}
export function practiceEntry(ledger,attempt,q) {
 const key=JSON.stringify([attempt.id,q.id,String(attempt.exam.overrides?.[q.index]||'')]);
 return ledger[key]??=( {topic:q.topic,ms:0,max:0,score:0} );
}
export function reconcilePracticeAttempts(ledger,attempts) {
 for(const attempt of attempts){
  for(const q of attempt.exam.questions){
   const a=attempt.responses[q.id];
   if(!a?.first)continue;
   const answered=q.type==='mcq'?q.options.some(o=>o.id===a.answers?.choice):q.fields.some(f=>String(a.answers?.[f.id]??'').trim());
   if(!a.checks&&!answered)continue;
   if(!Number.isFinite(a.first.score)||!Number.isFinite(q.points)||q.points<=0)continue;
   const entry=practiceEntry(ledger,attempt,q);
   if(!entry.max){
    entry.max=q.points;entry.score=a.first.assisted?0:Math.max(0,Math.min(q.points,a.first.score));
   }
  }
 }
}
export function mergePracticeProgress(target,incoming) {
 for(const [key,entry] of Object.entries(cleanPracticeProgress(incoming))){
  if(!target[key])target[key]=entry;
  else if(target[key].topic===entry.topic){
   target[key].ms=Math.max(target[key].ms,entry.ms);
   if(!target[key].max&&entry.max){target[key].max=entry.max;target[key].score=entry.score;}
  }
 }
}
export function practiceSummary(ledger,topic='') {
 let ms=0,totalMs=0,score=0,max=0,graded=0;
 for(const entry of Object.values(ledger)){
  totalMs+=entry.ms;
  if(topic&&entry.topic!==topic)continue;
  ms+=entry.ms;
  if(entry.max>0){score+=entry.score;max+=entry.max;graded++;}
 }
 return {ms,totalMs,graded,mastery:max?Math.round(100*score/max):null,timeShare:totalMs?Math.round(100*ms/totalMs):0};
}
