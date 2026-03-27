export abstract class ConversationParticipantRepository {
    abstract create(data: {
        conversationId: string;
        userId: string;
        role: 'agent' | 'user';
    }): Promise<void>;

    abstract exists(conversationId: string, userId: string): Promise<boolean>;
}