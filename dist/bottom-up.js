// Independent examples use different scenarios or numbers from the active question.
const topicExamples = {
 m1: ['A bakery borrows to open another location. If it goes well, the owner keeps the profit after paying the loan. The lender receives the agreed payments.', 'Identify who takes the risk, who makes the decision, and who gets each payoff. Those roles can create different incentives.'],
 m2: ['A bookstore buys a used delivery van from another store. The store selling the van gets the money. The original manufacturer is not involved.', 'Follow the transaction: who gets the money, whether the asset already exists, and when it changes hands.'],
 m3: ['A shop sends a $300 invoice on Monday but gets the cash on Friday. The sale is recorded before the customer pays.', 'Track profit, cash, and the unpaid balance in separate steps. An accounting entry can happen on a different date from the cash movement.'],
 m4: ['A shop has $80 of current assets and $40 of current liabilities. The current ratio is set up as 80 / 40.', 'Name what the numerator represents and what the denominator measures. That makes it easier to choose the right statement lines.'],
 m5: ['You deposit $300 today and add $50 every year. The $300 happens once at the start. The $50 repeats.', 'Place each cash flow on a timeline. The starting amount belongs in PV, and the repeating amount belongs in PMT.'],
 m6: ['Two borrowers need loans for the same length of time. One already has trouble making payments, so lenders ask that borrower for a higher rate.', 'First isolate what differs between the loans. Then match that difference to the reason lenders demand an extra return.'],
 m7: ['A bond pays $30 each year and repays $1,000 at the end. The payment in the final year contains both the usual $30 and the one-time $1,000.', 'Separate recurring interest from the final repayment. The market yield is a rate used to value those cash flows.'],
 m8: ['A broad portfolio owns many companies. A problem at one company hurts that holding, while a recession can affect many holdings together.', 'Identify where a risk comes from before choosing how to measure it. The company-specific shock and the economy-wide shock affect different parts of portfolio risk.'],
 m9: ['You buy a share after last year’s dividend was paid. The next possible cash dividend to you is the future one.', 'Look at the cash flows the buyer can receive and their dates. Those flows are the starting point for valuing the share.'],
 m10: ['A store funds half a project with a bank loan and half with owners’ money. The two sources demand different returns.', 'Treat each funding source as a slice of the total. Its cost affects the average in proportion to the size of that slice.'],
 m11: ['A machine costs $900 today and generates cash next year. Place the cost at Year 0 and place the first receipt at Year 1.', 'Use the timing of each cash flow when you set up the project comparison. The initial cost is already at today’s date.'],
 m12: ['A shop expects to sell more units next spring. It uses that forecast to plan how much inventory to order and how much staff time to budget.', 'Trace a forecast through the decisions and accounts it affects. Start from the driver, then connect it to the plan.'],
 m13: ['Several organizations record transfers in copies of the same ledger. They follow agreed rules to accept updates so their records stay in sync.', 'Look at who holds the data, who can see it, and how updates are validated. Those details make the technology easier to compare.'],
 m14: ['A household can pay this month’s bills. A separate cash reserve lets it cover an unexpected repair without missing next month’s rent.', 'Consider the next bill, longer-term needs, and an unexpected setback separately. Together they describe different parts of financial health.']
};

