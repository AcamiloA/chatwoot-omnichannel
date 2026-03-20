import { Module } from '@nestjs/common';
import { EventBus } from '../../domain/events/event-bus';

@Module({
    providers: [
        {
            provide: EventBus,
            useValue: new EventBus(),
        },
    ],
    exports: [EventBus],
})
export class EventBusModule { }