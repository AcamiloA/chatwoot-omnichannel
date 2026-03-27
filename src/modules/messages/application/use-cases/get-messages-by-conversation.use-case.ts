import { Injectable } from '@nestjs/common';
import { MessageRepository } from '../../domain/repositories/message.repository';
import { Message } from '../../domain/entities/message.entity';

@Injectable()
export class GetMessagesByConversationUseCase {
    constructor(private readonly messageRepository: MessageRepository) { }

    async execute(conversationId: string): Promise<Message[]> {
        return this.messageRepository.findByConversationId(conversationId);
    }
}