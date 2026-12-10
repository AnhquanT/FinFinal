// Progressive clues indexed by stable bank ID, including questions in saved attempts.
const conceptualClues = new Map([
 ["corp-capital", ["Think about how easily a new investor can become a part-owner.","An investor may be more willing to buy a stake if they can later transfer it and their personal loss is limited."]],
 ["corp-cost", ["Think about obligations that come with forming a separate legal entity.","Which option describes something the firm must spend time or money doing?"]],
 ["corp-life", ["Imagine the sole owner retires or dies. What happens to a business that has no separate legal life?","A separate entity can continue when an owner changes. Ask which form provides that separation."]],
 ["agency-align", ["What would make a manager personally benefit when owners benefit?","A bonus tied to a single quarter gives the manager a different time horizon from an owner who plans to hold for years."]],
 ["intrinsic-short", ["One value comes from today's trades. The other comes from a forecast.","Think of traders reacting to new headlines before analysts agree on what the news means for future cash flows."]],
 ["owner-conflict", ["Imagine the risky project succeeds spectacularly, then imagine it fails.","Which group participates in the upside, and which mainly relies on fixed promises being paid?"]],
 ["corp-liability", ["Look for the business where the owner and firm are least separate.","Ask whether a business creditor might reach an owner's personal property if business assets are insufficient."]],
 ["double-tax", ["Follow the same dollar of profit through the company and then to an owner who receives it.","Could a tax apply at each of those two steps?"]],
 ["primary-new", ["Ask who originally created the security and who receives the purchase money.","Imagine the security did not exist yesterday. Is this an original issue or a transfer between investors?"]],
 ["secondary-trade", ["Ask if the company is raising funds in this transaction.","Follow the money from the new buyer to the seller who already owned the share."]],
 ["money-market", ["Sort the investment by maturity, then by how easily it can be sold.","Think of a Treasury bill that matures soon, as opposed to a share or long-term bond."]],
 ["capital-market", ["Think about what the holdings fund and how long the claim lasts.","Where would you classify stock, which has no promised near-term maturity?"]],
 ["futures", ["Separate the day the terms are locked in from the day delivery occurs.","Which market category is named for an agreement settled at a later date?"]],
 ["physical", ["Ask whether you can use the item directly or whether it represents someone else's obligation to you.","A building can house equipment. A note, bond, or share represents a financial claim."]],
 ["private-public", ["Focus on how the parties set the terms.","A custom agreement between two participants works differently from buying a standardized security on an exchange."]],
 ["efficiency-small", ["What happens if fewer people research the same firm?","Ask how quickly a new fact is likely to reach enough buyers and sellers to be reflected in the quote."]],
 ["efficiency-perfect", ["Known information and unknowable future outcomes are different.","Can people reasonably disagree about future cash flows even after reading the same information?"]],
 ["market-price", ["Which value can you look up in today's trading quote?","Which value would change if you revised your assumptions about future cash flows or risk?"]],
 ["four-statements", ["A basic financial statement summarizes a whole part of the business's finances.","Look for a report that tracks how cash changed over a period, not an account, ratio, or budget."]],
 ["current-asset", ["Look for something the company already controls or is owed and expects to use or collect soon.","An unpaid customer invoice will turn into cash when the customer pays."]],
 ["fixed-asset", ["Think of an item used to run the business over several years.","Ask whether it stays in use as productive equipment or is consumed, collected, or paid in the near term."]],
 ["ar-up-cash", ["Imagine recording a sale today but getting paid next month.","Did the sale bring in cash at the time it increased receivables?"]],
 ["inventory-down", ["Imagine the firm sells goods already on the shelf without buying replacements.","Does it have more or less cash tied up in stock on hand?"]],
 ["payables-down", ["Picture the firm settling a supplier invoice.","To make the amount it owes go down, which way does its cash move?"]],
 ["accruals-up", ["Imagine wages earned by workers on Friday but paid the following week.","When the firm records wages owed, has the cash already left?"]],
 ["fcf-meaning", ["Follow cash through operating costs, taxes, and reinvestment.","Ask what cash is still available to investors after the firm funds the assets it needs to run."]],
 ["nowc-notes", ["Classify a loan separately from an unpaid supplier bill.","Which item comes from choosing how to fund operations, instead of arising from operations themselves?"]],
 ["excess-cash", ["Read exactly what the question says about the portion labeled excess.","If none of the reported balance is excess, ask how much the adjustment removes."]],
 ["capex-rebuild", ["Consider what happens to the book value of equipment even if the firm buys nothing.","The reported increase is after a noncash reduction. How could you put that reduction back to recover what was spent?"]],
 ["negative-fcf", ["Think of a profitable company building a new factory.","Could cash spent on reinvestment exceed cash generated from operations even with positive operating profit?"]],
 ["quick-meaning", ["Which near-term asset has to be sold before it can help pay bills?","Choose the coverage measure built to set that asset aside."]],
 ["dso-up", ["Picture a customer taking longer to pay the same invoice.","What happens to the number of days a dollar of sales waits to turn into cash?"]],
 ["inventory-cost", ["Think about how unsold goods are recorded on the balance sheet.","Which numerator values the goods sold on that same basis without adding a markup?"]],
 ["tie-up", ["Compare operating earnings with the same interest bill.","Does a bigger earnings cushion make required interest easier to pay?"]],
 ["debt-capital", ["Identify which obligations come with borrowing money.","Compare what the firm owes a bank on a loan with what it owes a supplier for inventory."]],
 ["bep-roa", ["Both divide by the same asset amount, so compare which earnings each is trying to measure.","Basic earning power focuses on operating ability before financing and taxes. Which earnings line does the other one use?"]],
 ["operating-margin", ["A margin asks how much of each sales dollar is left at a particular level of earnings.","Focus on operating earnings before interest and tax, then match the name to that level."]],
 ["debt-roe", ["Track two changes separately: interest affects profit and debt financing affects equity.","What could happen to a ratio if both its numerator and denominator fall, but by different proportions?"]],
 ["dupont-infer", ["Think of ROE as three knobs. Two are lower than the comparison group's.","For the combined result to be higher, what must the remaining knob do?"]],
 ["market-book", ["The same number of shares underlies both per-share amounts.","A ratio over one means investors assign the shares more value than which balance-sheet measure?"]],
 ["liquidity-excess", ["A large cushion can be valuable, but ask what the assets are doing.","Imagine most of the increase comes from slow-moving inventory rather than faster sales or collection."]],
 ["roic-purpose", ["Ask whom the earnings are available to before deducting interest.","Match those operating earnings to the money put in by the same groups of investors."]],
 ["annuity-equal", ["You need a pattern in both amount and timing.","Imagine a payment identical in size on the same date every year. Would one repeating PMT describe it?"]],
 ["due-earlier", ["Draw the first period with a start and end.","The word due means the first payment is due right away."]],
 ["pmt-which", ["Is the amount a starting deposit, a repeating deposit, or the ending account balance?","Ask which calculator or Excel input labels the cash flow that repeats once per period."]],
 ["compounding-more", ["Imagine the first interest credit hits the account sooner.","Can that interest itself start earning more interest before the year is over?"]],
 ["rate-compare", ["Both quoted rates are annual, but they may credit interest on different schedules.","Which rate puts the investments on the same one-year growth basis after compounding?"]],
 ["quarterly-convert", ["Mark four equal intervals within a year.","The setup needs the stated annual quote split among those intervals."]],
 ["period-match", ["Label the units on the timeline before choosing an input.","If each step is one month, each application of the rate should reflect one month."]],
 ["unequal-annuity", ["Imagine three years with three different payments.","Can a single repeating input represent every payment without changing the cash-flow pattern?"]],
 ["premium-default", ["Ask what event prevents the investor from receiving a promised payment.","The risk comes from the borrower's ability or willingness to pay, even if you plan to hold the bond."]],
 ["premium-liquid", ["The issuer might pay as promised. The problem arises if you want out early.","Which term describes how easily you can trade the investment at a reasonable price?"]],
 ["premium-inflation", ["Think about what the same number of dollars can buy in the future.","Higher prices can reduce purchasing power even if the borrower pays every dollar promised."]],
 ["premium-maturity", ["Compare how two bond prices react when market yields rise.","The bond whose cash flows extend further into the future generally has more rate exposure."]],
 ["long-always", ["Is the maturity premium the only thing affecting the shape of the yield curve?","Imagine investors expect future inflation or short rates to fall sharply. Could that offset a positive maturity premium?"]],
 ["recession-rate", ["Think about what businesses do when demand for their products weakens.","If firms delay expansion, ask what happens to demand for borrowing and the pressure it puts on rates."]],
 ["deficit-rate", ["Ask how the government funds a larger gap between spending and revenue.","If it seeks more funds alongside other borrowers, what happens to demand for funds?"]],
 ["investment-rate", ["Ask how businesses might pay for the new profit opportunities.","Picture more firms competing for a limited pool of loanable funds."]],
 ["curve-expected-inflation", ["Compare what investors expect their future interest payments will buy.","Which maturity may need more compensation if inflation is expected to be higher later?"]],
 ["real-rate", ["The word real points to purchasing power; risk-free points to uncertainty about payment.","Strip away compensation for expected inflation and for bearing risk to isolate the base rate."]],
 ["coupon-v-yield", ["One rate is set in the bond contract; another changes as investors trade it.","Which rate can you multiply by par to get promised annual dollars?"]],
 ["call-benefit", ["Ask who decides whether to exercise the call.","If the issuer redeems early, can holders still collect coupons scheduled after redemption?"]],
 ["call-rates-fall", ["Imagine the issuer can pay off its old fixed-rate bond and borrow again.","Would it voluntarily replace the bond if new debt costs more or less to service?"]],
 ["semiannual-adjust", ["Treat half a year as one timeline step.","Which inputs should count twice as many steps, and which annual amounts must be stated per half-year?"]],
 ["ytc-endpoint", ["Draw two alternative stopping points for the same bond.","If the bond ends on the call date, think about how long you receive coupons and what payment closes the timeline."]],
 ["mortgage-bond", ["Look for a lender's claim on specified property rather than a general promise to repay.","Ask what type of agreement normally names an asset as collateral."]],
 ["subordinate", ["Picture creditors in a payout line after the firm fails.","Where would a lender with a lower-priority claim stand relative to senior lenders?"]],
 ["investment-grade", ["Compare what each rating says about the chances of being repaid.","Would investors require extra compensation for a speculative borrower if it were least likely to default?"]],
 ["par-versus-price", ["Think of two figures: what you pay another investor today and what the issuer promises at the end.","Which is printed or specified in the bond terms as the principal?"]],
 ["risk-sigma", ["Look for a measure of spread across the asset's own possible returns.","You need total variability, before dividing by expected return or comparing with the market."]],
 ["risk-cv", ["The investments may have different expected returns even at the same volatility.","Which measure scales the total spread by the expected return itself?"]],
 ["risk-sharpe", ["Begin with expected return above the risk-free benchmark.","Which ratio divides that excess return by total variability?"]],
 ["diversify-market", ["Imagine a single firm has a failed product versus the whole economy entering a recession.","Which event can still affect many holdings at once even when you own a large portfolio?"]],
 ["market-risk-only", ["Imagine the investor already holds many different companies.","Choose the risk that remains after firm-specific outcomes can partly offset each other."]],
 ["beta-greater", ["Use beta of one as the comparison point.","If the market moves, a slope above one implies a larger response for a given market change."]],
 ["beta-low", ["Use beta of one as the market benchmark.","A positive sign tells you the direction tends to match the market. The size says how strongly."]],
 ["premium-falls", ["Hold the starting benchmark fixed and change only the compensation for market risk.","Compare how much of that compensation a higher-beta stock gets versus a lower-beta stock."]],
 ["premium-definition", ["One return is for holding the market, and the other requires no market risk.","To find the extra expected pay for taking market risk, what would you remove from the market return?"]],
 ["risky-guarantee", ["Separate what investors expect on average from what actually happens in one period.","An investment can promise more expected compensation for risk and still have a bad realized outcome."]],
 ["expected-probability", ["Decide whether every scenario should influence the forecast equally.","A likely outcome should count more than a rare outcome when forming the average."]],
 ["low-correlation", ["Think about how the assets move on the same bad day.","If two holdings do not move together very closely, one may partly offset the other's loss."]],
 ["cv-lower", ["Read CV as risk per unit of expected payoff.","For positive expected returns, does a larger or smaller value mean less variability for each unit?"]],
 ["capm-underpriced", ["At today's price, the investment offers more expected return than its risk calls for.","If buyers spot that gap, how might their demand move the price?"]],
 ["ddm-next", ["Put today and one year from today on a timeline.","A purchaser today values payments still to come. Which dividend is the first one they can receive?"]],
 ["ddm-growth-limit", ["Imagine dividends growing faster forever than the rate used to discount them.","Would the present values of increasingly distant dividends fade enough for a finite sum?"]],
 ["ddm-price-growth", ["Hold the expected dividend stream constant.","If investors demand a higher return to buy that same stream, how much would they pay for it today?"]],
 ["corporate-nodividends", ["Can the company's operations produce cash even when shareholders receive none today?","Look for a model that values operating cash flows directly."]],
 ["corporate-subtract", ["Firm value reflects cash flows available to several groups with different rights.","Which groups have claims to satisfy before the rest belongs to common shareholders?"]],
 ["terminal-discount", ["Put the estimated sale price at the date you would actually receive it.","If a dividend is paid at the same date, how would you carry both receipts back to today?"]],
 ["ddm-appreciation", ["Imagine you sell the stock to someone else next year.","What future payments would that next buyer use to decide how much to pay you?"]],
 ["preferred-priority", ["Rank debt, preferred, and common by the order in which their claims are paid.","Which comparison describes preferred dividends without assuming they have the same legal consequences as missed interest?"]],
 ["stock-owners", ["Distinguish company oversight from management of daily operations.","Common shareholders vote on who sits at the top of the oversight structure."]],
 ["model-rate-match", ["Ask who receives the cash flows in each model.","Match payouts for common shareholders to the return they require, and cash flows for all capital providers to their combined funding cost."]],
 ["wacc-components", ["Separate deliberate funding choices from obligations created during normal operations.","Ask which liability arises from an ordinary purchase from a supplier, without a capital-raising decision."]],
 ["wacc-tax", ["Identify the payment companies can deduct in the review's corporate tax setup.","Compare a payment to lenders with dividends distributed to owners."]],
 ["retained-free", ["Imagine the firm pays its profits out instead of keeping them.","What return might the owners have earned by investing that distribution themselves?"]],
 ["wacc-weights", ["Picture the included financing sources as slices of one pie.","Once every included dollar is assigned to exactly one slice, how much of the pie is accounted for?"]],
 ["debt-cost-current", ["The firm is considering borrowing at today's rates.","Which observed rate shows what lenders currently demand on debt with comparable risk?"]],
 ["tax-rate-wacc", ["Focus on what happens to the amount of income tax saved for each dollar of interest.","When a deduction saves the firm more tax, how does that affect the cost of paying the same pre-tax interest?"]],
 ["preferred-cost", ["An investor pays today's price to receive a fixed dividend each year.","The return is the dollars received annually for each dollar invested today."]],
 ["common-cost", ["Look for the method that explicitly prices market risk.","Which model uses beta to adjust the extra return beyond a risk-free investment?"]],
 ["equity-flotation", ["Compare the price the investor pays with the cash the company keeps after issuance fees.","If investor payments are unchanged and net cash raised is lower, what happens to the firm's cost per dollar raised?"]],
 ["project-risk-hurdle", ["Give each project its own hurdle before comparing the percentages.","Check whether each projected return clears the hurdle on its own line. The largest raw return alone does not decide."]],
 ["capital-structure-fixed", ["Capital structure is the mix of ways a firm funds itself. Picture a company moving from mostly borrowing to mostly owner funding.","If borrowing and owner funding have different costs, would changing how much of each the firm uses leave the average unchanged?"]],
 ["common-dividend-cost", ["One part measures the cash dividend expected over the next year relative to current price.","What other source of expected return appears when dividends and the share price grow over time?"]],
 ["npv-wealth", ["Pay attention to what the result's units tell a decision maker.","Think about which method reports value created as a dollar amount rather than a return rate or the time needed to recover cash."]],
 ["independent", ["Ask whether choosing one project prevents doing the other.","With no funding constraint and each producing additional value on its own, do you need to rank them?"]],
 ["exclusive", ["A single choice can be made.","If both options create value at the risk-matched rate, which adds more dollar value to the company?"]],
 ["irr-definition", ["Think of a rate that brings the project's inflows and outflows into balance in today's dollars.","What must NPV equal at that particular break-even discount rate?"]],
 ["irr-wacc-change", ["Separate the rate required by the investors from the rate implied by the project's cash flows.","If you keep the entire timeline fixed, ask which rate the IRR function is solving for and whether it uses the hurdle as an input."]],
 ["npv-wacc-down", ["The original cost is today, while future receipts are discounted.","If the discount rate falls, ask what happens to the current value of each of the positive future receipts."]],
 ["npv-excel-zero", ["Check what date Excel assumes for the very first cell inside NPV.","The purchase occurs today and needs no discounting. Where could you add it without shifting it a year later?"]],
 ["irr-excel-zero", ["IRR needs the whole project timeline, with the same spacing as the problem.","Which rows would you retain to capture the upfront purchase and keep a later receipt from moving into an earlier year?"]],
 ["mirr-assumption", ["Ask how the two methods handle what happens to intermediate project cash flows.","The version with the M uses stated rates to account for financing and reinvesting the cash flows."]],
 ["payback-purpose", ["Imagine adding cash receipts until you've recovered the original cost.","What does the time to that point tell you about how long your money is tied up?"]],
 ["discounted-payback", ["Both methods look for recovery of the initial cost.","In the discounted version, make future amounts comparable to the upfront cost before accumulating them."]],
 ["sunk-cost", ["Compare what changes if you approve the project today with what changes if you reject it.","Is it possible to avoid or recover the amount already spent by changing today's decision?"]],
 ["sensitivity", ["Count how many assumptions changed at once.","A one-at-a-time change isolates how sensitive the outcome is to a specific input."]],
 ["scenario", ["Count how many assumptions move together.","Think of a coordinated business environment with linked changes rather than an isolated experiment on one variable."]],
 ["cannibalization", ["Track what happens to the business's other product when this one is launched.","An effect can occur within the firm even though the lost sales do not appear in the new product's own forecast."]],
 ["strategic-history", ["The plan is intended to direct future choices and actions.","Which choice is about what already happened rather than what the company will pursue or how it will carry it out?"]],
 ["sales-forecast", ["Think about the first operating assumption managers would use to estimate expenses, receivables, and inventory.","Many statement accounts scale with the level of revenue the business expects to generate."]],
 ["corporate-scope", ["Look for the boundaries of where the firm operates and what it does.","Is the phrase describing markets and business lines, tactics for competing, or a measurable target?"]],
 ["operating-plan", ["Compare a goal with the sequence of actions needed to meet it.","Look for the plan focused on who does what, how, and when."]],
 ["fixed-input", ["Think about assumptions and which ones managers can deliberately change.","A tax rate or an external constraint might be outside management's control during the forecast."]],
 ["financial-plan", ["This plan translates business decisions into numbers.","Look for projected statements, financing needs, and the assumptions used to connect them."]],
 ["money-functions", ["Think about what money does when you price, buy, or save.","Which answer is a promise about investment performance rather than one of those roles?"]],
 ["blockchain-ledger", ["Picture the same records held by multiple participants.","Who validates the next change if no single central database is in charge of the record?"]],
 ["crypto-anonymous", ["Separate what you can see in the record from what you know about the person.","An alias can hide a name at first glance while leaving a pattern of public transactions."]],
 ["ai-risk", ["Think about what could go wrong even when an investing tool is convenient.","Imagine many people following the same incorrect output, or a recommendation shaped by an undisclosed incentive."]],
 ["ai-opportunity", ["Compare what an investor could research alone with what a tool could help them interpret.","Which choice describes usable information or guidance becoming easier to access?"]],
 ["money-exchange", ["What role is the money playing in the moment the groceries change hands?","The price traveling on the shelf label and the dollars you hand over are examples of different jobs."]],
 ["crypto-use", ["Distinguish the idea it was first built for from why people may hold it today.","Ask whether it can trade as an asset even when buyers seldom use it for everyday purchases."]],
 ["health-definition", ["Consider a household today, in the future, and after an unexpected setback.","A complete definition covers bills now, preparation for later, and recovery when plans are disrupted."]],
 ["emergency-cushion", ["Picture an unexpected repair bill that must be paid this week.","Which action would give the household accessible money to cover it without relying on new expensive borrowing?"]],
 ["speculation-plan", ["Ask whether risking money on short-term price moves belongs at the center of meeting long-term needs.","Separate money a household can afford to risk for entertainment from money committed to future obligations."]],
 ["health-shock", ["The household can handle today's routine bills. Look at what happens when income briefly drops.","Which part of the financial health definition is about absorbing the setback and getting back on track?"]],
 ["recurring-costs", ["A payment that repeats affects more than this month's snapshot.","Think about how several commitments shape the money available for a future emergency or goal."]],
 ["pe-meaning", ["Make the share price and earnings comparable on a per-share basis.","Read the multiple as what someone pays today for one dollar of the company's current earnings."]],
 ["high-multiples", ["Think about the price investors will offer for the same current earnings or book equity.","If future growth looks worse and uncertainty increases, would buyers pay a bigger or smaller premium today?"]],
 ["return-components", ["Picture owning a share for one period and selling it at the end.","List the cash you might receive while holding it and the change in its market price."]],
 ["bond-current-yield", ["Current yield focuses on the cash income relative to what you pay now.","Use annual coupon dollars as the cash received. Which price belongs in the denominator: today's market price or maturity par?"]],
 ["risk-ordering", ["Compare issuer credit quality and how long your money is exposed.","A short-term loan to the U.S. government generally exposes you to less uncertainty than owning a company or lending to it."]],
 ["sigma-cluster", ["Compare the distance of each outcome from the center of its own distribution.","Use the idea of spread. You can see which set is more tightly grouped without calculating it."]],
 ["sharpe-higher", ["Read the ratio as excess expected return for each unit of total risk.","Which direction means you get more of that expected reward per unit of variability?"]],
]);

