# TRD — RKT (RKT App)

Documento de Requisitos Técnicos extraído da implementação real do repositório.

> **Revisão:** 2026-12-06 — todas as afirmações conferidas contra o código; correções aplicadas nesta data.

---

## 1. Para Web

### Stack frontend
- **Framework:** Next.js 15 (App Router) com `typedRoutes: true`
- **Linguagem:** TypeScript strict (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)
- **UI:** React 18.3 + Tailwind CSS 3.4 + PostCSS/Autoprefixer
- **Design system:** dual-theme light/dark com tokens `--telemetry-*` em `src/app/css/tokens/*`, carregados por `src/app/globals.css` → `src/app/design-system.css` (cabeçalho de legado "Airtable Design System Tokens")
- **Componentes:** 130 componentes de scoring (`.tsx` não-teste) em `src/components/scoring/` (+65 testes `.tsx`), componentes de dashboard (29) e report (31), além de `athlete/` (11), `billing/` (9), `coach/` (2), `help/` (2), `spectate/` (6) e `ui/` (8)
- **Gerenciamento de estado:** React Context (`SessionContext`, `ThemeContext`) + hooks customizados (`useScoringHandlers`, `useSessionManager`, `useAssignedNotifications`, `useScheduledNotifications`)
- **Offline-first:** IndexedDB com fila de operações e sincronização por `clientEventId` + `sequenceNumber` (idempotência). `src/lib/offlineDb.ts` usa a API raw do IndexedDB; o pacote `idb` e a lógica de fila/idempotência ficam em `src/hooks/offline-*` e `use-offline-sync.*`; `src/lib/offlineStorageSync.ts` usa `localStorage`
- **Tempo real:** SSE (`text/event-stream`) via `src/lib/match-events.ts` (`GET /api/matches/[id]/events`); tipos declarados: `point_scored`, `state_changed`, `session_updated`, `comment_created`, `comment_updated`, `comment_deleted`, `arrangement_updated` (emissores reais: todos exceto `session_updated`, que é declarado mas nunca emitido)
- **Validação:** Zod schemas em `src/schemas/` consumidos via `validatedRequest` (`src/lib/api-response.logic.ts`)
- **Segurança frontend:** CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (`next.config.ts`)

### Rotas e páginas (App Router — 41 páginas `page.tsx`)
- `/login`, `/signup` — autenticação (JWT em cookies `rkt_access_token` / `access_token`)
- `/dashboard` — hub principal (partidas finalizadas, ao vivo, pendentes)
- `/match/new` — criação de partida (formato, atletas, torneio, saque inicial)
- `/match/[id]/scoring` — tela de anotação ao vivo (placar, timeline, modais)
- `/match/[id]/report` — relatório/estatísticas da partida
- `/matches/locate` — localizar partidas (público, em `PUBLIC_ROUTES` do middleware)
- `/atletas` — CRUD de atletas e rankings
- `/admin` — gestão de usuários e papéis (somente ADMIN)
- Rotas auxiliares: `/historico`, `/partidasanotadas`, `/partidasaovivo`, `/dados-pessoais`, `/aguardandoanotador`, `/aguardando-responsavel`, `/atleta/clubes`, `/gestor`, `/suporte`, `/responsavel`, `/responsavel/aviso-ativacao/[token]`, `/responsavel/convite/[token]`, `/treinador/solicitacoes`, `/escolher-area`, `/painel`, `/relatorios`, `/partidas-publicas`, `/match/[id]`, `/matches/acompanhar/[matchId]`, `/matches/convite/[token]`, `/onboarding`, `/privacidade`, `/termos`, `/termos/responsavel`, `/forgot`, `/trocar-senha`, `/help` (`/help/[perfil]`, `/help/[perfil]/[slug]`, `/help/faq`, `/help/glosario`)

### Roteamento semântico por área
Middleware reescreve URLs por perfil/área ativa: `ADMIN`, `SUPORTE`, `GESTOR`, `TREINADOR_CLUBE`, `TREINADOR_AVULSO`, `ATLETA`, `ANOTADOR`, `ESPECTADOR`, `RESPONSAVEL` (`src/core/access/areas.ts`). Prefixos públicos (`/admin`, `/suporte`, `/clube/gestor`, `/clube/treinador`, `/treinador`, `/atleta`, `/anotador`, `/espectador`, `/responsavel`) mapeiam para rotas internas canônicas — atenção: `TREINADOR_CLUBE` usa `/clube/treinador` e `TREINADOR_AVULSO` usa `/treinador`. Redirecionamento 307 para acessos legados.

