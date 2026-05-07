import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../../../auth';
import { db } from '@/src/lib/db';
import { productCreateSchema } from '@/src/lib/validators';
import { createProduct } from '@/src/services/ozon/products';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const body = await req.json();
  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: parsed.error.message } }, { status: 400 });
  }

  const store = await db.store.findFirst({
    where: { id: parsed.data.storeId, userId: session.user.id },
  });
  if (!store) {
    return NextResponse.json({ error: { code: 'STORE_NOT_FOUND', message: '店铺不存在' } }, { status: 404 });
  }

  try {
    const ozonResult = await createProduct(store.id, store.clientId, {
      offer_id: parsed.data.offerId,
      name: parsed.data.title,
      price: String(parsed.data.price),
      old_price: parsed.data.oldPrice ? String(parsed.data.oldPrice) : undefined,
      quantity: parsed.data.stock,
      category_id: parseInt(parsed.data.categoryId || '0'),
      images: parsed.data.images.map((url) => ({ file_name: url })),
    });

    const product = await db.product.create({
      data: {
        storeId: store.id,
        offerId: parsed.data.offerId,
        title: parsed.data.title,
        description: parsed.data.description,
        price: parsed.data.price,
        oldPrice: parsed.data.oldPrice,
        stock: parsed.data.stock,
        categoryId: parsed.data.categoryId,
        images: parsed.data.images,
        status: 'PENDING',
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: { code: 'OZON_API_ERROR', message: '提交到Ozon失败' } },
      { status: 502 },
    );
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get('storeId');
  const status = searchParams.get('status');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  const where: Record<string, unknown> = {};
  if (storeId) {
    const store = await db.store.findFirst({ where: { id: storeId, userId: session.user.id } });
    if (!store) return NextResponse.json({ error: { code: 'STORE_NOT_FOUND' } }, { status: 404 });
    where.storeId = storeId;
  } else {
    const userStores = await db.store.findMany({ where: { userId: session.user.id }, select: { id: true } });
    where.storeId = { in: userStores.map((s) => s.id) };
  }
  if (status) where.status = status;

  const [products, total] = await Promise.all([
    db.product.findMany({
      where: where as any,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.product.count({ where: where as any }),
  ]);

  return NextResponse.json({ products, total, page });
}
