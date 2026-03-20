import { ConversationStatus } from '../value-objects/conversation-status.enum';

export interface CreateConversationDto {
    accountId: string;
    inboxId: string;
    contactId: string;
    status: ConversationStatus;
}