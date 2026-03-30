import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';

@Injectable()
export class PrismaAgentRepository {
    constructor(private readonly prisma: PrismaService) { }

    async findAvailable(accountId: string) {
        return this.prisma.agent.findMany({
            where: {
                isActive: true,
                user: {
                    accountId,
                },
            },
            select: {
                id: true,
            },
        });
    }
}