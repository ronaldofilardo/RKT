# ARCHITECTURE — RKT (RKT App)

> Gerado por engenharia reversa (RE-DOC) a partir do código-fonte.
> **Este é um dos 6 arquivos-canônicos do sistema** (ver `AGENTS.md`): `PRD` · `ARCHITECTURE` · `RULES` · `DESIGN` · `TASKS` · `MEMORY`.
> **Data da atualização:** 2026-12-31 · **Commit:** `a7d58a3b` (Sincronizado com `ESQUEMA_BANCO.md` e `MEMORY.md` §2.75)

---

## 1. Pilha de Tecnologia

| Camada | Tecnologia | Versão (package.json) | Evidência |
|---|---|---|---|
| Framework | **Next.js (App Router)** | `^15.3.0` | `next.config.ts` (`typedRoutes: true`) |
| Linguagem | **TypeScript** (strict) | `^5.5.0` | `tsconfig.json` → `strict: true`, `noUnusedLocals`, `noUnusedParameters` |
| UI | **React** | `^18.3.0` | `dependencies` |
| Estilo | **Tailwind CSS** + PostCSS/Autoprefixer | `^3.4.0` / `^8.5.15` | `tailwind.config.ts`, `postcss.config.js` |
| Banco | **PostgreSQL** + **Prisma ORM** | `^5.17.0` | `prisma/schema.prisma` (`provider = "postgresql"`) |
| Validação | **Zod** | `^3.23.0` | `src/schemas/*` (6 arquivos) |
| Auth | **JWT via `jose`** + `bcryptjs` | `^5.6.0` / `^2.4.3` | `src/middleware.ts`, `src/lib/auth.ts` |
| Cache offline | **IndexedDB (`idb`)** | `^8.0.0` | `src/lib/offlineDb.ts` |
| Imagens | **sharp** | `^0.33.5` | `dependencies` |
| Testes unitários | **Jest** + Testing Library | `^29.7.0` | `jest.config.js`, `tests/setup.ts` |
| Testes E2E | **Playwright** + `@axe-core/playwright` | `^1.46.0` / `^4.10.0` | `playwright.config.ts`, `e2e/flows/` |
| Mutation testing | **Stryker** | `^8.6.0` | `stryker.config.json` |
| Lint | **ESLint** + `eslint-config-next` + `jsx-a11y` | `^8.57.0` | `.eslintrc.json` |
| Package manager | **pnpm 9** (npm proibido) | — | `pnpm-lock.yaml`, `RULES.md` §10 |
| CI | **GitHub Actions** | — | `.github/workflows/quality.yml` (Node 22, Postgres 16) |
| Deploy | **Vercel** | — | `.vercel/`, `next.config.ts` |

**Variáveis de ambiente** (`.env.example`): `NEXT_PUBLIC_APP_URL`, `JWT_SECRET`, `DATABASE_URL`.

---

## 2. Estrutura de Pastas (comentada)

