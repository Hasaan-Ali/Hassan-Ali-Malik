import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { SubscriptionService } from '../modules/subscriptions/services/SubscriptionService';

export function scheduleBillingProcessor(prisma: PrismaClient) {
  const service = new SubscriptionService(prisma);

  cron.schedule('0 * * * *', async () => {
    const now = new Date();
    const needsRenew = await prisma.subscription.findMany({ where: { autoRenew: true, active: true, renewalDate: { lte: now } } as any });
    for (const s of needsRenew) {
      try {
        const res = await service.renewIfNeeded(s);
        console.log('Renewed', s.id, res);
      } catch (err) {
        console.error('Renew error', err);
      }
    }
  });
}
