export abstract class ConversationQueueRepository {
    abstract enqueue(conversationId: string): Promise<void>;
    abstract dequeue(conversationId: string): Promise<void>;
    abstract findNext(): Promise<{ conversationId: string } | null>;
}