export abstract class AssignmentRepository {
    abstract create(data: {
        conversationId: string;
        agentId: string;
    }): Promise<void>;

    abstract upsert(data: {
        conversationId: string;
        agentId: string;
    }): Promise<void>;
}