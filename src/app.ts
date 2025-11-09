import express from 'express';
import { PrismaClient } from '@prisma/client';
import { ChatController } from './modules/chat/controllers/ChatController';
import { SubscriptionController } from './modules/subscriptions/controllers/SubscriptionController';
import { scheduleResetFreeQuota } from './jobs/resetFreeQuotaJob';
import { scheduleBillingProcessor } from './jobs/billingProcessorJob';

export function createApp(prisma: PrismaClient) {
  const app = express();
  app.use(express.json());

  const chatCtrl = ChatController(prisma);
  const subCtrl = SubscriptionController(prisma);

  app.post('/chat/ask', chatCtrl.ask);
  app.post('/subscriptions', subCtrl.create);
  app.post('/subscriptions/:id/cancel', subCtrl.cancel);

  scheduleResetFreeQuota(prisma);
  scheduleBillingProcessor(prisma);

  return app;
}
