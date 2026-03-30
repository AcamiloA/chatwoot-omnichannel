import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';

@Injectable()
export class QueueAgingService {
    constructor(private readonly prisma: PrismaService) { }

    async execute(): Promise<void> {
        const now = new Date();

        const items = await this.prisma.conversationQueue.findMany({
            include: {
                conversation: true,
            },
        });

        for (const item of items) {
            const createdAt = item.createdAt;
            const minutesWaiting =
                (now.getTime() - createdAt.getTime()) / 60000;

            const newPriority = Math.floor(minutesWaiting / 5); // cada 5 min sube

            if (newPriority > item.priority) {
                await this.prisma.conversationQueue.update({
                    where: { conversationId: item.conversationId },
                    data: {
                        priority: newPriority,
                    },
                });
            }
        }
    }
}