export function questionHints(question) {
 if(question.official)return question.hints||[];
 if (question.type !== 'mcq') return writtenClues(question);
 return conceptualClues.get(question.bankId) ?? question.hints?.slice(0, 1) ?? [];
}

export function studyStem(question) {
 if (question.bankId === 'common-dividend-cost' && /which two components\?/i.test(question.stem)) {
  return 'In the dividend growth method, what do you add to the expected dividend yield to estimate the cost of common equity?';
 }
 if (question.bankId === 'expected-probability' && /How do you calculate/i.test(question.stem)) {
  return 'Which setup combines the scenario returns and their unequal probabilities into one expected return?';
 }
 return question.stem;
}

const tvmLabels = {
 N: 'number of periods (N)', rate: 'rate per period', PMT: 'payment per period (PMT)',
 PV: 'present value (PV)', FV: 'future value (FV)'
};

export function setupValue(field) {
 return field.kind === 'blank' ? 'Leave blank' : String(field.display ?? field.expected ?? '');
}

export function setupReason(question, field) {
 if(question.official)return field.reason||'';
 if (question.type === 'table') return tableReason(question, field);
 if (question.type === 'ratios' && question.data) return ratioReason(question.data, field);
 if (question.type === 'fcf' && question.data?.prior) return fcfReason(question.data, field);
 if (question.type === 'project') return projectReason(question, field);
 if (question.type === 'wacc') return 'Multiply each funding share by the return required for that source. The debt term also uses one minus the tax rate because interest is deductible in the course setup.';
 return field.reason || '';
}

