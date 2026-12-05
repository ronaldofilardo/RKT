-- Fase 2: AccessEvent (acessos/sessões/senhas) + TermsVersion & TermsAcceptance (termos versionados)

CREATE TABLE IF NOT EXISTS "access_events" (
  "id" TEXT NOT NULL,
  "user_id" TEXT,
  "identifier_hash" TEXT,
  "profile" TEXT,
  "ct_id" TEXT,
  "event" TEXT NOT NULL,
  "reason" TEXT,
  "method" TEXT,
  "ip_hash" TEXT,
  "user_agent" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "access_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "access_events_created_at_idx" ON "access_events"("created_at");
CREATE INDEX IF NOT EXISTS "access_events_user_id_created_at_idx" ON "access_events"("user_id", "created_at");
CREATE INDEX IF NOT EXISTS "access_events_event_created_at_idx" ON "access_events"("event", "created_at");
CREATE INDEX IF NOT EXISTS "access_events_ct_id_created_at_idx" ON "access_events"("ct_id", "created_at");
CREATE INDEX IF NOT EXISTS "access_events_profile_created_at_idx" ON "access_events"("profile", "created_at");

CREATE TABLE IF NOT EXISTS "terms_versions" (
  "id" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "version" TEXT NOT NULL,
  "content_hash" TEXT NOT NULL,
  "effective_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "archived_url" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "terms_versions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "terms_versions_kind_version_key" ON "terms_versions"("kind", "version");

CREATE TABLE IF NOT EXISTS "terms_acceptances" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "terms_version_id" TEXT NOT NULL,
  "content_hash" TEXT NOT NULL,
  "origin" TEXT NOT NULL,
  "ip_hash" TEXT,
  "user_agent" TEXT,
  "accepted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "terms_acceptances_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "terms_acceptances_user_id_accepted_at_idx" ON "terms_acceptances"("user_id", "accepted_at");
CREATE INDEX IF NOT EXISTS "terms_acceptances_terms_version_id_accepted_at_idx" ON "terms_acceptances"("terms_version_id", "accepted_at");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'terms_acceptances_terms_version_id_fkey'
  ) THEN
    ALTER TABLE "terms_acceptances"
      ADD CONSTRAINT "terms_acceptances_terms_version_id_fkey"
      FOREIGN KEY ("terms_version_id") REFERENCES "terms_versions"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END
$$;
