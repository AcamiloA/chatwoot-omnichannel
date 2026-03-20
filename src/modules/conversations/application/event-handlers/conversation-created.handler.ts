import { Injectable } from '@nestjs/common';
import { ConversationCreatedEvent } from '../../domain/events/conversation-created.event';
import { ConversationsGateway } from '../../interfaces/websocket/conversations.gateway';

@Injectable()
export class ConversationCreatedHandler {
    constructor(
        private readonly gateway: ConversationsGateway,
    ) { }

    async handle(event: ConversationCreatedEvent): Promise<void> {
        console.log('HANDLER EJECUTADO');
        if (!this.gateway.server) return;

        this.gateway.emitConversationCreated({
            id: event.conversationId,
            accountId: event.accountId,
            inboxId: event.inboxId,
            contactId: event.contactId,
            createdAt: event.createdAt,
        });
    }
}