function tableReason(q, field) {
 const {id, kind, expected} = field;
 const format = setupValue(field);
 const bond = q.topic === 'm7';
 const call = bond && q.skill === 'Call endpoint';
 const growth = q.skill === 'Growth-rate setup';
 const combined = q.skill === 'Annuity plus lump sum';
 const beginning = q.fields.some(f => f.id === 'type' && f.expected === 1);
 const recurring = q.fields.find(f => f.id === 'PMT');
 const intervals = /\bquarterly\b/i.test(q.stem) ? 4 : /\bsemiannual(?:ly)?\b/i.test(q.stem) ? 2 : 1;
 const period = intervals === 4 ? 'quarter' : intervals === 2 ? 'half-year' : 'year';
 if (kind === 'blank') {
  const prompts = {
   N: 'The question asks how long it takes to reach the target, so the number of periods is what you solve for.',
   rate: call ? 'The question asks for the yield to call, which is the rate that links today’s purchase price to the coupons and early redemption.' : bond ? 'The question asks for yield to maturity, the rate that links today’s purchase price to the coupons and maturity repayment.' : 'The annual growth rate is what you need to solve for from the starting and ending sales.',
   PMT: 'Each withdrawal is the same amount, and the problem asks for that amount. Leave PMT blank for the calculator or Excel to solve.',
   PV: bond ? 'The question asks for the current price. That is the one-time purchase amount today, so leave PV blank.' : 'The question asks for today’s value of the future receipts. Leave the starting lump sum, PV, blank.',
   FV: 'The question asks what the account will be worth at the end. The ending lump sum is the unknown FV.'
  };
  return prompts[id] || 'This input is what the problem asks you to find. Leave it blank.';
 }
 switch (id) {
  case 'N':
   if (growth) return 'The two years in the stem are the beginning and ending sales dates. Count elapsed growth intervals as the later year minus the earlier year, with one interval per year.';
   if (call) return format + ' is the time from now to the call date. Count only coupon periods you would own before the early redemption, rather than years to original maturity.';
   if (bond && q.skill === 'Remaining maturity') return 'Subtract the years that have already elapsed from the original bond term. You receive only the remaining coupons, so only those years belong in N.';
   if (intervals > 1) return 'The stem states a span in years and specifies ' + intervals + ' compounding periods per year. Multiply the years by ' + intervals + ' so N counts each ' + period + ' rather than each full year.';
   if (beginning) return format + ' counts all scheduled beginning-of-year payments. The first one occurs immediately and is part of that count.';
   return format + ' is the number of years in the timeline. With one period per year, the year count is the number of periods.';
  case 'rate':
   if (bond) return intervals > 1
    ? 'The quoted market yield is annual. Divide it by ' + intervals + ' to match each ' + period + '. The coupon rate is used to find cash payments, so it belongs in the PMT setup.'
    : format + ' is the annual market yield investors require. The coupon period is also annual, so use the whole quote as the discount rate.';
   return intervals > 1
    ? 'The stated nominal annual quote covers ' + intervals + ' compounding periods. Divide the quote by ' + intervals + ' so the rate applies to one ' + period + ', the same unit counted by N.'
    : format + ' is the stated annual rate. Each timeline step is one year, so the rate already matches the period.';
  case 'PMT':
   if (expected === 0) return 'There is no equal cash payment repeated each period. Enter 0 here. Interest or growth changes the balance through the rate and is separate from PMT.';
   if (bond && intervals > 1) return 'Use the par amount times the annual coupon rate to get the total coupon for a year, then divide by ' + intervals + ' because the bond pays that total in installments.';
   if (bond && format.includes('*')) return 'Use the face amount times the stated coupon percentage. That gives the cash promised every year. The current price and market yield do not set the coupon dollars.';
   if (bond) return format + ' is the annual coupon named in the question. It is positive from the buyer’s perspective because the buyer receives it each year until the bond ends.';
   return 'The stated repeated amount goes in PMT once per period. The worked setup uses a negative sign for money paid out. For a stream described as receipts, reversing all cash-flow signs together also works.' + (combined ? ' The separate extra final receipt belongs in FV.' : '');
  case 'PV':
   if (expected === 0) return 'The timeline has no separate starting lump sum. Enter 0 in PV. If a repeated payment starts immediately, Type 1 already moves the first PMT to today.';
   if (growth) return 'Use the earlier sales figure in millions as the starting amount. The opposite signs on starting and ending values let the TVM equation solve for a growth rate between the two balances.';
   return 'This amount is paid today: ' + (bond ? 'the price paid to buy the bond' : 'the initial investment or deposit') + '. It is negative for the person paying it and belongs at the start of the timeline.';
  case 'FV':
   if (expected === 0) return 'The prompt has no extra lump sum at the end, or it says the final balance should be zero. Enter 0 rather than leaving it blank.';
   if (call) return format + ' is the amount the issuer pays at the call date. Use that redemption amount because the setup ends at the call, even if par is also listed.';
   if (bond) return format + ' is principal repaid at maturity. The ordinary last coupon is already included in PMT, so FV holds principal only.';
   if (combined) return 'FV holds only the extra lump sum stated at the end. The regular payment in that final year is already counted in PMT. Use the same sign for two receipts to the same person.';
   return growth ? 'Use the 2026 sales figure in millions as the ending amount. It is the value the starting sales grow into.' : 'The target balance is one amount at the end of the timeline. It is positive in this setup because the initial investment is entered as an outgoing payment.';
  case 'type':
   if (beginning) return 'Use 1 because the first recurring payment occurs at the beginning of the first period, immediately on the timeline.';
   return recurring?.expected === 0 ? 'Use the standard 0 setting. With no repeating PMT, payment timing has no effect.' : 'Use 0 because the recurring payments occur at the end of each period.';
  default: return field.reason || '';
 }
}

