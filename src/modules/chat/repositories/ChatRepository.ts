import { PrismaClient } from '@prisma/client';
import { ChatMessage } from '../domain/entities/ChatMessage';

export class ChatRepository {
  constructor(private prisma: PrismaClient) {}

  async create(chat: ChatMessage) {
    return this.prisma.chatMessage.create({
      data: {
        userId: chat.props.userId,
        question: chat.props.question,
        answer: chat.props.answer,
        tokensUsed: chat.props.tokensUsed
      }
    });
  }
}
