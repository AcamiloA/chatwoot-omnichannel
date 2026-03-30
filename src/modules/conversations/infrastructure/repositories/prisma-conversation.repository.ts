import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service';
import { ConversationRepository } from '../../domain/repositories/conversation.repository';
import { Conversation } from '../../domain/entities/conversation.entity';
import { CreateConversationDto } from '../../domain/dto/create-conversation.dto';
import { ConversationStatus } from '../../domain/value-objects/conversation-status.enum';

@Injectable()
export class PrismaConversationRepository implements ConversationRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(data: CreateConversationDto): Promise<Conversation> {
        const result = await this.prisma.conversation.create({
            data: {
                accountId: data.accountId,
                inboxId: data.inboxId,
                contactId: data.contactId,
                status: data.status,
            },
        });

        return this.toDomain(result);
    }

    async findById(id: string): Promise<Conversation | null> {
        const data = await this.prisma.conversation.findUnique({
            where: { id },
        });

        if (!data) return null;

        return this.toDomain(data);
    }

    async findOpen(
        accountId: string,
        inboxId: string,
        contactId: string,
    ): Promise<Conversation | null> {
        const result = await this.prisma.conversation.findFirst({
            where: {
                accountId,
                inboxId,
                contactId,
                status: ConversationStatus.OPEN,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return result ? this.toDomain(result) : null;
    }

    async findActiveByContact(
        accountId: string,
        inboxId: string,
        contactId: string,
        status: ConversationStatus,
    ): Promise<Conversation | null> {
        const result = await this.prisma.conversation.findFirst({
            where: {
                accountId,
                inboxId,
                contactId,
                status,
            },
        });

        return result ? this.toDomain(result) : null;
    }

    async findNextUnassigned(accountId: string) {
        const data = await this.prisma.conversation.findFirst({
            where: {
                accountId,
                status: 'OPEN',
                assignment: null,
            },
            orderBy: [
                { createdAt: 'asc' },
            ],
        });

        if (!data) return null;

        return this.toDomain(data);
    }

    async updateLastActivity(conversationId: string): Promise<void> {
        await this.prisma.conversation.update({
            where: { id: conversationId },
            data: { updatedAt: new Date() },
        });
    }

    async hasAssignment(conversationId: string): Promise<boolean> {
        const result = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
            select: { assignment: true },
        });

        return !!result?.assignment;
    }

    async enqueue(conversationId: string): Promise<void> {
        await this.prisma.conversationQueue.upsert({
            where: { conversationId },
            update: {},
            create: {
                conversationId,
                priority: 0,
            },
        });
    }

    private toDomain(data: any): Conversation {
        return {
            id: data.id,
            accountId: data.accountId,
            inboxId: data.inboxId,
            contactId: data.contactId,
            priority: data.priority,
            status: data.status as ConversationStatus,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
        };
    }
}