function ratioReason(d, field) {
 const amount = (value, label) => label + ' (' + value + ')';
 const sales = amount(d.sales, 'sales');
 const ni = amount(d.ni, 'net income');
 const ebit = amount(d.ebit, 'EBIT');
 const assets = amount(d.assets, 'total assets');
 const equity = amount(d.equity, 'total common equity');
 const currentAssets = amount(d.ca, 'current assets');
 const currentLiabilities = amount(d.cl, 'current liabilities');
 const inv = amount(d.inv, 'inventory');
 const debt = amount(d.notes, 'notes payable') + ' plus ' + amount(d.ltd, 'long-term debt');
 const capital = debt + ' plus ' + equity;
 const price = amount(d.price, 'current price per share');
 const shares = amount(d.shares, 'common shares outstanding in thousands');
 const reasons = {
  current: 'Put ' + currentAssets + ' above ' + currentLiabilities + ' to compare everything classified as current with all obligations due soon.',
  quick: 'Subtract ' + inv + ' from ' + currentAssets + ' because the measure assumes inventory is unavailable to pay bills quickly. Keep all ' + currentLiabilities + ' in the denominator.',
  inventory: 'Use ' + amount(d.cogs, 'cost of goods sold') + ' above ' + inv + '. The inventory balance is measured at cost, so the numerator must be measured at cost as well.',
  dso: 'Use ' + amount(d.ar, 'accounts receivable') + ' on top because it represents sales awaiting collection. Divide annual ' + sales + ' by 365 first to get sales per day, then use that entire daily figure as the denominator.',
  fixed: 'Use ' + sales + ' on top and ' + amount(d.ppe, 'net fixed assets') + ' below. The result relates sales to property and equipment used to produce them.',
  total: 'Use ' + sales + ' on top and ' + assets + ' below. This measures revenue per dollar of all assets, including current and fixed assets.',
  debt: 'The numerator is ' + debt + '. The denominator is ' + capital + '. Supplier balances and accrued costs arise from operations, so they are outside this financing mix.',
  tie: 'Put ' + ebit + ' above ' + amount(d.interest, 'interest expense') + '. EBIT is measured before deducting the interest bill, so this shows how many times earnings can cover that bill.',
  op: 'Use ' + ebit + ' per dollar of ' + sales + '. EBIT stops at operating profit, before interest and taxes change the bottom line.',
  pm: 'Use ' + ni + ' per dollar of ' + sales + '. The bottom line includes financing expenses and taxes, which matters when measuring final profit.',
  roa: 'Use ' + ni + ' on top and ' + assets + ' below, following the review’s ROA formula. The denominator includes the full asset base used to generate earnings.',
  roe: 'Use ' + ni + ' on top and ' + equity + ' below. This relates profit to the full common owners’ stake, which includes retained earnings as well as common stock.',
  roic: 'Multiply ' + ebit + ' by one minus the tax rate (' + Math.round(d.tax * 100) + '%) to measure after-tax operations. Divide by the capital paying for those operations: ' + capital + '.',
  bep: 'Use ' + ebit + ' over ' + assets + '. BEP relates earnings to assets before interest or taxes, which makes EBIT the right earnings line.',
  em: 'Divide ' + assets + ' by ' + equity + ' to measure dollars of assets supported per dollar of common equity.',
  pe: 'First divide ' + ni + ' by ' + shares + ' to get earnings per share. Then divide the ' + price + ' by that entire per-share amount.',
  mb: 'First divide ' + equity + ' by ' + shares + ' to get book value per share. Put the ' + price + ' over that entire book-value amount.',
  bv: 'Divide ' + equity + ' by ' + shares + ' to get the accounting claim per common share. Equity and share count are both in thousands, so the scale cancels.'
 };
 return reasons[field.id] ?? field.reason ?? '';
}

