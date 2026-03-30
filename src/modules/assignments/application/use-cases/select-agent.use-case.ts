import { Injectable } from '@nestjs/common';
import { PrismaAssignmentRepository } from '../../infrastructure/repositories/prisma-assignment.repository';
import { PrismaAgentRepository } from 'src/modules/agents/infrastructure/repositories/prisma-agent.repository';

@Injectable()
export class SelectAgentUseCase {
    private readonly MAX_ACTIVE_CONVERSATIONS = 5;

    constructor(
        private readonly assignmentRepo: PrismaAssignmentRepository,
        private readonly agentRepo: PrismaAgentRepository,
    ) { }

    async execute(accountId: string) {
        const agents = await this.agentRepo.findAvailable(accountId);
        if (!agents.length) return null;

        const now = Date.now();
        const COOLDOWN_MS = 30000;

        const enriched = await Promise.all(
            agents.map(async (agent) => {
                const load = await this.assignmentRepo.countActiveByAgent(agent.id);
                const last = await this.assignmentRepo.findLastAssignment(agent.id);

                const lastAssignedAt = last?.assignedAt
                    ? new Date(last.assignedAt).getTime()
                    : 0;

                const inCooldown = now - lastAssignedAt < COOLDOWN_MS;

                return {
                    agent,
                    load,
                    inCooldown,
                    lastAssignedAt,
                };
            }),
        );

        // filtrar saturados
        const capacityFiltered = enriched.filter(
            (a) => a.load < this.MAX_ACTIVE_CONVERSATIONS,
        );

        if (!capacityFiltered.length) return null;

        const ready = capacityFiltered.filter((a) => !a.inCooldown);
        const pool = ready.length ? ready : capacityFiltered;

        pool.sort((a, b) => {
            if (a.load !== b.load) return a.load - b.load;
            return a.lastAssignedAt - b.lastAssignedAt;
        });

        return pool[0].agent;
    }
}