const writtenExamples = {
 periodic: ['A 10-year bond pays twice a year and has a 7% nominal annual market yield.', 'Set N to 10 × 2 because each year contains two coupon periods. Set the period rate to 7% ÷ 2 because each step lasts half a year.'],
 quarterly: ['A deposit compounds quarterly for 3 years at a nominal annual rate of 6%.', 'Set N to 3 × 4 and the period rate to 6% ÷ 4. Each year contains four quarters, and the rate belongs to one quarter.'],
 maturity: ['A 15-year bond was issued 4 years ago. You are buying it today.', 'Set N to 15 − 4 for the remaining years. Coupons you did not own in the first four years stay out of your timeline.'],
 call: ['A bond matures in 12 years but may be called in 4 years for $1,050.', 'In the yield-to-call setup, the timeline ends at the call date. Use 4 years for N with annual coupons and $1,050 as the final repayment.'],
 beginning: ['You make five equal deposits beginning today, with four more at the start of subsequent years.', 'Use Type 1 because the first payment is immediate. Count five payments total. That first payment already belongs to PMT.'],
 combined: ['You receive $40 at the end of every year for three years, plus an extra $120 in Year 3.', 'Put the repeating $40 in PMT and the extra $120 in FV. The third $40 is already included in PMT.'],
 growth: ['Sales were $3 million in 2021 and $8 million in 2025. The question asks for the annual growth rate.', 'Set N to 2025 − 2021. The starting and ending sales go in PV and FV with opposite signs. There are no repeated payments.'],
 ratios: ['A shop sells $90 of goods at a cost of $60 and holds $20 of inventory. You want inventory turnover.', 'Use 60 ÷ 20. Inventory is recorded at cost, so use the cost of goods sold rather than the sales amount.'],
 fcf: ['A shop’s net fixed assets begin at $500 and end at $650. It records $40 in depreciation and has no disposals.', 'Set up CapEx as (650 − 500) + 40. The ending book balance already reflects the depreciation expense, so add that expense back to find the purchase amount.'],
 wacc: ['A business uses $30 of debt and $70 of equity. It pays 6% on debt, equity requires 10%, and the tax rate is 25%.', 'Use 30 ÷ (30 + 70) as the debt weight and 70 ÷ (30 + 70) as the equity weight. Multiply each by its own rate. Multiply the debt cost by (1 − 25%) because interest receives the tax adjustment.'],
 npv: ['A project costs $900 in B2 today. Future cash receipts are in B3:B5, and the required return is 7%.', 'Use =NPV(7%,B3:B5)+B2. Excel discounts B3 as Year 1, so B2 stays outside the function at its already negative amount.'],
 irr: ['A project pays $600 upfront in B2, receives nothing in B3, and receives cash in B4 and B5.', 'Use =IRR(B2:B5), keeping an explicit 0 in B3. IRR uses the entire timeline to find a rate, including the upfront outflow and the year with no receipt.']
};

export function studyExample(question) {
 if (question.type === 'mcq') return topicExamples[question.topic];
 if (question.type === 'project') {
  return writtenExamples[question.fields.some(field => field.function === 'IRR') ? 'irr' : 'npv'];
 }
 if (writtenExamples[question.type]) return writtenExamples[question.type];
 if (question.skill === 'Call endpoint') return writtenExamples.call;
 if (question.skill === 'Remaining maturity') return writtenExamples.maturity;
 if (question.skill === 'Growth-rate setup') return writtenExamples.growth;
 if (question.skill === 'Annuity-due timing') return writtenExamples.beginning;
 if (question.skill === 'Annuity plus lump sum') return writtenExamples.combined;
 if (/\bquarterly\b/i.test(question.stem)) return writtenExamples.quarterly;
 if (/\bsemiannual(?:ly)?\b/i.test(question.stem)) return writtenExamples.periodic;
 return topicExamples[question.topic];
}

const sentenceSlicer = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('en', {granularity:'sentence'}) : null;

export function guidedPrompt(question, stem) {
 const text = stem.split(/\n\s*\nSetup only\b/i)[0].trim();
 const sentences = sentenceSlicer
  ? Array.from(sentenceSlicer.segment(text), part => part.segment.trim()).filter(Boolean)
  : text.split(/(?<=[.!?])\s+(?=[A-Z])/);
 const taskAt = sentences.findIndex(sentence => /\?$/.test(sentence) ||
  /^(?:Which|What|Why|How|When|Where|Who|Use|Enter|Write|Set up|Assume|Include|Do not)\b/.test(sentence));
 if (taskAt > 0) return {facts:sentences.slice(0, taskAt),task:sentences.slice(taskAt).join(' ')};
 if (question.type === 'mcq' && question.options.length === 2 &&
  question.options.every(option => /^(?:True|False)$/i.test(option.text))) {
  return {facts:[text],task:'Decide whether this statement is true or false.',statement:true};
 }
 return {facts:[],task:text};
}
