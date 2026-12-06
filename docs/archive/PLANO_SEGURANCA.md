# Plano de Implementação — Correção de Segurança (Checklist dos 15 Testes)

> **Status:** Concluído (2026-12-02, commit `c1f7fbf8`; auditado e arquivado em 2026-12-06 — 0 resíduos).

Prioridade: P0 (bloqueador) > P1 (alta) > P2 (média) > P3 (baixa)

---

## Fase 1 — P0: Fechar brechas críticas de autenticação e autorização

### 1.1 Aplicar RLS nas 3 rotas API sem proteção
**Rotas afetadas:** `/api/auth/login`, `/api/auth/logout`, `/api/matches/tournament-suggestions`  
**Arquivo:** `src/lib/auth.ts` (`withRLSHandler`), `src/app/api/matches/tournament-suggestions/route.ts`  
**Ação:** Envolver handlers com `withRLSHandler` / `withPermissionHandler` conforme perfil.  
**Critério de aceite:** Nenhuma rota API de leitura/gravação escapa do contexto RLS.

### 1.2 Eliminar fallback de segredo JWT em testes
**Arquivo:** `src/test-helpers/auth-token.ts` (linha ~8: `process.env.JWT_SECRET || 'test-secret'`)  
**Ação:** Exigir `JWT_SECRET` obrigatório em `.env.test`; falhar o setup de teste se ausente.  
**Critério de aceite:** `pnpm test:setup` falha quando `JWT_SECRET` não definido no ambiente de teste.

### 1.3 Rate limit global em endpoints sensíveis
**Arquivos:** `src/app/api/auth/login/route.ts`, `src/app/api/auth/signup*/route.ts`, `src/app/api/auth/forgot/route.ts`  
**Ação:** Aplicar `RateLimitError` / `checkRateLimit` (modelo já existente em `src/app/api/auth/signup-gestor-logic.ts`) a login, signup e reset de senha.  
**Critério de aceite:** Login e signup retornam 429 após N tentativas falhas por IP.

---

## Fase 2 — P1: IDOR e permissividade de RLS

### 2.1 Verificação de ownership por recurso
**Arquivos:** `src/app/api/matches/[id]/route.ts`, `src/app/api/matches/[id]/point/[pointId]/route.ts`, `src/app/api/matches/[id]/comments/[commentId]/route.ts` (e similares)  
**Ação:** Antes de gravar/excluir um recurso, confirmar que o `userId` do contexto RLS é o proprietário ou tem permissão explícita (`score:match`, `manage:users`, etc.).  
**Critério de aceite:** Testes de IDOR: usuário A não consegue editar ponto/comentário da partida do usuário B (sem vínculo/permissão).

### 2.2 Revisar rotas com `withRLSFilter` ausente
**Ação:** Auditar as 25 rotas API; garantir que todas as de leitura/listagem apliquem filtro de tenant/ownership quando não ADMIN.  
**Critério de aceite:** Cobertura de RLS em 25/25 rotas.

### 2.3 Documentar exceção ADMIN no RLS
**Arquivo:** `docs/RULES.md` ou `docs/ESQUEMA_BANCO.md`  
**Ação:** Registrar formalmente que ADMIN ignora filtros RLS por decisão de arquitetura, com log de auditoria obrigatório em `AuditLog`.  
**Critério de aceite:** Acesso ADMIN a dados de terceiros gera entrada em `AuditLog`.

---

## Fase 3 — P2: Superfície exposta e middleware

### 3.1 Reduzir `PUBLIC_ROUTES` onde possível
**Arquivo:** `src/middleware.ts`  
**Ação:** Revisar rotas como `/api/spectate`, `/api/guardians/invites`, `/matches/locate`; adicionar autenticação condicional ou limitar payload retornado para não-autenticados.  
**Critério de aceite:** Endpoints públicos retornam apenas dados mínimos sem expor PII de menores.

### 3.2 Ampliar matcher do middleware
**Arquivo:** `src/middleware.ts` (`config.matcher`)  
**Ação:** Incluir rotas atualmente fora do matcher que aceitam gravação (ex: webhooks, rutas de convite não listadas).  
**Critério de aceite:** Nenhuma rota de escrita escapa do middleware.

### 3.3 CSRF enforcement em todas as rotas mutantes
**Arquivo:** `src/middleware-csrf.logic.ts`  
**Ação:** Verificar que `enforceOriginCheck` cobre POST/PUT/DELETE em rotas de estado de partida, anotação e comentários.  
**Critério de aceite:** Requisições mutantes de origem cruzada são rejeitadas.

---

## Fase 4 — P3: Supply chain, DDoS e observabilidade

### 4.1 Varredura de dependências no CI
**Arquivo:** `.github/workflows/quality.yml`  
**Ação:** Adicionar passo `npm audit` / `pnpm audit` (ou equivalente) e falhar build em vulnerabilidades críticas/altas.  
**Critério de aceite:** CI bloqueia merge se houver vulnerabilidade crítica nas dependências diretas.

### 4.2 Proteção contra DDoS de aplicação
**Ação:** Implementar limite de concorrência por IP/usuário em endpoints de alto custo (`/api/matches/[id]/point`, SSE `/api/matches/[id]/events`).  
**Critério de aceite:** Endpoint retorna 429 quando excede limiar de requisições por janela de tempo.

### 4.3 Logs de auditoria para eventos sensíveis
**Arquivo:** `prisma/schema.prisma` (`model AuditLog` já existe)  
**Ação:** Garantir gravação automática em `AuditLog` para: login falho, mudança de papel, exclusão de partida, edição de placar, acesso de suporte a conta de terceiros.  
**Critério de aceite:** Todo evento sensível deixa rastro imutável com `actorUserId`, `action`, `resourceType`, `resourceId`, `ipHash`.

---

## Cronograma sugerido

| Semana | Foco | Entregável |
|--------|------|------------|
| 1 | Fase 1 (P0) | RLS em 3 rotas, JWT_SECRET obrigatório, rate limit login/signup |
| 2 | Fase 2 (P1) | Ownership checks, auditoria de 25 rotas, exceção ADMIN documentada |
| 3 | Fase 3 (P2) | Redução de rotas públicas, matcher ampliado, CSRF em escritas |
| 4 | Fase 4 (P3) | Dependency scanning no CI, limite de concorrência, logs de auditoria |

---

## Métricas de sucesso

- 100% das rotas API cobertas por RLS ou por permissão explícita
- Zero fallbacks de segredo hardcoded fora de `.env.test`
- Rate limit ativo em login, signup, reset de senha e pontos de escrita
- Nenhuma rota de escrita fora do matcher do middleware
- CI bloqueia dependências com vulnerabilidades críticas
- Eventos sensíveis registrados em `AuditLog`
