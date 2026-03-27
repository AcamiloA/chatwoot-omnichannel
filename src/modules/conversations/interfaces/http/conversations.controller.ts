import { Controller, Post, Body, Patch, Param } from '@nestjs/common';
import { CreateConversationUseCase } from '../../application/use-cases/create-conversation.use-case';
import { ConversationStatus } from '../../domain/value-objects/conversation-status.enum';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service';
import { ReassignConversationUseCase } from '../../application/use-cases/reassign-conversation.use-case';
import { TakeConversationUseCase } from '../../application/use-cases/take-conversation.use-case';



@Controller('conversations')
export class ConversationsController {
    constructor(
        private readonly createConversation: CreateConversationUseCase,
        private readonly reassignConversation: ReassignConversationUseCase,
        private readonly takeConversation: TakeConversationUseCase,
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

    @Post('take')
    async take(@Body() body: { agentId: string }) {
        return this.takeConversation.execute({
            agentId: body.agentId,
        });
    }

    @Post('close')
    async close(
        @Body()
        body: {
            accountId: string;
            inboxId: string;
            contactId: string;
        },
    ) {
        const conversation = await this.prisma.conversation.findFirst({
            where: {
                accountId: body.accountId,
                inboxId: body.inboxId,
                contactId: body.contactId,
                status: 'open',
            },
        });

        if (!conversation) {
            return { count: 0 };
        }

        await this.prisma.conversation.update({
            where: { id: conversation.id },
            data: { status: 'closed' },
        });

        return { count: 1 };
    }

    @Patch(':id/assign')
    async assign(
        @Param('id') id: string,
        @Body() body: { agentId: string },
    ) {
        await this.reassignConversation.execute({
            conversationId: id,
            agentId: body.agentId,
        });

        return { success: true };
    }
}