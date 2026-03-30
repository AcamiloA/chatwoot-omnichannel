import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from 'src/shared/infrastructure/database/prisma/prisma.service';

@WebSocketGateway({
    cors: { origin: '*' },
})
export class MessagesGateway {
    @WebSocketServer()
    server: Server;

    constructor(private readonly prisma: PrismaService) { }

    @SubscribeMessage('conversation.join')
    async handleJoin(
        @MessageBody() data: { conversationId: string },
        @ConnectedSocket() client: Socket,
    ) {
        const accountId = client.handshake.auth?.accountId;

        if (!accountId) return;

        const conversation = await this.prisma.conversation.findUnique({
            where: { id: data.conversationId },
            select: { accountId: true },
        });

        if (!conversation) return;

        if (conversation.accountId !== accountId) {
            return; // acceso denegado
        }

        client.join(`conversation:${data.conversationId}`);
    }

    @SubscribeMessage('conversation.leave')
    handleLeave(
        @MessageBody() data: { conversationId: string },
        @ConnectedSocket() client: Socket,
    ) {
        client.leave(`conversation:${data.conversationId}`);
    }

    emitMessageCreated(payload: {
        id: string;
        conversationId: string;
        content: string;
        senderType: string;
        createdAt: Date;
    }) {
        this.server
            .to(`conversation:${payload.conversationId}`)
            .emit('message.created', payload);
    }
}