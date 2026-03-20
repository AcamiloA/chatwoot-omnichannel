-- DropIndex
DROP INDEX "Conversation_accountId_inboxId_contactId_status_key";

-- CreateIndex
CREATE INDEX "Conversation_accountId_inboxId_contactId_idx" ON "Conversation"("accountId", "inboxId", "contactId");
