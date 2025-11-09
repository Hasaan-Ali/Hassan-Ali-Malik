export type ChatMessageProps = {
  id?: string;
  userId: string;
  question: string;
  answer: string;
  tokensUsed: number;
  createdAt?: Date;
};

export class ChatMessage {
  constructor(public props: ChatMessageProps) {}
}
