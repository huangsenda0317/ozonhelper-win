import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../../../auth';
import { db } from '@/src/lib/db';
import { encrypt } from '@/src/lib/crypto';
import { storeCreateSchema } from '@/src/lib/validators';
import { verifyApiKey } from '@/src/services/ozon/auth';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }

  const body = await req.json();
  const parsed = storeCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: parsed.error.message } }, { status: 400 });
  }

  const { name, clientId, apiKey } = parsed.data;

  const store = await db.store.create({
    data: {
      userId: session.user.id,
      name,
      clientId,
      apiKeyEncrypted: encrypt(apiKey),
    },
  });

  try {
    const info = await verifyApiKey(store.id, clientId);
    await db.store.update({
      where: { id: store.id },
      data: { name: info.name || name, lastSyncedAt: new Date() },
    });
    return NextResponse.json({ store: { ...store, name: info.name || name } }, { status: 201 });
  } catch (err) {
    await db.store.update({
      where: { id: store.id },
      data: { status: 'EXPIRED' },
    });
    return NextResponse.json(
      { error: { code: 'OZON_API_ERROR', message: 'Ozon API验证失败，请检查API Key' } },
      { status: 400 },
    );
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }

  const stores = await db.store.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ stores });
}
