import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../../../../auth';
import { pricingInputSchema } from '@/src/lib/validators';
import { db } from '@/src/lib/db';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const body = await req.json();
  const parsed = pricingInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: parsed.error.message } }, { status: 400 });
  }

  const { purchaseCostCny, weightKg, targetMargin } = parsed.data;

  // Simplified pricing logic (in production: fetch live exchange rate + Ozon logistics tariffs)
  const exchangeRate = 12.5; // CNY → RUB
  const logisticsCostRub = weightKg * 800; // estimated RUB per kg
  const commissionRate = 0.10; // Ozon commission ~10%
  const costRub = purchaseCostCny * exchangeRate;
  const totalCost = costRub + logisticsCostRub;
  const suggestedPriceRub = Math.ceil(totalCost / (1 - commissionRate - targetMargin));
  const profitRub = suggestedPriceRub - totalCost - suggestedPriceRub * commissionRate;

  await db.pricingRecord.create({
    data: {
      userId: session.user.id,
      productName: `定价计算 ${new Date().toLocaleString('zh-CN')}`,
      purchaseCostCny,
      weightKg,
      logisticsCostRub,
      exchangeRate,
      commissionRate,
      targetMargin,
      suggestedPriceRub,
      actualProfitRub: profitRub,
    },
  });

  return NextResponse.json({
    result: {
      purchaseCostCny,
      exchangeRate,
      costRub,
      logisticsCostRub,
      commissionRate,
      totalCostRub: totalCost,
      suggestedPriceRub,
      profitRub,
      profitMargin: targetMargin,
      breakdown: {
        commissionRate,
        logisticsProvider: 'Ozon FBO (估算)',
      },
    },
  });
}
