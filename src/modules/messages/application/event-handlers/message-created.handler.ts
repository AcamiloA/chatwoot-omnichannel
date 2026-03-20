import { Injectable } from '@nestjs/common';
import { MessageCreatedEvent } from '../../domain/events/message-created.event';
import { ConversationsGateway } from '../../../conversations/interfaces/websocket/conversations.gateway';

@Injectable()
export class MessageCreatedHandler {
    constructor(
        private readonly gateway: ConversationsGateway,
    ) { }

    async handle(event: MessageCreatedEvent): Promise<void> {
        this.gateway.emitMessageCreated({
            id: event.id,
            conversationId: event.conversationId,
            content: event.content,
            senderType: event.senderType,
            createdAt: event.createdAt,
        });
    }
}