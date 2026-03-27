import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';
import { AgentRepository } from '../../domain/repositories/agent.repository';

@Injectable()
export class PrismaAgentRepository implements AgentRepository {
    constructor(private readonly prisma: PrismaService) { }

    async findAvailable(accountId: string): Promise<{ id: string }[]> {
        return this.prisma.agent.findMany({
            where: {
                user: {
                    accountId: accountId,
                },
            },
            select: { id: true },
        });
    }
}