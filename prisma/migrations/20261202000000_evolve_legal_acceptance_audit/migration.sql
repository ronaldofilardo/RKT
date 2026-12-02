-- AlterTable: adiciona hash de IP, snapshot do representante legal (A.1) e versionamento histórico imutável
ALTER TABLE "legal_acceptances"
  ADD COLUMN IF NOT EXISTS "ip_hash" TEXT,
  ADD COLUMN IF NOT EXISTS "legal_rep_name" TEXT,
  ADD COLUMN IF NOT EXISTS "legal_rep_cpf" TEXT;

-- DropIndex: substitui chave única (user_id, document_key) por (user_id, document_key, document_version)
DROP INDEX IF EXISTS "legal_acceptances_user_id_document_key_key";
DROP INDEX IF EXISTS "legal_acceptances_user_id_idx";

-- CreateIndex
CREATE UNIQUE INDEX "legal_acceptances_user_id_document_key_document_version_key"
  ON "legal_acceptances"("user_id", "document_key", "document_version");

CREATE INDEX "legal_acceptances_user_id_document_key_idx"
  ON "legal_acceptances"("user_id", "document_key");
