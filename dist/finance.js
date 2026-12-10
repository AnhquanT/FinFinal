import {makeOfficialExam} from './official.js';
import {BANK,BLUEPRINT,TOPICS,COURSE} from './bank.js';
import {rng,pick,integer,shuffle,fmt,pct,irr} from './engine.js';
import {asSetupQuestion} from './setup.js?v=2-fixes';
const money=x=>'$'+fmt(x,2);
const names=['Cedar Systems','Harbor Labs','Juniper Manufacturing','Orion Components','Summit Supply','Maple Devices','Beacon Industries','Aster Technologies'];
const field=(id,label,expected,reason,kind='number',extra={})=>({id,label,expected,reason,kind,...extra});
const source=pages=>({name:COURSE.source,pages});
function mc(seed,topic,index,exclude=[]){const r=rng(seed);let pool=BANK.filter(x=>x.topic===topic&&!exclude.includes(x.id));if(!pool.length)pool=BANK.filter(x=>x.topic===topic);const b=pick(r,pool);const variant=Math.floor(r()*b.stems.length);const options=shuffle(r,b.options.map((o,i)=>({...o,id:i===0?'correct':`d${i}`,correct:i===0})));return{id:`q${index+1}`,type:'mcq',topic,points:5,bankId:b.id,stem:b.stems[variant],title:b.isTF?'True or false':'Multiple choice',options,explanation:b.explanation,hints:b.hints,source:source(b.pages)};}
function tvm(seed,slot){
 const r=rng(seed),years=integer(r,5,15),rate=pick(r,[.04,.05,.06,.07,.08,.10,.12]),company=pick(r,names);let N=years,R=rate,P=0,PV=0,FV=0,type=0,unknown='FV',stem='',extra='',skill='Cash-flow placement';
 if(slot===0){const initial=integer(r,1000,10000,500),m=pick(r,[1,2,4]);N=years*m;R=rate/m;PV=-initial;stem=`You deposit ${money(initial)} once in an account paying a nominal annual rate of ${pct(rate)}, compounded ${m===1?'annually':m===2?'semiannually':'quarterly'}. What will the balance be after ${years} years?`;skill='Compounding periods';extra=`There are ${m} compounding periods per year, so N=${years}*${m} and rate=${pct(rate)}/${m}. No additional deposits means PMT=0.`;}
 if(slot===1){P=-integer(r,400,2400,100);unknown=pick(r,['PV','FV']);stem=`What is the ${unknown==='PV'?'present':'future'} value of an ordinary annuity paying ${money(-P)} per year for ${years} years, at ${pct(rate)} annually?`;extra=`Ordinary means END/type 0. The recurring ${money(-P)} belongs in PMT, not ${unknown}. The other one-time balance is zero.`;}
 if(slot===2){PV=-integer(r,2,8);FV=integer(r,10,30);N=integer(r,4,10);const start=2026-N;unknown='rate';stem=`${company} had sales of ${money(-PV)} million in ${start} and ${money(FV)} million in 2026. At what annual rate did sales grow? Use millions throughout.`;extra=`There are 2026-${start}=${N} growth intervals. PMT=0 because no recurring cash payment is part of this growth calculation. The rate is the unknown.`;skill='Growth-rate setup';}
 if(slot===3){const retirement=r()>.5;type=1;if(retirement){PV=-integer(r,100000,500000,25000);unknown='PMT';stem=`You invest ${money(-PV)} at ${pct(rate)} annually and plan ${years} equal withdrawals, starting immediately and followed by ${years-1} additional beginning-of-year withdrawals. How much can you withdraw each time and finish with zero?`;extra=`Immediate plus ${years-1} additional withdrawals means ${years} payments, not ${years-1}. Beginning timing is type 1/BGN; ending balance is FV=0.`;}else{P=-integer(r,300,1800,100);stem=`You deposit ${money(-P)} at the beginning of every year for ${years} years at ${pct(rate)} annually. What is the value at the end of year ${years}?`;extra=`There are ${years} beginning-of-year deposits. Set PMT=${P} and type=1/BGN; there is no separate initial lump sum.`;}skill='Annuity-due timing';}
 if(slot===4){const v=pick(r,['combined','periods','semi']);if(v==='combined'){P=-integer(r,500,2500,250);FV=-integer(r,2000,8000,500);unknown='PV';stem=`What is today's value of ${money(-P)} at the end of each of ${years} years plus an additional ${money(-FV)} at the end of Year ${years}, discounted at ${pct(rate)}?`;extra=`PMT captures all ${years} recurring payments; FV contains only the extra final ${money(-FV)}. The last recurring payment is already included in PMT.`;skill='Annuity plus lump sum';}else if(v==='periods'){PV=-integer(r,2000,10000,1000);FV=-PV*pick(r,[2,3,4]);unknown='N';stem=`You invest ${money(-PV)} at ${pct(rate)} compounded annually. How many years will it take to reach ${money(FV)} with no additional payments?`;extra='Time is the unknown. PMT=0, because investment growth is interest rather than an additional recurring payment.';skill='Identify the unknown';}else{PV=-integer(r,1000,5000,500);N=years*2;R=rate/2;stem=`An investment of ${money(-PV)} earns a nominal ${pct(rate)} compounded semiannually. What is it worth after ${years} years with no new deposits?`;extra=`Two periods per year means N=${years}*2=${N} and rate=${pct(rate)}/2=${pct(R)}. Do not halve the deposit.`;skill='Compounding periods';}}
 const vals={N,rate:R,PMT:P,PV,FV,type};
 const reasons={N:`N counts matching periods or payments. ${extra}`,rate:`Use interest per period, not an unmatched annual quote. ${extra}`,PMT:`PMT is the equal recurring cash amount. ${extra}`,PV:'PV is the one-time value today. Keep a consistent inflow/outflow perspective.',FV:'FV is the separate ending balance or extra terminal amount; zero means no such balance.',type:type===1?'Beginning/immediate payments mean type 1 / BGN.':'End-of-period payments mean type 0 / END. For a lump sum the type does not affect its value.'};
 const fields=Object.entries(vals).map(([key,val])=>field(key,{N:'N / nper',rate:'Rate / I/Y (per period)',PMT:'PMT',PV:'PV',FV:'FV',type:'Type / END or BGN'}[key],key===unknown?null:val,key===unknown?`The problem asks for ${key}; leave this cell blank.`:reasons[key],key===unknown?'blank':key==='rate'?'rate':key==='type'?'type':'number',{money:['PMT','PV','FV'].includes(key),display:key===unknown?'Leave blank':key==='rate'?pct(val):String(val)}));
 return{type:'table',topic:'m5',points:10,title:'Time value of money',stem,fields,allowSignFlip:true,explanation:extra+' Known zeros are different from the one unknown cell, which stays blank.',hints:['Separate the one-time balances from the repeating payment. Which variable does the question ask for?',type===1?'The first payment is immediately/at the beginning. That determines type 1.':'Match periods and the periodic rate, then use END/type 0 for ordinary payments.'],source:source('25-28'),skill};
}
function bond(seed,slot){const r=rng(seed),par=1000,couponRate=pick(r,[.05,.06,.07,.08,.09,.10]),yieldRate=pick(r,[.04,.055,.065,.08,.10,.12]),years=integer(r,6,20),company=pick(r,names);let n=years,rate=yieldRate,pmt=par*couponRate,pv=0,fv=par,unknown='PV',stem='',why='',skill='Coupon versus market yield';
 if(slot===0||slot===4){pv=-integer(r,850,1200,10);unknown='rate';stem=`${company}' bonds sell for ${money(-pv)}, have ${years} years remaining and a ${money(par)} par value, and pay a ${money(pmt)} annual coupon. What is their yield to maturity?`;why=`Solve for rate, using current purchase price PV=${pv}, annual coupon PMT=${pmt}, and principal FV=${par}. The coupon is a cash amount, not the unknown yield.`;}
 if(slot===1){const original=years+pick(r,[1,2,3]),elapsed=original-years;stem=`${company} issued ${original}-year bonds ${elapsed} ${elapsed===1?'year':'years'} ago. They pay a ${pct(couponRate)} annual coupon on ${money(par)} par. The current required market yield is ${pct(yieldRate)}. What is the bond's current price?`;why=`Use remaining N=${original}-${elapsed}=${years}, not original maturity. PMT=${pct(couponRate)}*${par}=${pmt}; market yield ${pct(yieldRate)} is the discount rate.`;skill='Remaining maturity';}
 if(slot===2){n=years*2;rate=yieldRate/2;pmt=par*couponRate/2;stem=`A ${company} bond has ${money(par)} par, ${years} years remaining, and a ${pct(couponRate)} annual coupon paid semiannually. The nominal annual market yield is ${pct(yieldRate)} with semiannual compounding. What is its price?`;why=`Use N=${years}*2=${n}; rate=${pct(yieldRate)}/2=${pct(rate)}; PMT=(${pct(couponRate)}*${par})/2=${pmt}. FV remains ${par}.`;skill='Semiannual adjustments';}
 if(slot===3){n=integer(r,3,Math.min(6,years-1));fv=integer(r,1020,1120,20);pv=-integer(r,1050,1250,10);unknown='rate';stem=`A bond sells for ${money(-pv)}, pays ${money(pmt)} annually, and matures in ${years} years at ${money(par)} par. It can be called in ${n} years for ${money(fv)}. What is its yield to call?`;why=`Use time to call N=${n} and call price FV=${fv}. Keep current PV=${pv} and coupon PMT=${pmt}. Original maturity ${years} and par ${par} are not the call endpoint.`;skill='Call endpoint';}
 const vals={N:n,rate,PMT:pmt,PV:pv,FV:fv};const fields=Object.entries(vals).map(([k,v])=>field(k,{N:'N / nper',rate:'Rate / I/Y (per period)',PMT:'PMT (coupon dollars)',PV:'PV (current price)',FV:'FV (redemption amount)'}[k],k===unknown?null:v,why,k===unknown?'blank':k==='rate'?'rate':'number',{money:['PMT','PV','FV'].includes(k),display:k===unknown?'Leave blank':k==='rate'?pct(v):String(v)}));
 return{type:'table',topic:'m7',points:10,title:slot===3?'Bond yield to call':unknown==='rate'?'Bond yield to maturity':'Bond valuation',stem,fields,allowSignFlip:true,explanation:why+' A price solver with positive future receipts returns a negative PV cash flow; the quoted price is its magnitude.',hints:['Coupon rate sets dollar payments; market yield discounts payments. First identify which is given and which is requested.',slot===3?'Replace the maturity endpoint with the call date and call price.':slot===2?'Adjust all three: periods, nominal yield, and coupon payment. Keep par unchanged.':'Use years remaining and distinguish current price from par.'],source:source('35-42'),skill};
}
export function statements(seed){const r=rng(seed),sales=integer(r,18000,32000,1000),cogs=Math.round(sales*pick(r,[.65,.70,.75])),dep=integer(r,300,700,50),ebit=sales-cogs-dep,interest=integer(r,250,550,25),tax=pick(r,[.2,.25,.3]),ebt=ebit-interest,taxes=Math.round(ebt*tax),ni=ebt-taxes;const cash=integer(r,4000,6500,250),ar=integer(r,3000,5000,250),inv=integer(r,1500,3000,250),ca=cash+ar+inv,ppe=integer(r,10000,15000,500),ap=integer(r,1250,2000,250),accr=integer(r,1000,1750,250),notes=integer(r,750,1250,250),cl=ap+accr+notes,ltd=integer(r,2500,4000,250),assets=ca+ppe,equity=assets-cl-ltd,common=4500;const prior={cash:cash-500,ar:ar-500,inv:inv-250,ppe:ppe-1500,ap:ap-150,accr:accr-100,notes:notes-100,ltd:ltd-250};prior.ca=prior.cash+prior.ar+prior.inv;prior.cl=prior.ap+prior.accr+prior.notes;prior.assets=prior.ca+prior.ppe;prior.equity=prior.assets-prior.cl-prior.ltd;prior.common=common;prior.retained=prior.equity-common;
 return{name:pick(r,names),sales,cogs,dep,ebit,interest,tax,ebt,taxes,ni,ebitda:sales-cogs,cash,ar,inv,ca,ppe,ap,accr,notes,cl,ltd,assets,equity,common,retained:equity-common,prior};}
