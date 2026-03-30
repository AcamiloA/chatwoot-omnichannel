import { Conversation } from '../entities/conversation.entity';
import { CreateConversationDto } from '../dto/create-conversation.dto';
import { ConversationStatus } from '../value-objects/conversation-status.enum';

export abstract class ConversationRepository {

  abstract create(data: CreateConversationDto): Promise<Conversation>;
  abstract findById(id: string): Promise<Conversation | null>;
  abstract findNextUnassigned(accountId: string): Promise<Conversation | null>;
  abstract updateLastActivity(conversationId: string): Promise<void>;
  abstract hasAssignment(conversationId: string): Promise<boolean>;
  abstract enqueue(conversationId: string): Promise<void>;

  abstract findActiveByContact(
    accountId: string,
    inboxId: string,
    contactId: string,
    status: ConversationStatus,
  ): Promise<Conversation | null>;

  abstract findOpen(
    accountId: string,
    inboxId: string,
    contactId: string,
  ): Promise<Conversation | null>;
}