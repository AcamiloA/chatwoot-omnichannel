import { Injectable, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConversationRepository } from '../../domain/repositories/conversation.repository';
import { CreateConversationDto } from '../../domain/dto/create-conversation.dto';
import { Conversation } from '../../domain/entities/conversation.entity';
import { ConversationStatus } from '../../domain/value-objects/conversation-status.enum';
import { EventBus } from '../../../../shared/domain/events/event-bus';
import { ConversationCreatedEvent } from '../../domain/events/conversation-created.event';
import { ConversationParticipantRepository } from '../../domain/repositories/conversation-participant.repository';
import { AgentRepository } from '../../domain/repositories/agent.repository';
import { AssignmentRepository } from '../../../assignments/domain/repositories/assignment.repository';
import { ConversationAssignedEvent } from '../../domain/events/conversation-assigned.event';
import { AssignmentHistoryRepository } from '../../../assignments/domain/repositories/assignment-history.repository';
import { ConversationQueueRepository } from '../../domain/repositories/conversation-queue.repository';


@Injectable()
export class CreateConversationUseCase {
    constructor(
        private readonly conversationRepository: ConversationRepository,
        private readonly participantRepository: ConversationParticipantRepository,
        private readonly agentRepository: AgentRepository,
        private readonly assignmentRepository: AssignmentRepository,
        private readonly historyRepository: AssignmentHistoryRepository,
        private readonly eventBus: EventBus,
        private readonly queueRepository: ConversationQueueRepository,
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

            const agents = await this.agentRepository.findAvailable(dto.accountId);

            if (agents.length > 0) {
                const selected = agents[Math.floor(Math.random() * agents.length)];

                await this.participantRepository.create({
                    conversationId: conversation.id,
                    userId: selected.id,
                    role: 'agent',
                });

                await this.assignmentRepository.upsert({
                    conversationId: conversation.id,
                    agentId: selected.id,
                });

                await this.historyRepository.create({
                    conversationId: conversation.id,
                    agentId: selected.id,
                    assignedAt: new Date(),
                });

                await this.eventBus.publish(
                    new ConversationAssignedEvent({
                        conversationId: conversation.id,
                        agentId: selected.id,
                        assignedAt: new Date(),
                    }),
                );

            } else {
                const priority = this.calculatePriority(dto);

                await this.queueRepository.enqueue(conversation.id, priority);
            }

            await this.participantRepository.create({
                conversationId: conversation.id,
                userId: dto.contactId,
                role: 'user',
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
                    'Conflicto: índice único violado',
                );
            }

            throw error;
        }
    }

    private calculatePriority(dto: CreateConversationDto): number {
        if (dto.inboxId === 'vip') return 10;
        if (dto.inboxId === 'support') return 5;
        return 0;
    }
}