### Testes frontend
- Jest + React Testing Library (unitários; `jest.config.js` + `jest.components.config.js`)
- Playwright (E2E, `workers: 1`, fluxos completos, offline, undo/redo, conflito, sessão, acessibilidade com `@axe-core/playwright`)
- Stryker mutation testing (`engine.ts`, `scoring-logic.ts`, `types.ts` ≥ 80% high)

---

## 2. Para Mobile

**Não existe aplicação mobile nativa.** O RKT é uma aplicação web responsiva (Next.js + Tailwind) acessível via navegador mobile. Não há React Native, Flutter, nem build PWA configurado no `next.config.ts` (`outputFileTracingRoot` apenas, sem `output: 'standalone'`). Existem `public/sw.js` e `public/manifest.json` órfãos — nenhum dos dois é referenciado/registrado em `src/`. O suporte a uso em quadra offline é dado via IndexedDB no navegador mobile, não via app instalável.

---

## 3. Backend

### Runtime e API
- **Runtime:** Node.js 22 (Next.js server / API Routes)
- **Arquitetura:** Next.js App Router com **161 API Routes** em `src/app/api/**` (arquivos `route.ts`)
- **Autenticação:** JWT assinado com `jose` (claims `sub`, `role`, `ax`, `ct`, `ars` + `sv`, `mcp`, `pp`, `mk`, `cx`), lido de header `Authorization` (Bearer) ou cookies `rkt_access_token`/`access_token`; `bcryptjs` para hashes de senha
- **Middleware de rota:** `src/middleware.ts` — valida JWT, higieniza headers `x-user-*` forjados (`x-user-id`, `x-user-role`, `x-user-sv`, `x-user-mcp`, `x-active-area`, `x-active-ct`, `x-user-context`), injeta `x-user-id`/`x-user-role` reais, gate de `/admin` por área ativa `ADMIN` (`src/middleware-auth.logic.ts`, com ramo de bypass; a exigência efetiva de ADMIN é reforçada no client e nas APIs via `withAccessHandler`), redireciona `/` → `/login`
- **RLS (Row Level Security):** contexto de segurança via `AsyncLocalStorage` (`src/lib/rls-context.ts`); helpers `runWithRLS` (`rls-context-run.logic.ts`) + `withRLSFilter` (`rls-context-middleware.logic.ts`, com bypass para ADMIN). Cobertura real: **110 rotas** usam `withAccessHandler` (`src/lib/access-handler.ts`, que executa `runWithRLS`) e **3 rotas** usam `withRLSHandler` diretamente (`matches/[id]/arrangement`, `matches/[id]/sessions/[sessionId]`, `players/[id]`), de 161 rotas no total. Políticas RLS também existem no banco (migrations `add_rls_policies*`) como camada de defesa em profundidade — ver nota na seção 4
- **Matriz de capacidades (RBAC granular):** `hasPermission(role, action)` / `requirePermission` / `withPermissionHandler` em `src/lib/auth.ts` (definição em `src/lib/auth-permissions.logic.ts`); ações (`AppAction`): `manage:users`, `manage:clubs`, `view:all_matches`, `score:match`, `view:tactical_stats`, `annotate:session`, `play:match`, `view:own_stats`, `view:public_matches`. Observação: `view:all_matches` está declarada mas não é atribuída a nenhuma role em `ROLE_PERMISSIONS`
- **Matriz de perfis (segunda camada):** `can(actor, action, resource)` + `PROFILE_MATRIX` em `src/core/access/` (ações namespaced, ex.: `platform:users:manage`, `audit:read`, `ct:members:manage`), consumida por `withAccessHandler`

### Camadas de backend
- **API Routes:** camada de transporte HTTP, validação Zod, tratamento centralizado de erros (`reportApiError` em `src/lib/api-response.logic.ts`; hierarquia `ApiError`: ValidationError 400, UnauthorizedError 401, ForbiddenError 403, NotFoundError 404, ConflictError 409 — classes em `src/lib/errors.api-error.ts` e `src/lib/errors.domain.ts`). Observação: `handleApiError` e `src/lib/api-helpers.ts` **não existem** (renomeação de 2026-10-16; o nome antigo só sobrevive em docs)
- **Services:** `matchService`, `playerService`, `annotationSessionService`, `adminService` — orquestração de negócio; suporte a `tx?: Prisma.TransactionClient` existe em services/módulos de mutação (ex.: `match-service-create.service.ts`, `match-service-voidpoint.logic.ts`, `match-duplicate.service.ts`), não nos 4 services principais acima
- **Repository:** `matchRepository` (Repository Pattern, ADR-0004) — controllers não abrem transações Prisma diretamente
- **Core puro (sem I/O):** `src/core/scoring/` (Scoring Engine: applyPoint/getState, tiebreak, 8 formatos de jogo, timeline rebuild) + `src/core/report/` (estatísticas: momentum, pressão, saque/recepção)

