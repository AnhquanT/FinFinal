// Definitions written for Exam Studio, with page references to the course review.
const glossaryRows = [["m1","4","Sole proprietorship",["proprietorship","sole proprietor"],"A business owned by one person. In the course comparison, the owner is personally responsible for its debts and the business does not have a separate unlimited life."],
 ["m1","4","Partnership",["partnerships","ordinary partnership"],"A business owned by two or more people. In the course comparison, a general partner can be personally liable for business debts."],
 ["m1","4-5","Corporation",["corporations"],"A separate legal entity that can continue as owners change and can raise money by selling shares or issuing debt."],
 ["m1","4","Limited liability",[],"Shareholders in a corporation generally risk their investment rather than their personal assets for the corporation's ordinary debts."],
 ["m1","4","Unlimited liability",["unlimited personal liability"],"Business creditors can reach an owner's personal assets if business assets cannot cover its debts."],
 ["m1","4","Double taxation",[],"Corporate profits may be taxed when the company earns them and dividends may be taxed again when shareholders receive them."],
 ["m1","5","Shareholder wealth",["stockholder wealth","shareholder value","stockholder value"],"The value of the owners' claim. A finance decision can raise long-term shareholder wealth even if it lowers reported earnings this quarter."],
 ["m1","5","Agency conflict",["agency problem","manager-shareholder conflict"],"A conflict that arises when someone making decisions for another party has different incentives. A manager may prefer a decision that helps their bonus while reducing the owners' long-term value."],
 ["m1","5","Debtholder",["debtholders","lender","lenders","creditor","creditors"],"A person or institution owed money. The lender's upside is usually limited to promised payments, while losses can occur if the borrower defaults."],
 ["m2","5-8","Intrinsic value",[],"An estimate of what an asset is worth based on expected future cash flows and their risk. Different assumptions can produce different estimates."],
 ["m2","5-8","Market price",["market quote","trading price"],"What buyers and sellers currently trade an asset for. For a stock, compare the observed price with your estimate of intrinsic value."],
 ["m2","7","Primary market",["primary markets","new-issue market"],"Where a new security is first sold. The issuer receives the money raised by the sale."],
 ["m2","7","Secondary market",["secondary markets","resale market"],"Where investors trade existing securities. The selling investor receives the proceeds."],
 ["m2","7","Money market",["money markets"],"The market for short-term, liquid debt such as Treasury bills."],
 ["m2","7","Capital market",["capital markets"],"The market for longer-term debt and stocks. The classification is about the investment being traded, regardless of who buys it."],
 ["m2","7","Spot market",["spot markets","spot transaction"],"A transaction that calls for immediate delivery or settlement on the usual short schedule."],
 ["m2","7","Futures market",["futures markets","futures contract","futures agreement","futures"],"A market for contracts that fix transaction terms today for delivery or settlement at a later date."],
 ["m2","7","Private market",["private markets","private-market"],"Where transaction terms are negotiated directly by the parties rather than trading on standardized public terms."],
 ["m2","7","Public market",["public markets","public-market"],"A market in which standardized securities or contracts can be traded by many investors."],
 ["m2","7","Financial asset",["financial assets","financial claim","financial claims"],"A claim to money or cash flows, such as a bond or share. It can have value without being a physical object."],
 ["m2","7","Physical asset",["physical assets","tangible asset","tangible assets"],"An asset with a physical form, such as a factory building or a machine."],
 ["m2","8","Market efficiency",["efficient market","efficient markets"],"How well traded prices incorporate available information. A price can still move when new information arrives."],
 ["m3","9-10","Income statement",[],"Reports revenue, expenses, and profit over a period, such as a fiscal year."],
 ["m3","9-10","Balance sheet",[],"Shows assets, liabilities, and equity at a specific date. Assets equal liabilities plus equity."],
 ["m3","9-10","Statement of cash flows",["cash flow statement","cash-flow statement"],"Reports cash coming in and going out over a period, grouped into operating, investing, and financing activity."],
 ["m3","9-10","Statement of stockholders' equity",["statement of changes in equity","statement of shareholders' equity","statement of retained earnings"],"Shows how owners' equity changed over a period, including changes related to profit, dividends, and stock transactions."],
 ["m3","10","Sales revenue",["sales","revenue","top line"],"The amount earned from selling goods or services, before subtracting costs. A credit sale can be recorded before its cash is collected."],
 ["m3","10","Cost of goods sold",["COGS"],"The inventory or production cost of the goods that were sold during the period. Use it for inventory turnover because both inputs are measured at cost."],
 ["m3","10","Gross profit",["gross income"],"Sales minus cost of goods sold. It comes before other operating expenses."],
 ["m3","10","EBIT",["earnings before interest and taxes","operating income","operating profit"],"Operating earnings before interest and income taxes. Use it when the question is about operations before financing, such as operating margin or interest coverage."],
 ["m3","10","EBITDA",["earnings before interest, taxes, depreciation, and amortization"],"Operating earnings before interest, taxes, depreciation, and amortization. Adding back those two noncash expenses does not account for all cash flow adjustments."],
 ["m3","10","EBT",["earnings before taxes","pretax income"],"Earnings after interest expense and before income taxes."],
 ["m3","10","Net income",["net profit","bottom line"],"Earnings after operating expenses, interest, and taxes. Use it for profit margin, ROA, and ROE under the course formulas."],
 ["m3","10-12","Current assets",["current asset"],"Assets expected to turn into cash or be used in the near term, such as cash, receivables, and inventory."],
 ["m3","10-12","Accounts receivable",["receivables","customer receivables"],"Amounts customers owe from credit sales. Higher receivables generally tie up operating cash since customers have yet to pay."],
 ["m3","10-12","Inventory",["inventories"],"Goods held for sale or materials held for production. Building up inventory usually ties up operating cash."],
 ["m3","10","Cash and cash equivalents",["cash equivalents"],"Cash and very short-term investments that are readily convertible into cash. Only the portion identified as excess is removed in the course NOWC setup."],
 ["m3","10-12","Current liabilities",["current liability"],"Amounts due in the near term. They can include operating obligations such as payables and financing obligations such as short-term notes."],
 ["m3","10-12","Accounts payable",["trade payables","operating payables"],"Amounts owed to suppliers. A decline in payables generally means cash was used to pay down those obligations."],
 ["m3","10-12","Accruals",["accrued expenses"],"Operating costs already incurred but still owed, such as wages payable. An increase means part of the expense has yet to be paid in cash."],
 ["m3","10-12","Notes payable",["short-term debt","short term debt","financing notes"],"Short-term borrowing. It counts as interest-bearing debt for financing ratios and is removed from operating liabilities for NOWC."],
 ["m3","10","Long-term debt",["long term debt"],"Borrowing due beyond the near term. In the course debt ratios, add it to interest-bearing notes payable."],
 ["m3","10","Common equity",["total common equity","shareholders' equity","stockholders' equity"],"The accounting claim belonging to common shareholders after liabilities and any senior equity claims. It includes common stock and retained earnings."],
 ["m3","10","Retained earnings",[],"Cumulative profits kept in the business instead of paid out as dividends, adjusted for losses and distributions. The balance is an equity account."],
 ["m3","10,69","Common stock",["common shares","common shareholders","stockholders","shareholders"],"Ownership shares that generally carry voting rights and rank behind creditors and preferred shareholders for a liquidation payout."],
 ["m3","10-13","Net fixed assets",["fixed assets","fixed asset","net PP&E","PP&E","property, plant, and equipment","net property, plant & equipment"],"Long-lived operating assets such as buildings and equipment, shown after accumulated depreciation when stated net."],
 ["m3","13","Depreciation and amortization",["depreciation & amortization","depreciation","amortization"],"Accounting expenses that allocate the cost of long-lived assets over time. Add the noncash expense back when reconciling operating profit to free cash flow."],
 ["m3","12","Net working capital",["working capital","NWC"],"Current assets minus current liabilities. It includes items that the operating-only measure adjusts out."],
 ["m3","12-13","Net operating working capital",["NOWC"],"Operating current assets minus operating current liabilities. In the review formula, remove excess cash from current assets and interest-bearing notes from current liabilities."],
 ["m3","12","Excess cash",[],"Cash above what day-to-day operations require. If a setup specifies no excess cash, the excess-cash adjustment is zero."],
 ["m3","13","Capital expenditures",["capital expenditure","CapEx"],"Cash invested in long-lived assets. With no disposals and the simplified statements, use ending net fixed assets minus beginning net fixed assets plus depreciation."],
 ["m3","13","After-tax operating profit",["NOPAT","after-tax operating income","after-tax operating earnings"],"EBIT multiplied by one minus the tax rate. This isolates operating profit after taxes before financing costs."],
 ["m3","13","Free cash flow",["FCF"],"Cash available to capital providers after operations and required reinvestment. In the review setup, begin with after-tax EBIT, add depreciation, then subtract CapEx and the increase in NOWC."],
 ["m4","17","Liquidity ratio",["liquidity ratios","liquidity"],"A measure of how well near-term assets cover near-term obligations. The current and quick ratios answer different versions of that question."],
 ["m4","17","Current ratio",[],"Current assets divided by current liabilities. It includes inventory in the numerator."],
 ["m4","17","Quick ratio",["acid-test ratio"],"Current assets less inventory, divided by current liabilities. It focuses on coverage without depending on an inventory sale."],
 ["m4","18","Inventory turnover",[],"Cost of goods sold divided by inventory. The result relates the cost of goods sold over the year to the cost of inventory held."],
 ["m4","18","Days sales outstanding",["DSO","average collection period"],"Accounts receivable divided by average daily sales. It approximates how many days of sales are waiting to be collected."],
 ["m4","18","Fixed assets turnover",["fixed asset turnover"],"Sales divided by net fixed assets. It measures sales generated per dollar invested in net equipment, property, and similar assets."],
 ["m4","18,22","Total assets turnover",["total asset turnover","asset turnover"],"Sales divided by total assets. It measures how much revenue the company generates per dollar of assets."],
 ["m4","19","Debt to total capital",["debt-to-total-capital","debt-to-capital","debt / total capital"],"Interest-bearing short- and long-term debt divided by that debt plus common equity. Operating payables and accruals do not count as debt here."],
 ["m4","19","Times interest earned",["times-interest-earned","TIE","interest coverage"],"EBIT divided by interest expense. It measures how many times operating earnings cover the interest bill."],
 ["m4","20","Operating margin",[],"EBIT divided by sales. It measures operating profit for each dollar of revenue before financing costs and income taxes."],
 ["m4","20,22","Profit margin",["net profit margin"],"Net income divided by sales. It measures what is left as profit from each dollar of sales after expenses, interest, and taxes."],
 ["m4","20,23","Return on assets",["ROA"],"Net income divided by total assets under the review formula. It measures bottom-line profit per dollar held in assets."],
 ["m4","20,22-23","Return on equity",["ROE"],"Net income divided by total common equity. It measures profit per dollar of common shareholders' book equity."],
 ["m4","20","Return on invested capital",["ROIC"],"After-tax operating profit divided by interest-bearing debt plus common equity. It relates operating performance to the capital funding it."],
 ["m4","20","Basic earning power",["basic earnings power","BEP"],"EBIT divided by total assets. This uses operating earnings before interest and taxes, while ROA in the review uses net income."],
 ["m4","21","Earnings per share",["EPS"],"Net income available to common shareholders divided by common shares outstanding."],
 ["m4","21","Price to earnings ratio",["P/E","price / earnings","price-to-earnings","price to earnings"],"Share price divided by earnings per share. It shows how many dollars investors pay per dollar of current earnings per share."],
 ["m4","21","Book value per share",[],"Common book equity divided by the number of common shares outstanding."],
 ["m4","21","Market to book ratio",["market/book","market / book","market-to-book","market to book"],"Current share price divided by book value per share. A value above one means the market price exceeds the accounting amount per share."],
 ["m4","22","DuPont equation",["DuPont analysis","DuPont"],"Breaks ROE into profit margin, total assets turnover, and the equity multiplier. The three factors help explain how earnings, asset use, and financing contribute to ROE."],
 ["m4","22-23","Equity multiplier",[],"Total assets divided by common equity. It shows the amount of assets supported by each dollar of common equity."],
 ["m4","22-23","Financial leverage",["leverage"],"Using debt financing. It can increase common shareholders' exposure to both gains and losses by reducing the equity share of funding and adding interest payments."],
 ["m5","25-28","Time value of money",["TVM"],"A dollar today and a dollar later are worth different amounts because funds available today could earn a return."],
 ["m5","25-26","Present value",["PV"],"The value of a cash flow at the start of the timeline, usually today. A deposit or purchase paid today is negative from the investor's cash-flow perspective."],
 ["m5","25-26","Future value",["FV"],"A lump sum at the end of the timeline. It can be an ending balance, bond redemption, or a separate last payment beyond ordinary recurring payments."],
 ["m5","26","Number of periods",["nper","compounding periods"],"How many matching time intervals the setup spans. If the rate is per half-year, count half-years rather than calendar years."],
 ["m5","26","Payment per period",["PMT","recurring payment","recurring payments"],"The equal cash flow repeated each period. A separate initial deposit goes in PV and a separate terminal lump sum goes in FV."],
 ["m5","25-26","Ordinary annuity",["type 0"],"A series of equal, regularly spaced payments made at the end of each period. In Excel, this is Type 0."],
 ["m5","25-26","Annuity due",["type 1","BGN"],"A series of equal, regularly spaced payments made at the beginning of each period. In Excel, this is Type 1."],
 ["m5","25-26","Annuity",["annuities"],"Equal cash payments at regular intervals. The timing of the first payment determines whether the setup is ordinary or due."],
 ["m5","25-27","Compounding",["compounded"],"Earning interest on previously earned interest. The frequency determines how often the balance and interest are updated."],
 ["m5","25-26","Discount rate",["discounting","discounted"],"The rate used to translate a later cash flow into its value today. Higher positive discount rates reduce the present value of a given future receipt."],
 ["m5","28","Nominal annual rate",["nominal rate","nominal interest rate","APR","INOM"],"The quoted annual rate before accounting for interest earned on interest within the year. Divide by the stated compounding frequency to get the periodic rate."],
 ["m5","28","Periodic rate",["rate per period","periodic interest rate","IPER","I/Y"],"The rate for one interval in the timeline. The rate and number of periods must use the same unit of time."],
 ["m5","28","Effective annual rate",["EAR","annual percentage yield","APY"],"The actual one-year growth rate after compounding. Use it to compare annual returns with different compounding frequencies."],
 ["m6","30","Real risk-free rate",["real risk-free interest rate"],"The theoretical rate with no default risk and no expected inflation. The word real means purchasing power has already been accounted for."],
 ["m6","30","Inflation premium",["expected inflation premium"],"The part of a nominal yield that compensates for expected loss of purchasing power."],
 ["m6","30","Default risk premium",["DRP"],"Additional yield demanded because a borrower might miss interest or principal payments."],
 ["m6","30","Liquidity premium",[],"Additional yield demanded when a security can be difficult to sell quickly near its fair price."],
 ["m6","30","Maturity risk premium",["maturity premium","MRP"],"Additional yield associated with the greater interest-rate risk of longer-term bonds. It is one influence on the yield curve."],
 ["m6","31-32","Term structure of interest rates",["term structure","yield curve"],"The relationship between yield and time to maturity for comparable debt. A yield curve is the graph of that relationship."],
 ["m6","31-32","Inverted yield curve",["downward-sloping yield curve"],"A yield curve with longer-term yields below shorter-term yields. One possible driver is an expectation of lower rates or inflation in the future."],
 ["m6","30-33,63","Risk-free rate",["risk-free return"],"The baseline return used for a claim treated as free of default risk for the comparison period. The review uses Treasury bills for the CAPM baseline."],
 ["m6","33","Federal budget deficit",["federal deficit","budget deficit"],"When federal spending exceeds revenues. Greater government borrowing can raise demand for funds and put upward pressure on rates, all else equal."],
 ["m7","35","Bond",["bonds"],"A debt security through which investors lend to an issuer in exchange for promised interest and repayment of principal."],
 ["m7","35-36","Par value",["face value","face amount","bond par"],"The principal the issuer promises to repay at maturity for a standard bond. It can differ from the purchase price today."],
 ["m7","35-36","Coupon rate",["annual coupon rate"],"The stated percentage of par value used to determine the bond's coupon dollars. The market yield instead reflects the return required by investors."],
 ["m7","35-38","Coupon payment",["coupon payments","coupon dollars","annual coupon","coupon"],"The scheduled interest cash payment. For semiannual coupons, each payment is half of the annual coupon dollars."],
 ["m7","35-36","Maturity date",["time to maturity","years to maturity","remaining maturity"],"The date the bond's principal is due. Count remaining periods from today or settlement, not the time before you own the bond."],
 ["m7","36,40-42","Yield to maturity",["YTM"],"The discount rate that equates today's bond price with coupons and par repayment at maturity. The timeline assumes the bond is held until that endpoint."],
 ["m7","36-38,40-42","Market yield",["required market yield"],"The rate investors currently require on the bond. Use it as the discount rate when valuing the bond's future payments."],
 ["m7","37","Call provision",["callable bond","callable"],"A contract term allowing the issuer to redeem a bond before maturity under specified terms. Refinancing can be attractive to the issuer if borrowing rates fall."],
 ["m7","37,41-42","Call price",[],"The amount the issuer pays to redeem a callable bond on the call date. Use it in FV for a yield-to-call setup."],
 ["m7","37,41-42","Yield to call",["yield-to-call","YTC"],"The yield using the coupon stream through the call date and the call price as the last principal payment."],
 ["m7","38","Semiannual bond",["semiannual bonds","semiannual coupons"],"A bond paying coupons twice a year. Count two periods per year, divide nominal annual yield by two, and halve annual coupon dollars."],
 ["m7","39","Mortgage bond",["mortgage bonds"],"A bond backed by specific assets pledged as collateral. In default, holders have a claim on those assets under the bond's terms."],
 ["m7","39","Debenture",["debentures"],"An unsecured bond backed by the issuer's ability to pay rather than by specific pledged assets."],
 ["m7","39","Subordinated debt",["subordinated debenture","subordinated debentures","subordinate debt"],"Debt with lower repayment priority. It receives payment after the claims of senior debt have been satisfied."],
 ["m7","39","Investment-grade debt",["investment-grade bonds","investment-grade bond","investment grade"],"Debt rated as having relatively lower default risk than speculative-grade debt. The rating does not make it risk-free."],
 ["m7","39","High-yield bond",["high-yield bonds","junk bond","junk bonds","speculative bond"],"Lower-rated debt with higher default risk. Investors generally demand higher expected compensation to hold it."],
 ["m8","44-46","Investment return",["total return","holding-period return"],"Cash income received plus the change in what the investment is worth, expressed relative to its starting value when stated as a rate."],
 ["m8","44,47-48","Realized return",["actual return"],"The return that actually occurred. It can differ from the expected or required return and can be negative."],
 ["m8","45","Current yield",["bond current yield"],"A bond's annual coupon dollars divided by its current price. It captures cash income and leaves out price changes and principal gains or losses."],
 ["m8","45-46","Capital gains yield",["capital-gains yield","capital gain yield","CGY"],"The change in market price divided by the price at the start of the period. It is negative when the asset falls in price."],
 ["m8","46","Dividend yield",[],"A stock's annual dividends per share divided by its share price. Add expected dividend yield and expected capital gains yield for expected stock return."],
 ["m8","49,57-63","Stand-alone risk",["standalone risk","total risk"],"The full uncertainty of an investment held by itself, including market risk and risk specific to that investment."],
 ["m8","50-51","Probability distribution",["scenario probabilities"],"A list of possible outcomes and how likely each one is. The probabilities across all mutually exclusive outcomes should sum to one."],
 ["m8","51","Expected return",["expected rate of return"],"A probability-weighted average of possible future returns. It is a forecast rather than a guaranteed outcome."],
 ["m8","49-53","Standard deviation",["sigma","volatility"],"Measures how spread out returns are around the expected return. It captures the total variability of a single investment's returns."],
 ["m8","54","Coefficient of variation",["CV"],"Standard deviation divided by expected return. For comparable positive expected returns, it measures variability per unit of expected return."],
 ["m8","55","Sharpe ratio",[],"Expected return above the risk-free rate divided by standard deviation. Higher means more expected excess return per unit of total risk."],
 ["m8","55","Excess return",[],"The return above a benchmark. In the Sharpe ratio, the benchmark is the risk-free rate."],
 ["m8","57","Portfolio",["portfolios"],"A collection of investments held together. Its expected return is weighted by the amounts invested, and risk also depends on how the holdings move together."],
 ["m8","58-62","Correlation",["correlation coefficient","rho"],"Measures how two return series move together, from −1 to +1. Less positive correlation generally allows more diversification benefit."],
 ["m8","57-63","Diversification",["diversified portfolio","diversified","diversify"],"Combining investments to reduce the effect of risks specific to one holding. Broad shocks that affect many investments can still cause losses."],
 ["m8","57-64","Firm-specific risk",["company-specific risk","unsystematic risk","diversifiable risk"],"Risk tied to individual companies or investments, such as a single firm's product failure. A broad portfolio can substantially reduce it."],
 ["m8","57-67","Market risk",["systematic risk","nondiversifiable risk"],"Risk from forces that affect the market broadly. It remains in diversified portfolios and is the risk CAPM compensates investors for bearing."],
 ["m8","63-67","Capital Asset Pricing Model",["CAPM"],"Estimates the required return as the risk-free rate plus beta times the market risk premium. The model prices exposure to broad market risk."],
 ["m8","64-65","Beta",["betas"],"Measures how sensitive an investment's return is to market movements. Beta of one is market-level sensitivity and beta above one indicates greater sensitivity."],
 ["m8","63,66-67","Market risk premium",["market premium"],"Expected market return minus the risk-free rate. It is the extra return expected for taking average market risk."],
 ["m8","63-67","Required return",["required rate of return","CAPM-required return"],"The return an investor needs to justify an investment's risk. Compare it with expected return, which describes what the investor forecasts."],
 ["m8","48,63","Treasury bill",["Treasury bills","T-bill","T-bills"],"Short-term U.S. government debt used in the review as a low-risk benchmark and as a proxy for the CAPM risk-free rate."],
 ["m9","69","Residual owner",["residual owners","residual claim"],"An owner entitled to what remains after higher-priority claims are paid. In a liquidation, common shareholders rank behind creditors and preferred shareholders."],
 ["m9","69","Proxy voting",["vote by proxy","voting by proxy"],"Authorizing someone or a voting system to cast a shareholder vote on your behalf, such as for a board election."],
 ["m9","70-74","Dividend discount model",["discounted dividend model","DDM","dividend discount valuation"],"Values common shares by discounting expected future dividends at the cost of common equity."],
 ["m9","71-72","Dividend just paid",["current dividend","D0"],"The dividend that has already been paid at time zero. Grow it once at the expected rate to get the next dividend used in a constant-growth valuation."],
 ["m9","71-72","Next expected dividend",["D1"],"The first future annual dividend. It goes in the numerator of the constant-growth stock valuation formula."],
 ["m9","72","Constant-growth model",["constant growth model","Gordon model","constant-growth stock formula","dividend-growth model"],"Values a growing dividend stream as next year's dividend divided by required return minus the perpetual growth rate. Required return must exceed perpetual growth."],
 ["m9","73-74","Supernormal growth",["high-growth phase","nonconstant growth"],"A temporary phase when growth differs from the long-run rate. Forecast the early cash flows individually before valuing the steady-growth period."],
 ["m9","73-76","Terminal value",["horizon value","terminal stock value","future horizon price","terminal price"],"The value at a future cutoff date of cash flows occurring after that cutoff. Put it at the cutoff date and discount it back along with the cash flows up to that date."],
 ["m9","75-77","Corporate valuation model",["corporate valuation","corporate/free-cash-flow valuation","FCF valuation"],"Values operations using expected free cash flow and WACC. Subtract debt and preferred claims from operating value to estimate common equity in the review's model."],
 ["m9","75-77","Firm value",["value of operations"],"Value of the firm's operating cash flows to its capital providers. It is the starting point before subtracting debt and preferred claims in the course setup."],
 ["m9","78","Preferred stock",["preferred shares","preferred equity","preferred capital"],"Equity that generally pays a stated dividend and ranks ahead of common stock for dividends and liquidation. Its claim is subordinate to debt."],
 ["m10","80-87","Weighted average cost of capital",["WACC","weighted funding costs","weighted funding cost"],"The funding cost averaged across debt, preferred stock, and common equity. Each cost contributes according to its share of capital, with debt adjusted for the interest tax shield."],
 ["m10","81-82","Capital structure",["capital mix","financing mix","debt/equity mix","debt-equity mix"],"The proportions of debt, preferred stock, and common equity used to finance the firm."],
 ["m10","82","Capital weight",["capital weights","funding weight","funding weights"],"One capital source's market value divided by the total included financing capital. The included weights add up to 100%."],
 ["m10","83","Cost of debt",["debt cost","debt interest cost","marginal debt cost"],"The current return lenders require. The pre-tax estimate can use comparable debt's current YTM, then apply one minus the tax rate for WACC."],
 ["m10","83","Interest tax shield",["debt tax shield","tax shield"],"The reduction in corporate taxes from deductible interest in the course framework. That is why WACC uses the after-tax cost of debt."],
 ["m10","84","Cost of preferred stock",["preferred cost","preferred-stock cost"],"The return required by preferred shareholders. For fixed dividends, divide annual preferred dividends per share by the current preferred price per share."],
 ["m10","85-87","Cost of common equity",["cost of equity","common-equity cost","equity cost"],"The return common shareholders require for bearing the investment's risk. The review covers CAPM, dividend growth, and bond yield plus a risk premium as estimates."],
 ["m10","85","Opportunity cost",[],"The value of the best alternative given up. Retaining earnings has a cost because shareholders could have invested that money elsewhere."],
 ["m10","86","Own-bond-yield-plus-risk-premium",["own bond yield plus risk premium"],"Estimates the cost of common equity by adding an extra equity risk premium to the firm's own debt yield."],
 ["m10","87","Flotation costs",["flotation","issuance costs"],"The costs of issuing new securities. They reduce what the firm receives for each share, increasing the effective cost of new common equity."],
 ["m10","80-81,88-92","Hurdle rate",["risk-matched hurdle","project hurdle"],"The minimum return a project needs to justify its risk. A higher-risk project generally needs a higher hurdle than a lower-risk one."],
 ["m11","88-92","Capital budgeting",[],"Evaluating long-term investments by comparing expected project cash flows with the cost and risk of committing funds."],
 ["m11","89","Net present value",["NPV"],"The sum of present values of a project's future cash flows and its immediate cash flow. A positive NPV measures how much value the project is expected to add."],
 ["m11","90","Internal rate of return",["IRR"],"The discount rate that makes project NPV zero. It is determined by the cash-flow timeline, so changing WACC alone does not change it."],
 ["m11","91","Modified internal rate of return",["MIRR"],"A return measure that specifies financing and reinvestment rates. The review uses WACC for those rates."],
 ["m11","91","Payback period",["payback","regular payback"],"Time needed for cumulative undiscounted cash flows to recover the initial investment. It emphasizes recovery speed and leaves out cash flows after recovery."],
 ["m11","91","Discounted payback period",["discounted payback"],"Time needed to recover the initial investment using discounted cash flows. It accounts for the time value of money before checking recovery."],
 ["m11","89-92","Independent projects",["independent project"],"Projects whose acceptance decisions do not prevent other projects from being accepted. Without a funding limit, each can be judged on its own NPV."],
 ["m11","89-92","Mutually exclusive projects",["mutually exclusive","exclusive projects"],"Alternatives where choosing one rules out the other. At an appropriate discount rate, compare their NPVs to see which adds the most value."],
 ["m11","89-90","Initial investment",["Year 0","Time 0","initial outflow"],"The upfront project cost, recorded as a negative cash flow today. Put it inside IRR's full timeline and outside Excel NPV's future-flow range."],
 ["m11","93","Salvage value",["resale value","salvage","resale proceeds"],"Cash recovered by selling an asset. Add it in the year of sale, along with any operating cash flow for that same year."],
 ["m11","93","Sunk cost",["sunk costs"],"A past cost that cannot be recovered. It is excluded from the decision because accepting or rejecting the project cannot change it."],
 ["m11","93","Externality",["externalities"],"An effect of a project on other activities or third parties. It can be positive or negative and can matter even when it is outside the project's own sales forecast."],
 ["m11","93","Cannibalization",[],"Sales an existing product loses because the firm introduces another product. Include the lost contribution when estimating the project's incremental cash flows."],
 ["m11","95","Sensitivity analysis",[],"Varies one forecast input while holding others fixed to see how much the result changes."],
 ["m11","95","Scenario analysis",[],"Changes several related assumptions together under a plausible case, such as a recession or boom, and compares resulting NPVs."],
 ["m12","97-98","Strategic planning",["strategic plan"],"Setting business priorities and aligning resources, budgets, and implementation around them."],
 ["m12","98","Mission statement",[],"A short statement capturing the firm's purpose or strategic direction."],
 ["m12","98","Corporate scope",[],"The lines of business and geographic areas in which the company operates."],
 ["m12","98","Corporate strategy",["corporate strategies"],"A broad approach the company chooses to achieve its goals."],
 ["m12","98","Corporate objectives",["corporate objective"],"Specific outcomes that guide managers and help them judge progress."],
 ["m12","98","Operating plan",[],"Detailed actions explaining how the company will implement strategy and meet its objectives."],
 ["m12","98-99","Financial plan",["financial planning"],"Connects planning assumptions to projected financial statements and funding needs."],
 ["m12","97-99","Financial forecast",["financial forecasting","forecasted financial statements","projected financial statements"],"An estimate of future financial results based on assumptions about sales, costs, and other inputs."],
 ["m12","99","Sales forecast",[],"Expected future sales. It is usually the main starting input for building projected financial statements."],
 ["m12","99","Adjustable input",["adjustable inputs"],"A forecast assumption management can directly change, such as a planned spending level."],
 ["m12","99","Fixed input",["fixed inputs"],"A forecast assumption outside management's direct control or treated as unchanged for that comparison."],
 ["m13","101","Medium of exchange",[],"A means of paying for goods or services that others accept."],
 ["m13","101","Measure of value",["unit of account"],"A common unit used to name prices and compare the economic value of different things."],
 ["m13","101","Store of wealth",["store of value"],"A way to transfer purchasing power into the future. Inflation can erode how much that money buys."],
 ["m13","102","Blockchain",["blockchains"],"A shared record in which participants maintain synchronized copies and follow a common method for validating updates."],
 ["m13","102","Distributed ledger",["shared ledger"],"A record maintained across multiple participating computers or institutions rather than stored solely in one central database."],
 ["m13","102","Consensus",["consensus mechanism"],"The process participants use to agree which updates are valid before adding them to the shared record."],
 ["m13","102","Smart contract",["smart contracts"],"Code that automatically performs actions on a blockchain when specified conditions are met."],
 ["m13","102","Tokenized asset",["tokenized assets","tokenization"],"A claim or asset represented by a digital token on a ledger."],
 ["m13","103","Cryptocurrency",["cryptocurrencies"],"A digital asset transferred and recorded on a blockchain. The review discusses payment origins and widespread speculative or investment use."],
 ["m13","103","Pseudonymity",["pseudonymous"],"Using addresses or aliases in place of a public legal name. Transactions can be visible and patterns can sometimes connect addresses to real identities."],
 ["m13","104","Herding",["market herding"],"Many investors making similar moves, potentially because they rely on the same information or models."],
 ["m13","104","Information asymmetry",[],"One side has better or more complete information than the other. AI can broaden access to information while also amplifying some gaps."],
 ["m13","104","Conflict of interest",["conflicts of interest"],"An incentive that can pull advice away from the user's interests, such as compensation for steering people toward a product."],
 ["m14","106-107","Financial health",[],"Being able to meet current obligations, stay on track for future needs, and absorb and recover from unexpected costs or income loss."],
 ["m14","106","Financial resilience",["resilience","financial shock","financial shocks"],"The ability to absorb a setback such as an emergency bill or a temporary drop in income and recover from it."],
 ["m14","107","Emergency cushion",["emergency fund","emergency savings"],"Accessible savings set aside for unexpected expenses or interruptions in income."],
 ["m14","107","Recurring commitment",["recurring commitments","recurring costs"],"An ongoing payment obligation. Multiple recurring costs can limit flexibility even if each individual bill seems manageable."],
 ["m14","107","Speculation",["speculative investment","speculative investments"],"Taking on uncertainty mainly to profit from price movements. The review distinguishes it from a plan for building wealth over time."]];

