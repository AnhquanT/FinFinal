// Presentation adapter. Students supply expressions; the device checks equivalence.
// The original seeded bank stays intact so previous set recipes remain usable.
export function asSetupQuestion(original){
 if(original.setupOnly)return original;
 const q=structuredClone(original);q.setupOnly=true;
 if(q.type==='mcq'){
  if(q.bankId==='quarterly-convert'){
   q.stem='An account quotes an 8% nominal annual rate compounded quarterly. Which expression sets up the rate per quarter? Leave the expression unevaluated.';
   const text={correct:'8% / 4',d1:'8%',d2:'8% / 2',d3:'8% * 4'};
   q.options=q.options.map(o=>({...o,text:text[o.id],why:o.correct?'Quarterly means four periods per year. Divide the annual nominal quote by four; no calculation is needed.':'Match the rate to four compounding periods per year: annual nominal rate / 4.'}));
   q.explanation='Use annual nominal rate / number of periods per year: 8% / 4. Leave it as an expression.';
   q.hints=['Quarterly means four periods in a year.','The periodic rate is the annual nominal quote divided by the periods per year.'];
  }
  return q;
 }
 const byId=Object.fromEntries(q.fields.map(f=>[f.id,f]));
 if(q.type==='table'){
  let periods=1;
  if(/semiannually|semiannual/i.test(q.stem))periods=2;
  if(/quarterly/i.test(q.stem))periods=4;
  const years=q.stem.match(/(?:after|for) (\d+) years/)||q.stem.match(/(\d+) years remaining/);
  const issued=q.stem.match(/issued (\d+)-year bonds (\d+) /);
  const growth=q.stem.match(/in (20\d\d) and .* in 2026/);
  if(byId.N.kind!=='blank'){
   if(growth)byId.N.display=`2026-${growth[1]}`;
   else if(issued)byId.N.display=`${issued[1]}-${issued[2]}`;
   else if(periods>1&&years)byId.N.display=`${years[1]}*${periods}`;
  }
  if(byId.rate.kind!=='blank'&&periods>1){
   const quote=q.stem.match(/nominal annual market yield is ([\d.]+)%/)||q.stem.match(/(?:nominal annual rate of|nominal) ([\d.]+)%/);
   if(quote)byId.rate.display=`${quote[1]}%/${periods}`;
  }
  if(q.topic==='m7'&&byId.PMT.kind!=='blank'){
   const coupon=q.stem.match(/([\d.]+)% annual coupon/),par=q.stem.match(/\$([\d,]+)(?:\.\d+)? par/);
   if(coupon&&par)byId.PMT.display=`${par[1].replaceAll(',','')}*${coupon[1]}%${periods>1?'/'+periods:''}`;
  }
 }
 if(q.type==='wacc'){
  const amounts=[...q.stem.matchAll(/\$(\d+) million/g)].map(x=>x[1]);
  const rates=[...q.stem.matchAll(/([\d.]+)%/g)].map(x=>x[1]+'%');
  if(amounts.length===3&&rates.length===4){const[d,p,c]=amounts,[rd,rp,rs,tax]=rates,total=amounts.join('+');byId.wacc.display=`(${d}/(${total}))*${rd}*(1-${tax})+(${p}/(${total}))*${rp}+(${c}/(${total}))*${rs}`;}
 }
 if(q.type==='project'){
  const resale=q.stem.match(/also sold for \$([\d,]+)(?:\.\d+)? at the end of Year (\d+)/);
  if(resale){const year=resale[2],operating=q.stem.match(new RegExp(`Year ${year}: \\$([\\d,]+)(?:\\.\\d+)?`));if(operating)byId['y'+year].display=`${operating[1].replaceAll(',','')}+${resale[1].replaceAll(',','')}`;}
 }
 const instructions=q.type==='table'?'Set up the known inputs and leave only the requested unknown blank.':q.type==='project'?'Set up the cash-flow timeline and Excel formula.':'Write the numerical setup for each component.';
 q.stem+='\n\nSetup only — no calculations required. '+instructions+' Leave arithmetic unevaluated (for example, 8%/4 or 5000+2000). Do not solve for the final result.';
 return q;
}
export function setupExam(exam){return{...exam,questions:exam.questions.map(asSetupQuestion)};}