```
rkt/
├── .github/workflows/      # CI: quality.yml (typecheck + testes + coverage em Postgres 16)
├── docs/                   # Diretrizes do sistema (fonte única da verdade)
│   └── PRD.md … MEMORY.md  # **6 arquivos-canônicos** (única fonte de verdade para agentes)
├── e2e/                    # Testes Playwright
│   ├── flows/              # Ciclo completo, offline, undo/redo, conflito, sessão
│   └── helpers/            # auth, factories, expectNoAxeViolations (a11y)
├── prisma/
│   ├── schema.prisma       # 40 models + 29 enums (ver docs/ESQUEMA_BANCO.md)
│   ├── seed.ts             # Seed do banco
│   ├── migrations/         # 74 migrações (init → optimize_indexes_and_trgm)
│   └── legacy_sql/         # SQL legado de migração anterior
├── public/                 # Assets estáticos (24 snapshots .webp em images/academy/)
├── scripts/                # Infra de teste/build: run-tests, check-no-skipped-tests,
│                           # validate-spec-drift, check-r03-line-limit, help:index,
│                           # backfill-player-cpf-hash, mutation runner
├── src/
│   ├── app/                # App Router (49 pages + 186 API routes + error/not-found)
│   │   ├── api/            # Backend HTTP (auth, admin, players, matches/*)
│   │   ├── admin/          # Gestão de usuários (somente ADMIN)
│   │   ├── atletas/        # CRUD de atletas e rankings
│   │   ├── dashboard/      # Hub principal + hooks + components (TopBar/Sidebar/ViewRouter)
│   │   ├── login/          # Tela de autenticação
│   │   ├── match/new/      # Criação de partida (11 componentes + helpers/hooks)
│   │   ├── match/[id]/     # scoring/ (anotação) e report/ (relatório)
│   │   ├── matches/locate/ # Localizar partidas (rota pública)
│   │   ├── historico|partidasanotadas|partidasaovivo|dados-pessoais/  # aliases de view do dashboard
│   │   ├── aguardandoanotador/ # Espera anotador assumir (polling)
│   │   ├── globals.css     # Tokens Telemetry (light/dark) + resets
│   │   └── design-system.css # Tokens legacy Airtable (cores, tipografia, espaço)
│   ├── components/         # Componentes compartilhados
│   │   ├── scoring/        # ~35 componentes da tela de anotação
│   │   ├── dashboard/      # MatchCard + modais de deletar/finalizar
│   │   ├── report/         # AdvancedStats
│   │   ├── ThemeToggle.tsx # Alternância light/dark
│   │   └── Toast.tsx       # Notificações
│   ├── contexts/           # SessionContext, ThemeContext, Providers
│   ├── core/               # **Núcleo puro (sem I/O)**
│   │   ├── scoring/        # Engine de pontos, tiebreak, formatos, timeline rebuild
│   │   └── report/         # Cálculo de estatísticas (momentum, pressão, saque)
│   ├── hooks/              # useScoringHandlers, useSessionManager, offline sync
│   ├── lib/                # Infra transversal: auth, RLS, prisma, prisma-error, errors,
│   │                       # server-cache, logger, match-events (SSE), offlineDb/Sync, ranking
│   ├── schemas/            # Contratos Zod (match, player, user, annotation, rally)
│   ├── services/           # Camada de negócio: matchService, playerService,
│   │                       # annotationSessionService, matchRepository, adminService
│   ├── middleware.ts       # Guard de rota JWT + sanitização CWE-598 (303) + x-user-* + RBAC
│   ├── test-helpers/       # Fábricas de token/header para testes
│   └── types/              # Declarações ambient (bcryptjs.d.ts)
├── tests/setup.ts          # Setup global do Jest
├── scratch/                # Artefatos temporários (33 arquivos, não versionados como código)
├── tailwind.config.ts      # Design tokens (Tailwind) + dual theme
├── next.config.ts          # Headers de segurança, typedRoutes, strict build
├── jest.config.js          # Cobertura mínima: 65% stmts / 80% branches
├── playwright.config.ts    # E2E single worker, webServer pnpm dev
└── stryker.config.json     # Mutation: engine.ts, scoring-logic.ts, types.ts (≥80% high)
```

---

## 3. Diagrama de Fluxo de Dados

```
┌─────────────┐   form/JSX    ┌──────────────────────────────────────────┐
│   Browser   │──────────────▶│  Next.js App Router (src/app)            │
│  (React 18) │               │  pages: dashboard / scoring / report ... │
└──────┬──────┘               └───────────────┬──────────────────────────┘
       │                                      │ fetch/POST + Bearer token
       │ IndexedDB (fila offline)             ▼
       │ src/lib/offlineDb.ts   ┌──────────────────────────────────────────┐
       │                        │ src/middleware.ts                        │
       │                        │  · redirect '/' → '/login'              │
       │                        │  · remove x-user-* forjados              │
       │                        │  · valida JWT (jose) → x-user-id/role    │
       │                        │  · RBAC: /admin exige role ADMIN         │
       │                        └───────────────┬──────────────────────────┘
       │                                        ▼
       │                        ┌──────────────────────────────────────────┐
       │                        │ API Routes (146) — src/app/api/**        │
       │                        │  · withAccessHandler (access-handler)    │
       │                        │  · reportApiError / ApiError             │
       │                        │  · validação Zod (src/schemas)           │
       │                        └───────────────┬──────────────────────────┘
       │                                        ▼
       │                        ┌──────────────────────────────────────────┐
       │                        │ Services (src/services)                  │
       │                        │  matchService · playerService            │
       │                        │  annotationSessionService · matchRepo    │
       │                        └───────────────┬──────────────────────────┘
       │                                        ▼
       │                        ┌──────────────────────────────────────────┐
       │                        │ Prisma Client → PostgreSQL (RLS)         │
       │                        │ users, Player, Match, PointLog,          │
       │                        │ match_score_edits, match_comments,       │
       │                        │ match_annotation_sessions,               │
       │                        │ annotation_endorsements                  │
       │                        └───────────────┬──────────────────────────┘
       │                                        │
       │   ┌────────────────────────────────────┤
       │   ▼                                    ▼
       │ ┌────────────────────────┐   ┌────────────────────────────────────┐
       │ │ src/core/scoring       │   │ src/lib/match-events.ts (EventBus) │
       │ │  ScoringEngine (puro)  │   │  → SSE GET /api/matches/:id/events│
       │ │  applyPoint/getState   │   │  tipos: point_scored, state_changed│
       │ │  tiebreak, formats     │   │        session_updated, comment_*  │
       │ └────────────────────────┘   └────────────────────────────────────┘
       │              │
       └──────────────┴──▶ UI (ScoreboardCard, Timeline, LiveCountersBar)
                          Telemetry Design System (light/dark)
```

