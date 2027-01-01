# RLS Fase 2 — Core de Menores (Rascunho SQL — NÃO EXECUTAR AUTOMATICAMENTE)

> **Localização intencional:** Este arquivo fica em `docs/rls/` (fora de `prisma/migrations/`) para não interferir com `prisma migrate deploy` ou `prisma migrate status` até que **100%** dos chamadores das 4 tabelas sejam migrados para `withMinorTenantTx`.

## Tabelas Alvo
1. `guardian_links`
2. `consent_records`
3. `consent_events`
4. `guardian_invites`

## Variáveis de Sessão (Transaction-Local / PgBouncer Safe)
Injetadas por `executeTenantTransaction` (`src/lib/db/execute-tenant-transaction.ts`) via `SELECT set_config(..., true)`:
- `app.current_user_id`
- `app.current_ct_id`
- `app.current_area`
- `app.is_platform` (`'true'` | `'false'`)

## SQL Proposto (aplicar somente após checklist de cobertura 100%)

```sql
-- 1. guardian_links
ALTER TABLE "guardian_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "guardian_links" FORCE ROW LEVEL SECURITY;
CREATE POLICY "guardian_links_tenant_restrict" ON "guardian_links"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.is_platform', true) = 'true'
    OR "guardianUserId" = NULLIF(current_setting('app.current_user_id', true), '')
    OR EXISTS (
      SELECT 1 FROM "player_cts" pct
      WHERE pct."playerId" = "guardian_links"."playerId"
        AND pct."ctId" = NULLIF(current_setting('app.current_ct_id', true), '')
        AND pct."status" = 'ACTIVE'
    )
  );

-- 2. consent_records
ALTER TABLE "consent_records" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "consent_records" FORCE ROW LEVEL SECURITY;
CREATE POLICY "consent_records_tenant_restrict" ON "consent_records"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.is_platform', true) = 'true'
    OR "guardianUserId" = NULLIF(current_setting('app.current_user_id', true), '')
    OR EXISTS (
      SELECT 1 FROM "player_cts" pct
      WHERE pct."playerId" = "consent_records"."playerId"
        AND pct."ctId" = NULLIF(current_setting('app.current_ct_id', true), '')
        AND pct."status" = 'ACTIVE'
    )
  );

-- 3. consent_events
ALTER TABLE "consent_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "consent_events" FORCE ROW LEVEL SECURITY;
CREATE POLICY "consent_events_tenant_restrict" ON "consent_events"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.is_platform', true) = 'true'
    OR "guardianUserId" = NULLIF(current_setting('app.current_user_id', true), '')
    OR EXISTS (
      SELECT 1 FROM "player_cts" pct
      WHERE pct."playerId" = "consent_events"."playerId"
        AND pct."ctId" = NULLIF(current_setting('app.current_ct_id', true), '')
        AND pct."status" = 'ACTIVE'
    )
  );

-- 4. guardian_invites
ALTER TABLE "guardian_invites" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "guardian_invites" FORCE ROW LEVEL SECURITY;
CREATE POLICY "guardian_invites_tenant_restrict" ON "guardian_invites"
  AS RESTRICTIVE FOR ALL
  USING (
    current_setting('app.is_platform', true) = 'true'
    OR "createdByUserId" = NULLIF(current_setting('app.current_user_id', true), '')
    OR "guardianUserId" = NULLIF(current_setting('app.current_user_id', true), '')
    OR "ctId" = NULLIF(current_setting('app.current_ct_id', true), '')
  );
```

## Checklist de Cobertura Antes de Ativar
- [x] `src/lib/db/execute-tenant-transaction.ts` criado e testado
- [x] `src/lib/db/actor-tenant-context.ts` criado e testado
- [x] `src/lib/db/minor-tenant-dal.ts` criado e testado
- [x] `src/app/api/guardians/me/dependents/dependents-read.logic.ts` migrado
- [x] `src/app/api/gestor/athletes/[id]/guardian-invite/guardian-invite-reissue.logic.ts` migrado
- [x] 19 arquivos de produção já utilizam `withMinorTenantTx` (além de `src/lib/db/minor-tenant-dal.ts`): `coach/requests/[id]/coach-request-decision.logic.ts`, `consents/route.ts`, `consents/[id]/route.ts`, `gestor/athletes/[id]/guardian-invite/guardian-invite-reissue.logic.ts`, `gestor/autorizacoes/route.ts`, `gestor/requests/[id]/route.ts`, `guardians/consent/route.ts`, `guardians/link/route.ts`, `guardians/link/[id]/route.ts`, `guardians/link/[id]/confirm/route.ts`, `guardians/me/club-requests/club-request-decision.logic.ts`, `guardians/me/dependents/dependents-read.logic.ts`, `guardians/me/dependents/emancipation.logic.ts`, `guardians/me/dependents/[id]/access-logs/route.ts`, `guardians/me/dependents/[id]/dependent-update.logic.ts`, `guardians/me/dependents/[id]/indications/route.ts`, `guardians/me/dependents/[id]/provision-account/route.ts`, `guardians/me/matches/matches-read.logic.ts` e `minors/me/guardian-invite/route.ts`
- [ ] Auditar e migrar 100% dos demais chamadores residuais de `guardianLink`, `consentRecord`, `consentEvent` e `guardianInvite` antes de aplicar o SQL
- [x] Teste de integração CI com role PostgreSQL **non-owner** verde (`rkt_app_user`, ativo em `.github/workflows/quality.yml:52-66`)
