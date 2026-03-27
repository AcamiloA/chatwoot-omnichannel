import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service';
import { Message } from '../../domain/entities/message.entity';
import { SenderType } from '../../domain/value-objects/sender-type.enum';

@Injectable()
export class PrismaMessageRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(data: {
        conversationId: string;
        content: string;
        senderType: SenderType;
    }): Promise<Message> {
        const result = await this.prisma.message.create({
            data: {
                conversationId: data.conversationId,
                content: data.content,
                senderType: data.senderType
            },
        });

        return this.toDomain(result);
    };

    async findByConversationId(conversationId: string): Promise<Message[]> {
        const result = await this.prisma.message.findMany({
            where: { conversationId },
            orderBy: { createdAt: 'asc' },
        });

        return result.map((data) => this.toDomain(data));
    }

    private toDomain(data: any): Message {
        return new Message({
            id: data.id,
            conversationId: data.conversationId,
            content: data.content,
            senderType: data.senderType as SenderType,
            createdAt: data.createdAt
        });
    }
}