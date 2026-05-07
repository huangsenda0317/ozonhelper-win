let cachedRate: { rate: number; updatedAt: number } | null = null;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function getExchangeRate(): Promise<{ rate: number; source: string }> {
  if (cachedRate && Date.now() - cachedRate.updatedAt < CACHE_TTL_MS) {
    return { rate: cachedRate.rate, source: 'cache' };
  }

  // Default rate (CNY→RUB) — in production, fetch from exchangerate-api.com or similar
  const rate = 12.5;
  cachedRate = { rate, updatedAt: Date.now() };
  return { rate, source: 'default' };
}
