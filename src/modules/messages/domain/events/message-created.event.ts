export class MessageCreatedEvent {
    constructor(
        public readonly id: string,
        public readonly conversationId: string,
        public readonly content: string,
        public readonly senderType: string,
        public readonly createdAt: Date,
    ) { }
}