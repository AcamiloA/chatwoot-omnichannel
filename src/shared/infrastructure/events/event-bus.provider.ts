import { EventBus } from '../../domain/events/event-bus';

export const EventBusProvider = {
    provide: EventBus,
    useValue: new EventBus(),
};