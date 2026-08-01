// Universal Economy Engine — pure computation helpers for capital, cash flow & credit.

export function computeNetWorth(player, accounts = [], properties = []) {
  const cash = player?.crypto_balance || 0;
  const buyPower = player?.buy_power || 0;
  const accountAssets = accounts
    .filter((a) => a.account_type !== 'loan')
    .reduce((s, a) => s + (a.balance || 0), 0);
  const propertyValue = properties.reduce((s, p) => s + (p.market_value || 0), 0);
  const debt = accounts
    .filter((a) => a.account_type === 'loan')
    .reduce((s, a) => s + (a.loan_principal || 0), 0);
  const assets = cash + buyPower + accountAssets + propertyValue;
  return { cash, buyPower, accountAssets, propertyValue, debt, assets, netWorth: assets - debt };
}

export function computeCashFlow(player, accounts = [], employment = null, properties = []) {
  const salary = employment?.salary || 0;
  const propertyIncomeMonthly = properties.reduce((s, p) => s + (p.income_per_hour || 0), 0) * 24 * 30;
  const loanPayments = accounts
    .filter((a) => a.account_type === 'loan')
    .reduce((s, a) => s + (a.monthly_payment || 0), 0);
  const upkeepMonthly = properties.reduce((s, p) => s + (p.upkeep_per_hour || 0), 0) * 24 * 30;
  const inflow = salary + propertyIncomeMonthly;
  const outflow = loanPayments + upkeepMonthly;
  return { salary, propertyIncomeMonthly, loanPayments, upkeepMonthly, inflow, outflow, net: inflow - outflow };
}

// Credit & Trust Engine — score derived from behavior signals, not a single number.
export function computeCreditScore(player, accounts = [], properties = [], employment = null) {
  let score = 500;
  score += Math.min(100, player?.reputation || 0);
  score += Math.min(80, properties.length * 20);
  score += Math.min(70, (employment?.performance_rating || 0) * 0.7);
  score += Math.min(50, employment?.tenure_days || 0);
  const debt = accounts
    .filter((a) => a.account_type === 'loan')
    .reduce((s, a) => s + (a.loan_principal || 0), 0);
  score -= Math.min(80, debt / 1000);
  return Math.max(300, Math.min(850, Math.round(score)));
}

export function creditGrade(score) {
  if (score >= 800) return { grade: 'A+', label: 'Excellent', color: 'text-emerald-400', bar: 'bg-emerald-500' };
  if (score >= 740) return { grade: 'A', label: 'Very Good', color: 'text-emerald-400', bar: 'bg-emerald-500' };
  if (score >= 670) return { grade: 'B', label: 'Good', color: 'text-cyan-400', bar: 'bg-cyan-500' };
  if (score >= 580) return { grade: 'C', label: 'Fair', color: 'text-amber-400', bar: 'bg-amber-500' };
  return { grade: 'D', label: 'Poor', color: 'text-red-400', bar: 'bg-red-500' };
}

// Max loan a player can take, gated by their credit standing.
export function creditLimit(score) {
  return Math.round(score * 100);
}