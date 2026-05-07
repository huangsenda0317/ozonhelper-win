import { PrismaClient } from '../app/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  const passwordHash = await hash('test1234', 12);

  const user = await prisma.user.upsert({
    where: { email: 'test@ozonhelper.com' },
    update: {},
    create: {
      email: 'test@ozonhelper.com',
      phone: '13800138000',
      passwordHash,
      name: '测试卖家',
      pointsBalance: 100,
    },
  });

  console.log(`Seeded user: ${user.id} (test@ozonhelper.com / test1234)`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