**Caminho crítico de um ponto (ponto a ponto):**
`ScoringPage` → `useScoringHandlers.point-processor` → `POST /api/matches/[id]/point` → `matchService` (validação + transação) → `PointLog` (unique `matchId+clientEventId`, `matchId+sequenceNumber`) → `emitMatchEvent('point_scored')` → SSE → todos os clientes → `ScoringEngine.applyPoint` recalcula placar.

---

## 4. Decisões Estruturais Evidentes no Código

| Decisão | Onde | Observação |
|---|---|---|
| **Motor de regras puro** | `src/core/scoring/` | Sem I/O; testável isoladamente; único alvo do Stryker |
| **Repository + Services** | `src/services/matchRepository.ts`, `matchService.ts` | ADR-0004 (repository pattern) |
| **Strategy de formato** | `src/core/scoring/format-rules.ts` | ADR-0003 (match format strategy) |
| **Guard de rota centralizado** | `src/middleware.ts` | 1 arquivo, matcher explícito de 12 padrões |
| **Handler decorator p/ RLS** | `src/lib/access-handler.ts` `withAccessHandler` (+ `withRLSHandler` em `src/lib/auth.ts`) | 99 rotas via `withAccessHandler` + 3 via `withRLSHandler` (de 146) — ponto único de contexto de segurança |
| **Normalização de eventos** | `clientEventId` + `sequenceNumber` únicos | Idempotência de sincronização offline |
| **Snapshots de edição de placar** | `MatchScoreEdit.previousScoreState/newScoreState` | Preserva timeline anterior à correção |
| **Diretrizes de trabalho** | `AGENTS.md` (índice dos 6) + `docs/RULES.md` | Fronteira legado/novo (pré/pós 2026-07-20) definida em `RULES.md` §10 |
| **Roteamento Semântico por Área** | `src/middleware-area.logic.ts` + `useAreaPath` | Reescrita transparente de URLs por perfil (`/treinador`, `/atleta`, etc.) mantendo integridade SPA |
| **Isolamento de Contexto** | `src/services/access-actor.logic.ts` + `visibility.ts` | Segregação estrita de dados entre clubes e atuação particular avulsa |

---

### 4.1 Matriz de Roteamento Semântico por Área Ativa

O sistema adota roteamento semântico transparente suportado pelo Next.js App Router (15.3+). As rotas internas de visualização e anotação permanecem canônicas (`/dashboard`, `/partidasaovivo`, `/match/new`, `/atletas`, etc.), enquanto o middleware reescreve URLs visíveis no browser de acordo com o perfil/área ativa do usuário:

| Área (`AreaCode`) | Prefixo Público | Rota Interna Reescrita |
|---|---|---|
| `ADMIN` | `/admin` | `/admin` |
| `SUPORTE` | `/suporte` | `/suporte` |
| `GESTOR` | `/clube/gestor` (alias `/gestor`) | `/gestor` |
| `TREINADOR_CLUBE` | `/clube/treinador` | `/dashboard` |
| `TREINADOR_AVULSO` | `/treinador` | `/dashboard` |
| `ATLETA` | `/atleta` | `/dashboard` |
| `ANOTADOR` | `/anotador` | `/dashboard` |
| `RESPONSAVEL` | `/responsavel` | `/responsavel` |

> *(A antiga área `ESPECTADOR` (`/espectador`) foi removida em `ec8e3068`; o acompanhamento ao vivo permanece via links compartilháveis `MatchShareLink`.)*

- **Subpáginas com prefixo:** `/match/new`, `/match/[id]/scoring`, `/match/[id]/report`, `/partidasaovivo`, `/partidasanotadas`, `/aguardandoanotador`, `/historico`, `/atletas`.
- **Rotas neutras (sem prefixo):** `/login`, `/signup`, `/forgot`, `/trocar-senha`, `/dados-pessoais`, `/termos`, `/privacidade`, `/escolher-area`, `/matches/*` (públicas), `/api/*`.
- **Redirecionamento temporário (307):** Acessos diretos a rotas legadas não prefixadas (ex: `/dashboard`, `/partidasaovivo`) recebem `307 Temporary Redirect` dinamicamente para o prefixo da área ativa.
- **Sessão & Claims:** O token JWT transporta `ax` (código da área ativa), `ct` (ID do clube ativo) e `ars` (lista de códigos de áreas autorizadas), preservados em sua totalidade no endpoint de refresh `/api/auth/refresh`. A alternância é realizada via `POST /api/auth/area` com purga automática de caches locais do IndexedDB (`purgeOfflineCaches`).

---

## 5. Segurança Implementada

