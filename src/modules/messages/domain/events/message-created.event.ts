import { DomainEvent } from 'src/shared/domain/events/event-bus';

export class MessageCreatedEvent implements DomainEvent {
    static readonly name = 'message.created';

    constructor(
        public readonly payload: {
            messageId: string;
            conversationId: string;
            content: string;
            senderType: string;
            createdAt: Date;
        },
    ) { }
}