import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaMessageRepository } from '../../infrastructure/repositories/prisma-message.repository';
import { EventBus } from '../../../../shared/domain/events/event-bus';
import { MessageCreatedEvent } from '../../domain/events/message-created.event';
import { ConversationRepository } from '../../../conversations/domain/repositories/conversation.repository';
import { ConversationStatus } from '../../../conversations/domain/value-objects/conversation-status.enum';
import { SenderType } from '../../domain/value-objects/sender-type.enum';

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

        let activeConversation = conversation;

        if (conversation.status === ConversationStatus.CLOSED) {
            const existingOpen = await this.conversationRepository.findOpen(
                conversation.accountId,
                conversation.inboxId,
                conversation.contactId,
            );

            if (existingOpen) {
                activeConversation = existingOpen;
            } else {
                activeConversation = await this.conversationRepository.create({
                    accountId: conversation.accountId,
                    inboxId: conversation.inboxId,
                    contactId: conversation.contactId,
                    status: ConversationStatus.OPEN,
                });
            }
        }

        if (activeConversation.status !== ConversationStatus.OPEN) {
            throw new BadRequestException('Conversation is closed');
        }

        const message = await this.messageRepository.create({
            conversationId: activeConversation.id,
            content: dto.content,
            senderType: this.mapSenderType(dto.senderType),
        });

        // actualizar actividad de la conversación
        await this.conversationRepository.updateLastActivity(activeConversation.id);

        this.eventBus.publish(
            new MessageCreatedEvent({
                messageId: message.id,
                conversationId: activeConversation.id,
                content: message.content,
                senderType: message.senderType,
                createdAt: message.createdAt,
            })
        );

        // reactivar cola si el mensaje viene del contacto
        if (message.senderType === SenderType.USER) {
            {
                const hasAssignment = await this.conversationRepository.hasAssignment(activeConversation.id);

                if (!hasAssignment) {
                    await this.conversationRepository.enqueue(activeConversation.id);
                }
            }


            return message;
        }

    }

    private mapSenderType(value: string): SenderType {
        if (!Object.values(SenderType).includes(value as SenderType)) {
            throw new BadRequestException('Invalid senderType');
        }

        return value as SenderType;
    }

}