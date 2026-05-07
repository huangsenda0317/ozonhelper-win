import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/src/lib/db';
import { hashPassword } from '@/src/lib/auth';
import { registerSchema } from '@/src/lib/validators';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
      { status: 400 },
    );
  }

  const { email, phone, password, name } = parsed.data;

  const existing = await db.user.findFirst({
    where: email ? { email } : { phone: phone! },
  });
  if (existing) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: '该账号已注册' } },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(password);
  const user = await db.user.create({
    data: { email, phone, passwordHash, name },
  });

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
  }, { status: 201 });
}
