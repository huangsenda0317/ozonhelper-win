import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../../../../../auth';
import { trendingKeywords } from '@/src/services/ozon/analytics';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get('categoryId') || undefined;

  const keywords = await trendingKeywords(categoryId);
  return NextResponse.json({ keywords });
}
