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
import { MessageRepository } from './domain/repositories/message.repository';
import { SendMessageUseCase } from './application/use-cases/send-message.use-case';
import { ConversationRepository } from '../conversations/domain/repositories/conversation.repository';
import { PrismaConversationRepository } from '../conversations/infrastructure/repositories/prisma-conversation.repository';
import { GetMessagesByConversationUseCase } from './application/use-cases/get-messages-by-conversation.use-case';

@Module({
    imports: [PrismaModule, EventBusModule, ConversationsModule],
    controllers: [MessagesController],
    providers: [
        PrismaMessageRepository,
        CreateMessageUseCase,
        GetMessagesByConversationUseCase,
        MessageCreatedHandler,
        SendMessageUseCase,
        {
            provide: MessageRepository,
            useClass: PrismaMessageRepository,
        },
        {
            provide: ConversationRepository,
            useClass: PrismaConversationRepository,
        }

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