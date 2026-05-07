import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../../../auth';
import { db } from '@/src/lib/db';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get('storeId');
  const isRead = searchParams.get('isRead');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  const where: Record<string, unknown> = {};
  if (storeId) where.storeId = storeId;
  if (isRead !== null && isRead !== undefined) where.isRead = isRead === 'true';

  const [messages, total, unreadCount] = await Promise.all([
    db.message.findMany({
      where: where as any,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.message.count({ where: where as any }),
    db.message.count({ where: { ...where, isRead: false } as any }),
  ]);

  return NextResponse.json({ messages, total, page, unreadCount });
}
