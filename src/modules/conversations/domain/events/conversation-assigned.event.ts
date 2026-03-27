import { DomainEvent } from 'src/shared/domain/events/event-bus';

export class ConversationAssignedEvent implements DomainEvent {
    constructor(
        public readonly payload: {
            conversationId: string;
            agentId: string;
            assignedAt: Date;
        },
    ) { }
}