import { ConversationStatus } from '../value-objects/conversation-status.enum';

export class Conversation {
  id: string;
  accountId: string;
  inboxId: string;
  contactId: string;
  priority: number;
  status: ConversationStatus;
  createdAt: Date;
  updatedAt: Date;
}