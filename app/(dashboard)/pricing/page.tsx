'use client';

import { useState } from 'react';
import { NavSub } from '@/src/components/ui/nav-sub';
import { Card } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';

export default function PricingPage() {
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  async function calculate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const body = {
      purchaseCostCny: parseFloat(form.get('cost') as string),
      weightKg: parseFloat(form.get('weight') as string),
      targetMargin: parseFloat(form.get('margin') as string) / 100,
    };

    const res = await fetch('/api/pricing/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setResult(data.result);
    setLoading(false);
  }

  return (
    <div>
      <NavSub title="定价精灵" />
      <div className="mt-8 max-w-lg">
        <Card>
          <form onSubmit={calculate} className="space-y-5">
            <Input name="cost" type="number" step="0.01" label="采购成本 (¥ CNY)" placeholder="例如：50" required />
            <Input name="weight" type="number" step="0.01" label="商品重量 (kg)" placeholder="例如：0.5" required />
            <Input name="margin" type="number" step="1" label="目标利润率 (%)" placeholder="例如：25" defaultValue="25" required />
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? '计算中...' : '计算售价'}
            </Button>
          </form>
        </Card>

        {result && (
          <Card variant="product-tile-dark" className="mt-6">
            <h3 className="font-display text-[21px] font-semibold text-body-on-dark">计算结果</h3>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <p className="text-body-muted text-xs">建议售价</p>
                <p className="font-display text-[28px] font-semibold text-body-on-dark">
                  ₽{(result.suggestedPriceRub as number)?.toFixed(0)}
                </p>
              </div>
              <div>
                <p className="text-body-muted text-xs">预估利润</p>
                <p className="font-display text-[28px] font-semibold text-green-400">
                  ₽{(result.profitRub as number)?.toFixed(0)}
                </p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10 space-y-1 text-sm text-body-muted">
              <p>成本: ₽{(result.costRub as number)?.toFixed(0)} | 物流: ₽{(result.logisticsCostRub as number)?.toFixed(0)}</p>
              <p>汇率: 1 CNY = {(result.exchangeRate as number)?.toFixed(2)} RUB | 佣金: {(result.commissionRate as number * 100)?.toFixed(0)}%</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