function fcfReason(d, field) {
 const current = field.id === 'nowc';
 if (current || field.id === 'prior') {
  const year = current ? '2026' : '2025', values = current ? d : d.prior;
  return 'Use ' + year + ' amounts throughout. Start with current assets (' + values.ca + '), with zero excess cash to remove. Subtract operating liabilities: total current liabilities (' + values.cl + ') less financing notes payable (' + values.notes + ').';
 }
 if (field.id === 'nopat') return 'Use operating earnings before interest (EBIT of ' + d.ebit + '). Multiply by one minus the tax rate (' + Math.round(d.tax * 100) + '%) to get operating earnings after tax.';
 if (field.id === 'dep') return 'Add back ' + d.dep + ', the statement’s depreciation and amortization. EBIT already subtracts it as an accounting expense, and no cash leaves because of that charge.';
 if (field.id === 'capex') return 'Use 2026 net fixed assets (' + d.ppe + ') minus 2025 net fixed assets (' + d.prior.ppe + '), then add back ' + d.dep + ' of depreciation. With no disposals, that reverses the noncash drop to isolate investment in fixed assets.';
 return field.reason || '';
}

function projectReason(q, field) {
 const year = Number(field.id.slice(1));
 if (field.id === 'formula') {
  const finalYear = q.fields.length - 2;
  if (field.function === 'IRR') return 'B2 is the upfront investment in Year 0. B3 through B' + (finalYear + 2) + ' are Years 1–' + finalYear + ', including any zero-flow years. IRR solves for the rate from that whole range and has no separately supplied discount rate.';
  return (field.rate * 100).toLocaleString('en-US', {maximumFractionDigits: 6}) + '% is the required return stated in the question. Excel treats B3 as the first future receipt in Year 1 and discounts through B' + (finalYear + 2) + '. Add B2 outside NPV because its negative purchase cost happens today and requires no discounting.';
 }
 if (year === 0) return 'The equipment costs ' + Math.abs(field.expected) + ' today. Enter it as a negative cash flow in B2 because the firm pays it before receiving any project cash.';
 if (field.expected === 0) return 'Year ' + year + ' has no operating cash flow. Put an explicit 0 in B' + (year + 2) + ' so the next receipt is still discounted from the correct date.';
 const combined = setupValue(field).match(/^(\d+)\+(\d+)$/);
 if (combined) return combined[1] + ' is the final year’s operating cash flow and ' + combined[2] + ' is the equipment resale receipt. Both occur at the end of Year ' + year + ', so put their sum in the same cell, B' + (year + 2) + '.';
 return 'The stem places ' + setupValue(field) + ' of operating cash in Year ' + year + '. Put it in B' + (year + 2) + ', one row for that period.';
}