- **Headers** (global em `next.config.ts`): `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-XSS-Protection`, `Permissions-Policy`.
- **JWT e Sessão Única Ativa (`622878ff`):** assinado com `jose` (`sub`, `role`, `sv`/`sessionVersion`), lido de header `Authorization` ou cookies `rkt_access_token`/`access_token`. A cada login o `sessionVersion` é incrementado, invalidando sessões anteriores em outros dispositivos (sessão única ativa por usuário).
- **Higienização de headers** no middleware: remove `x-user-*` forjados antes de reinjetar os reais.
- **Rate limit de autenticação:** `POST /api/auth/login` aplica burst atômico por IP via `rate_limit_buckets` (`30 req / 5 min`, *fail-open*, ignora `'unknown'`) + limite de **falhas** em `LoginAttempt` (`5` IP / `15` identificador em `5 min`, `retryAfterSeconds` real e countdown `MM:SS` via `useLoginLockout`); `POST /api/auth/change-password` aplica `5 req / 5 min` por `user.id` (`rate_limit_buckets`).
- **Aceite Legal Camada 1 (`5be2222d`):** usuários convidados ou ativados no primeiro acesso passam obrigatoriamente pelo gate de Termos de Uso e Política de Privacidade (`src/services/terms-layer1.service.ts` + `POST /api/legal/layer1` + `Layer1TermsGate`).
- **Política de Isenção em 2 Camadas (`645463be`, `84eadfb5`, `70037cc9`):** concessões ortogonais `ACCESS_GRANT` e `FEE_DISCOUNT` avaliadas em `src/core/billing/exemption-policy.logic.ts` (sem acoplamento com flags legadas), sincronizadas com Asaas e refletidas em banner persistente de degustação/isenção em todas as telas.
- **Núcleo de Atletas (`src/core/athlete/`):** distinção canônica `Atleta Independente` × `Atleta Avulso` (`athlete-kind.ts`), resolução de origem (`athlete-origin.ts`) e deep merge transacional com lock pessimista `ORDER BY id ASC FOR UPDATE` (`rewrite-match-player-id.ts` + `player-deep-merge.logic.ts`).
- **Encerramento com Carência de 7 dias (`89ea2c7d`):** encerramento self-service agenda `deletionRequestedAt`/`deletionScheduledFor` (sem cron), com handoff obrigatório de menores e fluxo bilateral `ClubUnlinkRequest`.
- **Validadores Postel & UX (`b921fc71`):** camada de normalização tolerante em `src/lib/validators/postel.ts` e `src/lib/validators/birthdate-mask.ts`, validação inline e feedback imediato (0,1s).
- **Performance DB & Cache Compartilhado (`9d1db229`):** camada `src/lib/server-cache.logic.ts` (`unstable_cache` + `revalidateTag`) em planos (`plans-repository.ts`), clubes (`clubs-cache.logic.ts`) e 1ª página do pool público (`pool-list.logic.ts`); `getFeedAggregation` colapsado de 5 queries para 1 query SQL parametrizada (`spectator-feed.fingerprint.ts`); `getTournamentSuggestions` isolado por CT/público/criador e `deletedAt: null`; eliminação de Seq Scans em `deep-merge`, `finish-notify` e `athletes-account-check` (uso exclusivo de `cpfHash`) + script `scripts/backfill-player-cpf-hash.ts`.
- **Conflitos `P2002` & Anti-Enumeração (`8cb0a80a`):** `ConflictError` corrigido para repassar `message` ao `ApiError`, helpers em `src/lib/prisma-error.logic.ts` e mensagem unificada anti-enumeração (ADR-0011) em `/api/auth/signup` e `/api/auth/signup-gestor`.
- **Higiene de Documentação & Repositório (`4416a679`, `033220c2`, `29e9fe76`):** removidos `CLAUDE.md` da raiz, `docs/golden/` e 18 planos arquivados sem referências externas.
- **Performance de bundle & limpeza de rotas mortas:** lazy-loading de modais e abas secundárias (`TourOverlay`, `AddDependentModal`, modais de dashboard/suporte) e remoção das rotas mortas `/api/audit`, `/api/anotador/*` e `/api/gestor/clubs` (`b770f150`, `c515c227`).
- **RLS Híbrida:** isolamento vigente na camada de aplicação + constraints físicas (ver [ESQUEMA_BANCO.md](ESQUEMA_BANCO.md), [ste-dev.md](ste-dev.md) e [docs/rls/phase2-minors.md](rls/phase2-minors.md)).
- **Build estrito:** `ignoreBuildErrors: false`, `eslint.ignoreDuringBuilds: false`.

---

## 6. Decisões Arquiteturais Registradas (Consolidação de ADRs)

As decisões arquiteturais estruturantes do projeto foram consolidadas diretamente nesta seção como fonte canônica única:

