import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../../../../../auth';
import { keywordBlueOcean } from '@/src/services/ozon/analytics';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const keyword = searchParams.get('keyword') || '';
  const categoryId = searchParams.get('categoryId') || undefined;

  if (!keyword) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: '请输入关键词' } }, { status: 400 });
  }

  const result = await keywordBlueOcean(keyword, categoryId);
  return NextResponse.json({ result });
}
