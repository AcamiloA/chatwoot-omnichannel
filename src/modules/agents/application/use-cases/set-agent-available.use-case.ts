import { Injectable } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { AgentAvailableEvent } from '../../domain/events/agent-available.event';


@Injectable()
export class SetAgentAvailableUseCase {
    constructor(
        private readonly eventBus: EventBus,
    ) { }

    async execute(agentId: string, accountId: string): Promise<void> {
        
        this.eventBus.publish(
            new AgentAvailableEvent(agentId, accountId),
        );
    }
}