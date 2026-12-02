# TRD — RKT (RKT App)

Documento de Requisitos Técnicos extraído da implementação real do repositório.

---

## 1. Para Web

### Stack frontend
- **Framework:** Next.js 15 (App Router) com `typedRoutes: true`
- **Linguagem:** TypeScript strict (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)
- **UI:** React 18.3 + Tailwind CSS 3.4 + PostCSS/Autoprefixer
- **Design system:** Telemetry Design System (light/dark dual-theme) em `src/app/globals.css`
- **Componentes:** ~35 componentes de scoring em `src/components/scoring/`, componentes de dashboard e report
- **Gerenciamento de estado:** React Context (`SessionContext`, `ThemeContext`) + hooks customizados (`useScoringHandlers`, `useSessionManager`, `useAssignedNotifications`, `useScheduledNotifications`)
- **Offline-first:** IndexedDB via `idb` (`src/lib/offlineDb.ts`, `src/lib/offlineStorageSync.ts`) com fila de operações e sincronização por `clientEventId` + `sequenceNumber` (idempotência)
- **Tempo real:** SSE (`text/event-stream`) via `src/lib/match-events.ts` (`GET /api/matches/[id]/events`); tipos: `point_scored`, `state_changed`, `session_updated`, `comment_*`
- **Validação:** Zod schemas em `src/schemas/` consumidos via `validatedRequest` (`src/lib/api-helpers.ts`)
- **Segurança frontend:** CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (`next.config.ts`)

### Rotas e páginas (App Router)
- `/login`, `/signup` — autenticação (JWT em cookies `rkt_access_token` / `access_token`)
- `/dashboard` — hub principal (partidas finalizadas, ao vivo, pendentes)
- `/match/new` — criação de partida (formato, atletas, torneio, saque inicial)
- `/match/[id]/scoring` — tela de anotação ao vivo (placar, timeline, modais)
- `/match/[id]/report` — relatório/estatísticas da partida
- `/matches/locate` — localizar partidas (público)
- `/atletas` — CRUD de atletas e rankings
- `/admin` — gestão de usuários e papéis (somente ADMIN)
- Rotas auxiliares: `/historico`, `/partidasanotadas`, `/partidasaovivo`, `/dados-pessoais`, `/aguardandoanotador`

### Roteamento semântico por área
Middleware reescreve URLs por perfil/área ativa: `ADMIN`, `SUPORTE`, `GESTOR`, `TREINADOR_CLUBE`, `TREINADOR_AVULSO`, `ATLETA`, `ANOTADOR`, `ESPECTADOR`. Prefixos públicos (`/admin`, `/suporte`, `/clube/gestor`, `/treinador`, `/atleta`, `/anotador`, `/espectador`) mapeiam para rotas internas canônicas. Redirecionamento 307 para acessos legados.

### Testes frontend
- Jest + React Testing Library (unitários)
- Playwright (E2E, single worker, fluxos completos, offline, undo/redo, conflito, sessão, acessibilidade com `@axe-core/playwright`)
- Stryker mutation testing (`engine.ts`, `scoring-logic.ts`, `types.ts` ≥ 80% high)

---

## 2. Para Mobile

**Não existe aplicação mobile nativa.** O RKT é uma aplicação web responsiva (Next.js + Tailwind) acessível via navegador mobile. Não há React Native, Flutter, nem build PWA configurado no `next.config.ts` (`outputFileTracingRoot` apenas, sem `output: 'standalone'` com service worker). O suporte a uso em quadra offline é dado via IndexedDB no navegador mobile, não via app instalável.

---

## 3. Backend

### Runtime e API
- **Runtime:** Node.js 22 (Next.js server / API Routes)
- **Arquitetura:** Next.js App Router com 123 API Routes em `src/app/api/**`
- **Autenticação:** JWT assinado com `jose` (claims `sub`, `role`, `ax`, `ct`, `ars`), lido de header `Authorization` (Bearer) ou cookies `rkt_access_token`/`access_token`; `bcryptjs` para hashes de senha
- **Middleware de rota:** `src/middleware.ts` — valida JWT, higieniza headers `x-user-*` forjados, injeta `x-user-id`/`x-user-role` reais, RBAC (`/admin` exige ADMIN), redireciona `/` → `/login`
- **RLS (Row Level Security):** `withRLSHandler` decorador cobre 22 das 25 rotas; contexto de segurança via `AsyncLocalStorage` (`src/lib/rls-context.ts`); helper `runWithRLS` + `withRLSFilter` para filtros automáticos de tenant/ownership
- **Matriz de capacidades (RBAC granular):** `hasPermission(role, action)` / `requirePermission` / `withPermissionHandler` em `src/lib/auth.ts`; ações: `manage:users`, `manage:clubs`, `view:all_matches`, `score:match`, `view:tactical_stats`, `annotate:session`, `play:match`, `view:own_stats`, `view:public_matches`

### Camadas de backend
- **API Routes:** camada de transporte HTTP, validação Zod, tratamento centralizado de erros (`handleApiError`, hierarquia `ApiError`: ValidationError 400, UnauthorizedError 401, ForbiddenError 403, NotFoundError 404, ConflictError 409)
- **Services:** `matchService`, `playerService`, `annotationSessionService`, `adminService` — orquestração de negócio com suporte a `tx?: Prisma.TransactionClient`
- **Repository:** `matchRepository` (Repository Pattern, ADR-0004) — controllers não abrem transações Prisma diretamente
- **Core puro (sem I/O):** `src/core/scoring/` (Scoring Engine: applyPoint/getState, tiebreak, 7 formatos de jogo, timeline rebuild) + `src/core/report/` (estatísticas: momentum, pressão, saque/recepção)

