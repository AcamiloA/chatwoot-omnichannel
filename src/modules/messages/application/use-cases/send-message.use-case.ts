import { Injectable } from '@nestjs/common';
import { MessageRepository } from '../../domain/repositories/message.repository';
import { Message } from '../../domain/entities/message.entity';
import { randomUUID } from 'crypto';
import { SenderType } from '../../domain/value-objects/sender-type.enum';
import { ConversationRepository } from 'src/modules/conversations/domain/repositories/conversation.repository';
import { EventBus } from 'src/shared/domain/events/event-bus';
import { MessageCreatedEvent } from '../../domain/events/message-created.event';

interface SendMessageInput {
    conversationId: string;
    content: string;
    role: 'user' | 'agent';
    senderType: SenderType
}

@Injectable()
export class SendMessageUseCase {
    constructor(
        private readonly messageRepository: MessageRepository,
        private readonly conversationRepository: ConversationRepository,
        private readonly eventBus: EventBus,
    ) { }

    async execute(input: SendMessageInput): Promise<Message> {
        const conversation = await this.conversationRepository.findById(
            input.conversationId,
        );

        if (!conversation) {
            throw new Error('Conversation not found');
        }

        const message = new Message({
            id: randomUUID(),
            conversationId: input.conversationId,
            content: input.content,
            senderType: input.senderType,
            createdAt: new Date(),
        });

        const created = await this.messageRepository.create(message);

        await this.eventBus.publish(
            new MessageCreatedEvent({
                messageId: created.id,
                conversationId: created.conversationId,
                content: created.content,
                senderType: created.senderType,
                createdAt: created.createdAt,
            }),
        );

        return created;
    }
}