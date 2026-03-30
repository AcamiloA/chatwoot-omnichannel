import { Injectable } from '@nestjs/common';
import { ConversationQueueRepository } from '../../domain/repositories/conversation-queue.repository';

@Injectable()
export class QueueEscalationService {
    constructor(
        private readonly queueRepository: ConversationQueueRepository,
    ) { }

    async execute(): Promise<void> {
        const stale = await this.queueRepository.findStale(5); // 5 minutos

        for (const item of stale) {
            await this.queueRepository.increasePriority(item.conversationId);
        }
    }
}