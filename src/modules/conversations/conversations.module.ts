import { Module, OnModuleInit } from '@nestjs/common';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module';
import { EventBusModule } from '../../shared/domain/events/event-bus.module';
import { ConversationsGateway } from './interfaces/websocket/conversations.gateway';
import { ConversationCreatedHandler } from './application/event-handlers/conversation-created.handler';
import { EventBus } from '../../shared/domain/events/event-bus';
import { ConversationCreatedEvent } from './domain/events/conversation-created.event';
import { CreateConversationUseCase } from './application/use-cases/create-conversation.use-case';
import { PrismaConversationRepository } from './infrastructure/repositories/prisma-conversation.repository';
import { ConversationsController } from './interfaces/http/conversations.controller';
import { ConversationRepository } from './domain/repositories/conversation.repository';

@Module({
    imports: [PrismaModule, EventBusModule],
    controllers: [ConversationsController],
    providers: [
        ConversationsGateway,
        ConversationCreatedHandler,
        CreateConversationUseCase,
        {
            provide: ConversationRepository,
            useClass: PrismaConversationRepository,
        },
    ],
    exports: [
        ConversationsGateway,
        ConversationRepository
    ],
})
export class ConversationsModule implements OnModuleInit {
    constructor(
        private readonly eventBus: EventBus,
        private readonly handler: ConversationCreatedHandler,
    ) { }

    onModuleInit() {
        this.eventBus.subscribe(ConversationCreatedEvent.name, this.handler);
    }
}