### ADR-0005 — Headers `x-user-*` são canal interno middleware→handler (2026-10-22)
- **Problema:** `extractUserFromHeaders` (`src/lib/auth.ts`) dá precedência a `x-user-id`/`x-user-role` sobre o JWT. Isso é design server-to-server ou dívida?
- **Contexto [OBSERVADO]:** O middleware higieniza headers forjados (`src/middleware.ts:37-38`) e reinjeta os reais após validar o JWT (`:97-98`). Clients HTTP rodam no browser e autenticam via Bearer/cookies. Não existe fluxo server-to-server que dependa dos headers.
- **Decisão:** Os headers são **canal interno de confiança** middleware→route handler, para evitar decodificação duplicada do JWT. **Proibido** criar entry points (Server Actions, jobs, webhooks) que invoquem handlers protegidos por `withRLSHandler` fora do `matcher` do middleware, sem revisão de segurança — o header seria forjável e escalaria privilégio.
- **Ações associadas:** envio morto de `x-user-id` removido de `playersClient.create` (era apagado pelo middleware e induzia a erro). Contrato de precedência mantido e travado por `auth.contract.test.ts`.
- **Reavaliar** apenas se houver entry points reais fora do middleware.

### ADR-0002 — Sugestão de Partidas e Torneios Compatíveis
- **Problema:** Descoberta de partidas compatíveis por nível técnico, localização e formato.
- **Decisão:** Modelo de domínio baseado em `MatchingCriteria` e `MatchSuggestion`, executado em **polling sob demanda** (sem sobrecarga de ML para o MVP).
- **Critérios de Matching:** Nível técnico (ranking), proximidade de clube/localização, janela de horário e preferências de formato.
- **Rotas:** `GET /api/matches/tournament-suggestions`.

### ADR-0003 — Strategy Pattern para Formatos de Tênis
- **Problema:** Regras de 7 formatos de partida dispersas em múltiplos switches (`engine.flow.ts`, `lib/matchConfig.ts`, `components/scoring/editScoreHelpers.ts`).
- **Decisão:** Unificação via Strategy (`format-rules.ts` / interface de regras de formato). Cada formato encapsula: `setsToWin`, `gamesToTiebreak`, `usesNoAd`, `isMatchTiebreak`, `initialGames` e ativação de tiebreak no set final.
- **Formatos suportados:** `BEST_OF_3`, `BEST_OF_3_NO_AD`, `BEST_OF_3_MATCH_TB`, `BEST_OF_5`, `MATCH_TB_10`, `PRO_SET_8`, `SHORT_SET_2V2_NO_AD`.
- **`SHORT_SET_2V2_NO_AD` ("Sets Curtos 2/2"):** sem vantagem (ponto decisivo em 40-40). Os sets 1 e 2 **começam em 2-2** (`getInitialGames`) e terminam em **6** (por 2 de diferença; 6-6 → tiebreak de 7 pontos, set 7-6). O 3º set (quando 1x1) é um Match Tiebreak de 10 pontos. O set em andamento sempre existe em `scoreState.sets` (o 2-2 inicial é substituído pelo primeiro game, nunca empilhado). A antiga regra de "4 games / tiebreak em 3-3" foi removida.

### ADR-0004 — Repository Pattern para Acesso a Dados
- **Problema:** Singleton global do `PrismaClient` importado indiscriminadamente em controllers e services, violando DIP e dificultando mocks unitários.
- **Decisão:** Adoção do Repository Pattern (`src/services/matchRepository.ts`). Controllers HTTP não devem abrir transações Prisma diretas; a orquestração de persistência pertence aos repositories e services com suporte a `tx?: Prisma.TransactionClient`.

### ADR-0005 — Matriz de Capabilities para RBAC e Alinhamento com RLS
- **Problema:** A hierarquia linear numérica legada (`ROLE_HIERARCHY`: ADMIN > GESTOR > COACH > ATHLETE > SPECTATOR) fazia com que `COACH` herdasse cegamente capacidades de atleta (`ATHLETE`), quebrando os limites de perfil nos testes E2E (`05-role-boundaries.spec.ts`).
- **Decisão:** Adoção de matriz de permissões granulares por capabilities (`AppAction`) em `src/lib/auth.ts`:
  - `hasPermission(role: Role, action: AppAction): boolean` — verificação $O(1)$ de capacidade.
  - `requirePermission(request: NextRequest, action: AppAction)` — guard HTTP (401/403).
  - `withPermissionHandler(request, action, handler)` — wrapper de execução RLS.
  - Ações tipadas: `manage:users`, `manage:clubs`, `view:all_matches`, `score:match`, `view:tactical_stats`, `annotate:session`, `play:match`, `view:own_stats`, `view:public_matches`.

### ADR-0006 — Ciclo de Vida e Expiração de Sessões de Anotação (Locks Órfãos)
- **Problema:** Sessões de anotação concorrente (`MatchAnnotationSession`) permaneciam ativas indefinidamente quando anotadores fechavam o navegador ou perdiam sinal, travando anotações subsequentes.
- **Decisão:** Lease com timeout de inatividade de **4 horas** via `cleanupStaleSessions` (`src/services/sessionService.ts`). Sessões inativas há mais de 4h têm status transicionado para `ABANDONED` e lock liberado (`isActive: false`), mantendo snapshot para auditoria.

