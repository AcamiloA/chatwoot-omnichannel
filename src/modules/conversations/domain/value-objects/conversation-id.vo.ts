export class ConversationId {
    private constructor(private readonly value: string) { }

    static create(value: string): ConversationId {
        if (!value || value.trim().length === 0) {
            throw new Error('ConversationId inválido');
        }

        return new ConversationId(value);
    }

    getValue(): string {
        return this.value;
    }
}