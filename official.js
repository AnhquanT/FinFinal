import {calculate,irr} from './engine.js';
import {COURSE} from './bank.js';
const officialConcepts=[
 [
  1,
  "Which of the following statements is CORRECT?",
  [
   "One drawback of forming a proprietorship or partnership relative to a corporation is the overall difficulty of formation.",
   "One advantage of forming a corporation is that it results in double taxation.",
   "One drawback of forming a corporation is that it is subject to unlimited liability.",
   "One advantage of forming a corporation is its ease of raising capital.",
   "One advantage of forming a corporation is that it is subject to few regulations."
  ],
  3,
  "Corporations can issue shares and borrow from a wider investor base. Sole proprietorships and partnerships are usually easier to form; corporations provide limited liability, face more regulation, and may have double taxation.",
  "Think about the ability to attract many investors versus the legal burden of incorporation."
 ],
 [
  2,
  "Which of the following statements is INCORRECT?",
  [
   "Futures markets involve agreements to trade for a set price at a future date",
   "The primary activity of secondary markets is trading securities and stocks that already exist.",
   "Capital markets are focused on short-term, highly liquid debt securities",
   "A public market involves standardized contracts traded on organized exchanges"
  ],
  2,
  "Capital markets trade longer-term debt and equity. Short-term, highly liquid debt belongs to the money market. The other choices describe futures, secondary and public markets.",
  "Separate markets by maturity, not by whether the securities already exist."
 ],
 [
  2,
  "True / False: Markets involving small companies that are not followed by many analysts are generally less efficient than markets with large companies followed by many analysts.",
  [
   "True",
   "False"
  ],
  0,
  "More analysts and investors tend to incorporate new information into prices faster; less coverage may mean less efficient price discovery.",
  "Think about how quickly information becomes reflected in a stock price."
 ],
 [
  3,
  "True / False: The annual report contains four basic financial statements: the income statement, the balance sheet, the statement of liability, and the statement of stockholders' equity.",
  [
   "True",
   "False"
  ],
  1,
  "The four basic statements are the income statement, balance sheet, cash flow statement and statement of stockholders’ equity. There is no separate statement of liability.",
  "Liabilities are listed on the balance sheet; which major statement is missing?"
 ],
 [
  3,
  "Which of the following items is normally considered a current asset?",
  [
   "Accounts receivable",
   "Accounts payable",
   "Accruals",
   "Retained earnings",
   "Property, plant and equipment"
  ],
  0,
  "Accounts receivable represent customer payments owed and normally expected within a year. Payables and accruals are liabilities; retained earnings are equity; PP&E is normally a long-term asset.",
  "Current assets are resources expected to become cash or be used within the operating cycle."
 ],
 [
  3,
  "Which of the following statements is CORRECT? In the statement of cash flows, all else being equal:",
  [
   "A decrease in accounts receivable increases cash flow.",
   "An increase in accruals decreases cash flow.",
   "An increase in property, plant and equipment increases cash flow.",
   "A decrease in inventory decreases cash flow.",
   "An increase in accounts payable decreases cash flow."
  ],
  0,
  "A decrease in receivables means customers have paid, releasing cash. Increases in payables or accruals conserve cash; declining inventory releases cash; purchasing PP&E uses cash.",
  "Think of cash entering or leaving the business, not whether the account balance increases."
 ],
 [
  3,
  "True / False: Free Cash Flow is the amount of cash a firm can distribute to investors after paying its current liabilities, even if it has not yet made the necessary investments in fixed assets and working capital.",
  [
   "True",
   "False"
  ],
  1,
  "FCF is the cash available to investors after necessary investment in fixed assets and operating working capital, not simply after paying current liabilities.",
  "Ask whether the company has first funded the assets needed to operate."
 ],
 [
  4,
  "Which of the following statements is INCORRECT?",
  [
   "An increase in a firm’s Fixed Assets Turnover generally indicates a more effective use of fixed assets.",
   "A decrease in a firm’s Quick Ratio generally indicates a reduced ability to cover near-term liabilities.",
   "An increase in a firm’s Inventory Turnover generally indicates a more effective management of inventory.",
   "An increase in a firm’s Days Sales Outstanding generally indicates a reduced ability to collect money owed to the firm.",
   "An increase in a firm’s Times Interest Earned generally means a firm has less ability to meet its debt interest payments."
  ],
  4,
  "Times interest earned = EBIT / interest expense. Higher coverage means greater ability to pay interest, not less. The other directions are generally correct.",
  "Read times interest earned as the number of times operating income covers interest."
 ],
 [
  4,
  "True / False: Although debt typically lowers net income because of interest payments, financing a firm with debt rather than equity can increase ROE because of financial leverage.",
  [
   "True",
   "False"
  ],
  0,
  "Debt can reduce the equity denominator enough to raise ROE even if interest lowers net income; this is financial leverage, not a guarantee.",
  "ROE compares net income to equity. Consider what happens to both the numerator and denominator."
 ],
 [
  5,
  "Which of the following statements is INCORRECT?",
  [
   "The cash flows for an ordinary annuity all occur at the end of the periods.",
   "More frequent compounding results in a higher effective interest rate.",
   "A published, or nominal, interest rate always takes into account the frequency of compounding.",
   "The periodic interest rate is the rate that should be used in most calculations and timelines.",
   "The effective annual interest rate is the best measure to compare returns on investments with different payments per year."
  ],
  2,
  "A nominal annual rate does not incorporate the effect of compounding frequency; the effective annual rate does. The periodic rate matches one cash-flow period.",
  "Distinguish the quoted annual rate, the rate per period, and the actual annual compound return."
 ],
 [
  6,
  "Which of the following is the term for the interest rate premium that compensates investors for the possibility that the debt issuer will fail to make the promised interest payments.",
  [
   "Default Risk Premium",
   "Inflation Premium",
   "Liquidity Premium",
   "Maturity Risk Premium"
  ],
  0,
  "Default risk compensates investors for the possibility of nonpayment. Inflation, liquidity and maturity premiums compensate for other risks.",
  "Which risk refers to the borrower failing to make a promised payment?"
 ],
 [
  6,
  "True/False: Because of the maturity risk premium, long-term bonds will always have a higher interest rate than short-term bonds.",
  [
   "True",
   "False"
  ],
  1,
  "Long-term rates are not always higher: expected future short-term rates and inflation can decline enough to offset the maturity premium.",
  "A positive maturity premium is only one component of the total interest rate."
 ],
 [
  6,
  "Which of the following would be most likely to lead to a decrease in US nominal interest rates?",
  [
   "The Federal Reserve takes aggressive steps to reduce inflation",
   "An increase in expected inflation",
   "A significant economic downturn",
   "A large increase in the federal budget deficit"
  ],
  2,
  "A serious downturn generally reduces credit demand and may lead to lower policy rates. Expected inflation and deficits can raise rates; aggressive tightening can initially raise rates.",
  "Consider the demand for borrowed funds when firms and households cut spending."
 ],
 [
  7,
  "Which of the following statements is CORRECT?",
  [
   "All else being equal, secured debt is more risky than unsecured debt.",
   "A company’s bond rating is generally influenced by its financial ratios",
   "All else being equal, senior debt has more default risk than subordinated debt.",
   "Generally, investment grade bonds are more likely to go into default than high yield bonds"
  ],
  1,
  "Financial ratios such as interest coverage and leverage help rating agencies evaluate repayment risk. Collateral, seniority and investment-grade ratings generally reduce default risk.",
  "Think about which information tells a lender whether a company can repay."
 ],
 [
  8,
  "During the coming year, the market risk premium (rM – rRF) is expected to fall, while the risk- free rate, rRF, is expected to remain the same. Given this forecast, which of the following statements is CORRECT?",
  [
   "The required return will increase for stocks with a beta between 1.0 and 0 and will decrease for stocks with a beta greater than 1.0.",
   "The required return on all stocks will remain unchanged.",
   "The required return will fall for all stocks with positive betas, but it will fall more for stocks with higher betas.",
   "The required return for all stocks will fall by the same amount."
  ],
  2,
  "CAPM: required return = risk-free rate + beta × market risk premium. A smaller premium reduces required return for positive beta; higher beta multiplies that change.",
  "Keep the risk-free rate constant and compare the multiplier on the changing premium."
 ],
 [
  8,
  "A measure of stand-alone risk that compares the asset’s excess return to its standard deviation over a specified period of time is called:",
  [
   "Systematic risk",
   "Coefficient of variation",
   "Sharpe ratio",
   "Beta",
   "Risk-free rate"
  ],
  2,
  "Sharpe ratio measures excess return per unit of standard deviation. Coefficient of variation measures standard deviation relative to mean return; beta measures market risk.",
  "Look for the measure of reward above the risk-free return per unit of total volatility."
 ],
 [
  8,
  "Which of the following risks is the only one that should matter to a rational, diversified investor?",
  [
   "Diversifiable risk",
   "Market risk",
   "Company-specific risk",
   "Beta risk"
  ],
  1,
  "Diversification removes company-specific risk, but market-wide systematic risk remains. This is what a diversified investor must bear.",
  "Which type of risk cannot be eliminated by owning many different stocks?"
 ],
 [
  8,
  "Which of the following is INCORRECT regarding the market risk premium?",
  [
   "Its size depends on the perceived risk of the stock market and investors’ degree of risk aversion.",
   "It varies from year to year, but is generally above 8%",
   "It represents the additional return over the risk-free rate required to compensate investors for assuming an average amount of risk",
   "It is the difference between the overall market return and the risk-free rate"
  ],
  1,
  "The market risk premium varies with expected market risk and investor risk aversion; the course does not establish a general floor of 8%. It is the market return above the risk-free rate.",
  "Distinguish a definition from a claimed fixed numerical threshold."
 ],
 [
  9,
  "True / False: If a stock’s market price exceeds its intrinsic value as seen by the marginal investor, then the investor will sell the stock until its price has fallen down to the level of the investor’s estimate of the intrinsic value.",
  [
   "True",
   "False"
  ],
  0,
  "In the equilibrium model, an investor seeing a price above intrinsic value sells; selling pressure pushes the market price toward the valuation.",
  "Would you buy or sell when the current price is more than your own estimate of value?"
 ],
 [
  9,
  "Which of the following is INCORRECT regarding the Discounted Dividend Model?",
  [
   "The model can be used when dividend growth is expected to be constant or non-constant.",
   "The model is generally not useful for companies that do not currently pay dividends.",
   "The model is based on the present value of future dividends, so it is not useful for stocks that might have future price appreciation.",
   "The model is not useful if the constant growth rate is higher than the required rate of return."
  ],
  2,
  "The dividend model values all future dividends, including the effect of growing dividends on future price. Constant-growth DDM requires growth below required return.",
  "Future price appreciation can reflect expected increases in dividends."
 ],
 [
  9,
  "True / False: From an investor's perspective, a firm's preferred stock is generally considered to be less risky than its common stock but riskier than its bonds. However, from a corporate issuer's standpoint, these risk relationships are reversed: bonds are the riskiest for the firm, preferred is next, and common is least risky.",
  [
   "True",
   "False"
  ],
  0,
  "Investors have greater priority in bonds, then preferred stock, then common. For issuers, required interest and principal payments create more financial risk than flexible common dividends.",
  "Compare priority of payment for an investor with legal payment obligations for the issuer."
 ],
 [
  10,
  "Which of the following is NOT a capital component when calculating the weighted average cost of capital (WACC) for use in capital budgeting?",
  [
   "Long-term debt",
   "Accounts payable",
   "Retained earnings",
   "Common stock",
   "Preferred stock"
  ],
  1,
  "Accounts payable are spontaneous operating liabilities, not a capital component supplied by investors. Debt, preferred, common and retained earnings are capital sources.",
  "Distinguish supplier credit from the debt and equity that finance the firm."
 ],
 [
  10,
  "Duval Inc. uses only equity capital, and it has two equally sized divisions. Division A’s cost of capital is 10.0%, Division B’s cost is 14.0%, and the corporate (composite) WACC is 12.0%. All of Division A’s projects are equally risky, as are all of Division B's projects. However, the projects of Division A are less risky than those of Division B. Which of the following projects should the firm accept?",
  [
   "A Division B project with a 13% return",
   "A Division B project with a 12% return",
   "A Division A project with an 11% return",
   "A Division A project with a 9% return",
   "A Division B project with an 11% return"
  ],
  2,
  "Compare each project with its own risk-matched division’s required return. Division A’s 11% exceeds its 10% hurdle. All listed Division B returns are below 14%.",
  "Do not use the composite 12% WACC for projects with different divisional risk."
 ],
 [
  11,
  "Two projects have the following projected cash flows, NPVs, IRRs:\n\nThe project(s) you select may vary depending on the WACC and whether they are independent or mutually exclusive. Which of the following statements is INCORRECT?",
  [
   "If the projects are independent and the WACC is 10.0%, both projects are acceptable.",
   "For a typical project, if the IRR exceeds the WACC, the NPV will be positive.",
   "If the projects are mutually exclusive and the WACC is 8.0%, Project B should be selected.",
   "If the projects are independent and the WACC is 8.0%, both projects are acceptable.",
   "If the projects are mutually exclusive and the WACC is 10.0%, only Project B is acceptable."
  ],
  0,
  "At 10% WACC, A has negative NPV and B has positive NPV, so independent projects do not both qualify. At 8%, both are positive; for mutually exclusive projects choose the higher NPV.",
  "Read the NPV signs in the 10% columns first. Independent means evaluate each separately."
 ],
 [
  11,
  "Of the five capital budgeting methods, NPV is the single best criterion because it:",
  [
   "Provides indications of liquidity and risk.",
   "Contains information concerning a project’s safety margin.",
   "Measures profitability as a percentage rate of return.",
   "Provides a direct measure of value the project adds to shareholder wealth."
  ],
  3,
  "NPV directly measures dollar value added after compensating capital providers. IRR is a percentage; payback primarily reflects recovery and liquidity.",
  "Which method gives the amount of wealth added rather than a rate or time?"
 ],
 [
  11,
  "True/False: Other things held constant, an increase in the cost of capital will result in a decrease in a project’s IRR.",
  [
   "True",
   "False"
  ],
  1,
  "IRR is the discount rate that sets NPV to zero and is determined by the cash flows. A change in WACC changes the hurdle for acceptance, not IRR itself.",
  "Separate an internally determined return from the externally required return."
 ],
 [
  11,
  "Assume a project has normal cash flows. All else equal, which of the following statements is CORRECT?",
  [
   "A project’s IRR increases as the WACC declines.",
   "A project’s NPV increases as the WACC declines.",
   "A project’s MIRR is unaffected by changes in the WACC.",
   "A project’s regular payback increases as the WACC declines.",
   "A project’s discounted payback increases as the WACC declines."
  ],
  1,
  "For normal cash flows, a lower discount rate increases the present value of future inflows and therefore NPV. IRR and regular payback do not change; MIRR and discounted payback can change.",
  "Think about the present value of future money when the discount rate falls."
 ],
 [
  12,
  "Which of the following is NOT a typical element of a company’s strategic plan?",
  [
   "Corporate strategies",
   "Corporate history",
   "Corporate objectives",
   "Operating plan",
   "Financial plan"
  ],
  1,
  "A strategic plan typically contains objectives, strategies, operating and financial plans. Corporate history is background rather than the forward-looking plan.",
  "Look for the item describing the past rather than what the firm plans to do."
 ],
 [
  13,
  "Which of the following is NOT generally considered a core feature of money.",
  [
   "Guaranteed source of investment returns",
   "Medium of exchange",
   "Store of wealth",
   "Measure of value"
  ],
  0,
  "Money functions as a medium of exchange, store of value and measure of value. Holding money does not guarantee investment returns.",
  "Think about the basic functions of money, not the returns from investments."
 ],
 [
  14,
  "True / False: Financial health can be defined as a household’s ability to meet current and future financial needs and obligations, as well as the household’s ability to absorb and recover from unexpected expenses.",
  [
   "True",
   "False"
  ],
  0,
  "Financial health includes being able to pay current and future obligations and withstand and recover from financial shocks.",
  "Financial health is broader than paying today’s bills; consider resilience to unexpected costs."
 ]
];
const officialSeed='OFFICIAL-FALL-2026';
const officialSource=pages=>({name:'Official Fall 2026 practice final',pages});
const officialFact=(token,label)=>({token:String(token),label});
const officialField=(id,label,display,rule,reason,kind='expression',extra={})=>({id,label,display,rule,reason,kind,expected:kind==='blank'?null:kind==='formula'?0:calculate(display).value,...extra});
const officialTVMLabels={N:'N / nper',rate:'Rate / I/Y (per period)',PMT:'PMT',PV:'PV',FV:'FV',type:'Type / END or BGN'};
const officialTable=(number,stem,values,reasons,facts,skill,clue)=>{
 const bond=number>=6;
 const rules={N:'Number of periods = years × periods per year',rate:bond?'Periodic yield = annual market yield ÷ payments per year':'Periodic rate = annual nominal rate ÷ periods per year',PMT:bond?'Periodic coupon = par × annual coupon rate ÷ payment frequency':'PMT = recurring cash payment per period',PV:'PV = one-time cash flow today',FV:bond?'FV = amount redeemed at maturity or call':'FV = ending balance or terminal cash flow',type:'END = 0; beginning / BGN = 1'};
 const fields=Object.entries(values).map(([id,v])=>officialField(id,officialTVMLabels[id],v===null?'Leave blank':v,v===null?'Unknown: leave blank':rules[id],reasons[id],v===null?'blank':id==='rate'?'rate':id==='type'?'type':'number',{money:['PMT','PV','FV'].includes(id),clue}));
 return {type:'table',topic:bond?'m7':'m5',title:bond?'Bond valuation':'Time value of money',stem,fields,facts:facts.map(x=>officialFact(...x)),skill,allowSignFlip:true,hints:[clue,'Match each period, payment and one-time balance to the corresponding row. Leave the variable being asked for blank.'],explanation:clue,source:officialSource(number<=2?'7':number<=5?'8':number<=7?'9':number===8?'9–10':'10')};
};
const officialStatements={name:'Joe’s Pizza',sales:24600,cogs:18200,ebitda:6400,dep:450,ebit:5950,interest:420,ebt:5530,taxes:1383,ni:4147,tax:.25,cash:6250,ar:4650,inv:2200,ca:13100,ppe:12400,assets:25500,ap:1700,accr:1450,notes:1000,cl:4150,ltd:3650,liabilities:7800,common:4500,retained:13200,equity:17700,prior:{sales:22800,cogs:16900,ebitda:5900,dep:420,ebit:5480,interest:390,ebt:5090,taxes:1273,ni:3817,cash:5700,ar:4100,inv:1900,ca:11700,ppe:10800,assets:22500,ap:1550,accr:1300,notes:900,cl:3750,ltd:3400,liabilities:7150,common:4500,retained:10850,equity:15350}};
function officialWritten(){
 const t=(...args)=>officialTable(...args);
 const written=[
 t(1,'If you deposit $8,000 in a bank account that pays 4% interest annually, how much will be in your account after 10 years?',{N:'10',rate:'4%',PMT:'0',PV:'-8000',FV:null,type:'0'},{N:'Ten years with annual compounding means one period per year: N = 10.',rate:'The 4% annual rate already matches annual periods.',PMT:'One deposit, not a recurring annual payment, so PMT = 0.',PV:'$8,000 is deposited today: a cash outflow, so use −8000.',FV:'“How much will be in your account after 10 years?” asks for the future balance.',type:'No recurring payment; use END/type 0 by convention.'},[['8000','Initial deposit'],['4%','Annual rate'],['10','Years']],'Cash-flow placement','“Deposit” once points to PV; “after 10 years” points to FV.'),
 t(2,"What's the future value of an 8%, 10-year ordinary annuity that pays $800 per year?",{N:'10',rate:'8%',PMT:'-800',PV:'0',FV:null},{N:'10 yearly payments means 10 periods.',rate:'8% is the annual rate and payments are annual.',PMT:'$800 per year is recurring; use −800 for a contribution.',PV:'No separate initial lump sum is stated, so PV = 0.',FV:'The requested unknown is future value.'},[['8%','Annual rate'],['10','Years'],['800','Annual payment']],'Ordinary annuity','“Ordinary annuity” means equal payments at each year-end. Type 0 is implicit.'),
 t(3,'ACME’s 2026 sales were $8 million. Its 2020 sales were $3.5 million. At what annual rate have the sales been growing?',{N:'2026-2020',rate:null,PMT:'0',PV:'-3.5',FV:'8',type:'0'},{N:'Subtract the beginning year from the ending year to count growth intervals, not calendar labels.',rate:'“At what annual rate” asks for the growth rate.',PMT:'There is no repeated payment; sales growth is not PMT.',PV:'2020 sales is the starting value; enter −3.5 using millions.',FV:'2026 sales is the ending value; enter 8 using millions.',type:'No recurring payments; END/type 0.'},[['2026','Ending year'],['2020','Starting year'],['3.5','Starting sales ($M)'],['8','Ending sales ($M)']],'Growth-rate setup','The older sales amount is PV, the newer amount FV. Use millions consistently.'),
 t(4,'What is the future value of a 5%, 10-year annuity that pays $600 at the beginning of each year?',{N:'10',rate:'5%',PMT:'-600',PV:'0',FV:null,type:'1'},{N:'10 years of annual payments means 10 payment periods.',rate:'The 5% annual rate matches the annual payment frequency.',PMT:'$600 is paid every year, so it belongs in PMT with the opposite sign from the future balance.',PV:'No separate starting lump sum is given.',FV:'“Future value” identifies the unknown.',type:'“Beginning of each year” means BGN/type 1, an annuity due.'},[['5%','Annual rate'],['10','Years'],['600','Annual payment']],'Annuity-due timing','“Beginning” is the key timing word. It changes Type, not the number of payments.'),
 t(5,'Assume you invest $1,000 and it grows at a rate of 12% a year compounded semiannually. How much will it be worth after 10 years?',{N:'10*2',rate:'12%/2',PMT:'0',PV:'-1000',FV:null,type:'0'},{N:'Semiannually means twice per year, so multiply 10 years by 2 periods per year.',rate:'12% is the annual nominal rate; divide by 2 because there are two six-month periods per year.',PMT:'This is a single initial investment, not a repeated payment.',PV:'$1,000 invested today is a negative PV.',FV:'“Worth after 10 years” asks for FV.',type:'No periodic deposits; use END/type 0.'},[['1000','Initial investment'],['12%','Annual rate'],['10','Years'],['2','Periods per year']],'Compounding periods','Semiannual means two periods per year: multiply years by 2 and divide annual rate by 2. Do not halve PV.'),
 t(6,'Dyl Inc.’s bonds currently sell for $910 and have a par value of $1,000. They pay a $65 annual coupon and have a 15-year maturity. What is their yield to maturity?',{N:'15',rate:null,PMT:'65',PV:'-910',FV:'1000'},{N:'15 years until maturity, with one coupon per year.',rate:'Yield to maturity is the rate you are solving for.',PMT:'The $65 annual coupon is already a dollar payment.',PV:'The current $910 purchase price is an outflow.',FV:'The $1,000 par value is repaid at maturity.'},[['910','Market price'],['1000','Par value'],['65','Annual coupon'],['15','Years to maturity']],'Coupon versus market yield','YTM asks for rate. Coupon dollars go in PMT, price in PV, par in FV.'),
 t(7,'Grossnickle Corporation issued 20-year, noncallable, 9% annual coupon bonds at their par value of $1,000 one year ago. Today, the market interest rate on these bonds is 5.5%. What is the current price of the bonds, given that they now have 19 years to maturity?',{N:'20-1',rate:'5.5%',PMT:'1000*9%',PV:null,FV:'1000'},{N:'One year has elapsed since issuance; subtract 1 from 20, or enter the stated remaining 19 years.',rate:'The current 5.5% market yield discounts the remaining payments.',PMT:'The fixed annual coupon is 9% of $1,000 par, not of today’s price.',PV:'Current bond price is the requested present value.',FV:'Noncallable par of $1,000 is redeemed at maturity.'},[['20','Original maturity'],['1','Year elapsed'],['19','Remaining years'],['9%','Annual coupon rate'],['1000','Par value'],['5.5%','Current market yield']],'Remaining maturity','Separate coupon rate from market rate, and original maturity from remaining maturity.'),
 t(8,'Moerdyk Corporation\'s bonds have a 15-year maturity, an 8% semiannual coupon, and a par value of $1,000. The going interest rate is 10%, based on semiannual compounding. What is the bond’s price?',{N:'15*2',rate:'10%/2',PMT:'1000*8%/2',PV:null,FV:'1000'},{N:'Two coupon payments each year: multiply 15 years by 2.',rate:'Divide the 10% nominal annual market yield by 2 for the six-month period.',PMT:'The course treats the quoted 8% coupon as an annual rate paid in two installments, so multiply par by 8%, then divide by 2.',PV:'Bond price today is PV and is unknown.',FV:'The entire $1,000 par is repaid once, so do not divide it by 2.'},[['15','Years'],['8%','Annual coupon rate'],['1000','Par value'],['10%','Annual market yield'],['2','Payments per year']],'Semiannual adjustments','Semiannual changes N, rate and coupon payment. It does not change par.'),
 t(9,'Sadik Inc’s bonds currently sell for $1,140 and have a par value of $1,000. They pay a $105 annual coupon and have a 15-year maturity, but they can be called in 5 years at $1,100. What is their yield to call?',{N:'5',rate:null,PMT:'105',PV:'-1140',FV:'1100'},{N:'YTC uses time until the call (5 years), not 15 years to maturity.',rate:'Yield to call asks for the rate.',PMT:'Annual coupon stays $105 until call.',PV:'Pay $1,140 today, so enter a negative PV.',FV:'The call price is $1,100, not the $1,000 maturity par.'},[['1140','Current price'],['1000','Par at maturity'],['105','Annual coupon'],['15','Maturity years'],['5','Years to call'],['1100','Call price']],'Call endpoint','“Yield to call” replaces maturity date and par with call date and call price.'),
 t(10,'Malko Enterprises’ bonds currently sell for $1,140. They have a 6-year maturity, an annual coupon of $75, and a par value of $1,000. What is their yield to maturity?',{N:'6',rate:null,PMT:'75',PV:'-1140',FV:'1000'},{N:'6 annual payment periods to maturity.',rate:'YTM is the unknown periodic yield.',PMT:'$75 is already the annual coupon amount.',PV:'The price paid now is a negative $1,140.',FV:'Maturity repayment is $1,000 par.'},[['1140','Current price'],['6','Years'],['75','Annual coupon'],['1000','Par value']],'Coupon versus market yield','Yield to maturity means solve rate using the remaining years, coupon, current price and par.')
 ];
 const ratioRows=[
 ['quick','Quick ratio','(13100-2200)/4150','(Current assets − inventory) / current liabilities','13100 is total 2026 current assets; subtract 2200 inventory because it is less liquid. Divide by all 4150 current liabilities.','((13100+11700)/2-(2200+1900)/2)/((4150+3750)/2)'],
 ['inventory','Inventory turnover','18200/2200','COGS / inventory','18200 is cost of goods sold, measured at cost like inventory. Use 2200 ending inventory, not sales.','18200/((2200+1900)/2)'],
 ['dso','Days sales outstanding','4650/(24600/365)','Accounts receivable / (annual sales / 365)','4650 is receivables. 24600 is annual sales; divide by 365 to convert it to sales per day, then divide receivables by that daily rate.','((4650+4100)/2)/(24600/365)'],
 ['fixed','Fixed assets turnover','24600/12400','Sales / net fixed assets','24600 sales measures revenue generated; 12400 net PP&E is fixed assets employed.','24600/((12400+10800)/2)'],
 ['debt','Total debt to total capital','(1000+3650)/(1000+3650+17700)','Interest-bearing debt / (interest-bearing debt + equity)','1000 notes payable and 3650 long-term debt are interest-bearing. Add 17700 total common equity to the denominator; exclude accounts payable and accruals.','((1000+900)/2+(3650+3400)/2)/((1000+900)/2+(3650+3400)/2+(17700+15350)/2)'],
 ['op','Operating margin','5950/24600','EBIT / sales','5950 is operating profit before interest and taxes; 24600 revenue is the denominator.'],
 ['roa','Return on assets','4147/25500','Net income / total assets','4147 net income is after all costs and taxes; 25500 is total assets, not merely current assets.','4147/((25500+22500)/2)'],
 ['roe','Return on equity','4147/17700','Net income / total common equity','4147 net income belongs to common equity holders; 17700 is total equity including retained earnings, not common stock alone.','4147/((17700+15350)/2)'],
 ['roic','Return on invested capital','5950*(1-25%)/(1000+3650+17700)','EBIT × (1 − tax rate) / (interest-bearing debt + equity)','5950 EBIT is operating income; multiply by 1 − 25% to get after-tax operating income. Denominator uses 1000 notes, 3650 long-term debt and 17700 equity.','5950*(1-25%)/((1000+900)/2+(3650+3400)/2+(17700+15350)/2)'],
 ['bep','Basic earning power','5950/25500','EBIT / total assets','5950 EBIT is before financing costs and taxes; 25500 total assets are the resources producing earnings.','5950/((25500+22500)/2)']
 ];
 written.push({type:'ratios',topic:'m4',title:'Financial statement ratios',stem:'Using the Joe’s Pizza Income Statement and Balance Sheet, provide all the numerical inputs for the following 2026 financial statement ratios. Include parentheses, where necessary, to ensure the correct calculation. You do NOT need to calculate the ratios. Input the numerator on the left side of the division sign and the denominator on the right side.',data:structuredClone(officialStatements),fields:ratioRows.map(([id,label,display,rule,reason,avg])=>officialField(id,label,display,rule,reason,'expression',{alternatives:avg?[calculate(avg).value]:[],clue:'Read the ratio name to find what goes in the numerator and denominator. Use the 2026 statement lines; the solution key also accepts average balance-sheet figures.'})),hints:['Choose the statement lines whose meaning matches the ratio name. Sales, EBIT, and net income are different measures.','Debt means interest-bearing notes plus long-term debt. DSO needs daily sales (annual sales / 365).'],explanation:'Year-end balances are shown; equivalent setups using average balance-sheet balances are also accepted by the official key.',source:officialSource('11–12')});
 const fcfRows=[
 ['nopat','EBIT × (1 − T)','5950*(1-25%)','EBIT × (1 − tax rate)','5950 is 2026 EBIT before financing; 25% is the tax rate, and 1 − T is the portion retained after tax.'],
 ['dep','Depreciation and amortization','450','Depreciation & amortization','450 is 2026 depreciation, a noncash charge already subtracted in EBIT, so add it back.'],
 ['capex','Capital expenditures','(12400-10800)+450','Ending net PP&E − beginning net PP&E + depreciation','12400 is 2026 net PP&E; 10800 is 2025 net PP&E. Subtract to get the net increase, then add 450 depreciation because it reduced book value without reducing purchases.'],
 ['nowc','2026 NOWC','13100-(4150-1000)','Operating current assets − operating current liabilities','13100 is 2026 current assets; no excess cash means keep all cash. 4150 current liabilities include 1000 notes payable, a financing liability; subtract notes before subtracting operating liabilities.'],
 ['prior','2025 NOWC','11700-(3750-900)','Operating current assets − operating current liabilities','11700 is 2025 current assets. Subtract operating liabilities (3750 current liabilities less 900 financing notes), using only 2025 balances.']
 ];
 written.push({type:'fcf',topic:'m3',title:'Free cash flows',stem:'Using the Joe’s Pizza Income Statement and Balance Sheet, write out the number or equation required to calculate each portion of the company’s 2026 free cash flow. Include parentheses, where necessary, to ensure the correct calculation. Assume there is no excess cash. You do NOT need to complete the calculations.',data:structuredClone(officialStatements),fields:fcfRows.map(x=>officialField(...x)),hints:['Use EBIT rather than net income: this is cash available to all investors before financing.','No excess cash means include cash in operating assets; exclude notes from operating liabilities. Use the correct year for each balance.'],explanation:'FCF = after-tax EBIT + depreciation − capital expenditures − (2026 NOWC − 2025 NOWC). Keep each component unevaluated.',source:officialSource('11, 13')});
 written.push({type:'wacc',topic:'m10',title:'Weighted average cost of capital',stem:'A firm has the following capital structure:\n• $30M in debt at a 10% annual effective interest rate\n• $10 M in preferred stock at a 5% annual dividend rate\n• Common stock with a market capitalization of $60 M\nThe required rate of return is 15%, and the effective tax rate is 25%. What is your after-tax WACC?\nWrite the formula you would use to calculate the WACC in Excel. You may use fractions (e.g. 5/7) to represent the weight of each component of capital. You do not need to calculate the WACC.',facts:[['30','Debt ($M)'],['10%','Debt cost'],['10','Preferred stock ($M)'],['5%','Preferred dividend rate'],['60','Common equity ($M)'],['15%','Required common return'],['25%','Tax rate']].map(x=>officialFact(...x)),fields:[officialField('wacc','After-tax WACC','(30/(30+10+60))*10%*(1-25%)+(10/(30+10+60))*5%+(60/(30+10+60))*15%','Debt weight × debt cost × (1 − tax rate) + preferred weight × preferred cost + equity weight × equity cost','30, 10 and 60 are the three funding amounts in millions, so each is divided by their sum. Multiply debt’s weight by its 10% cost and by 1 − 25% because interest is tax deductible. Multiply preferred’s weight by 5% and common equity’s weight by its required 15% return. Dividends do not receive the debt tax adjustment.')],hints:['“Weighted average” means divide each capital amount by total capital, then pair it with its own cost.','“After-tax” affects debt interest only; preferred and common returns are not tax-adjusted here.'],explanation:'Use market-value weights and the after-tax debt cost. Keep the arithmetic unevaluated.',source:officialSource('14')});
 function officialTimeline(kind){
  const isIRR=kind==='IRR',series=isIRR?[-10000,0,0,5000,10000]:[-20000,4000,8000,12000,20000],rate=.08;
  const context=Object.fromEntries(series.map((v,i)=>['B'+(i+2),v]));context.CashFlow=isIRR?series:series.slice(1);context['B2:B6']=series;context['B3:B6']=series.slice(1);
  const fields=series.map((v,i)=>officialField('y'+i,'Year '+i+' cash flow · B'+(i+2),!isIRR&&i===4?'15000+5000':String(v),'Year '+i+' net cash flow',i===0?'Initial cost is paid today, so enter a negative cash flow in Year 0.':v===0?'No receipt in this year. Enter 0 so later cash flows retain their correct dates.':!isIRR&&i===4?'Add $15,000 operating cash flow and $5,000 sale proceeds in the same final year.':'This is the stated operating cash flow for Year '+i+'.','number'));
  fields.push(officialField('formula',kind+' Excel formula',isIRR?'=IRR(Cash Flow)':'=NPV(8%,Cash Flow)+(-20000)',isIRR?'IRR(all cash flows, including Year 0)':'NPV(discount rate, Years 1 onward) + Year 0',isIRR?'IRR uses the full timeline, including the negative initial cost and both zero-cash-flow years. No WACC input belongs in IRR.':'NPV discounts cash flows beginning at Year 1 using the stated 8% required return. Add the negative 20000 Year 0 cost separately because Excel NPV assumes the first flow is one period in the future.','formula',{function:kind,context,series:context.CashFlow,rate,expected:isIRR?irr(series):series.slice(1).reduce((s,v,i)=>s+v/(1+rate)**(i+1),series[0])}));
  return {type:'project',topic:'m11',title:kind+': cash-flow timeline',stem:isIRR?'A project has an initial cost of $10,000. There are no resulting cash flows in the first two years, but in year 3, there is a cash flow of $5,000 and in year 4, a cash flow of $10,000. What is the IRR?\nEnter the cash flows required to calculate the IRR as you would in Excel. Write the formula you would use to calculate the IRR of the above cash flows in Excel. Use the words Cash Flow to represent the cash flows you entered above. You do not need to calculate the IRR.':'A manufacturer is planning to purchase a new, more efficient machine that will increase production efficiency and lead to new revenue. The machine costs $20,000, and the net new cash flows over the next four years will be $4,000, $8,000, $12,000 and $15,000. At the end of year 4, the manufacturer will be able to sell the machine for $5,000. The required rate of return is 8%.\nEnter the cash flows required to calculate the NPV as you would in Excel. Write the formula you would use to calculate the NPV of the above cash flows in Excel. Use the words Cash Flow to represent the cash flows beginning in Year 1 you entered above. You do not need to calculate the NPV.',fields,facts:(isIRR?[['10000','Initial cost / Year 4 receipt'],['0','No cash flow in Years 1 and 2'],['5000','Year 3 receipt']]:[['20000','Initial cost'],['4000','Year 1'],['8000','Year 2'],['12000','Year 3'],['15000','Year 4 operations'],['5000','Year 4 resale'],['8%','Required return']]).map(x=>officialFact(...x)),hints:isIRR?['Keep both zero years to preserve the timeline.','IRR uses every year, starting with the initial investment.']:['The sale proceeds occur in Year 4 alongside operating cash flow.','Excel NPV discounts from Year 1; add the immediate Year 0 cost separately.'],explanation:fields.at(-1).reason,source:officialSource('15')};
 }
 written.push(officialTimeline('IRR'),officialTimeline('NPV'));
 return written.map((q,i)=>({...q,id:'q'+(31+i),index:30+i,officialNumber:i+1,official:true,setupOnly:true,points:10}));
}
// Section identity is derived from the saved question set, so existing shared URLs
// and focused retries continue to work without a new profile or storage schema.
export function officialSectionName(questions){
 if(questions.length&&questions.every(q=>q.type==='mcq'))return 'Multiple choice';
 if(questions.length&&questions.every(q=>q.type!=='mcq'))return 'Written setups';
 return 'Full exam';
}
export function makeOfficialSection(part){
 if(part!=='mcq'&&part!=='written')throw Error('Choose an official exam section.');
 const indices=part==='mcq'?Array.from({length:30},(_,i)=>i):Array.from({length:15},(_,i)=>i+30);
 return makeOfficialExam(indices);
}
export function makeOfficialExam(only=null){
 const questions=officialConcepts.map(([topic,stem,choices,correct,explanation,hint],i)=>({id:'q'+(i+1),index:i,officialNumber:i+1,official:true,setupOnly:true,type:'mcq',topic:'m'+topic,points:5,title:choices.length===2?'True or false':'Multiple choice',stem,options:choices.map((text,j)=>({id:'o'+j,text,correct:j===correct,why:explanation})),explanation,hints:[hint],source:officialSource(String(i<6?1:i<12?2:i<18?3:i<23?4:i<27?5:6)),...(i===23?{officialTables:[{headers:['Year','Project A cash flow','Project B cash flow'],rows:[[0,'−$100,000','−$90,000'],[1,'$20,000','$10,000'],[2,'$30,000','$10,000'],[3,'$30,000','$60,000'],[4,'$45,000','$75,000']]},{headers:['','A · 8%','B · 8%','A · 10%','B · 10%'],rows:[['WACC','8.0%','8.0%','10.0%','10.0%'],['NPV','$1,130','$30,590','−$3,750','$23,660'],['IRR','8.4%','18.4%','8.4%','18.4%']]}]}:{})}));
 questions.push(...officialWritten());
 const selected=only?questions.filter(q=>only.includes(q.index)):questions;
 const section=officialSectionName(selected);
 return {schema:1,course:COURSE.id,version:COURSE.version,seed:officialSeed,kind:'official',title:only?'Official final · '+(section==='Full exam'?'Focused review':section):'Official practice final · Fall 2026',overrides:{},only,questions:selected};
}
