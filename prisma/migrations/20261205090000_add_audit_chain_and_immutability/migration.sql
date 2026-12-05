-- Fase 1: Migração aditiva para trilha encadeada (hash chain) e imutabilidade de audit_logs
ALTER TABLE "audit_logs"
  ADD COLUMN IF NOT EXISTS "actor_profile" TEXT,
  ADD COLUMN IF NOT EXISTS "actor_ct_id" TEXT,
  ADD COLUMN IF NOT EXISTS "request_id" TEXT,
  ADD COLUMN IF NOT EXISTS "user_agent" TEXT,
  ADD COLUMN IF NOT EXISTS "chain_seq" INTEGER,
  ADD COLUMN IF NOT EXISTS "prev_hash" TEXT,
  ADD COLUMN IF NOT EXISTS "hash" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "audit_logs_chain_seq_key"
  ON "audit_logs"("chain_seq");

CREATE INDEX IF NOT EXISTS "audit_logs_resourceType_resourceId_createdAt_idx"
  ON "audit_logs"("resourceType", "resourceId", "createdAt");

CREATE INDEX IF NOT EXISTS "audit_logs_action_createdAt_idx"
  ON "audit_logs"("action", "createdAt");

CREATE OR REPLACE FUNCTION audit_logs_immutable()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    RAISE EXCEPTION 'audit_logs é append-only: UPDATE é proibido';
  END IF;
  IF TG_OP = 'DELETE' AND session_user <> 'rkt_purge' THEN
    RAISE EXCEPTION 'audit_logs é append-only: DELETE permitido apenas para rkt_purge';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS enforce_audit_immutability ON "audit_logs";
CREATE TRIGGER enforce_audit_immutability
BEFORE UPDATE OR DELETE ON "audit_logs"
FOR EACH ROW EXECUTE FUNCTION audit_logs_immutable();
