import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service';

@Injectable()
export class PrismaMessageRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(data: {
        conversationId: string;
        content: string;
        senderType: string;
    }) {
        return this.prisma.message.create({
            data,
        });
    }
}