import { Injectable, NotFoundException } from '@nestjs/common';
import { AssignmentRepository } from '../../../assignments/domain/repositories/assignment.repository';
import { AssignmentHistoryRepository } from '../../../assignments/domain/repositories/assignment-history.repository';
import { ConversationQueueRepository } from '../../domain/repositories/conversation-queue.repository';
import { ConversationParticipantRepository } from '../../domain/repositories/conversation-participant.repository';
import { EventBus } from 'src/shared/domain/events/event-bus';
import { ConversationAssignedEvent } from '../../domain/events/conversation-assigned.event';

@Injectable()
export class TakeConversationUseCase {
    constructor(
        private readonly assignmentRepository: AssignmentRepository,
        private readonly historyRepository: AssignmentHistoryRepository,
        private readonly queueRepository: ConversationQueueRepository,
        private readonly participantRepository: ConversationParticipantRepository,
        private readonly eventBus: EventBus,
    ) { }

    async execute(input: { agentId: string }): Promise<{ conversationId: string }> {
        // 1. obtener siguiente conversación en cola
        const next = await this.queueRepository.findNext();

        if (!next) {
            throw new NotFoundException('No hay conversaciones en cola');
        }

        const conversationId = next.conversationId;

        // 2. eliminar de cola
        await this.queueRepository.dequeue(conversationId);

        // 3. asignar agente (upsert)
        await this.assignmentRepository.upsert({
            conversationId,
            agentId: input.agentId,
        });

        // 4. asegurar participante
        await this.participantRepository.create({
            conversationId,
            userId: input.agentId,
            role: 'agent',
        });

        // 5. historial
        await this.historyRepository.create({
            conversationId,
            agentId: input.agentId,
            assignedAt: new Date(),
        });

        // 6. evento
        await this.eventBus.publish(
            new ConversationAssignedEvent({
                conversationId,
                agentId: input.agentId,
                assignedAt: new Date(),
            }),
        );

        return { conversationId };
    }
}