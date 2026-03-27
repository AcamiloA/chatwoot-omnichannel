interface ConversationParticipantProps {
    id: string;
    conversationId: string;
    userId: string;
    role: 'agent' | 'user';
    createdAt: Date;
}

export class ConversationParticipant {
    public readonly id: string;
    public readonly conversationId: string;
    public readonly userId: string;
    public readonly role: 'agent' | 'user';
    public readonly createdAt: Date;

    constructor(props: ConversationParticipantProps) {
        this.id = props.id;
        this.conversationId = props.conversationId;
        this.userId = props.userId;
        this.role = props.role;
        this.createdAt = props.createdAt;
    }
}