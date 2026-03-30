import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';
import { ConversationQueueRepository } from '../../domain/repositories/conversation-queue.repository';

@Injectable()
export class PrismaConversationQueueRepository
    implements ConversationQueueRepository {
    constructor(private readonly prisma: PrismaService) { }

    async enqueue(conversationId: string, priority = 0): Promise<void> {
        await this.prisma.conversationQueue.create({
            data: {
                conversationId,
                priority,
            },
        });
    }

    async dequeue(conversationId: string): Promise<void> {
        await this.prisma.conversationQueue.delete({
            where: { conversationId },
        });
    }

    async findNext(): Promise<{ conversationId: string } | null> {
        const result = await this.prisma.conversationQueue.findFirst({
            orderBy: [
                { priority: 'desc' },
                { createdAt: 'asc' },
            ],
        });

        return result ? { conversationId: result.conversationId } : null;
    }

    async findStale(minutes: number): Promise<{ conversationId: string }[]> {
        const threshold = new Date(Date.now() - minutes * 60 * 1000);

        const results = await this.prisma.conversationQueue.findMany({
            where: {
                createdAt: { lt: threshold },
            },
        });

        return results.map(r => ({ conversationId: r.conversationId }));
    }

    async increasePriority(conversationId: string): Promise<void> {
        await this.prisma.conversationQueue.update({
            where: { conversationId },
            data: {
                priority: { increment: 1 },
                lastEscalatedAt: new Date(),
            },
        });
    }
}