### ADR-0007 — Separação Conceitual entre User (Conta) e Player (Atleta)
- **Problema:** A tabela legada `Player` acumulava credenciais de acesso (`email`, `passwordHash`, `role`) com dados desportivos de quadra (`ranking`, `dominance`, `backhand`), impedindo o cadastro de atletas mirins sem e-mail ou o gerenciamento de múltiplos atletas por um treinador.
- **Decisão:** Desacoplamento arquitetural em fases:
  - **Fase Vigente:** Garantia de compatibilidade mantendo `model Player` com `createdByUserId`. O atleta só edita a si mesmo (`user.id === player.id`), enquanto treinadores e gestores administram os atletas por eles criados (`user.id === player.createdByUserId`).
  - **Fase Alvo:** Separação definitiva no banco entre tabela `User` (autenticação e tenancy) e `PlayerProfile` (dados desportivos e histórico em quadra).

### ADR-0008 — Pool de Ecossistema: identidade global, clube como vínculo (2026-10-26)
- **Problema:** O RKT vai evoluir para um ecossistema de tênis (clubes, treinadores, atletas, torneios, federações). Se atletas, treinadores ou partidas "pertencerem" a um clube, trocar de clube, atuar de forma avulsa ou participar de torneios entre clubes exigirá migração de dados.
- **Decisão:**
  - **Identidade é global:** atleta = `Player` + `User` com CPF único (e código curto público); treinador = `User` com `Membership TREINADOR`; partida = `Match`. Nenhum deles pertence a um clube.
  - **Clube/CT é vínculo:** `PlayerCT` e `Membership(ctId)` carregam `status`, `since` e `endedAt`. Desvincular **encerra o vínculo e nunca apaga** atleta, treinador ou partida.
  - **`Match.ctId` é contexto, não propriedade:** registra em nome de qual clube a partida ocorreu. A partida não muda de dono quando o atleta troca de clube; o histórico individual do atleta é sempre completo.
  - **Visibilidade por vínculo ativo**, calculada em `src/core/access/visibility.ts` e `scope.ts`, nunca por coluna de "dono" nas tabelas.
  - **Avulso → clube sem perda:** vincular atleta avulso a treinador e/ou clube só **adiciona** vínculo.
  - **Saída de clube:** atleta de clube só é desvinculado pelo gestor (ou Suporte). Não existe "sair do clube" feito pelo atleta.
  - **Sem coluna nova de tenant.** Liga, federação ou torneio multi-CT entram no futuro como novo tipo de vínculo, no molde de `Membership`.
- **Critério transversal:** nenhuma mudança pode introduzir `onDelete: Cascade` de dado esportivo a partir de CT, nem filtro de leitura que dependa de "o CT é dono". CT nunca é apagado, apenas `SUSPENDED`.
- **Plano:** `docs/PLANO_MENU_PERFIL_POOL_ECOSISTEMA_2026-10-26.md`.

### ADR-0009 — Menu por Vínculo (soma de seções) (2026-10-26)
- **Problema:** O menu lateral é único e fixo (`DashboardChrome.tsx`), com variação apenas para ADMIN. Uma conta pode acumular papéis (gestor + treinador + atleta), então o menu não pode ser por "tipo de usuário".
- **Decisão:**
  - O menu é calculado por uma **função pura** `buildMenu(ctx)` em `src/core/access/menu.ts`, que recebe o contexto de vínculos e devolve **seções** na ordem fixa: Operação → Atleta → Treinador → Gestão do Clube → Suporte → Admin, mais rodapé (Dados Pessoais, Tema, Sair).
  - Cada conta recebe a **soma** das seções dos seus vínculos; item repetido aparece uma única vez.
  - Gestor com CT `SUSPENDED` perde apenas a seção Gestão do Clube.
  - Itens ainda não desenvolvidos (Financeiro, Torneios) aparecem **desabilitados** com selo "Em breve".
  - `mustChangePassword` oculta o menu (só `/trocar-senha`). O item "Aguardando" sai do menu.
  - **O menu orienta, a API protege:** esconder um item nunca substitui `can()`/`withAccessHandler` na rota.
- **Consequência:** `/api/auth/me` passa a devolver, de forma aditiva, o contexto de atleta e treinador necessário para montar o menu.
- **Plano:** `docs/PLANO_MENU_PERFIL_POOL_ECOSISTEMA_2026-10-26.md`.

