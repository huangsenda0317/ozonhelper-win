import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../../../../auth';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') || '';
  const keyword = searchParams.get('keyword') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  // Placeholder: In production, fetch from China sourcing database
  const products = Array.from({ length: limit }).map((_, i) => ({
    id: `cn-${(page - 1) * limit + i}`,
    title: `中国馆商品 ${(page - 1) * limit + i + 1}`,
    priceMin: Math.floor(Math.random() * 200) + 20,
    priceMax: Math.floor(Math.random() * 500) + 200,
    supplier: '供应商示例',
    imageUrl: '/placeholder-product.jpg',
    category: category || '通用',
  }));

  return NextResponse.json({ products, total: 100, page });
}
