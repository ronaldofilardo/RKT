-- Fase 3: Autoria e motivo de anulação de ponto (PointLog) e autoria de exclusão de comentário (MatchComment)
ALTER TABLE "PointLog"
  ADD COLUMN IF NOT EXISTS "voided_by_user_id" TEXT,
  ADD COLUMN IF NOT EXISTS "void_reason" TEXT;

ALTER TABLE "match_comments"
  ADD COLUMN IF NOT EXISTS "deleted_by_user_id" TEXT;
