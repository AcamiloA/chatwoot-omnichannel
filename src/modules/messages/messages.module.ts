import { Module, OnModuleInit } from '@nestjs/common';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module';
import { PrismaMessageRepository } from './infrastructure/repositories/prisma-message.repository';
import { CreateMessageUseCase } from './application/use-cases/create-message.use-case';
import { MessageCreatedHandler } from './application/event-handlers/message-created.handler';
import { MessagesController } from './interfaces/http/messages.controller';
import { ConversationsModule } from '../conversations/conversations.module';
import { EventBus } from '../../shared/domain/events/event-bus';
import { EventBusModule } from '../../shared/domain/events/event-bus.module';
import { MessageCreatedEvent } from './domain/events/message-created.event';

@Module({
    imports: [PrismaModule, EventBusModule, ConversationsModule],
    controllers: [MessagesController],
    providers: [
        PrismaMessageRepository,
        CreateMessageUseCase,
        MessageCreatedHandler,
    ],
})
export class MessagesModule implements OnModuleInit {
    constructor(
        private readonly eventBus: EventBus,
        private readonly handler: MessageCreatedHandler,
    ) { }

    onModuleInit() {
        this.eventBus.subscribe(MessageCreatedEvent.name, this.handler);
    }
}