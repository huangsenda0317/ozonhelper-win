export interface PricingParams {
  purchaseCostCny: number;
  weightKg: number;
  exchangeRate?: number;
  commissionRate?: number;
  logisticsCostRub?: number;
  targetMargin?: number;
}

export function calculatePricing(params: PricingParams) {
  const {
    purchaseCostCny,
    weightKg,
    exchangeRate = 12.5,
    commissionRate = 0.10,
    logisticsCostRub = weightKg * 800,
    targetMargin = 0.25,
  } = params;

  const costRub = purchaseCostCny * exchangeRate;
  const totalCost = costRub + logisticsCostRub;
  const suggestedPriceRub = Math.ceil(totalCost / (1 - commissionRate - targetMargin));
  const profitRub = Math.floor(suggestedPriceRub - totalCost - suggestedPriceRub * commissionRate);

  return {
    purchaseCostCny,
    exchangeRate,
    costRub: Math.ceil(costRub),
    logisticsCostRub,
    commissionRate,
    totalCostRub: Math.ceil(totalCost),
    suggestedPriceRub,
    profitRub,
    profitMargin: Math.round((profitRub / suggestedPriceRub) * 100) / 100,
  };
}