function ratio(seed,data){const r=rng(seed),d=data;d.shares=pick(r,[500,1000,1500]);d.price=pick(r,[25,30,40,50]);const debt=`(${d.notes}+${d.ltd})`,capital=`(${d.notes}+${d.ltd}+${d.equity})`;const all=[
 ['current','Current ratio',`${d.ca}/${d.cl}`,'Use all current assets over all current liabilities.'],
 ['quick','Quick ratio',`(${d.ca}-${d.inv})/${d.cl}`,'Exclude inventory from current assets; divide by all current liabilities.'],
 ['inventory','Inventory turnover',`${d.cogs}/${d.inv}`,'COGS matches inventory on a cost basis; do not use sales.'],
 ['dso','Days sales outstanding',`${d.ar}/(${d.sales}/365)`,'Divide annual sales by 365 inside parentheses, then divide receivables by daily sales.'],
 ['fixed','Fixed assets turnover',`${d.sales}/${d.ppe}`,'Use sales over net fixed assets.'],
 ['total','Total assets turnover',`${d.sales}/${d.assets}`,'Use sales over total assets, not just fixed assets.'],
 ['debt','Debt / total capital',`${debt}/${capital}`,'Use notes plus long-term debt; exclude operating payables and accruals from this debt amount.'],
 ['tie','Times interest earned',`${d.ebit}/${d.interest}`,'Use EBIT before interest divided by interest expense.'],
 ['op','Operating margin',`${d.ebit}/${d.sales}`,'Operating margin uses EBIT, while profit margin uses net income.'],
 ['pm','Profit margin',`${d.ni}/${d.sales}`,'Use bottom-line net income per dollar of sales.'],
 ['roa','Return on assets',`${d.ni}/${d.assets}`,'ROA uses net income over total assets.'],
 ['roe','Return on equity',`${d.ni}/${d.equity}`,'Use total common equity, not common stock alone.'],
 ['roic','Return on invested capital',`(${d.ebit}*(1-${d.tax}))/${capital}`,'Use after-tax operating income over interest-bearing debt plus common equity.'],
 ['bep','Basic earning power',`${d.ebit}/${d.assets}`,'BEP uses EBIT over total assets, unlike net-income-based ROA.'],
 ['em','DuPont: equity multiplier',`${d.assets}/${d.equity}`,'The multiplier is assets/equity; it diagnoses leverage.'],
 ['pe','Price / earnings',`${d.price}/(${d.ni}/${d.shares})`,'Divide price per share by earnings per share, not by total company income. Income and shares are both in thousands.'],
 ['mb','Market / book',`${d.price}/(${d.equity}/${d.shares})`,'First find book value per share from common equity divided by shares. Then divide market price by book value per share.'],
 ['bv','Book value per share',`${d.equity}/${d.shares}`,'Common equity and common shares are both given in thousands, so the common scale cancels.']];
 const selected=shuffle(r,all).slice(0,10);return{type:'ratios',topic:'m4',points:10,title:'Financial statement ratios',stem:`Use ${d.name}'s 2026 statements below. Enter numerical expressions for the ten ratios. Use year-end balances and keep all amounts in thousands. Include parentheses where needed; calculations are not required.`,data:d,fields:selected.map(([id,label,display,reason])=>field(id,label,0,reason,'expression',{display})),explanation:'First choose the correct statement lines, then preserve the intended numerator/denominator with parentheses. Equivalent numerical expressions are accepted. A computed result is accepted here, but show numerical inputs on the paper exam.',hints:['The ratio name identifies the business question. Decide whether it calls for sales, EBIT, or net income.','For debt, use notes plus long-term debt. For DSO, daily sales belongs together in the denominator.'],source:source('17-23'),skill:'Statement input selection'};}
