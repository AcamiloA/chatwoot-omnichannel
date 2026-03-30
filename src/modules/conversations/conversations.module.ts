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
import { JwtModule } from '@nestjs/jwt';
import { ConversationParticipantRepository } from './domain/repositories/conversation-participant.repository';
import { PrismaConversationParticipantRepository } from './infrastructure/repositories/prisma-conversation-participant.repository';
import { AgentRepository } from './domain/repositories/agent.repository';
import { PrismaAgentRepository } from './infrastructure/repositories/prisma-agent.repository';
import { AssignmentsModule } from '../assignments/assignments.module';
import { ConversationAssignedHandler } from './application/event-handlers/conversation-assigned.handler';
import { ConversationAssignedEvent } from './domain/events/conversation-assigned.event';
import { ReassignConversationUseCase } from './application/use-cases/reassign-conversation.use-case';
import { ConversationQueueRepository } from './domain/repositories/conversation-queue.repository';
import { PrismaConversationQueueRepository } from './infrastructure/repositories/prisma-conversation-queue.repository';
import { TakeConversationUseCase } from './application/use-cases/take-conversation.use-case';
import { QueueEscalationService } from './application/services/queue-escalation.service';
import { QueueEscalationScheduler } from './infrastructure/schedulers/queue-escalation.scheduler';
import { QueueAgingService } from './application/services/queue-aging.service';
import { QueueAgingScheduler } from './infrastructure/schedulers/queue-aging.scheduler';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
    imports: [
        PrismaModule,
        EventBusModule,
        AssignmentsModule,
        JwtModule.register({
            secret: 'secret',
        }),
        ScheduleModule.forRoot(),
    ],
    controllers: [ConversationsController],
    providers: [
        ConversationsGateway,
        ConversationCreatedHandler,
        ConversationAssignedHandler,
        ReassignConversationUseCase,
        CreateConversationUseCase,
        TakeConversationUseCase,
        QueueEscalationService,
        QueueEscalationScheduler,
        QueueAgingService,
        QueueAgingScheduler,
        {
            provide: ConversationRepository,
            useClass: PrismaConversationRepository,
        },
        {
            provide: ConversationParticipantRepository,
            useClass: PrismaConversationParticipantRepository,
        },
        {
            provide: AgentRepository,
            useClass: PrismaAgentRepository,
        },
        {
            provide: ConversationQueueRepository,
            useClass: PrismaConversationQueueRepository,
        },
    ],
    exports: [
        ConversationsGateway,
        ConversationRepository,
        ConversationParticipantRepository,
        ConversationQueueRepository,
        AgentRepository,
    ],
})
export class ConversationsModule implements OnModuleInit {
    constructor(
        private readonly eventBus: EventBus,
        private readonly handler: ConversationCreatedHandler,
        private readonly assignedHandler: ConversationAssignedHandler
    ) { }

    onModuleInit() {
        this.eventBus.subscribe(ConversationCreatedEvent.name, this.handler);
        this.eventBus.subscribe(ConversationAssignedEvent.name, this.assignedHandler,);
    }
}