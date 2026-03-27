-- CreateTable
CREATE TABLE "ConversationQueue" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConversationQueue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ConversationQueue_conversationId_key" ON "ConversationQueue"("conversationId");

-- AddForeignKey
ALTER TABLE "ConversationQueue" ADD CONSTRAINT "ConversationQueue_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
