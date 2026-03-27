import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';
import { AssignmentRepository } from '../domain/repositories/assignment.repository';
import { AssignmentHistoryRepository } from '../domain/repositories/assignment-history.repository';


@Injectable()
export class PrismaAssignmentRepository implements AssignmentRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(data: {
        conversationId: string;
        agentId: string;
    }): Promise<void> {
        await this.prisma.assignment.create({
            data: {
                conversationId: data.conversationId,
                agentId: data.agentId,
            },
        });
    }

    async upsert(data: {
        conversationId: string;
        agentId: string;
    }): Promise<void> {
        await this.prisma.assignment.upsert({
            where: {
                conversationId: data.conversationId,
            },
            update: {
                agentId: data.agentId,
            },
            create: {
                conversationId: data.conversationId,
                agentId: data.agentId,
            },
        });
    }
}