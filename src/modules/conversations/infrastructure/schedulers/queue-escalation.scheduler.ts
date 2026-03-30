import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';

@Injectable()
export class QueueEscalationScheduler {
    constructor(private readonly prisma: PrismaService) { }

    @Cron('*/2 * * * *') // cada 2 minutos
    async handle() {
        const now = new Date();
        const SLA_MINUTES = 10;

        const assignments = await this.prisma.assignment.findMany({
            include: {
                conversation: true,
            },
        });

        for (const assignment of assignments) {
            const lastActivity =
                assignment.conversation.updatedAt ||
                assignment.conversation.createdAt;

            const minutes =
                (now.getTime() - new Date(lastActivity).getTime()) / 60000;

            if (minutes < SLA_MINUTES) continue;

            await this.prisma.$transaction(async (tx) => {
                // eliminar asignación
                await tx.assignment.delete({
                    where: {
                        conversationId: assignment.conversationId,
                    },
                });

                // devolver a cola con prioridad aumentada
                await tx.conversationQueue.upsert({
                    where: {
                        conversationId: assignment.conversationId,
                    },
                    update: {
                        priority: {
                            increment: 2,
                        },
                    },
                    create: {
                        conversationId: assignment.conversationId,
                        priority: 5,
                    },
                });
            });
        }
    }
}