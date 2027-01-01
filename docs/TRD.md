# TRD — RKT (RKT App)

Documento de Requisitos Técnicos extraído da implementação real do repositório.

> **Revisão:** 2026-12-31 · **Commit:** `a7d58a3b` — métricas, rotas, segurança, cache compartilhado, `P2002`/ADR-0011, 74 migrations, RLS Fase 1/2 e responsividade mobile alinhados com o código real. Detalhes de schema em [ESQUEMA_BANCO.md](ESQUEMA_BANCO.md) e decisões arquiteturais em [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 1. Para Web

### Stack frontend
- **Framework:** Next.js 15 (App Router) com `typedRoutes: true`
- **Linguagem:** TypeScript strict (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)
- **UI:** React 18.3 + Tailwind CSS 3.4 + PostCSS/Autoprefixer
- **Design system:** dual-theme light/dark com tokens `--telemetry-*` em `src/app/css/tokens/*`, carregados por `src/app/globals.css` → `src/app/design-system.css`
- **Componentes (`.tsx` de produção em `src/components/`, fora de `__tests__/`):** `scoring/` (**137**), `report/` (**30**), `dashboard/` (**27**), `help/` (**22** `.tsx` / **26** `.ts+.tsx`), `ui/` (**17**), `athlete/` (**14**), `billing/` (**14**), `spectate/` (**6**), `tour/` (**4**), `legal/` (**3**), `coach/` (**2**), `account/` (**1**), `guardian/` (**1**), `onboarding/` (**1**), `telemetry/` (**1**)
- **Gerenciamento de estado:** React Context (`SessionContext`, `ThemeContext`) + hooks customizados (`useScoringHandlers`, `useSessionManager`, `useAssignedNotifications`, `useScheduledNotifications`, `useBillingStatus`, `useCheckoutPolling`)
- **Offline-first:** IndexedDB com fila de operações isolada por lock (`22b7d0e8`) e sincronização por `clientEventId` + `sequenceNumber` (idempotência). `src/lib/offlineDb.ts` usa a API raw do IndexedDB; o pacote `idb` e a lógica de fila/idempotência ficam em `src/hooks/offline-*` e `use-offline-sync.*`; `src/lib/offlineStorageSync.ts` usa `localStorage`.
- **Assets estáticos:** imagens da Academy convertidas para **WebP** (24 arquivos em `public/images/academy/`, zero `.png` legados) e lazy-loading de modais/abas secundárias (`b19c6fc9`, `0309dc47`, `e6a33ace`).
- **Validação Postel, UI & Mobile (`b921fc71`, `d72139be`, `3fb91676`, `a7d58a3b`):** Zod schemas em `src/schemas/` consumidos via `validatedRequest`, complementados por normalização tolerante em `src/lib/validators/postel.ts` e `birthdate-mask.ts` (feedback 0,1s); hierarquia visual com piso mínimo de 12px e grade 4/8pt (`nav-icons.tsx`); responsividade mobile em Responsável, Atleta e Gestor (`club-invoice-mobile-card.tsx`, `tabs.tsx`, `TrialCounterBar` disclosure em `src/components/billing/trial-counter-bar.tsx`).
- **Segurança frontend:** CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (`next.config.ts`)

- **Tempo real:** SSE (`text/event-stream`) via `src/lib/match-events.ts` (`GET /api/matches/[id]/events`); tipos declarados: `point_scored`, `state_changed`, `session_updated`, `comment_created`, `comment_updated`, `comment_deleted`, `arrangement_updated`
- **Componentes `help/`:** **22** `.tsx` (**26** `.ts+.tsx` de produção, incluindo sidebar, roadmap, busca Fuse.js, fluxograma interativo, primitivas MDX e `help-icons.tsx`).

### Rotas e páginas (App Router — 49 páginas `page.tsx`)
- `/login`, `/signup`, `/onboarding` — autenticação JWT e onboarding inicial
- `/dashboard` — hub principal (partidas finalizadas, ao vivo, pendentes)
- `/match/new` — criação de partida (com bloqueio `ClubAthleteBlockedView` para atleta vinculado na área `ATLETA`)
- `/match/[id]` — detalhe/pré-jogo (destino de partidas agendadas no futuro)
- `/match/[id]/scoring` — tela de anotação ao vivo (placar, timeline, Pique na Quadra, modais)
- `/match/[id]/report` — relatório/estatísticas da partida (incluindo Heatmap de Pique)
- `/matches/locate` — localizar partidas (público, em `PUBLIC_ROUTES` do middleware)
- `/atletas` — CRUD de atletas e rankings
- `/admin` — gestão de usuários, planos e papéis (somente ADMIN)
- Rotas auxiliares: `/historico`, `/partidasanotadas`, `/partidasaovivo`, `/dados-pessoais`, `/aguardandoanotador`, `/aguardando-responsavel`, `/atleta/clubes`, `/gestor`, `/suporte`, `/responsavel`, `/responsavel/aviso-ativacao/[token]`, `/responsavel/convite/[token]`, `/treinador/solicitacoes`, `/escolher-area`, `/painel`, `/relatorios`, `/partidas-publicas`, `/matches/acompanhar/[matchId]`, `/matches/convite/[token]`, `/privacidade`, `/termos`, `/termos/responsavel`, `/forgot`, `/trocar-senha`, `/help` (`/help/[perfil]`, `/help/[perfil]/[slug]`, `/help/faq`, `/help/glosario`)

### Roteamento semântico por área
Middleware reescreve URLs por perfil/área ativa: `ADMIN`, `SUPORTE`, `GESTOR`, `TREINADOR_CLUBE`, `TREINADOR_AVULSO`, `ATLETA`, `ANOTADOR`, `RESPONSAVEL` (`src/core/access/areas.ts`). A antiga área `ESPECTADOR` foi removida em `ec8e3068`; o acompanhamento ao vivo permanece via links compartilháveis `MatchShareLink`. Prefixos públicos mapeiam para rotas internas canônicas (`TREINADOR_CLUBE` usa `/clube/treinador` e `TREINADOR_AVULSO` usa `/treinador`). Redirecionamento 307 para acessos legados.

### Testes frontend
- Jest + React Testing Library (`jest.config.js` + `jest.components.config.js`)
- Playwright (E2E, `workers: 1`, `@axe-core/playwright`)
- Stryker mutation testing (`engine.ts`, `scoring-logic.ts`, `types.ts` ≥ 80% high)

---

## 2. Para Mobile

**Não existe aplicação mobile nativa.** O RKT é uma aplicação web responsiva (Next.js + Tailwind) acessível via navegador mobile. Não há React Native, Flutter, nem build PWA configurado no `next.config.ts`. Existem `public/sw.js` e `public/manifest.json` órfãos sem registro em `src/`. O suporte offline em quadra opera via IndexedDB no navegador.

---

## 3. Backend

### Runtime e API
- **Runtime:** Node.js 22 (Next.js server / API Routes)
- **Arquitetura:** Next.js App Router com **186 API Routes** em `src/app/api/**` (`route.ts`); rotas mortas `/api/audit`, `/api/anotador/*` e `/api/gestor/clubs` removidas.
- **Autenticação & Sessão Única:** JWT assinado com `jose` (claims `sub`, `role`, `ax`, `ct`, `ars` + `sv`, `mcp`, `pp`, `mk`, `cx`), lido de header `Authorization` ou cookies `rkt_access_token`/`access_token`; `bcryptjs` para hashes. Novo login invalida sessões anteriores em outros dispositivos (`sessionVersion` / `622878ff`). Rate limit atômico via `rate_limit_buckets` (`login` burst 30 req/5 min + falhas em `LoginAttempt`; `change-password` 5 req/5 min por usuário).
- **Middleware de rota:** `src/middleware.ts` — valida JWT, higieniza headers `x-user-*` forjados, injeta `x-user-id`/`x-user-role` reais, sanitiza credenciais em query string (`303`, CWE-598, `7b1d4137`), gate de `/admin` por área ativa `ADMIN` (`src/middleware-auth.logic.ts`), redireciona `/` → `/login`
- **RLS (Row Level Security) & Cobertura de Handlers:** contexto de segurança via `AsyncLocalStorage` (`src/lib/rls-context.ts`); helpers `runWithRLS` + `withRLSFilter`. Cobertura real em `route.ts`: **121 rotas** usam `withAccessHandler`, **2 rotas** usam `withRLSHandler` (`matches/[id]/sessions/[sessionId]/route.ts`, `players/[id]/route.ts`) e **1 rota** usa `withPermissionHandler` (`matches/route.ts` POST).
- **Matriz de capacidades & perfis:** `can(actor, action, resource)` + `PROFILE_MATRIX` em `src/core/access/`, consumida por `withAccessHandler`; camada legada `hasPermission`/`withPermissionHandler` em `src/lib/auth.ts`.

### Camadas de backend e Domínio de Cobrança
- **API Routes:** camada HTTP, validação Zod e `reportApiError` (`src/lib/api-response.logic.ts`) + tratamento unificado `P2002` / `ConflictError` (`src/lib/prisma-error.logic.ts`, mensagem anti-enumeração ADR-0011, `8cb0a80a`)
- **Services:** `matchService`, `playerService`, `annotationSessionService`, `adminService`, `ct-billing-guard.ts`, `athlete-club-billing.logic.ts`, `athlete-coach-billing.logic.ts`
- **Repository & Cache Compartilhado:** `matchRepository` (ADR-0004), `plans-repository.ts` / `plans-mapper.logic.ts` (catálogo dinâmico `Plan`) e camada de cache compartilhado (`src/lib/server-cache.logic.ts` com `unstable_cache` + `revalidateTag` para planos, clubes e 1ª página do pool público, `9d1db229`); `getFeedAggregation` colapsado para 1 query SQL parametrizada e `getTournamentSuggestions` isolado por CT/público/criador (`9d1db229`)
- **Core puro (sem I/O):** `src/core/scoring/` (**10 formatos** de jogo), `src/core/report/` (estatísticas e heatmap) e `src/core/billing/` (`billing-plans.ts`, `billing-target.logic.ts`, `quota-engine.logic.ts`, `delinquency-state.logic.ts`, `plan-target-rules.ts`, `exemption-policy.logic.ts` com `grantedPlanTier`, `combineMode` e `matchesUsedAtClose`)
- **Plano Família 18+ & Isenções Avançadas (`de1b79fa`, `e80fbfb1`, `774cb83e`):** suporte a beneficiários maiores de 18 anos (`GuardianGateStatus.FAMILY_ADULT`), módulo `/financeiro` global e aba no Responsável (`403 MINOR_NO_BILLING` para menores) e Link de Primeiro Acesso para dependentes
- **Regras de Domínio (`src/domain/`):** `delinquency-rules.ts` (régua D+0/D+5/D+30/D+60 + multa 10%), `billing-exempt-rules.ts` (efeito imediato na revogação), `ipca-adjustment-rules.ts`
- **Guards de Cobrança:** `assertCtWritable` (`403 READ_ONLY_MODE` em `ct-billing-guard.ts`), `checkMatchCreationQuota` (`402 TRIAL_EXPIRED`, delegando para `resolveUserBillingState`), `assertNotTrialOnDelete` (`403 TRIAL_DELETE_FORBIDDEN` bloqueando soft-delete durante degustação), `isMatchReadOnlyExpired` (`EXPIRED`, `PAST_DUE` e `INACTIVE`)

### Formatos de partida suportados (Strategy Pattern)
`BEST_OF_3`, `BEST_OF_3_NO_AD`, `BEST_OF_3_MATCH_TB`, `BEST_OF_5`, `BEST_OF_5_MATCH_TB`, `MATCH_TB_10`, `PRO_SET_8`, `SHORT_SET_2V2_NO_AD`, `SINGLE_SET`, `SINGLE_SET_NO_AD` — **10 formatos** (enum `MatchFormat`, `src/lib/match-config-formats.data.ts`, `src/core/scoring/format-rules.ts`)

### Endpoints principais
- Auth & Onboarding: `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/signup`, `POST /api/auth/refresh`, `POST /api/auth/area`, `GET /api/auth/me`, `POST /api/auth/onboarding/complete`
- Admin & Suporte: `GET,POST /api/admin/users`, `PATCH,DELETE /api/admin/users/[id]`, `GET,POST,PUT /api/admin/plans`, `PATCH /api/admin/users/[id]/billing-exempt`, `PATCH /api/admin/clubs/[id]/billing-exempt`, `POST /api/admin/subscriptions/[id]/reactivate`, `GET /api/admin/players/[id]/export`, `POST /api/gestor/club/close-account`, `GET,PATCH /api/suporte/encerramentos`, `PATCH /api/suporte/clubs/[id]/closure`, `POST /api/suporte/financeiro/subscriptions/[id]/notify-reajuste`
- Cobrança, Checkout & Asaas: `GET /api/billing/plans` (catálogo dinâmico), `POST /api/checkout/create-session` (validação de `target` e `dependentPlayerId` → `Subscription.playerId`), `GET /api/checkout/pix-status` (autenticado + checagem de posse), `GET /api/gestor/billing`, `POST /api/webhooks/asaas` (deduplicação concorrente `P2002`, `processedAt` pós-processamento, `PAYMENT_REFUNDED`, `PAYMENT_CHARGEBACK_REQUESTED`, `PAYMENT_DELETED`)
- Players & Vínculos ECA: `GET,POST /api/players`, `GET,PUT,PATCH,DELETE /api/players/[id]`, `GET /api/players/[id]/pre-link-summary`, `GET,PATCH /api/coach/requests`, `GET,POST /api/atletas/me/club-requests`, `GET,POST /api/guardians/me/dependents`, `PUT /api/guardians/me/club-requests/[linkId]`, `POST /api/gestor/athletes/[id]/guardian-invite`, `POST /api/guardians/me/upgrade`
- Matches, Pontos & Relatório: `GET,POST /api/matches`, `GET,PUT,DELETE /api/matches/[id]`, `GET /api/matches/suspended-sessions`, `GET /api/matches/tournament-suggestions`, `GET /api/matches/pool`, `POST /api/matches/[id]/point`, `DELETE,PATCH /api/matches/[id]/point/[pointId]`, `PATCH /api/matches/[id]/state`, `POST /api/matches/[id]/finish`, `GET /api/matches/[id]/events` (SSE), `GET /api/matches/[id]/point-logs-meta`, `GET /api/matches/[id]/report`, `POST,GET /api/matches/[id]/comments`, `GET,POST /api/matches/[id]/sessions`
- Espectador: `GET /api/spectate/[matchId]/feed`, `GET /api/spectate/invite/[token]`, `GET /api/spectate/mine`, `POST /api/spectate/redeem`
- Auditoria: `GET /api/admin/audit/events`, `GET /api/admin/audit/access`, `GET /api/admin/audit/terms`, `GET /api/admin/audit/terms/pending`

### Paginação
Cursor-based (`cursor`, `limit` default 20, máximo 100 via `extractPagination` em `src/lib/api-pagination.logic.ts`), envelope por entidade: `{ data: { players|matches|..., nextCursor: cuid|null } }`.

### Segurança backend
- Headers de segurança globais (CSP, X-Frame-Options, etc.) e build estrito (`ignoreBuildErrors: false`, `eslint.ignoreDuringBuilds: false`).
- CPF em hash HMAC-SHA256 (`CPF_HASH_PEPPER`) em `Player.cpfHash` (`src/core/athlete/cpf.ts`). Em `LoginAttempt`, tanto `login-ratelimit.logic.ts` quanto `forgot-ratelimit.logic.ts` já consultam e gravam via `ipHash` (colunas legadas nullable `ip` e `cpf` permanecem no schema por compatibilidade). CPF em texto pleno ocorre em `User.cpf`, `Player.cpf` (atleta sem conta), `TrainingCenter.legalRepCpf`, `GuardianInvite.preGuardianCpf` e `LegalAcceptance.legalRepCpf`.
- Consentimentos (`DATA`, `BROADCAST`, `POOL_VISIBILITY`, `STATS`) e monotutela (`GuardianLink`) para menores.

---

## 4. Banco de Dados

- **SGBD:** PostgreSQL 16
- **ORM:** Prisma 5.17 (`prisma/schema.prisma`: **40 models + 29 enums**)
- **Migrations:** **74 migrations** (de `20260601000000_init` até `20261231003000_optimize_indexes_and_trgm`, incluindo extensão `pg_trgm` e índices GIN/parciais); detalhamento completo e estratégia RLS Fase 1/2 em [ESQUEMA_BANCO.md](ESQUEMA_BANCO.md).
- **Seed:** `prisma/seed.ts`
- **Índices e constraints:** `clientEventId` + `sequenceNumber` únicos em `PointLog`; `nickname` e `athleteCode` únicos globalmente; `Player.cpfHash` com índice parcial não-único (`WHERE "cpfHash" IS NOT NULL`); índices compostos de performance adicionados em `Match`, `Membership`, `PlayerCT`, `GuardianInvite`, `Subscription` (incluindo `[playerId, status, updatedAt]`), `Invoice` e `AccessEvent`
- **Soft delete e auditoria:** `deletedAt`/`deletedBy` em `Match` (bloqueado durante degustação `FREE_TRIAL`/`LAST_FREE`; permitido para `FINISHED` pelo Gestor); `deletedAt`/`deletedByUserId` em `MatchComment`; `voidedAt`/`voidedByUserId`/`voidReason` em `PointLog`; hash-chain imutável em `AuditLog` (`chainSeq`, `prevHash`, `hash`)
- **Variáveis de ambiente:** `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, `CPF_HASH_PEPPER`, `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN`
- **RLS no banco (estratégia híbrida em 2 fases):** na **Fase 1 (vigente)**, a migration `20261224121000_disable_broken_inactive_rls` removeu policies históricas quebradas/inativas e desativou o RLS nas 19 tabelas históricas; a autorização efetiva ocorre na camada de aplicação (`withAccessHandler`, `withRLSHandler`, `withPermissionHandler`) + constraints físicas. A **Fase 2** (alvo, `FORCE ROW LEVEL SECURITY` em `guardian_links`, `consent_records`, `consent_events` e `guardian_invites`) está documentada em [docs/rls/phase2-minors.md](rls/phase2-minors.md).

---

## 5. Onde roda

| Camada | Ambiente | Detalhes |
|--------|----------|----------|
| Frontend & API Routes | **Vercel** | App Router + serverless functions (`next.config.ts`) |
| Banco de dados | PostgreSQL externo | `DATABASE_URL` / `DIRECT_URL`; CI usa Postgres 16 |
| CI/CD | **GitHub Actions** | `.github/workflows/quality.yml` — Node 22 + pnpm 10 + Postgres 16 |
| Cache offline | Navegador do usuário | IndexedDB local (`src/lib/offlineDb.ts` + `idb`) |

### Pacote e gerenciador
- **Package manager:** `pnpm` (`pnpm-lock.yaml`; `npm` proibido — `RULES.md` §10)
- **Scripts:** `dev`, `build`, `start`, `lint`, `typecheck`, `check:r03`, `check:mock-traps`, `test`, `test:strict`, `test:components`, `test:e2e`