export function setupConclusion(q) {
 if (q.type === 'wacc') {
  const [debt, preferred, common] = Array.from(q.stem.matchAll(/\$([\d,]+(?:\.\d+)?) million/g), match => match[1]);
  const [debtCost, prefCost, equityCost, tax] = Array.from(q.stem.matchAll(/([\d.]+)%/g), match => match[1] + '%');
  if (debt && preferred && common && debtCost && prefCost && equityCost && tax) return [
   'Total capital in millions is ' + debt + ' + ' + preferred + ' + ' + common + '. Use that same total as the denominator of all three weights.',
   'Debt: ' + debt + ' is the debt weight’s numerator. Multiply the weight by the ' + debtCost + ' borrowing cost and by (1 − ' + tax + ') for the interest tax shield.',
   'Preferred stock: ' + preferred + ' is its weight’s numerator and ' + prefCost + ' is the rate on preferred capital. Dividends do not get the interest tax adjustment.',
   'Common equity: ' + common + ' is its weight’s numerator and ' + equityCost + ' is the return common owners require. Add the three weighted terms to finish.'
  ];
 }
 if (q.type === 'fcf' && q.data?.prior) {
  const rows = Object.fromEntries(q.fields.map(f => [f.id, setupValue(f)]));
  if (rows.nopat && rows.dep && rows.capex && rows.nowc && rows.prior) return [
   'FCF = after-tax EBIT + depreciation − CapEx − (2026 NOWC − 2025 NOWC). An increase in NOWC uses cash, so subtract the increase.',
   'With this question’s values: (' + rows.nopat + ') + ' + rows.dep + ' − (' + rows.capex + ') − [(' + rows.nowc + ') − (' + rows.prior + ')].'
  ];
 }
 if (q.allowSignFlip) return ['Use one cash-flow perspective throughout. You can reverse all known cash-flow signs together and get an equivalent setup.'];
 return [];
}

