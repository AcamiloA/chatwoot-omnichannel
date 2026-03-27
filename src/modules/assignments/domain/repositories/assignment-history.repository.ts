export abstract class AssignmentHistoryRepository {
    abstract create(data: {
        conversationId: string;
        agentId: string;
        assignedAt: Date;
    }): Promise<void>;
}