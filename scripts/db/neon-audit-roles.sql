-- Defesa em profundidade no PostgreSQL / Neon (Fase 1 + Fase 7)
-- Execute no SQL Editor do Neon (conectado como neondb_owner) substituindo os placeholders.
-- NUNCA faça commit de senhas reais neste arquivo (STE-DEV R-43).

-- 1) Role de runtime da aplicação (substituir <SENHA_RKT_APP> na execução)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'rkt_app') THEN
    CREATE ROLE rkt_app WITH LOGIN PASSWORD '<SENHA_RKT_APP>';
  END IF;
END
$$;

GRANT CONNECT ON DATABASE neondb TO rkt_app;
GRANT USAGE ON SCHEMA public TO rkt_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO rkt_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO rkt_app;
ALTER DEFAULT PRIVILEGES FOR ROLE neondb_owner IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO rkt_app;
ALTER DEFAULT PRIVILEGES FOR ROLE neondb_owner IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO rkt_app;

-- Bloqueia UPDATE/DELETE em audit_logs na camada de permissão (segunda camada além do trigger)
REVOKE UPDATE, DELETE ON TABLE "audit_logs" FROM rkt_app;

-- 2) Role dedicada de expurgo/retenção de 5 anos (Fase 7)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'rkt_purge') THEN
    CREATE ROLE rkt_purge WITH LOGIN PASSWORD '<SENHA_RKT_PURGE>';
  END IF;
END
$$;

GRANT CONNECT ON DATABASE neondb TO rkt_purge;
GRANT USAGE ON SCHEMA public TO rkt_purge;
GRANT SELECT, DELETE ON TABLE "audit_logs" TO rkt_purge;
