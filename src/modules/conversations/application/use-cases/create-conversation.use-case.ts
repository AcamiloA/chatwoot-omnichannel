import { Injectable, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConversationRepository } from '../../domain/repositories/conversation.repository';
import { CreateConversationDto } from '../../domain/dto/create-conversation.dto';
import { Conversation } from '../../domain/entities/conversation.entity';
import { ConversationStatus } from '../../domain/value-objects/conversation-status.enum';
import { EventBus } from '../../../../shared/domain/events/event-bus';
import { ConversationCreatedEvent } from '../../domain/events/conversation-created.event';

@Injectable()
export class CreateConversationUseCase {
    constructor(
        private readonly conversationRepository: ConversationRepository,
        private readonly eventBus: EventBus,
    ) { }

    async execute(dto: CreateConversationDto): Promise<Conversation> {
        const existing = await this.conversationRepository.findActiveByContact(
            dto.accountId,
            dto.inboxId,
            dto.contactId,
            ConversationStatus.OPEN,
        );

        if (existing) {
            throw new BadRequestException(
                'Ya existe una conversación activa para este contacto en este inbox',
            );
        }

        try {
            const conversation = await this.conversationRepository.create({
                accountId: dto.accountId,
                inboxId: dto.inboxId,
                contactId: dto.contactId,
                status: ConversationStatus.OPEN,
            });

            this.eventBus.publish(
                new ConversationCreatedEvent(
                    conversation.id,
                    dto.accountId,
                    dto.inboxId,
                    dto.contactId,
                    conversation.createdAt,
                ),
            );

            return conversation;
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new BadRequestException(
                    'Conflicto real: índice único violado',
                );
            }

            throw error;
        }
    }
}