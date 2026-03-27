import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';
import { AssignmentHistoryRepository } from '../../domain/repositories/assignment-history.repository';

@Injectable()
export class PrismaAssignmentHistoryRepository
    implements AssignmentHistoryRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(data: {
        conversationId: string;
        agentId: string;
        assignedAt: Date;
    }): Promise<void> {
        await this.prisma.assignmentHistory.create({
            data: {
                conversationId: data.conversationId,
                agentId: data.agentId,
                assignedAt: data.assignedAt,
            },
        });
    }
}