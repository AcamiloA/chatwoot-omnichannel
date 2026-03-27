export abstract class AgentRepository {
    abstract findAvailable(accountId: string): Promise<{ id: string }[]>;
}