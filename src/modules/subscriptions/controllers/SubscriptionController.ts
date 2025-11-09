import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { SubscriptionService } from '../services/SubscriptionService';

export const SubscriptionController = (prisma: PrismaClient) => {
  const svc = new SubscriptionService(prisma);

  return {
    create: async (req: Request, res: Response) => {
      const userId = (req.headers['x-user-id'] || req.body.userId) as string;
      const { type, billingCycle, autoRenew } = req.body;
      if (!userId) return res.status(401).json({ message: 'Missing user id' });
      if (!type || !billingCycle) return res.status(400).json({ message: 'Missing tier or billingCycle' });
      const subscription = await svc.create(userId, type, billingCycle, autoRenew);
      return res.json(subscription);
    },

    cancel: async (req: Request, res: Response) => {
      const { id } = req.params;
      const updated = await svc.cancel(id);
      return res.json(updated);
    }
  };
};