### ADR-0010 — Identidade, CPF por Hash e Níveis de Atleta (2026-10-27)
- **Problema:** Atletas cadastrados de forma rápida por anotadores e treinadores não possuem conta de usuário (`User`), mas precisam ser identificados univocamente no pool global sem expor CPF em texto claro e em conformidade estrita com a LGPD.
- **Decisão:**
  - **Níveis de Atleta:** N0 (Provisório Básico: Nome + metadado esportivo), N1 (Identificado: Nome + nascimento + CPF), N2 (Confirmado: Conta ativa vinculada).
  - **CPF em Hash no Player:** `Player` guarda `cpfHash` gerado via HMAC-SHA256(`cleanCpf(cpf)`, `CPF_HASH_PEPPER`) e `cpfLast2` (últimos 2 dígitos para exibição mascarada `***.***.**9-12`). O CPF em texto pleno reside exclusivamente em `User.cpf`.
  - **Índice Único Parcial:** `@unique` parcial em `Player.cpfHash` (`WHERE cpfHash IS NOT NULL`), garantindo unicidade de atletas identificados no pool.
  - **Giro de Pepper:** A rotação de `CPF_HASH_PEPPER` invalida os hashes existentes; o segredo deve ser tratado como chave mestra criptográfica irreversível.
- **Plano:** `docs/archive/PLANO_POOL_BUSCA_CADASTRO_ATLETAS_E_CLAIM_2026-10-27.md`.

### ADR-0011 — Claim Imediato por CPF + Data de Nascimento (Riscos Aceitos) (2026-10-27)
- **Problema:** Atletas criados provisoriamente por terceiros precisam assumir o controle do seu histórico esportivo ao criar conta sem fricção burocrática e sem sobrecarregar a equipe de suporte.
- **Decisão:**
  - **Claim Automático:** Se um usuário se cadastra com `role = ATLETA` e o par `(CPF, data de nascimento)` coincidir perfeitamente com um `Player` no estado `PROVISIONAL`, a vinculação é realizada imediatamente na transação de cadastro, promovendo o atleta a `CONFIRMED`.
  - **Proteção a Menores:** Menores de 18 anos nunca são reivindicados automaticamente; exigem vínculo de responsabilidade (`GuardianLink`) e registro de consentimento (`ConsentRecord`).
  - **Riscos Aceitos e Mitigações:**
    - *Apropriação por conhecimento de dados alheios:* Mitigado por validação estrita de dígitos mod 11, rate limit no signup, mensagens genéricas sem confirmação prévia de existência, registro em `AuditLog` e reversão administrativa via Suporte da Plataforma.
- **Plano:** `docs/archive/PLANO_POOL_BUSCA_CADASTRO_ATLETAS_E_CLAIM_2026-10-27.md`.

### ADR-0012 — Pool de Partidas Públicas e Nickname de Atleta (2026-11-09)
- **Problema:** a mesma partida real pode ser anotada por vários usuários; hoje cada anotação é privada e não há como um treinador do CT-A encontrar a partida do CT-B. Atletas também não têm um identificador legível (o `athleteCode` é opaco) nem controle sobre aparecer em buscas.
- **Decisão:**
  - **Template é cartaz:** `Match.isPublicTemplate = true` reutiliza o model existente, sem `PointLog` próprio e sem `MatchAnnotationSession`. É apenas metadado do evento.
  - **Anotação derivada é soberana:** cada usuário cria um `Match` com `sourceMatchId` apontando para o template. `PointLog`, placar e ciclo de vida são independentes; não existe relatório comparativo.
  - **Um template, uma anotação ativa por usuário:** criação duplicada responde `409 ALREADY_ANNOTATING` com o `matchId` existente.
  - **Edição propaga metadados:** somente `PROPAGABLE_FIELDS` do template são copiados para derivadas em `SCHEDULED`/`IN_PROGRESS`; `FINISHED`/`CANCELLED` permanecem intocadas.
  - **Encerramento do template é soft-delete** (`deletedAt`/`deletedBy`) pelo criador; derivadas continuam acessíveis.
  - **Visibilidade da listagem por perfil:** Admin/Suporte irrestrito; Gestor vê o CT e as derivadas anotadas por membros ativos; demais veem apenas o que criaram. Templates ficam fora de `GET /api/matches` (têm `GET /api/matches/pool`).
  - **Nickname é identidade escolhida:** `Player.nickname` é único globalmente e normalizado (minúsculas). `poolVisible` é opt-in (`false` por padrão) e só pode ser ligado por menor com `ConsentRecord` `POOL_VISIBILITY` ativo. O nickname só é exposto no pool com opt-in e nunca para menores.
- **Consequência:** nenhuma tabela nova; duas colunas em `Match`, três em `Player` e um valor de enum. Templates e derivadas compartilham os mesmos contratos de leitura, diferenciados por `isPublicTemplate`/`sourceMatchId`.
- **Plano:** `docs/archive/PLANO_POOL_PARTIDAS_PUBLICAS_E_NICKNAME_ATLETA_2026-11-09.md`.

