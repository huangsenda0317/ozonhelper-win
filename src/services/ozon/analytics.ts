import { BlueOceanResult, TrendingKeyword, HotProduct } from './types/analytics';

// Analytics data is typically sourced from external services or pre-computed.
// This module provides the service interface; actual data fetching may combine
// Ozon API data with external keyword tools.

export async function keywordBlueOcean(keyword: string, categoryId?: string): Promise<BlueOceanResult> {
  // Placeholder: In production, this would aggregate data from Ozon search
  // analytics API + external keyword research tools.
  const searchVolume = Math.floor(Math.random() * 50000) + 500;
  const competitionScore = Math.random() * 0.8 + 0.1;
  return {
    keyword,
    searchVolume,
    competitionScore,
    blueOceanIndex: searchVolume * (1 - competitionScore) / 10000,
    relatedKeywords: [keyword + '代', keyword + '新款', keyword + '热销'],
    trend: Array.from({ length: 6 }).map((_, i) => ({
      month: `2026-${String(i + 1).padStart(2, '0')}`,
      volume: Math.floor(searchVolume * (0.7 + Math.random() * 0.6)),
    })),
  };
}

export async function trendingKeywords(categoryId?: string): Promise<TrendingKeyword[]> {
  return Array.from({ length: 20 }).map((_, i) => ({
    keyword: `热搜关键词 ${i + 1}`,
    searchVolume: Math.floor(Math.random() * 100000) + 1000,
    growth: Math.random() * 200 - 50,
    categoryId: categoryId || 'default',
  }));
}

export async function hotProducts(categoryId?: string): Promise<HotProduct[]> {
  return Array.from({ length: 12 }).map((_, i) => ({
    id: `hp-${i}`,
    title: `热销商品示例 ${i + 1}`,
    price: Math.floor(Math.random() * 5000) + 500,
    sales: Math.floor(Math.random() * 10000),
    rating: 3.5 + Math.random() * 1.5,
    imageUrl: `/placeholder-product.jpg`,
    categoryId: categoryId || 'default',
  }));
}
