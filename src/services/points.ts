import { db } from '@/src/lib/db';

export async function getBalance(userId: string): Promise<number> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { pointsBalance: true } });
  return user?.pointsBalance || 0;
}

export async function getRecords(userId: string, limit = 50) {
  return db.pointsRecord.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export async function earn(userId: string, amount: number, source: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  const balanceAfter = user.pointsBalance + amount;

  const [record] = await Promise.all([
    db.pointsRecord.create({
      data: { userId, type: 'EARN', amount, balanceAfter, source },
    }),
    db.user.update({ where: { id: userId }, data: { pointsBalance: balanceAfter } }),
  ]);

  return { record, newBalance: balanceAfter };
}

export async function spend(userId: string, amount: number, source: string, referenceId?: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  if (user.pointsBalance < amount) throw new Error('积分不足');

  const balanceAfter = user.pointsBalance - amount;

  const [record] = await Promise.all([
    db.pointsRecord.create({
      data: { userId, type: 'SPEND', amount, balanceAfter, source, referenceId },
    }),
    db.user.update({ where: { id: userId }, data: { pointsBalance: balanceAfter } }),
  ]);

  return { record, newBalance: balanceAfter };
}
