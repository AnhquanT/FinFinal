// Subject-independent arithmetic, grading, and reproducible randomization.
export function rng(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
export const pick=(r,x)=>x[Math.floor(r()*x.length)];
export const integer=(r,min,max,step=1)=>min+Math.floor(r()*(Math.floor((max-min)/step)+1))*step;
export function shuffle(r,a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
export const close=(a,b,tol=1e-6)=>Number.isFinite(a)&&Math.abs(a-b)<=Math.max(tol,Math.abs(b)*tol);
export const fmt=(x,d=2)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:d}).format(x);
export const pct=x=>`${fmt(x*100,4)}%`;
export function irr(values){if(!values.some(x=>x<0)||!values.some(x=>x>0))throw Error('IRR needs at least one negative and one positive cash flow.');const npv=r=>values.reduce((s,v,i)=>s+v/(1+r)**i,0);let lo=-.9999,hi=1;while(npv(hi)>0&&hi<1024)hi*=2;if(npv(lo)*npv(hi)>0)throw Error('No single supported IRR root.');for(let k=0;k<120;k++){let m=(lo+hi)/2;if(npv(m)>0)lo=m;else hi=m;}return(lo+hi)/2;}

export function calculate(input,context={},formula=false){
 let s=String(input??'').trim().replace(/^=/,'').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/\bCash\s*Flows?\b/gi,'CashFlow').replace(/\$/g,'').replace(/\s+/g,'');
 if(!formula)s=s.replace(/,/g,'');
 if(!s||s.length>800)throw Error('Enter a number or a numerical expression.');
 const ts=[];const re=/((?:\d*\.\d+|\d+\.?\d*)(?:e[+-]?\d+)?|[A-Za-z_][A-Za-z_0-9]*(?::[A-Za-z_][A-Za-z_0-9]*)?|[+\-*/^(),%])/igy;let at=0;
 while(at<s.length){re.lastIndex=at;const m=re.exec(s);if(!m)throw Error('Use numbers, parentheses, +, -, *, /, ^ and %.');ts.push(m[0]);at=re.lastIndex;}
 let pos=0;const calls=[];const peek=()=>ts[pos];const take=()=>ts[pos++];
 const scalar=v=>{if(typeof v!=='number'||!Number.isFinite(v))throw Error('A finite numeric value is needed here.');return v;};
 function atom(){let t=take(),v;if(t==='+'||t==='-'){v=scalar(atom());return t==='-'?-v:v;}if(t==='('){v=expr();if(take()!==')')throw Error('Check the parentheses.');}
  else if(t&&/^(?:\d|\.)/.test(t))v=Number(t);
  else if(t&&/^[A-Za-z_]/.test(t)){
   const name=t.toUpperCase();if(peek()==='('){take();const args=[];if(peek()!==')'){do{args.push(expr());if(peek()!==',')break;take();}while(true);}if(take()!==')')throw Error('Close the function parentheses.');
    if(name==='NPV'){if(args.length<2)throw Error('NPV needs a rate and future cash flows.');const rate=scalar(args[0]);const values=args.slice(1).flat();values.forEach(scalar);calls.push({name,values,rate});v=values.reduce((sum,x,i)=>sum+x/(1+rate)**(i+1),0);}
    else if(name==='IRR'){if(!Array.isArray(args[0])||args.length>2)throw Error('Use IRR(Cash Flow) or an IRR cell range.');const values=args[0];calls.push({name,values});v=irr(values);}
    else throw Error('Use NPV or IRR for the Excel function requested.');
   }else{const key=Object.keys(context).find(k=>k.toUpperCase()===name);if(!key)throw Error(`Unknown reference ${t}. Use the displayed B-cell range or Cash Flow.`);v=context[key];}
  }else throw Error('Check the numerical expression.');
  while(peek()==='%'){take();v=scalar(v)/100;}return v;
 }
 function power(){let v=atom();if(peek()==='^'){take();v=scalar(v)**scalar(power());}return v;}
 function product(){let v=power();while(peek()==='*'||peek()==='/'){const op=take(),b=scalar(power());v=op==='*'?scalar(v)*b:scalar(v)/b;}return v;}
 function expr(){let v=product();while(peek()==='+'||peek()==='-'){const op=take(),b=scalar(product());v=op==='+'?scalar(v)+b:scalar(v)-b;}return v;}
 const value=scalar(expr());if(pos!==ts.length)throw Error('Check operators, separators, and parentheses.');return{value,calls};
}

