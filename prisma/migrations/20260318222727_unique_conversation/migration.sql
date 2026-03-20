/*
  Warnings:

  - A unique constraint covering the columns `[accountId,inboxId,contactId,status]` on the table `Conversation` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Conversation_accountId_inboxId_contactId_status_key" ON "Conversation"("accountId", "inboxId", "contactId", "status");
