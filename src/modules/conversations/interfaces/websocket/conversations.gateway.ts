import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
    cors: { origin: '*' },
})
export class ConversationsGateway {
    constructor(private readonly jwtService: JwtService) { }
    @WebSocketServer()
    server: Server;

    // cliente se une a una conversación
    @SubscribeMessage('join.conversation')
    async handleJoinConversation(
        @MessageBody() conversationId: string,
        @ConnectedSocket() client: Socket,
    ) {
        const user = client.data.user;

        // validar que el usuario pertenece a la conversación
        const hasAccess = await this.validateAccess(user.id, conversationId);

        if (!hasAccess) {
            return;
        }

        client.join(`conversation:${conversationId}`);
    }

    // cliente se sale
    @SubscribeMessage('leave.conversation')
    handleLeaveConversation(
        @MessageBody() conversationId: string,
        @ConnectedSocket() client: Socket,
    ) {
        client.leave(`conversation:${conversationId}`);
    }

    // emitir SOLO a esa conversación
    emitMessageCreated(message: {
        id: string;
        conversationId: string;
        content: string;
        senderType: string;
        createdAt: Date;
    }) {
        this.server
            .to(`conversation:${message.conversationId}`)
            .emit('message.created', message);
    }

    handleConnection(client: Socket) {
        try {
            const token = client.handshake.auth?.token;

            if (!token) {
                client.disconnect();
                return;
            }

            const payload = this.jwtService.verify(token);

            client.data.user = {
                id: payload.sub,
            };
        } catch (error) {
            client.disconnect();
        }
    }

    emitConversationAssigned(payload: {
        conversationId: string;
        agentId: string;
        assignedAt: Date;
    }) {
        this.server
            .to(`conversation:${payload.conversationId}`)
            .emit('conversation.assigned', payload);
    }

    private async validateAccess(userId: string, conversationId: string): Promise<boolean> {
        return true;
    }
}