### Formatos de partida suportados (Strategy Pattern)
`BEST_OF_3`, `BEST_OF_3_NO_AD`, `BEST_OF_3_MATCH_TB`, `BEST_OF_5`, `BEST_OF_5_MATCH_TB`, `MATCH_TB_10`, `PRO_SET_8`, `SHORT_SET_2V2_NO_AD` — **8 formatos** (enum `MatchFormat`, `src/lib/match-config-formats.data.ts`, `src/core/scoring/format-rules.ts`)

### Endpoints principais
- Auth: `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/signup`, `POST /api/auth/refresh`, `POST /api/auth/area`
- Admin: `GET,POST /api/admin/users`, `PATCH,DELETE /api/admin/users/[id]`
- Players: `GET,POST /api/players`, `GET,PUT,PATCH,DELETE /api/players/[id]`
- Matches: `GET,POST /api/matches`, `GET,PUT,DELETE /api/matches/[id]`, `GET /api/matches/suspended-sessions`, `GET /api/matches/tournament-suggestions`, `GET /api/matches/pool`
- Pontos: `POST /api/matches/[id]/point`, `DELETE,PATCH /api/matches/[id]/point/[pointId]`, áudio por ponto
- Estado/Fim: `PATCH /api/matches/[id]/state`, `POST /api/matches/[id]/finish`, `GET /api/matches/[id]/events` (SSE)
- Timeline/Meta: `GET /api/matches/[id]/point-logs-meta`, `GET /api/matches/[id]/report`
- Comentários: `POST,GET /api/matches/[id]/comments`, `PATCH,DELETE .../comments/[commentId]`, áudio por comentário
- Sessões: `GET,POST /api/matches/[id]/sessions`, `PATCH .../sessions/[sessionId]`, `POST .../abandon`, `POST .../endorse`
- Auditoria (Central de Auditoria): `GET /api/admin/audit/events`, `GET /api/admin/audit/access`, `GET /api/admin/audit/terms`, `GET /api/admin/audit/terms/pending`
- Encerramentos / Suporte: `POST /api/gestor/club/close-account`, `GET,PATCH /api/suporte/encerramentos`, `PATCH /api/suporte/clubs/[id]/closure`, `POST /api/suporte/financeiro/subscriptions/[id]/notify-reajuste`
- Billing / Admin: `PATCH /api/admin/users/[id]/billing-exempt`, `POST /api/admin/subscriptions/[id]/reactivate`, `GET /api/admin/players/[id]/export`
- Vínculos / Pré-vínculo: `GET /api/players/[id]/pre-link-summary`, `GET,PATCH /api/coach/requests`, `GET,POST /api/atletas/me/club-requests`

### Paginação
Cursor-based (`cursor`, `limit` default 20, máximo 100 via helper `extractPagination` em `src/lib/api-pagination.logic.ts`), envelope **por entidade**: `{ data: { players|matches|..., nextCursor: cuid|null } }` (não existe chave `entidades` no código). O helper é usado em 3 endpoints (matches, anotador/matches, comments); `/api/players` faz parse manual de `limit` sem default/teto

### Segurança backend
- Headers de segurança globais (CSP, X-Frame-Options, etc.)
- Build estrito: `ignoreBuildErrors: false`, `eslint.ignoreDuringBuilds: false`
- CPF em hash (HMAC-SHA256 com pepper `CPF_HASH_PEPPER`) em `Player.cpfHash` (`src/core/athlete/cpf.ts`). **Atenção (LGPD):** em `LoginAttempt`, a gravação em `login-ratelimit.logic.ts` já usa apenas `ipHash`/`cpfHash`, mas as colunas legadas nullable `ip` e `cpf` permanecem no schema e `forgot-ratelimit.logic.ts` ainda consulta a coluna `ip`; CPF/IP em texto pleno existem também em `User.cpf`, `Player.cpf` (atleta sem conta), `TrainingCenter.legalRepCpf`, `AthleteClaim.preGuardianCpf`, `LegalAcceptance.legalRepCpf`
- Consentimentos (tríade DATA/BROADCAST/STATS) e monotutela (`GuardianLink`) para menores

---

## 4. Banco de Dados