### ADR-0013 — Cadastro de Responsável Legal atômico e indicação de equipe técnica (2026-11-18)
- **Problema:** a opção única "Responsável / Espectador" no `/signup` misturava duas contas incompatíveis (espectador sem tutela × responsável legal de menor), não existia monotutela no cadastro e não havia como o responsável indicar CT/treinador sem expor dados do menor.
- **Decisão:**
  - **Duas contas separadas:** `SignupRole` inclui `'RESPONSAVEL'`; `ESPECTADOR` volta a ser apenas espectador.
  - **Transação única:** `POST /api/auth/signup` com `role: RESPONSAVEL` grava `(User, Player, GuardianLink, ConsentRecord)` em uma única transação (`signup-guardian*.logic.ts`), com auto-login (`claim ax: 'RESPONSAVEL'`) e redirect para `/responsavel`.
  - **Monotutela estrita:** existe no máximo um `GuardianLink ACTIVE` por `playerId`; violação responde `409 MONOTUTELA_CONFLICT`.
  - **Tríade de consentimentos:** `DATA` obrigatório; `BROADCAST` e `STATS` opcionais; gravados como `ConsentRecord` no mesmo commit.
  - **Busca autenticada, nunca pública:** `GET /api/entities/search` exige sessão (fora de `PUBLIC_ROUTES`) para impedir enumeração de nomes de menores (LGPD §13.4); `q ≥ 2`, `limit ≤ 10`, cursor estável `(name,id)` base64url.
  - **Indicação sem acesso prematuro:** `POST /api/guardians/me/indicate-staff` (escopo `RESP`, permissão `guardian:link`) emite token opaco (`randomBytes(32)` + hash sha256, TTL 7 dias) em `coach_invitation_tokens`; vínculos de equipe nascem `PENDING` e audit `GUARDIAN_STAFF_INDICATED`. A URL do convite aponta para `/signup?perfil=TREINADOR&convite=<token>`.
- **Consequência:** migration `20261118000000_add_coach_invitation_tokens`; **follow-up N12** em `TASKS.md` (página de resgate do convite ainda não existe); o onboarding do responsável é modal de 3 etapas desacoplado em `src/app/signup/responsavel-*.tsx`.
- **Plano:** `docs/archive/PLANO_CADASTRO_RESPONSAVEL_ESPECTADOR_E_INDICACAO_2026-11-18.md`.

---

## 7. Padrões de Infraestrutura Transversal

Padrões canônicos de implementação adotados em todo o backend:

### 7.1 Error Handling Centralizado
- **Backend:** Todas as rotas de API tratam erros exclusivamente via `reportApiError(error)` (`src/lib/api-response.logic.ts`, re-exportado por `src/lib/api.logic.ts`). Stack traces são ocultados em produção e respostas seguem o formato padronizado `{ error, message, details, data }`.
- **Classes Tipadas:** Utilizar a hierarquia canônica de `ApiError` (`src/lib/errors.ts`):
  - `ValidationError` (400)
  - `UnauthorizedError` (401)
  - `ForbiddenError` (403)
  - `NotFoundError` (404)
  - `ConflictError` (409)
- **Frontend:** Tratamento de falhas por rota via `error.tsx` e fallback global de aplicação via `global-error.tsx`.

### 7.2 Paginação por Cursor
- **Envelope de Resposta Padrão:** Todas as listagens paginadas retornam:
  ```json
  {
    "data": {
      "<nome da entidade — ex.: players, matches, ...>": [...],
      "nextCursor": "cuid_ou_null"
    }
  }
  ```
- **Contrato de Requisição:** Query params padronizados via Zod: `cursor` (string opcional) e `limit` (número inteiro, default `20`, máximo rígido `100` para prevenção de DoS).

### 7.3 Contexto de Segurança RLS na Aplicação
- **Isolamento via `AsyncLocalStorage`:** Gerenciado por `src/lib/rls-context.ts` para evitar vazamentos de contexto assíncrono entre requisições concorrentes.
- **Helper de Execução Segura:** Utilizar `runWithRLS(user, async () => { ... })` com garantia de cleanup automático (`finally { rlsStorage.disable() }`).
- **Filtro Automático de Queries:** Utilizar `withRLSFilter(query, filterFn)` para aplicar restrições de tenant/ownership automaticamente (ex: `createdByUserId`), ignorando o filtro caso o perfil seja `ADMIN`.

### 7.4 Validação Contratual com Zod
- **Schemas Centralizados:** Localizados em `src/schemas/contracts.ts` e arquivos de domínio em `src/schemas/`.
- **Helper Canônico:** Consumo em API routes via `const body = await validatedRequest(request, Schema)` (`src/lib/api-response.logic.ts`, re-exportado por `src/lib/api.logic.ts`), eliminando validações manuais dispersas.

