import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';
import { ConversationParticipantRepository } from '../../domain/repositories/conversation-participant.repository';

@Injectable()
export class PrismaConversationParticipantRepository
    implements ConversationParticipantRepository {
    constructor(private readonly prisma: PrismaService) { }

    async exists(conversationId: string, userId: string): Promise<boolean> {
        const result = await this.prisma.conversationParticipant.findFirst({
            where: {
                conversationId,
                userId,
            },
        });

        return !!result;
    }

    async create(data: {
        conversationId: string;
        userId: string;
        role: 'agent' | 'user';
    }): Promise<void> {
        await this.prisma.conversationParticipant.create({
            data: {
                conversationId: data.conversationId,
                userId: data.userId,
                role: data.role,
            },
        });
    }
}