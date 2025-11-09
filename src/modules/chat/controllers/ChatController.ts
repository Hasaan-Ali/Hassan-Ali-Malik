import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ChatService } from '../services/ChatService';

export const ChatController = (prisma: PrismaClient) => {
  const service = new ChatService(prisma);

  return {
    ask: async (req: Request, res: Response) => {
      const userId = (req.headers['x-user-id'] || req.body.userId) as string;
      const { question } = req.body;
      if (!userId) return res.status(401).json({ message: 'Missing user id' });
      if (!question) return res.status(400).json({ message: 'Missing question' });

      try {
        const result = await service.ask(userId, question);
        return res.json(result);
      } catch (err: any) {
        const status = err.status || 500;
        return res.status(status).json({ message: err.message, code: err.code, details: err.details });
      }
    }
  };
};
