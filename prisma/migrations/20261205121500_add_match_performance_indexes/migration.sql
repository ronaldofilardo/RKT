-- Onda 1 (Performance Gestor): índices compostos e por jogador na tabela Match
CREATE INDEX IF NOT EXISTS "Match_ctId_deletedAt_createdAt_idx" ON "Match"("ctId", "deletedAt", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Match_player1Id_createdAt_idx" ON "Match"("player1Id", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Match_player2Id_createdAt_idx" ON "Match"("player2Id", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Match_player1PartnerId_idx" ON "Match"("player1PartnerId");
CREATE INDEX IF NOT EXISTS "Match_player2PartnerId_idx" ON "Match"("player2PartnerId");
