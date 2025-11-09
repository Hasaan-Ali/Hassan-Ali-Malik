import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';

export function scheduleResetFreeQuota(prisma: PrismaClient) {
  cron.schedule('5 0 1 * *', async () => {
    const now = new Date();
    console.log('Monthly free quota roll-over job executed', now.toISOString());
  });
}
