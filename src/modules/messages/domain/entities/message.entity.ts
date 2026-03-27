import { SenderType } from '../value-objects/sender-type.enum';

interface MessageProps {
    id: string;
    conversationId: string;
    content: string;
    senderType: SenderType;
    createdAt: Date;
}

export class Message {
    public readonly id: string;
    public readonly conversationId: string;
    public readonly content: string;
    public readonly role: 'user' | 'agent' | 'system';
    public readonly createdAt: Date;
    public readonly senderType: SenderType;

    constructor(props: MessageProps) {
        this.id = props.id;
        this.conversationId = props.conversationId;
        this.content = props.content;
        this.senderType = props.senderType;
        this.createdAt = props.createdAt;
    }
}