export const TERMS = glossaryRows.map(([topic, pages, name, aliases, definition], index) => ({
 id: String(index), topic, pages, name, aliases, definition
}));

function normalizedTerm(text) {
 return text.toLowerCase().replace(/’/g, "'").replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim();
}

const byAlias = new Map();
for (const term of TERMS) {
 for (const alias of [term.name, ...term.aliases]) byAlias.set(normalizedTerm(alias), term);
}
const spellings = [...byAlias.keys()].sort((a, b) => b.length - a.length);
const escapedSpellings = spellings.map(alias => alias
 .replace(/[.*+?^$\x7B\x7D()|\[\]\\]/g, '\\$&')
 .replace(/'/g, "['’]")
 .replace(/-/g, '[-‐‑–—]')
 .replace(/ +/g, '\\s+')
);
const keyword = new RegExp('(?<![\\p{L}\\p{N}])(?:' + escapedSpellings.join('|') + ')(?![\\p{L}\\p{N}])', 'giu');

export function matchesTerm(term, query) {
 const search = normalizedTerm(query);
 return [term.name, ...term.aliases].some(alias => normalizedTerm(alias).includes(search));
}

export function linkCourseTerms(root) {
 if (!root || !document.createTreeWalker) return;
 const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
  acceptNode(node) {
   if (!node.textContent.trim()) return NodeFilter.FILTER_REJECT;
   const blocked = node.parentElement?.closest('button, a, label, summary, select, input, textarea, svg, script, style, code, [data-skip-terms], .visually-hidden');
   return blocked ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  }
 });
 const candidates = [];
 while (walker.nextNode()) candidates.push(walker.currentNode);
 for (const node of candidates) {
  const value = node.textContent;
  const glossaryId = node.parentElement?.closest('[data-glossary-id]')?.dataset.glossaryId;
  const matches = [...value.matchAll(keyword)].filter(match => byAlias.get(normalizedTerm(match[0]))?.id !== glossaryId);
  if (!matches.length) continue;
  const fragment = document.createDocumentFragment();
  let offset = 0;
  for (const match of matches) {
   const term = byAlias.get(normalizedTerm(match[0]));
   if (!term) continue;
   fragment.append(value.slice(offset, match.index));
   const trigger = document.createElement('button');
   trigger.type = 'button';
   trigger.className = 'term-link';
   trigger.dataset.action = 'define-term';
   trigger.dataset.termId = term.id;
   trigger.setAttribute('aria-label', match[0] + ' — definition');
   trigger.setAttribute('aria-haspopup', 'dialog');
   trigger.textContent = match[0];
   fragment.append(trigger);
   offset = match.index + match[0].length;
  }
  fragment.append(value.slice(offset));
  node.replaceWith(fragment);
 }
}
