import { PrismaClient } from '@prisma/client';

export class SubscriptionService {
  constructor(private prisma: PrismaClient) {}

  async create(userId: string, tier: 'Basic' | 'Pro' | 'Enterprise', billingCycle: 'monthly' | 'yearly', autoRenew = true) {
    const now = new Date();
    const startDate = now;
    const endDate = new Date(now);
    if (billingCycle === 'monthly') endDate.setMonth(endDate.getMonth() + 1);
    else endDate.setFullYear(endDate.getFullYear() + 1);

    const config = this.tierConfig(tier);

    const subscription = await this.prisma.subscription.create({
      data: {
        userId,
        tier,
        maxMessages: config.maxMessages,
        remaining: config.maxMessages,
        priceCents: config.priceCents,
        billingCycle,
        startDate,
        endDate,
        renewalDate: endDate,
        autoRenew,
        active: true
      }
    });

    return subscription;
  }

  tierConfig(tier: string) {
    switch (tier) {
      case 'Basic':
        return { maxMessages: 10, priceCents: 500 };
      case 'Pro':
        return { maxMessages: 100, priceCents: 3000 };
      case 'Enterprise':
        return { maxMessages: null, priceCents: 10000 };
      default:
        throw new Error('Unknown tier');
    }
  }

  async cancel(subscriptionId: string) {
    return this.prisma.subscription.update({ where: { id: subscriptionId }, data: { autoRenew: false } });
  }

  async renewIfNeeded(subscription: any) {
    if (!subscription.autoRenew || !subscription.active) return;
    const success = Math.random() > 0.15;
    if (!success) {
      await this.prisma.subscription.update({ where: { id: subscription.id }, data: { active: false } });
      return { success: false };
    }

    const newStart = subscription.endDate;
    const newEnd = new Date(newStart);
    if (subscription.billingCycle === 'monthly') newEnd.setMonth(newEnd.getMonth() + 1);
    else newEnd.setFullYear(newEnd.getFullYear() + 1);

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        startDate: newStart,
        endDate: newEnd,
        renewalDate: newEnd,
        remaining: subscription.maxMessages
      }
    });

    return { success: true };
  }
}