function fcf(seed,d){const p=d.prior;const entries=[['nopat','EBIT × (1 − T)',`${d.ebit}*(1-${d.tax})`,'Start with EBIT, not net income, and apply the tax rate.'],['dep','Depreciation & amortization',String(d.dep),'Add back the noncash expense already deducted in EBIT.'],['capex','Capital expenditures',`(${d.ppe}-${p.ppe})+${d.dep}`,'Add depreciation to the increase in net fixed assets to reconstruct investment.'],['nowc','2026 NOWC',`${d.ca}-(${d.cl}-${d.notes})`,'With no excess cash, remove none of the cash. Remove notes from current liabilities first.'],['prior','2025 NOWC',`${p.ca}-(${p.cl}-${p.notes})`,'Use prior-year inputs throughout this row.']];return{type:'fcf',topic:'m3',points:10,title:'Free cash flow components',stem:`Use ${d.name}'s statements. Assume no excess cash and no asset disposals. Write each component needed for 2026 FCF as a number or numerical expression. Do not remove all reported cash.`,data:d,fields:entries.map(([id,label,display,reason])=>field(id,label,0,reason,'expression',{display})),explanation:`FCF uses ${d.ebit}*(1-${d.tax}) + ${d.dep} - [(${d.ppe}-${p.ppe})+${d.dep}] - {[${d.ca}-(${d.cl}-${d.notes})]-[${p.ca}-(${p.cl}-${p.notes})]}. The change is current NOWC minus prior NOWC; an increase uses cash.`,hints:['Work on each year of NOWC separately before finding the change. Financing notes are not operating liabilities.','CapEx is the change in net PP&E plus depreciation. No excess cash means a zero excess-cash adjustment.'],source:source('11-13'),skill:'NOWC and capital expenditure'};}
function wacc(seed){const r=rng(seed),debt=integer(r,20,50,10),pref=integer(r,5,20,5),common=integer(r,40,80,10),total=debt+pref+common,rd=pick(r,[.06,.08,.09,.10]),rp=pick(r,[.04,.05,.06]),rs=pick(r,[.12,.14,.15,.16]),tax=pick(r,[.2,.25,.3]);const display=`(${debt}/${total})*${rd}*(1-${tax})+(${pref}/${total})*${rp}+(${common}/${total})*${rs}`;return{type:'wacc',topic:'m10',points:10,title:'Weighted average cost of capital',stem:`A firm has $${debt} million of debt with a ${pct(rd)} effective annual cost, $${pref} million of preferred capital with a ${pct(rp)} cost, and common equity worth $${common} million with a ${pct(rs)} required return. Its tax rate is ${pct(tax)}. Write the after-tax WACC expression; fractions are welcome.`,fields:[field('wacc','Complete WACC expression',0,'Weights are amounts divided by total capital. Multiply only the debt term by (1-T).','expression',{display})],explanation:`Total capital is ${debt}+${pref}+${common}=${total}. The expression is ${display}. Preferred/common dividends do not receive the debt interest tax shield.`,hints:['Add the three capital amounts, then divide each amount by that total.','Apply (1−T) to debt only; multiply each weight by its own component cost.'],source:source('80-87'),skill:'Weights and debt tax shield'};}
function project(seed,kind){const r=rng(seed),cost=integer(r,8000,20000,1000),rate=pick(r,[.06,.08,.10,.12]),years=pick(r,[3,4,5]);let series=[-cost];if(kind==='IRR'){for(let i=1;i<=years;i++)series.push(i<years-1?0:integer(r,4000,8000,1000));series[years]=cost+integer(r,2000,8000,1000);}else for(let i=1;i<=years;i++)series.push(integer(r,3000,7000,1000));const salvage=kind==='NPV'?integer(r,1000,5000,1000):0;if(salvage)series[years]+=salvage;
 const context=Object.fromEntries(series.map((v,i)=>[`B${i+2}`,v]));context[`B2:B${years+2}`]=series;context[`B3:B${years+2}`]=series.slice(1);context.CashFlow=kind==='IRR'?series:series.slice(1);
 const flows=series.slice(1).map((v,i)=>`Year ${i+1}: ${money(v-(i===years-1?salvage:0))}`).join('; ');
 const display=kind==='IRR'?`=IRR(B2:B${years+2})`:`=NPV(${rate},B3:B${years+2})+B2`;
 const fields=series.map((v,i)=>field(`y${i}`,`Year ${i} cash flow · B${i+2}`,v,i===0?'The investment is an immediate negative Year 0 outflow.':i===years&&salvage?'Add resale proceeds to this same final year, not a new year.':v===0?'Enter 0 to keep this year in the timeline; omitting it shifts later receipts earlier.':'Use the net cash flow for this specific year.','number',{display:String(v)}));
 fields.push(field('formula',`${kind} formula`,kind==='IRR'?irr(series):series.slice(1).reduce((s,v,i)=>s+v/(1+rate)**(i+1),0)-cost,kind==='IRR'?'IRR includes Year 0 and every zero-flow year. Use the entire displayed range.':'NPV discounts Years 1 onward. Add the negative Year 0 amount separately.','formula',{function:kind,series:kind==='IRR'?series:series.slice(1),rate,context,display}));
 return{type:'project',topic:'m11',points:10,title:`${kind}: cash-flow timeline`,stem:`A project costs ${money(cost)} today. Its operating cash flows are ${flows}.${salvage?` The equipment is also sold for ${money(salvage)} at the end of Year ${years}.`:''}${kind==='NPV'?` The required return is ${pct(rate)}.`:''} Enter every year's cash flow and the ${kind} Excel formula. Use the B-cell labels shown, or use the words Cash Flow for ${kind==='IRR'?'the entire timeline':'Years 1 onward'}.`,fields,explanation:kind==='IRR'?`Keep all ${years+1} rows, including the initial -${cost} and each zero. ${display} includes the whole timeline. No WACC input is required to calculate IRR.`:`Final cash flow combines operations and resale. ${display} excludes Year 0 from NPV and adds B2 separately; B2 already has its negative sign.`,hints:['Put the initial investment at Year 0. Include years with zero cash flow.','For NPV, first listed flow is Year 1. For IRR, include Year 0. Salvage joins its sale year.'],source:source('89-93'),skill:'Timeline and Excel range'};
}
// Calculate expression targets with the same restricted parser used for student input.
import {calculate} from './engine.js';
function normalize(q){for(const f of q.fields||[])if(f.kind==='expression')f.expected=calculate(f.display).value;return q;}
export function makeExam(seed,overrides={},only=null){if(String(seed).toUpperCase()==='OFFICIAL-FALL-2026')return makeOfficialExam(only);seed=String(seed).toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,40)||'FINANCE';const questions=[],used=[];for(const [topic,n]of Object.entries(BLUEPRINT))for(let k=0;k<n;k++){const i=questions.length;const q=mc(`${seed}:mc:${i}`,topic,i,used);questions.push(q);used.push(q.bankId);}
 for(const[k,replacement]of Object.entries(overrides)){const i=Number(k);if(i<30&&i>=0)questions[i]=mc(`${seed}:replace:${replacement}`,questions[i].topic,i,questions.filter((q,j)=>j!==i).map(q=>q.bankId));}
 const d=statements(`${seed}:statements`);for(let i=0;i<15;i++){const key=30+i,qs=overrides[key]?`${seed}:${overrides[key]}`:seed;let q=i<5?tvm(`${qs}:tvm:${i}`,i):i<10?bond(`${qs}:bond:${i}`,i-5):i===10?ratio(`${qs}:ratio`,overrides[key]?statements(`${qs}:statements`):d):i===11?fcf(qs,overrides[key]?statements(`${qs}:statements`):d):i===12?wacc(`${qs}:wacc`):project(`${qs}:${i}`,i===13?'IRR':'NPV');q.id=`q${key+1}`;q.index=key;questions.push(normalize(q));}
 questions.forEach((q,i)=>q.index=i);const selected=only?questions.filter((q,i)=>only.includes(i)):questions;return{schema:1,course:COURSE.id,version:COURSE.version,seed,overrides,only,questions:selected,title:only?'Focused review':'Full practice final'};}
