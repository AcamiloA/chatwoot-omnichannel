export class ConversationCreatedEvent {
    constructor(
        public readonly conversationId: string,
        public readonly accountId: string,
        public readonly inboxId: string,
        public readonly contactId: string,
        public readonly createdAt: Date,
    ) { }
}