export function writtenClues(q) {
 if (q.type === 'table') {
  const unknown = q.fields.find(field => field.kind === 'blank')?.id;
  const skill = q.skill;
  const unknownClue = 'Read the last question first. Identify which input it asks you to find, and leave that single input blank.';
  if (q.topic === 'm7') {
   if (skill === 'Call endpoint') return ['Draw only the timeline you would hold if the issuer redeems early. Mark the purchase today, coupons, and the redemption.', 'Use the date and principal payoff of the early redemption for N and FV. Decide which rate the question is asking you to solve for.'];
   if (skill === 'Semiannual adjustments') return ['Semiannual means two six-month periods per year. Multiply years by two for N because each year contributes two coupon periods.', 'Count two periods per year. Divide the annual coupon dollars and nominal market yield by two to get the amount and rate for one six-month period. Face value is still paid once.'];
   if (skill === 'Remaining maturity') return ['Draw the life of the bond from issuance to repayment and mark when you buy it.', 'Start counting at the purchase date. Keep the coupon based on par and use the current market yield as the separate rate.'];
   return [unknownClue, 'Put the price the buyer pays today at the start. Keep the coupon in PMT and the separate repayment in FV.'];
  }
  if (skill === 'Growth-rate setup') return ['Place the two sales figures at the years they were observed. Ask what changes the earlier value into the later one.', 'Count year-to-year intervals. Use one scale for both sales values and leave the growth rate as the unknown. There is no repeated payment.'];
  if (skill === 'Annuity plus lump sum') return ['Mark every repeating cash flow and the separate extra payment on the same timeline.', 'PMT already includes the usual payment in the last year. The extra final amount alone belongs in FV.'];
  if (skill === 'Annuity-due timing') return ['Mark the very first payment. Is it today or after the first year?', 'Count the immediate payment as one of the scheduled payments. Use beginning timing and avoid recording that same recurring payment as a separate starting lump sum.'];
  if (skill === 'Compounding periods') {
   const frequency = /quarterly/i.test(q.stem) ? 4 : /semiannual/i.test(q.stem) ? 2 : 1;
   const interval = frequency === 4 ? 'three-month' : frequency === 2 ? 'six-month' : 'one-year';
   return [
    frequency === 1 ? 'Each timeline step is one year because interest is credited once a year.' :
     'Multiply the number of years by ' + frequency + ' because each year contains ' + frequency + ' ' + interval + ' compounding periods.',
    frequency === 1 ? 'One interest credit per year means one period per year. Use the year count and the annual rate without converting them.' :
     'There are ' + frequency + ' ' + interval + ' periods in a year. Multiply the years by ' + frequency + ' to count them in N. Divide the quoted nominal annual rate by ' + frequency + ' to get one period’s rate. The one-time deposit stays the same.'
   ];
  }
  if (unknown === 'N') return ['The target and starting balance are both given. Which part of the timeline still needs to be found?', 'Interest accumulates without recurring deposits. Use the beginning and ending amounts as separate lump sums.'];
  return [unknownClue, 'Equal, recurring payments go in PMT. Keep starting and ending lump sums separate and use end timing if the annuity is ordinary.'];
 }
 if (q.type === 'ratios') return ['Read each ratio name and decide what it is measuring: coverage, activity, financing, profit, or value per share. Mark the 2026 line items that match.', 'For profit ratios, distinguish operating earnings from bottom-line income. For DSO and per-share ratios, set up the denominator in parentheses before dividing.'];
 if (q.type === 'fcf') return ['Group values into after-tax operations, noncash addbacks, fixed-asset investment, and working-capital investment.', 'Work one year at a time for NOWC. A financing note is not an operating liability. For CapEx, undo the depreciation already subtracted from the net fixed asset change.'];
 if (q.type === 'wacc') return ['Write down each financing source, its dollar amount, and its own required rate. Decide what belongs in the total capital base.', 'Build three weighted terms with the same total in each weight’s denominator. Ask which cash payment creates a deduction for the firm.'];
 if (q.type === 'project' && q.fields.some(f => f.function === 'IRR')) return ['Draw equal steps from the upfront cost through the last receipt, even where a year earns no cash.', 'IRR finds a rate from the cash flows themselves. Give Excel the complete range, starting with the upfront outflow.'];
 if (q.type === 'project') return ['Place the cost and each receipt at its actual date. If the equipment sells at the end, mark the sale in the same year as the final operating receipt.', 'Excel NPV treats the first value inside its range as one period away. Keep the immediate cost separate and use the stated required return in the function.'];
 return q.hints || [];
}

