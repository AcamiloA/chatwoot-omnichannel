import { Injectable } from '@nestjs/common';
import { EventHandler } from 'src/shared/domain/events/event-bus';
import { MessageCreatedEvent } from '../../domain/events/message-created.event';
import { ConversationsGateway } from '../../../conversations/interfaces/websocket/conversations.gateway';

@Injectable()
export class MessageCreatedHandler implements EventHandler {
    constructor(
        private readonly gateway: ConversationsGateway,
    ) { }

    async handle(event: MessageCreatedEvent): Promise<void> {
        this.gateway.emitMessageCreated({
            id: event.payload.messageId,
            conversationId: event.payload.conversationId,
            content: event.payload.content,
            senderType: event.payload.senderType,
            createdAt: event.payload.createdAt,
        });
    }
}