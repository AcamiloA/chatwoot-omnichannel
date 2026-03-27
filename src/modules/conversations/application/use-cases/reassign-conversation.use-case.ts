import { Injectable } from '@nestjs/common';
import { AssignmentRepository } from '../../../assignments/domain/repositories/assignment.repository';
import { ConversationParticipantRepository } from '../../domain/repositories/conversation-participant.repository';
import { EventBus } from 'src/shared/domain/events/event-bus';
import { ConversationAssignedEvent } from '../../domain/events/conversation-assigned.event';
import { AssignmentHistoryRepository } from '../../../assignments/domain/repositories/assignment-history.repository';

@Injectable()
export class ReassignConversationUseCase {
    constructor(
        private readonly assignmentRepository: AssignmentRepository,
        private readonly participantRepository: ConversationParticipantRepository,
        private readonly historyRepository: AssignmentHistoryRepository,
        private readonly eventBus: EventBus,
    ) { }

    async execute(input: {
        conversationId: string;
        agentId: string;
    }): Promise<void> {
        // 1. actualizar assignment (clave)
        await this.assignmentRepository.upsert({
            conversationId: input.conversationId,
            agentId: input.agentId,
        });

        await this.historyRepository.create({
            conversationId: input.conversationId,
            agentId: input.agentId,
            assignedAt: new Date(),
        });

        // 2. asegurar participante
        await this.participantRepository.create({
            conversationId: input.conversationId,
            userId: input.agentId,
            role: 'agent',
        });

        // 3. emitir evento
        await this.eventBus.publish(
            new ConversationAssignedEvent({
                conversationId: input.conversationId,
                agentId: input.agentId,
                assignedAt: new Date(),
            }),
        );
    }
}