- **SGBD:** PostgreSQL 16
- **ORM:** Prisma 5.17 (`prisma/schema.prisma`: **37 models + 27 enums**)
- **Migrations:** **53 migrações** (`prisma/migrations/`, de `20260601000000_init` a `20261205121500_add_match_performance_indexes`); `prisma migrate deploy` para produção; `prisma db push` para desenvolvimento (migrate desativado para evitar perda de dados)
- **Seed:** `prisma/seed.ts`
- **Modelos principais:** `User`, `LoginAttempt`, `Player`, `Match`, `PointLog`, `MatchScoreEdit`, `MatchComment`, `MatchAnnotationSession`, `AnnotationEndorsement`, `Membership`, `PlayerCT`, `GuardianLink`, `ConsentRecord` (demais: `TrainingCenter`, `Tournament`, `Club`, `GuardianInvite`, `ConsentEvent`, `AthleteClaim`, `CoachAthleteLink`, `CoachInvitationToken`, `SupportAccessRequest`, `LinkInvite`, `PasswordResetRequest`, `AuditLog`, `AccessEvent`, `TermsVersion`, `TermsAcceptance`, `Notification`, `MatchAssignedCoach`, `MatchShareLink`, `MatchSpectator`, `Subscription`, `Invoice`, `AsaasWebhookEvent`, `Plan`, `LegalAcceptance`)
- **Enums principais:** `Role`, `MatchState`, `MatchFinishReason`, `MatchFormat`, `MatchType`, `PointType`, `AnnotationSessionStatus`, `MatchEventScope`, `IdentityStatus`, `LinkInitiator`. Observação: **`SignupRole` não é enum do Prisma** — é um type TypeScript do frontend (`src/app/signup/use-signup-form.ts`)
- **Índices e constraints:** `clientEventId` + `sequenceNumber` únicos em `PointLog` (idempotência offline); `nickname` e `athleteCode` únicos globalmente; **`Player.cpfHash` tem índice parcial NÃO-único** (`WHERE "cpfHash" IS NOT NULL`)
- **Soft delete e auditoria:** `deletedAt`/`deletedBy` em `Match` (qualquer partida, não só templates); `deletedAt`/`deletedByUserId` em `MatchComment`; `voidedAt`/`voidedByUserId`/`voidReason` em `PointLog`; hash-chain imutável em `AuditLog` (`chainSeq`, `prevHash`, `hash`)
- **Variáveis de ambiente:** `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, `CPF_HASH_PEPPER` (todas documentadas em `.env.example`)
- **RLS no banco:** migrations `add_rls_policies*` criam `CREATE POLICY` (ex.: `user_read_own`, `player_read_all`, `match_annotator_own`) usando `current_setting('app.current_user_id'/'app.current_user_role')`. **Nota:** o middleware `set_config` que populava essas variáveis foi removido de `src/lib/prisma.ts` (TD-003, ver `docs/MEMORY.md`/`docs/TASKS.md`) e a conexão usa a role `neondb_owner`; as policies valem como camada de defesa em profundidade, e a autorização efetiva acontece no código

---

## 5. Onde roda

| Camada | Ambiente | Detalhes |
|--------|----------|----------|
| Frontend (Next.js) | **Vercel** | Deploy via `.vercel/`, `next.config.ts`; build estrito, SSG/SSR do App Router |
| Backend (API Routes) | **Vercel** (serverless/functions) | Mesmo deploy do frontend; rotas rodam como serverless functions da Vercel |
| Banco de dados | PostgreSQL externo | Conectado via `DATABASE_URL` (Projeto hospeda seu próprio Postgres; CI usa Postgres 16 via GitHub Actions) |
| CI/CD | **GitHub Actions** | `.github/workflows/quality.yml` — Node 22 + Postgres 16; typecheck, testes, coverage |
| Cache offline | Navegador do usuário | IndexedDB local no cliente (API raw + `idb` em `src/hooks/offline-*`); fila em `localStorage`/IndexedDB; sincronização quando retoma conexão |
| Desenvolvimento | Local | `pnpm dev` (Next.js dev em `0.0.0.0`), `prisma db push`, `pnpm test` |

### Pacote e gerenciador
- **Package manager:** pnpm (`pnpm-lock.yaml`; CI fixa **pnpm 10**; npm proibido — `RULES.md` §10)
- **Node:** 22 (apenas CI — **não há `.nvmrc`** no repositório)
- **Scripts:** `dev`, `build`, `start`, `lint` (`next lint`), `test`, `typecheck` (`tsc --noEmit`), `test:design`, `test:e2e` (Playwright)
