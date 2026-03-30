export abstract class ConversationQueueRepository {
    abstract enqueue(conversationId: string, priority?: number): Promise<void>;
    abstract dequeue(conversationId: string): Promise<void>;
    abstract findNext(): Promise<{ conversationId: string } | null>;
    abstract findStale(minutes: number): Promise<{ conversationId: string }[]>;
    abstract increasePriority(conversationId: string): Promise<void>;
}