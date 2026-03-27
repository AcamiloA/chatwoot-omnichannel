import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';
import { ConversationQueueRepository } from '../../domain/repositories/conversation-queue.repository';

@Injectable()
export class PrismaConversationQueueRepository
    implements ConversationQueueRepository {
    constructor(private readonly prisma: PrismaService) { }

    async enqueue(conversationId: string): Promise<void> {
        await this.prisma.conversationQueue.create({
            data: { conversationId },
        });
    }

    async dequeue(conversationId: string): Promise<void> {
        await this.prisma.conversationQueue.delete({
            where: { conversationId },
        });
    }

    async findNext(): Promise<{ conversationId: string } | null> {
        const result = await this.prisma.conversationQueue.findFirst({
            orderBy: { createdAt: 'asc' },
        });

        return result ? { conversationId: result.conversationId } : null;
    }
}