const ratioOperations = {
 current: 'Divide current assets by current liabilities to measure near-term coverage.',
 quick: 'Subtract inventory before dividing by current liabilities because inventory first has to be sold.',
 inventory: 'Divide cost of goods sold by inventory. Both amounts are on the same cost basis.',
 dso: 'Divide annual sales by 365 to get one day of sales. Divide receivables by that full daily amount to express them in days.',
 fixed: 'Divide sales by net fixed assets to compare revenue with the productive assets that helped generate it.',
 total: 'Divide sales by total assets for revenue produced per dollar of the whole asset base.',
 debt: 'Add the short- and long-term interest-bearing debt amounts. Divide that sum by debt plus common equity for the fraction funded by borrowing.',
 tie: 'Divide earnings before interest by interest expense to see how many times earnings cover the bill.',
 op: 'Divide EBIT by sales to get operating earnings per dollar of sales.',
 pm: 'Divide net income by sales to see how much of each sales dollar is left after all expenses.',
 roa: 'Divide net income by total assets to get bottom-line profit per dollar of assets.',
 roe: 'Divide net income by total common equity to get bottom-line profit per dollar of book equity.',
 roic: 'Multiply EBIT by one minus the tax rate to isolate after-tax operations. Divide by debt plus common equity because both fund the operations.',
 bep: 'Divide EBIT by total assets to compare operating earnings before interest and tax with the asset base.',
 em: 'Divide total assets by common equity to measure assets supported by each dollar of equity.',
 pe: 'Divide net income by shares first for earnings per share. Put share price over the whole per-share amount.',
 mb: 'Divide common equity by shares first for book value per share. Put share price over that whole per-share amount.',
 bv: 'Divide common equity by shares to express the book claim in dollars per share.'
};

export function fieldOperationClue(q, field) {
 if (field.kind === 'blank') return '';
 if (q.type === 'ratios') return ratioOperations[field.id] ?? '';
 if (q.type === 'fcf') return {
  nopat: 'Multiply EBIT by one minus the tax rate. This keeps the operating earnings left after tax before financing.',
  dep: 'Add the noncash depreciation charge back because the statement already deducted it from EBIT.',
  capex: 'Subtract prior net fixed assets from current net fixed assets to find the change. Add depreciation because it already reduced the current book balance.',
  nowc: 'Start with current-year current assets and subtract operating liabilities. Take the financing notes out of current liabilities before that subtraction.',
  prior: 'Repeat the working capital setup using prior-year amounts only. Compare the two years later to find the investment in NOWC.'
 }[field.id] ?? '';
 if (q.type === 'wacc') return 'Divide each source by total capital to find its funding share. Multiply by its own required rate. Multiply the debt term by one minus the tax rate to reflect interest deductibility, then add the three terms.';
 if (q.type === 'project' && setupValue(field).includes('+') && field.kind !== 'formula') return 'Add operating cash flow and resale proceeds together because both receipts arrive in the same final year.';
 if (q.type === 'project' && field.kind === 'formula') return field.function === 'IRR'
  ? 'Give IRR the full range because its calculation needs the initial investment as well as every future receipt.'
  : 'Put the required rate and future range inside NPV. Then add the already negative initial cost outside the function because it occurs today.';
 if (q.type === 'table') {
  const frequency = /quarterly/i.test(q.stem) ? 4 : /semiannual/i.test(q.stem) ? 2 : 1;
  if (frequency > 1 && field.id === 'N') return 'Multiply years by ' + frequency + ' because each year contains ' + frequency + ' periods at this frequency.';
  if (frequency > 1 && field.id === 'rate') return 'Divide the nominal annual rate by ' + frequency + ' so the rate is for just one of the ' + frequency + ' periods in each year.';
  if (q.skill === 'Growth-rate setup' && field.id === 'N') return 'Subtract the earlier year from the later year because N counts elapsed year-to-year growth intervals.';
  if (q.skill === 'Remaining maturity' && field.id === 'N') return 'Subtract the years already elapsed from the original term because you own only the remaining payments.';
  if (q.topic === 'm7' && field.id === 'PMT' && setupValue(field).includes('*')) {
   return setupValue(field).includes('/')
    ? 'Multiply the annual coupon percentage by par for annual coupon dollars. Divide by two because two equal payments share that annual amount.'
    : 'Multiply the coupon percentage by par because the contract bases each annual coupon on face value.';
  }
 }
 return '';
}