export function newSeed(){const a=new Uint32Array(2);crypto.getRandomValues(a);return(a[0].toString(36)+a[1].toString(36)).toUpperCase().slice(0,10);}
export function newQuickSeed(){const s=newSeed().padEnd(8,'0').slice(0,8);return `QS5-${s.slice(0,4)}-${s.slice(4)}`;}

const QUICK_SETUP_SLOTS = {m3:[11],m4:[10],m5:[0,1,2,3,4],m7:[5,6,7,8,9],m10:[12],m11:[13,14]};
export function quickSetupSlots(topic='') {
 return topic ? QUICK_SETUP_SLOTS[topic] || [] : Array.from({length:15},(_,i)=>i);
}
export function practiceModuleCounts(topic='') {
 return {conceptual:topic ? BLUEPRINT[topic]||0 : 30, written:quickSetupSlots(topic).length};
}
export function newConfiguredQuickSeed(topic='',count=3) {
 if (topic && !TOPICS[topic]) throw Error('Choose a valid module.');
 if (!Number.isInteger(count)||count<1||count>5||count<5&&!quickSetupSlots(topic).length) throw Error('Choose a compatible question mix.');
 return newQuickSeed()+'-'+(topic?topic.toUpperCase():'ALL')+'-C'+count;
}
function configuredWritten(seed,slot,index) {
 const q=slot<5?tvm(seed,slot):slot<10?bond(seed,slot-5):
  slot===10?ratio(seed,statements(seed+':statements')):slot===11?fcf(seed,statements(seed+':statements')):
  slot===12?wacc(seed):project(seed,slot===13?'IRR':'NPV');
 q.id='q'+(index+1);q.index=index;
 return asSetupQuestion(normalize(q));
}
function makeConfiguredQuickExam(seed,topic,count,overrides={},only=null) {
 const slots=quickSetupSlots(topic);
 if (count<5&&!slots.length) throw Error('That module has only conceptual questions.');
 const r=rng(seed+':configured-v1'),questions=[],used=[];
 for(let i=0;i<count;i++){
  const pool=BANK.filter(b=>(!topic||b.topic===topic)&&!used.includes(b.id));
  const selected=pick(r,pool);
  const q=mc(seed+':configured:mc:'+i,selected.topic,i,used);q.index=i;
  questions.push(asSetupQuestion(q));used.push(q.bankId);
 }
 const order=shuffle(r,[...slots]);
 for(let i=count;i<5;i++){
  const slot=order[(i-count)%order.length];
  const variant=overrides[i]?':replace:'+overrides[i]:'';
  questions.push(configuredWritten(seed+':configured:setup:'+i+variant,slot,i));
 }
 for(const [key,variation] of Object.entries(overrides)){
  const i=Number(key);
  if(Number.isInteger(i)&&i>=0&&i<count){
   const q=mc(seed+':configured:mc:replace:'+i+':'+variation,questions[i].topic,i,questions.filter((_,j)=>j!==i).map(x=>x.bankId));q.index=i;
   questions[i]=asSetupQuestion(q);
  }
 }
 const indices=only?[...new Set(only)].filter(i=>Number.isInteger(i)&&i>=0&&i<5):[0,1,2,3,4];
 if(!indices.length)throw Error('This Quick Study link contains no valid questions.');
 return {schema:1,course:COURSE.id,version:COURSE.version,seed,overrides,only:only?indices:null,kind:'quick',
  questions:indices.map(i=>questions[i]),title:only?'Focused Quick Study':'Quick Study'};
}

