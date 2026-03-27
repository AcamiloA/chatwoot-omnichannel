import { Injectable } from '@nestjs/common';
import { EventHandler } from 'src/shared/domain/events/event-bus';
import { ConversationAssignedEvent } from '../../domain/events/conversation-assigned.event';
import { ConversationsGateway } from '../../interfaces/websocket/conversations.gateway';

@Injectable()
export class ConversationAssignedHandler implements EventHandler {
  constructor(private readonly gateway: ConversationsGateway) {}

  async handle(event: ConversationAssignedEvent): Promise<void> {
    this.gateway.emitConversationAssigned(event.payload);
  }
}