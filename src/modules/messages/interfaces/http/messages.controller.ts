import { Body, Controller, Post, Query, Get, Param } from '@nestjs/common';
import { CreateMessageUseCase } from '../../application/use-cases/create-message.use-case';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service';
import { GetMessagesByConversationUseCase } from '../../application/use-cases/get-messages-by-conversation.use-case';
import { SenderType } from '../../domain/value-objects/sender-type.enum';



@Controller('messages')
export class MessagesController {
    constructor(
        private readonly createMessage: CreateMessageUseCase,
        private readonly prisma: PrismaService,
        private readonly getMessagesByConversation: GetMessagesByConversationUseCase,

    ) { }

    @Post()
    async create(
        @Body()
        body: {
            conversationId: string;
            content: string;
            senderType: SenderType;
        },
    ) {
        return this.createMessage.execute(body);
    }

    @Get()
    async findAll(
        @Query('conversationId') conversationId: string,
        @Query('limit') limit = 20,
        @Query('cursor') cursor?: string,
    ) {
        const messages = await this.prisma.message.findMany({
            where: { conversationId },
            orderBy: { createdAt: 'desc' },
            take: Number(limit),
            ...(cursor && {
                skip: 1,
                cursor: { id: cursor },
            }),
        });
        return messages.reverse();
    }

    @Get('conversation/:conversationId')
    async getByConversation(
        @Param('conversationId') conversationId: string,
    ) {
        return this.getMessagesByConversation.execute(conversationId);
    }
}