import { PrismaClient } from '@prisma/client';

export class SubscriptionRepository {
  constructor(private prisma: PrismaClient) {}

  async create(subscriptionData: any) {
    return this.prisma.subscription.create({ data: subscriptionData });
  }

  async findActiveBundlesForUser(userId: string) {
    return this.prisma.subscription.findMany({
      where: { userId, active: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  async decrementRemaining(id: string, amount = 1) {
    return this.prisma.subscription.update({
      where: { id },
      data: { remaining: { decrement: amount } }
    });
  }

  async markInactive(id: string) {
    return this.prisma.subscription.update({ where: { id }, data: { active: false } });
  }
}
