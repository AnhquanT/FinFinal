// Faithful on-screen transcription of the supplied two-sided reference sheet.
export const CHEAT=[
 ['Liquidity',[['Current ratio','Current Assets / Current Liabilities'],['Quick ratio','(Current Assets − Inventories) / Current Liabilities']]],
 ['Asset management',[['Inventory turnover','COGS / Inventory'],['Days sales outstanding','Accounts Receivable / Average Sales per Day'],['Fixed assets turnover','Sales / Net Fixed Assets'],['Total assets turnover','Sales / Total Assets']]],
 ['Debt management',[['Debt / total capital','(Short-term Debt + Long-term Debt) / (Short-term Debt + Long-term Debt + Common Equity)'],['Times interest earned','EBIT / Interest Expense']]],
 ['Profitability',[['Operating margin','EBIT / Sales'],['Profit margin','Net Income / Sales'],['Return on assets','Net Income / Total Assets'],['Return on equity','Net Income / Common Equity'],['Return on invested capital','[EBIT × (1 − T)] / (Total Debt + Common Equity)'],['Basic earning power','EBIT / Total Assets']]],
 ['Market value',[['P/E','Stock Price per Share / Earnings per Share'],['Market/book','Stock Price per Share / Book Value per Share'],['Book value per share','Common Equity / Shares Outstanding']]],
 ['DuPont',[['ROE','Profit Margin × Total Assets Turnover × Equity Multiplier'],['Equity multiplier','Total Assets / Common Equity']]],
 ['Free cash flow',[['FCF','EBIT × (1 − T) + Depreciation and Amortization − CapEx − ΔNOWC'],['CapEx','Net Fixed Assets (current) − Net Fixed Assets (previous) + Depreciation'],['NOWC','(Current Assets − Excess Cash) − (Current Liabilities − Notes Payable)']]],
 ['TVM terms',[['N / nper','Number of periods'],['Rate / I/Y','Interest / discount rate'],['PMT','Payment per period'],['PV','Present value'],['FV','Future value'],['Type 0 / END','Ordinary annuity'],['Type 1 / BGN','Annuity due']]],
 ['Stand-alone risk',[['Standard deviation','σ = √[Σ (rᵢ − expected return)² × Pᵢ]'],['Scenario terms','rᵢ = return in scenario i; Pᵢ = probability of scenario i'],['Coefficient of variation','σ / expected return'],['Sharpe ratio','(Expected return − Risk-free rate) / σ']]],
 ['CAPM',[['Required return','rₛ = rRF + (rM − rRF) × β'],['Terms','rRF = risk-free return (T-bills); rM = market return; β = stock systematic risk relative to market']]],
 ['Dividend discount model',[['Stock value today','P₀ = D₀ × (1 + g) / (rₛ − g) = D₁ / (rₛ − g)'],['Terms','D₀ = current dividend; D₁ = next year’s expected dividend; rₛ = required return; g = constant dividend growth']]],
 ['Corporate valuation',[['Firm value today','FCF₁ / (WACC − g)'],['Common equity value','Firm Value − Debt − Preferred Stock'],['Expected stock price','Common Equity Value / Common Shares Outstanding']]],
 ['WACC',[['Weighted funding cost','wᵈrᵈ(1 − T) + wᵖrᵖ + wᶜrₛ'],['Terms','w = capital weight; r = component cost; d = debt; p = preferred; c = common; s = retained earnings; e = new common equity (replaces s)']]],
 ['NPV and IRR',[['Excel NPV','=NPV(rate, value1, value2, …). The first value is at the end of Period 1. Add Time 0 separately.'],['Excel IRR','=IRR(values)']]]
];
