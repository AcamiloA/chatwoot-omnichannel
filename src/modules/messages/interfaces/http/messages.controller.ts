import { Body, Controller, Post, Query, Get } from '@nestjs/common';
import { CreateMessageUseCase } from '../../application/use-cases/create-message.use-case';

@Controller('messages')
export class MessagesController {
    constructor(
        private readonly createMessage: CreateMessageUseCase,
    ) { }

    @Post()
    async create(
        @Body()
        body: {
            conversationId: string;
            content: string;
            senderType: string;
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
        return this.prisma.message.findMany({
            where: { conversationId },
            orderBy: { createdAt: 'desc' },
            take: Number(limit),
            ...(cursor && {
                skip: 1,
                cursor: { id: cursor },
            }),
        });
    }
}