function gradeField(f,raw,flip,q){
 const text=String(raw??'').trim();
 if(f.kind==='blank')return{correct:text==='',message:text===''?'Correct: this is the unknown, so leave it blank.':'This is the requested unknown. Leave its cell blank.',expected:'Leave blank'};
 if(!text)return{correct:false,message:'This is a known input. Enter its value; use 0 if that cash flow does not exist.',expected:f.display??String(f.expected)};
 if(f.kind==='type'){let v=text.toLowerCase().replace(/\s/g,'');const accepted=f.expected===1?['1','bgn','begin','beginning','annuitydue']:['0','end','ordinary','ordinaryannuity'];return{correct:accepted.includes(v),message:f.reason,expected:f.expected===1?'1 / BGN':'0 / END'};}
 try{
  const {value,calls}=calculate(text,f.context||{},f.kind==='formula');let expected=f.expected;if(f.money)expected*=flip;
  let correct=f.kind==='rate'?[value,value/100].some(v=>close(v,expected,1e-5)):close(value,expected,f.kind==='expression'?1e-4:1e-6);
  if(f.kind==='expression'&&f.alternatives?.some(v=>close(value,v,1e-4)))correct=true;
  if(f.kind==='formula'){
   const call=calls.find(c=>c.name===f.function);const wanted=f.series||[];
   correct=correct&&!!call&&call.values.length===wanted.length&&call.values.every((v,i)=>close(v,wanted[i]));
   if(f.function==='NPV')correct=correct&&close(call.rate,f.rate);
  }
  return{correct,message:f.reason,expected:f.display??(f.kind==='rate'?pct(f.expected):fmt(f.expected,6))};
 }catch(error){return{correct:false,message:error.message+' '+f.reason,expected:f.display??String(f.expected)};}
}
export function gradeQuestion(q,answers={}){
 if(q.type==='mcq'){
  const selected=answers.choice;const chosen=q.options.find(o=>o.id===selected);const correct=chosen?.correct===true;
  return{score:correct?q.points:0,max:q.points,correct,answered:!!chosen,fields:[],explanation:chosen?chosen.why:q.explanation};
 }
 const any=q.fields.some(f=>String(answers[f.id]??'').trim());
 const modes=q.allowSignFlip?[1,-1]:[1];let result=null;
 for(const flip of modes){const fields=q.fields.map(f=>({id:f.id,label:f.label,...gradeField(f,answers[f.id],flip,q)}));let count=any?fields.filter(f=>f.correct).length:0;const score=q.points*count/q.fields.length;if(!result||score>result.score)result={score,max:q.points,correct:any&&count===q.fields.length,answered:any,fields,explanation:q.explanation,flip};}
 return result;
}
export function completeAnswer(q){if(q.type==='mcq')return{choice:q.options.find(x=>x.correct).id};return Object.fromEntries(q.fields.map(f=>[f.id,f.kind==='blank'?'':f.display??String(f.expected)]));}
export function summarize(exam,responses={},meta={}){
 const rows=exam.questions.map(q=>{const a=responses[q.id]||{};const grade=gradeQuestion(q,a.answers||{});return{q,answers:a.answers||{},grade,hints:a.hints||0,revealed:!!a.revealed,confidence:a.confidence||'',first:a.first||null,checks:a.checks||0};});
 const topics={};for(const row of rows){const t=topics[row.q.topic]??={score:0,max:0,firstScore:0,hints:0,unanswered:0,questionIds:[],mistakes:[]};t.score+=row.grade.score;t.max+=row.grade.max;t.firstScore+=row.first?.score??row.grade.score;t.hints+=row.hints+(row.revealed?1:0);t.unanswered+=!row.grade.answered;t.questionIds.push(row.q.id);if(!row.grade.correct)t.mistakes.push(...row.grade.fields.filter(x=>!x.correct).map(x=>x.label));}
 return{rows,topics,score:rows.reduce((s,r)=>s+r.grade.score,0),max:rows.reduce((s,r)=>s+r.grade.max,0),independent:rows.reduce((s,r)=>s+((r.hints||r.revealed)?0:(r.first?.score??r.grade.score)),0),answered:rows.filter(r=>r.grade.answered).length,assisted:rows.filter(r=>r.hints||r.revealed).length,...meta};
}
