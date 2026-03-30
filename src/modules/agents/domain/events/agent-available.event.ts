export class AgentAvailableEvent {
    constructor(
        public readonly agentId: string,
        public readonly accountId: string,
    ) { }
}