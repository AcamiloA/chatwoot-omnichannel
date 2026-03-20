export interface DomainEvent { }

export interface EventHandler {
    handle(event: DomainEvent): Promise<void>;
}

export class EventBus {
    private handlers: Map<string, EventHandler[]> = new Map();

    subscribe(eventName: string, handler: EventHandler) {
        const existing = this.handlers.get(eventName) || [];
        existing.push(handler);
        this.handlers.set(eventName, existing);
    }

    async publish(event: DomainEvent) {
        const eventName = event.constructor.name;
        const handlers = this.handlers.get(eventName) || [];

        for (const handler of handlers) {
            await handler.handle(event);
        }
    }
}