### Formatos de partida suportados (Strategy Pattern)
`BEST_OF_3`, `BEST_OF_3_NO_AD`, `BEST_OF_3_MATCH_TB`, `BEST_OF_5`, `MATCH_TB_10`, `PRO_SET_8`, `SHORT_SET_2V2_NO_AD`

### Endpoints principais
- Auth: `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/signup`, `POST /api/auth/refresh`, `POST /api/auth/area`
- Admin: `GET,POST /api/admin/users`, `PATCH,DELETE /api/admin/users/[id]`
- Players: `GET,POST /api/players`, `GET,PUT,DELETE /api/players/[id]`
- Matches: `GET,POST /api/matches`, `GET,PUT,DELETE /api/matches/[id]`, `GET /api/matches/suspended-sessions`, `GET /api/matches/tournament-suggestions`, `GET /api/matches/pool`
- Pontos: `POST /api/matches/[id]/point`, `DELETE,PATCH /api/matches/[id]/point/[pointId]`, áudio por ponto
- Estado/Fim: `PATCH /api/matches/[id]/state`, `POST /api/matches/[id]/finish`, `GET /api/matches/[id]/events` (SSE)
- Timeline/Meta: `GET /api/matches/[id]/point-logs-meta`, `GET /api/matches/[id]/report`
- Comentários: `POST,GET /api/matches/[id]/comments`, `PATCH,DELETE .../comments/[commentId]`, áudio por comentário
- Sessões: `GET,POST /api/matches/[id]/sessions`, `PATCH .../sessions/[sessionId]`, `POST .../abandon`, `POST .../endorse`

### Paginação
Cursor-based (`cursor`, `limit` default 20, máximo 100), envelope `{ data: { entidades: [...], nextCursor: cuid|null } }`

### Segurança backend
- Headers de segurança globais (CSP, X-Frame-Options, etc.)
- Build estrito: `ignoreBuildErrors: false`, `eslint.ignoreDuringBuilds: false`
- CPF em hash (HMAC-SHA256 com pepper `CPF_HASH_PEPPER`) em `Player.cpfHash`; CPF em texto pleno apenas em `User.cpf`
- Consentimentos (tríade DATA/BROADCAST/STATS) e monotutela (`GuardianLink`) para menores

---

## 4. Banco de Dados

- **SGBD:** PostgreSQL 16
- **ORM:** Prisma 5.17 (`prisma/schema.prisma`: 29 models + 24 enums)
- **Migrations:** 37 migrações (`prisma/migrations/`, init → `coach_invitation_tokens`); `prisma migrate deploy` para produção; `prisma db push` para desenvolvimento (migrate desativado para evitar perda de dados)
- **Seed:** `prisma/seed.ts`
- **Modelos principais:** `User`, `Player`, `Match`, `PointLog`, `MatchScoreEdit`, `MatchComment`, `MatchAnnotationSession`, `AnnotationEndorsement`, `Membership`, `PlayerCT`, `GuardianLink`, `ConsentRecord`
- **Enums principais:** `Role`, `MatchState`, `MatchFinishReason`, `MatchFormat`, `PointType`, `AnnotationSessionStatus`, `SignupRole`
- **Índices e constraints:** `clientEventId` + `sequenceNumber` únicos em `PointLog` (idempotência offline); índice único parcial em `Player.cpfHash`; `nickname` único globalmente normalizado
- **Soft delete:** `deletedAt`/`deletedBy` em templates de partida (`Match.isPublicTemplate`)
- **Variáveis de ambiente:** `DATABASE_URL`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, `CPF_HASH_PEPPER`

---

## 5. Onde roda

| Camada | Ambiente | Detalhes |
|--------|----------|----------|
| Frontend (Next.js) | **Vercel** | Deploy via `.vercel/`, `next.config.ts`; build estrito, SSG/SSR do App Router |
| Backend (API Routes) | **Vercel** (serverless/functions) | Mesmo deploy do frontend; rotas rodam como serverless functions da Vercel |
| Banco de dados | PostgreSQL externo | Conectado via `DATABASE_URL` (Projeto hospeda seu próprio Postgres; CI usa Postgres 16 via GitHub Actions) |
| CI/CD | **GitHub Actions** | `.github/workflows/quality.yml` — Node 22 + Postgres 16; typecheck, testes, coverage |
| Cache offline | Navegador do usuário | IndexedDB local (`idb`) no cliente web; sincronização quando retoma conexão |
| Desenvolvimento | Local | `pnpm dev` (Next.js dev em `0.0.0.0`), `prisma db push`, `pnpm test` |

### Pacote e gerenciador
- **Package manager:** pnpm 9 (npm proibido, `pnpm-lock.yaml`, `RULES.md` §10)
- **Node:** 22 (`.nvmrc`/CI)
- **Scripts:** `dev`, `build`, `start`, `lint` (`next lint`), `test`, `typecheck` (`tsc --noEmit`), `test:design`, `test:e2e` (Playwright)
