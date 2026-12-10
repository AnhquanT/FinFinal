const formulaStatementLabels={sales:'Sales',cogs:'Cost of goods sold',ebitda:'EBITDA',dep:'Depreciation & amortization',ebit:'EBIT',interest:'Interest expense',ebt:'EBT',tax:'Tax rate',taxes:'Taxes',ni:'Net income',cash:'Cash and cash equivalents',ar:'Accounts receivable',inv:'Inventories',ca:'Total current assets',ppe:'Net PP&E',assets:'Total assets',ap:'Accounts payable',accr:'Accruals',notes:'Notes payable',cl:'Total current liabilities',ltd:'Long-term debt',liabilities:'Total liabilities',common:'Common stock',retained:'Retained earnings',equity:'Total common equity',shares:'Shares outstanding',price:'Share price'};
const formulaNumberKey=v=>String(v).replaceAll(',','').replaceAll('$','').replace(/^−/,'-').replace(/\.00(?=%?$)/,'').replace(/\.0(?=%?$)/,'');
export function formulaFacts(q){
 if(q.type==='mcq')return [];
 let facts=(q.facts||[]).map(x=>({...x}));
 if(!q.facts&&!q.data){
  const stem=q.stem.split(/\n\s*\nSetup only/i)[0];
  for(const m of stem.matchAll(/\$?\d[\d,]*(?:\.\d+)?%?/g)){
   const token=formulaNumberKey(m[0]);
   const after=stem.slice(m.index+m[0].length,m.index+m[0].length+45).match(/^\s*([a-zA-Z][a-zA-Z -]{1,26})/)?.[1]?.trim();
   facts.push({token,label:after||'Given in prompt'});
  }
  const periods=/semiannual/i.test(stem)?2:/quarterly/i.test(stem)?4:null;
  if(periods)facts.push({token:String(periods),label:'Periods per year'});
 }
 if(q.data){
  for(const [k,label] of Object.entries(formulaStatementLabels)){
   const value=q.data[k],prior=q.data.prior?.[k];
   if(Number.isFinite(value))facts.push({token:k==='tax'?String(value*100)+'%':String(value),label:label+(k==='tax'?'':' · 2026')});
   if(Number.isFinite(prior)&&k!=='tax')facts.push({token:String(prior),label:label+' · 2025'});
  }
 }
 const seen=new Map();
 for(const f of facts){f.token=formulaNumberKey(f.token);if(seen.has(f.token)){const original=seen.get(f.token);if(!original.label.includes(f.label))original.label+=' / '+f.label;}else seen.set(f.token,{...f});}
 return [...seen.values()].map((f,i)=>({...f,color:i%16}));
}
export function formulaTokens(input){
 const s=String(input??'').replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/').replaceAll('$','').replace(/(\d),(?=\d{3}(?!\d))/g,'$1');
 return s.match(/Cash\s*Flow(?:s)?|[A-Za-z][\w]*(?::[A-Za-z][\w]*)?|(?:\d*\.\d+|\d+\.?\d*)%?|[^\s]/gi)||[];
}
export function formulaTokenColor(facts,token){
 const key=formulaNumberKey(token);
 return facts.find(f=>f.token===key||f.token.endsWith('%')&&Number(f.token.slice(0,-1))/100===Number(key))?.color;
}
export function formulaPalette(q,field){
 const facts=formulaFacts(q),constants=[['0','Zero / none'],['1','One'],['2','Two'],['4','Four']];
 if(q.type==='ratios')constants.push(['365','Days per year']);
 const extras=constants.filter(([token])=>!facts.some(f=>f.token===token)).map(([token,label])=>({token,label}));
 if(field.kind==='formula'){
  for(const ref of Object.keys(field.context||{}))extras.push({token:ref==='CashFlow'?'Cash Flow':ref,label:ref==='CashFlow'?'Timeline range':'Excel reference'});
  extras.push({token:'IRR',label:'IRR function'},{token:'NPV',label:'NPV function'});
 }
 return {facts,extras,operators:['=','+','-','*','/','(',')','^',',','%']};
}
const formulaRatioRules={current:'Current assets / current liabilities',quick:'(Current assets − inventory) / current liabilities',inventory:'Cost of goods sold / inventory',dso:'Accounts receivable / (sales / 365)',fixed:'Sales / net fixed assets',total:'Sales / total assets',debt:'Interest-bearing debt / (debt + common equity)',tie:'EBIT / interest expense',op:'EBIT / sales',pm:'Net income / sales',roa:'Net income / total assets',roe:'Net income / total common equity',roic:'EBIT × (1 − tax rate) / (interest-bearing debt + equity)',bep:'EBIT / assets',em:'Total assets / equity',pe:'Share price / (net income / shares)',mb:'Share price / (equity / shares)',bv:'Equity / common shares'};
export function formulaRule(q,f){
 if(f.rule)return f.rule;
 if(f.kind==='blank')return 'Leave the variable being requested blank.';
 if(q.type==='ratios')return formulaRatioRules[f.id]||f.label;
 if(q.type==='fcf')return ({nopat:'EBIT × (1 − tax rate)',dep:'Depreciation & amortization',capex:'Ending net PP&E − beginning net PP&E + depreciation',nowc:'Operating current assets − operating current liabilities',prior:'Prior-year operating current assets − operating current liabilities'})[f.id];
 if(q.type==='wacc')return 'Debt weight × debt cost × (1 − tax rate) + preferred weight × preferred cost + common weight × required return';
 if(q.type==='project')return f.id==='formula'?(f.function==='IRR'?'IRR(all cash flows, including Year 0)':'NPV(required return, Year 1 onward) + Year 0 cash flow'):'Net cash flow in the indicated year';
 return ({N:'Periods = years × periods per year (use remaining years)',rate:'Periodic rate = annual market/nominal rate ÷ periods per year',PMT:q.topic==='m7'?'Coupon = par × annual coupon rate ÷ payments per year':'Recurring cash payment per period',PV:'One-time cash flow today',FV:'One-time terminal cash flow',type:'END = 0; BGN = 1'})[f.id]||f.label;
}
export function formulaClue(q,f){
 if(f.clue)return f.clue;
 if(q.type==='ratios')return 'Read the ratio name. Identify the matching statement lines and whether the question asks about liquidity, turnover, leverage or profitability.';
 if(q.type==='fcf')return 'Free cash flow uses operating income and operating working capital before financing. Match the year on each balance-sheet input.';
 if(q.type==='wacc')return '“Weighted average” means each amount divided by the total. “After-tax” changes the cost of debt only.';
 if(q.type==='project')return '“Initial cost” means Year 0; “cash flows” are future receipts; “sell” identifies extra proceeds in the sale year.';
 if(/semiannual|quarterly/i.test(q.stem))return 'Match cash flows and rates to the number of periods per year. Semiannual = 2; quarterly = 4. A one-time deposit or par value is not divided.';
 return 'Find the requested unknown first, then match the dates, recurring payments and one-time cash flows to their own variables.';
}
