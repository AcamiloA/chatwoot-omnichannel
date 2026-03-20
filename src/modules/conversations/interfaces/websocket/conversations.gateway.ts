import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    OnGatewayConnection,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: { origin: '*' },
})
export class ConversationsGateway implements OnGatewayConnection {
    @WebSocketServer()
    server: Server;

    handleConnection(client: Socket) {
        const { conversationId } = client.handshake.query;
        console.log('JOIN ROOM:', `conversation_${conversationId}`);
        if (conversationId) {
            client.join(`conversation_${conversationId}`);
        }
    }

    @SubscribeMessage('join_conversation')
    handleJoin(
        @MessageBody() data: { conversationId: string },
        @ConnectedSocket() client: Socket,
    ) {
        client.join(`conversation_${data.conversationId}`);
    }

    emitConversationCreated(payload: any) {
        if (!this.server) return;

        this.server
            .to(`conversation_${payload.id}`)
            .emit('conversation_created', payload);
    }

    emitMessageCreated(payload: any) {
        if (!this.server) return;

        this.server
            .to(`conversation_${payload.conversationId}`)
            .emit('message_created', payload);
    }
}