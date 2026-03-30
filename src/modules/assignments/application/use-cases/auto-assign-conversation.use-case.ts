import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';
import { SelectAgentUseCase } from './select-agent.use-case';

@Injectable()
export class AutoAssignConversationUseCase {
    constructor(
        private readonly prisma: PrismaService,
        private readonly selectAgent: SelectAgentUseCase,
    ) { }

    async execute(accountId: string): Promise<void> {
        await this.prisma.$transaction(async (tx) => {
            const queueItem = await tx.conversationQueue.findFirst({
                where: {
                    conversation: {
                        accountId,
                        status: 'OPEN',
                        assignment: null,
                    },
                },
                orderBy: [
                    { priority: 'desc' },
                    { createdAt: 'asc' },
                ],
                include: {
                    conversation: true,
                },
            });

            if (!queueItem) return;

            const agent = await this.selectAgent.execute(accountId);
            if (!agent) return;

            await tx.assignment.create({
                data: {
                    agentId: agent.id,
                    conversationId: queueItem.conversationId,
                },
            });

            // eliminar de la cola
            await tx.conversationQueue.delete({
                where: {
                    conversationId: queueItem.conversationId,
                },
            });
        });
    }
}