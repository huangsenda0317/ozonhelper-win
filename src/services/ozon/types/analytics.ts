export interface BlueOceanResult {
  keyword: string;
  searchVolume: number;
  competitionScore: number;
  blueOceanIndex: number;
  relatedKeywords: string[];
  trend: { month: string; volume: number }[];
}

export interface TrendingKeyword {
  keyword: string;
  searchVolume: number;
  growth: number;
  categoryId: string;
}

export interface HotProduct {
  id: string;
  title: string;
  price: number;
  sales: number;
  rating: number;
  imageUrl: string;
  categoryId: string;
}
