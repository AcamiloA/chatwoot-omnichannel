import { Conversation } from '../entities/conversation.entity';
import { CreateConversationDto } from '../dto/create-conversation.dto';
import { ConversationStatus } from '../value-objects/conversation-status.enum';

export abstract class ConversationRepository {

  abstract create(data: CreateConversationDto): Promise<Conversation>;
  abstract findById(id: string): Promise<Conversation | null>;  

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