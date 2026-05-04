/**
 * Investment Financial Calculations
 */

// Murabaha: Fixed profit distributed per disbursement cycle
export function calculateMurabahaProfit(investmentAmount, profitPercent, durationMonths, disbursementCycleMonths) {
  const totalProfit = (investmentAmount * profitPercent) / 100;
  const monthlyProfit = totalProfit / durationMonths;
  const cycleProfit = monthlyProfit * disbursementCycleMonths;
  return {
    totalProfit: +totalProfit.toFixed(2),
    monthlyProfit: +monthlyProfit.toFixed(2),
    cycleProfit: +cycleProfit.toFixed(2),
  };
}

// Mudaraba & Musharaka: Proportional profit/loss at maturity
export function calculateMudarabaProfit(investorAmount, totalCollected, totalProfitOrLoss) {
  if (totalCollected <= 0) return 0;
  const profit = (investorAmount / totalCollected) * totalProfitOrLoss;
  return +profit.toFixed(2);
}

// Investment Disbursement: Return principal in cycles
export function calculateInvestmentDisbursement(investmentAmount, durationMonths, disbursementCycleMonths) {
  if (durationMonths <= 0) return 0;
  const amount = (investmentAmount / durationMonths) * disbursementCycleMonths;
  return +amount.toFixed(2);
}

// Convert cycle label to months
export function normalizeCycleLabel(cycle) {
  return String(cycle || '').trim().toLowerCase();
}

export function isAtMaturityCycle(cycle) {
  return normalizeCycleLabel(cycle) === 'at maturity';
}

export function cycleToMonths(cycle, durationMonths = 0) {
  if (isAtMaturityCycle(cycle)) {
    return Math.max(1, Number(durationMonths || 0));
  }

  const map = {
    monthly: 1,
    quarterly: 3,
    'bi-annually': 6,
    annually: 12,
  };

  return map[normalizeCycleLabel(cycle)] ?? 1;
}

export function formatCurrency(amount, currency = 'BDT') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}
