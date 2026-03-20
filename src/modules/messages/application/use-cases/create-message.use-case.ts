import { Injectable } from '@nestjs/common';
import { PrismaMessageRepository } from '../../infrastructure/repositories/prisma-message.repository';
import { EventBus } from '../../../../shared/domain/events/event-bus';
import { MessageCreatedEvent } from '../../domain/events/message-created.event';
import { ConversationRepository } from '../../../conversations/domain/repositories/conversation.repository';
import { ConflictException } from '@nestjs/common';

@Injectable()
export class CreateMessageUseCase {
    constructor(
        private readonly messageRepository: PrismaMessageRepository,
        private readonly eventBus: EventBus,
        private readonly conversationRepository: ConversationRepository,
    ) { }

    async execute(dto: {
        conversationId: string;
        content: string;
        senderType: string;
    }) {
        const conversation = await this.conversationRepository.findById(dto.conversationId);

        if (!conversation) {
            throw new Error('Conversation not found');
        }

        if (conversation.status !== 'open') {
            throw new ConflictException('Conversation is closed');
        }
        const message = await this.messageRepository.create(dto);

        this.eventBus.publish(
            new MessageCreatedEvent(
                message.id,
                message.conversationId,
                message.content,
                message.senderType,
                message.createdAt,
            ),
        );

        return message;
    }
}