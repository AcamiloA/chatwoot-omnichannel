import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PrismaService } from './shared/infrastructure/database/prisma/prisma.service';
import { CreateConversationUseCase } from './modules/conversations/application/use-cases/create-conversation.use-case';
import { ConversationStatus } from './modules/conversations/domain/value-objects/conversation-status.enum';


async function run() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const prisma = app.get(PrismaService);
    const createConversation = app.get(CreateConversationUseCase);

    // Account
    await prisma.account.upsert({
        where: { id: 'test-account' },
        update: {},
        create: {
            id: 'test-account',
            name: 'Test Account',
        },
    });

    // Inbox
    await prisma.inbox.upsert({
        where: { id: 'test-inbox' },
        update: {},
        create: {
            id: 'test-inbox',
            name: 'Test Inbox',
            accountId: 'test-account',
        },
    });

    // Contact
    await prisma.contact.upsert({
        where: { id: 'test-contact' },
        update: {},
        create: {
            id: 'test-contact',
            name: 'Test Contact',
            accountId: 'test-account',
        },
    });



    // 4. Conversation
    await prisma.conversation.deleteMany({
        where: {
            accountId: 'test-account',
            inboxId: 'test-inbox',
            contactId: 'test-contact',
        },
    });

    const conversation = await createConversation.execute({
        accountId: 'test-account',
        inboxId: 'test-inbox',
        contactId: 'test-contact',
        status: ConversationStatus.OPEN,
    });

    console.log(conversation);

    await app.close();
}

run();