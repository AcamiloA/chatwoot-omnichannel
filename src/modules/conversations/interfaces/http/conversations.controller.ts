import { Controller, Post } from '@nestjs/common';
import { CreateConversationUseCase } from '../../application/use-cases/create-conversation.use-case';
import { ConversationStatus } from '../../domain/value-objects/conversation-status.enum';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service';

@Controller('conversations')
export class ConversationsController {
    constructor(
        private readonly createConversation: CreateConversationUseCase,
        private readonly prisma: PrismaService,
    ) { }

    @Post()
    async create() {
        return this.createConversation.execute({
            accountId: 'test-account',
            inboxId: 'test-inbox',
            contactId: 'test-contact',
            status: ConversationStatus.OPEN,
        });
    }

    @Post('close')
    async close() {
        const existing = await this.prisma.conversation.findFirst({
            where: {
                accountId: 'test-account',
                inboxId: 'test-inbox',
                contactId: 'test-contact',
                status: 'open',
            },
        });

        if (!existing) {
            return { count: 0 };
        }

        await this.prisma.conversation.update({
            where: {
                id: existing.id,
            },
            data: {
                status: ConversationStatus.CLOSED,
            },
        });

        return { count: 1 };
    }
}