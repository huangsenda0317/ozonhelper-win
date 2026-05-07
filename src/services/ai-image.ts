import { db } from '@/src/lib/db';

export async function createTask(userId: string, originalImageUrl: string, taskType: string) {
  return db.aiImageTask.create({
    data: {
      userId,
      originalImageUrl,
      taskType: taskType as any,
      status: 'PENDING',
    },
  });
}

export async function getTask(taskId: string, userId: string) {
  return db.aiImageTask.findFirst({
    where: { id: taskId, userId },
  });
}

export async function listTasks(userId: string, page = 1, limit = 20) {
  const [tasks, total] = await Promise.all([
    db.aiImageTask.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.aiImageTask.count({ where: { userId } }),
  ]);

  return { tasks, total, page };
}

export async function processImage(taskId: string): Promise<void> {
  await db.aiImageTask.update({
    where: { id: taskId },
    data: { status: 'PROCESSING' },
  });

  try {
    // In production: call AI service (e.g., Replicate, 阿里云视觉智能)
    // For now: simulate processing
    await new Promise((resolve) => setTimeout(resolve, 5000));

    await db.aiImageTask.update({
      where: { id: taskId },
      data: {
        status: 'DONE',
        resultImageUrl: '/placeholder-result.jpg',
        completedAt: new Date(),
      },
    });
  } catch (err) {
    await db.aiImageTask.update({
      where: { id: taskId },
      data: {
        status: 'FAILED',
        errorMessage: String(err),
        completedAt: new Date(),
      },
    });
  }
}
