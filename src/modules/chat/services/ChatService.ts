import { PrismaClient } from '@prisma/client';
import { ChatRepository } from '../repositories/ChatRepository';
import { SubscriptionRepository } from '../../subscriptions/repositories/SubscriptionRepository';
import { AppError } from '../../../shared/errors';

const FREE_MONTHLY_MESSAGES = 3;

export class ChatService {
  private chatRepo: ChatRepository;
  private subRepo: SubscriptionRepository;

  constructor(private prisma: PrismaClient) {
    this.chatRepo = new ChatRepository(prisma);
    this.subRepo = new SubscriptionRepository(prisma);
  }

  async ask(userId: string, question: string) {
    const now = new Date();
    const month = now.getUTCMonth() + 1;
    const year = now.getUTCFullYear();

    let usage = await this.prisma.monthlyUsage.findUnique({
      where: { userId_month_year: { userId, month, year } } as any
    });

    if (!usage) {
      usage = await this.prisma.monthlyUsage.create({ data: { userId, month, year, freeUsed: 0 } });
    }

    if (usage.freeUsed < FREE_MONTHLY_MESSAGES) {
      await this.prisma.monthlyUsage.update({
        where: { id: usage.id },
        data: { freeUsed: { increment: 1 } }
      });

      const mocked = await this.mockOpenAiResponse(question);
      await this.chatRepo.create({ props: { userId, question, answer: mocked.text, tokensUsed: mocked.tokens } } as any);
      return { answer: mocked.text, from: 'free', tokens: mocked.tokens };
    }

    const bundles = await this.subRepo.findActiveBundlesForUser(userId);
    const usable = bundles.filter((b: any) => b.remaining == null || b.remaining > 0);

    if (usable.length === 0) {
      throw new AppError('Quota exceeded: no available messages. Please buy a bundle.', 'QUOTA_EXCEEDED', 402, {});
    }

    const chosen = usable[0];
    if (chosen.remaining !== null) {
      if (chosen.remaining <= 0) {
        throw new AppError('Chosen bundle has no remaining messages', 'QUOTA_EXCEEDED', 402);
      }
      await this.subRepo.decrementRemaining(chosen.id, 1);
    }

    const mocked = await this.mockOpenAiResponse(question);
    await this.chatRepo.create({ props: { userId, question, answer: mocked.text, tokensUsed: mocked.tokens } } as any);
    return { answer: mocked.text, from: chosen.tier, tokens: mocked.tokens };
  }

  private async mockOpenAiResponse(question: string) {
    await new Promise((res) => setTimeout(res, 700 + Math.random() * 800));
    const tokens = Math.floor(10 + Math.random() * 90);
    const text = `Mocked answer to: ${question}`;
    return { text, tokens };
  }
}