export function makeQuickExam(seed,overrides={},only=null){
 seed=String(seed).trim().toUpperCase();
 const configured=seed.match(/^QS5-[A-Z0-9]{4}-[A-Z0-9]{4}-(ALL|M(?:[1-9]|1[0-4]))-C([1-5])$/);
 if(configured)return makeConfiguredQuickExam(seed,configured[1]==='ALL'?'':configured[1].toLowerCase(),Number(configured[2]),overrides,only);
 if(!/^QS5?-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(seed))throw Error('Quick Study codes look like QS5-AB12-CD34.');
 const short=seed.startsWith('QS5-'),full=makeExam(seed,overrides),r=rng(`${seed}:quick-selection-${short?'v2':'v1'}`);
 const conceptual=short?integer(r,1,3):7;
 const pool=[...shuffle(r,full.questions.slice(0,30)).slice(0,conceptual),...shuffle(r,full.questions.slice(30)).slice(0,short?5-conceptual:3)];
 const selected=(short?pool:shuffle(r,pool)).map(q=>q.index);
 const indices=only?[...new Set(only)].filter(i=>selected.includes(i)):selected;
 if(!indices.length)throw Error('This Quick Study link contains no valid questions.');
 return {...full,kind:'quick',only:only?indices:null,questions:indices.map(i=>short?asSetupQuestion(full.questions[i]):full.questions[i]),title:only?'Focused Quick Study':'Quick Study'};
}
export function examParams(exam){const p=new URLSearchParams({s:exam.seed,v:'1'});if(exam.kind==='quick'||exam.kind==='official')p.set('m',exam.kind);if(Object.keys(exam.overrides||{}).length)p.set('r',Object.entries(exam.overrides).map(([k,v])=>`${k}:${v}`).join(','));if(exam.only)p.set('only',exam.only.join(','));return p;}
export function examFromParams(p){if(!p.get('s'))return null;if(p.get('v')&&p.get('v')!=='1')throw Error('This link uses an unsupported question-bank version.');const overrides={};for(const x of(p.get('r')||'').split(',')){const[k,v]=x.split(':');if(/^\d+$/.test(k)&&v&&/^[A-Z0-9-]{1,40}$/i.test(v))overrides[+k]=v;}const only=p.has('only')?p.get('only').split(',').filter(x=>/^\d+$/.test(x)).map(Number).filter(x=>x>=0&&x<45):null;if(only&&only.length===0)throw Error('This review link contains no valid questions.');return p.get('m')==='official'?makeOfficialExam(only):p.get('m')==='quick'?makeQuickExam(p.get('s'),overrides,only):makeExam(p.get('s'),overrides,only);}
