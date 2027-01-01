# RULES — RKT (RKT App)

> Diretrizes de código do sistema. **Este é um dos 6 arquivos-canônico** (ver `AGENTS.md`).
> **Data da análise:** 2026-12-31 · **Referência:** `HEAD a7d58a3b` (CI/Stryker, R-03/R-15, CWE-598, `P2002`/ADR-0011 e cache compartilhado)

---

## 1. Princípios Gerais Identificados no Código

1. **Separação por responsabilidade (SRP)**
   - `src/core/` = regra pura sem I/O (`engine.ts`, `report/*`).
   - `src/services/` = orquestração de negócio + persistência.
   - `src/hooks/` = estado/orquestração de UI.
   - `src/lib/` = infraestrutura transversal (auth, RLS, logger, erros, offline).
   - `src/schemas/` = contratos de dados (Zod) isolados da implementação.

2. **Núcleo agnóstico e testável** — `ScoringEngine`, `access`, `billing` e `legal-acceptance.logic.ts` são os alvos puros de mutation testing (`stryker.config.json`, 13 módulos, sem `types.ts`).

3. **Fail loud com erro tipado** — `ApiError` (`src/lib/errors.ts`, `src/lib/errors.domain.ts`) + `reportApiError` (`src/lib/api-response.logic.ts`) + `src/lib/prisma-error.logic.ts` (`P2002` → `ConflictError`, incluindo mensagem anti-enumeração ADR-0011 em cadastros) centralizam o tratamento de erro das APIs.

4. **Idempotência e auditabilidade** — `PointLog.clientEventId` e `sequenceNumber` são únicos por partida; `voidedAt`/`voidedByUserId`/`voidReason` registram anulação de ponto; `MatchComment.deletedByUserId` registra autoria de exclusão; `MatchScoreEdit` guarda snapshots antes/depois; `AuditLog` mantém hash-chain imutável (`chainSeq`/`prevHash`/`hash`).

5. **Segurança por padrão** — **121 das 186 rotas** passam por `withAccessHandler` (que executa `runWithRLS`), **2** por `withRLSHandler` direto e **1** por `withPermissionHandler`; autorização efetiva pelas matrizes `can`/`ROLE_PERMISSIONS`; headers de segurança globais; middleware limpa headers forjados e aplica blindagem CWE-598 (`stripSensitiveQueryRedirect`).

6. **Acessibilidade como requisito** — `jsx-a11y` com regras `error` + testes E2E com `expectNoAxeViolations`.

7. **Characterization-First** — nenhum refactor de legado sem testes `*.characterization.test.ts` verdes primeiro (seção 7).

8. **Anti-regressão de design** — `pnpm test:design` valida o Telemetry Design System; classe genérica de Tailwind (`bg-gray-*`, `bg-sky-*`, `bg-emerald-*`) é proibida em páginas-chave.

9. **Baby steps e código mais limpo** — mudanças pequenas, testadas a cada passo; "deixe o código mais limpo do que encontrou"; refatoração que não melhorar deve ser revertida.

---

## 2. Padrões de Tipagem (TypeScript)

`tsconfig.json`:

| Opção | Valor | Efeito |
|---|---|---|
| `strict` | `true` | Checagem estrita |
| `noUnusedLocals` | `true` | Sem variáveis mortas |
| `noUnusedParameters` | `true` | Sem parâmetros mortos |
| `noEmit` | `true` | Checagem apenas (`pnpm typecheck`) |
| `isolatedModules` | `true` | Compatibilidade com transpilação por arquivo |
| `moduleResolution` | `bundler` | Resolução moderna |
| `jsx` | `preserve` | Deixa o Next controlar o JSX |
| Paths | `@/*` → `./src/*` | Imports absolutos obrigatórios na prática |

Excluídos do typecheck: `prisma`, `scripts`, `e2e`, `tests`, `**/__tests__`, `*.test.*`, `*.spec.*`.

Comando: `pnpm typecheck`.

---

## 3. Linting (ESLint) — `.eslintrc.json`

- **Base:** `next/core-web-vitals` + `plugin:jsx-a11y/recommended`.
- **Plugin ativo:** `jsx-a11y`.

**Regras em nível `error`:** `alt-text`, `anchor-has-content`, `anchor-is-valid`, `aria-activedescendant-has-tabindex`, `aria-role`, `aria-props`, `heading-has-content`, `html-has-lang`, `interactive-supports-focus`, `role-has-required-aria-props`, `role-supports-aria-props`.

**Regras em nível `warn`:** `click-events-have-key-events`, `control-has-associated-label`, `label-has-associated-control`, `no-autofocus`, `no-noninteractive-element-interactions`, `no-noninteractive-element-to-interactive-role`, `no-noninteractive-tabindex`, `no-redundant-roles`, `no-static-element-interactions`, `tabindex-no-positive`.

**Overrides ativos em `.eslintrc.json` (4 blocos):**
1. **Global produção** (`src/**/*.{ts,tsx}`, excluindo `**/*.test.*`, `**/*.spec.*`, `**/*.d.ts`, `**/__tests__/**`): `complexity: warn` (`max: 15`), `max-lines: warn` (`max: 100`, `skipBlankLines`, `skipComments`).
2. **Exceção declarativa:** `src/schemas/match.ts` (`max-lines: off`, marcada com `ste-exception R-03`).
3. **Lista ratcheted de produção:** `complexity: error` (`max: 15`), `max-lines: error` (`max: 100`), `max-lines-per-function: warn` (`max: 100`).
4. **Lista ratcheted de testes (R-15):** `complexity: error` (`max: 6`), `max-lines: error` (`max: 120`), `no-restricted-syntax: error` (proíbe `if`, `switch`, `for`, `for...of`, `for...in`, `while`, `do/while`, `try/catch` e operador ternário).

**Guardrails adicionais pós-24/12:** blindagem CWE-598 (`form-method-post-guard.test.ts`, `logger-redact.logic.ts`, `stripSensitiveQueryRedirect` no middleware), cache compartilhado no servidor (`src/lib/server-cache.logic.ts` com `unstable_cache`/`revalidateTag`) e tratamento padronizado `P2002`/`ConflictError` (`src/lib/prisma-error.logic.ts`).

Comando: `pnpm lint` (`next lint`). O build **não ignora** lint (`eslint.ignoreDuringBuilds: false`).

---

## 4. Formatação

- **Não há Prettier** — nenhum `.prettierrc*` nem `prettier.config.*` no repositório. O formate é o padrão do ESLint/Next.
- **Husky + lint-staged** estão declarados no `package.json` (`pre-commit: lint-staged` → `node scripts/validate-characterization.js`), **porém o diretório `.husky/` não existe** — o hook provavelmente não está ativo. *(Itens de dívida: verificar ativação.)*

---

## 5. Qualidade e Testes

| Ferramenta | Configuração | Comando |
|---|---|---|
| **Jest** (unitário/integração) | `jest.config.js` — env `node`, roots `src/`, setup `tests/setup.ts` | `pnpm test` |
| **Cobertura mínima** | statements **65%**, branches **80%**, functions **60%**, lines **65%** | `pnpm test:coverage` |
| **Testes de design** | `design-pattern.characterization`, `dual-theme.characterization`, `telemetry-integrity`, `tailwind-utilities` | `pnpm test:design` |
| **Testes de componente** | `jest.components.config.js` — ambiente **jsdom** | `pnpm test:components` |
| **E2E** | `playwright.config.ts` — 1 worker, retries 2 em CI, axe-core | `pnpm test:e2e` |
| **Mutation** | `stryker.config.json` — 13 módulos puros (`scoring`, `access`, `billing`, `legal-acceptance.logic.ts`); high 80 / low 60 / break 50 | `pnpm test:mutation` |
| **Testes pulados proibidos** | `scripts/check-no-skipped-tests.mjs` | dentro de `test:strict` |
| **Armadilhas de teste** | `scripts/check-test-mock-traps.mjs` | `pnpm check:mock-traps` (dentro de `test:strict`) |
| **Spec drift** | `scripts/validate-spec-drift.mjs` | `pnpm spec:validate` |
| **Setup de ambiente de teste** | cria/recria `racket_mvp_test` | `pnpm test:setup` |

**Suíte estrita (validação obrigatória):** `pnpm test:strict` = `typecheck` + no-skip-check + **mock-traps-check** + **`check:r03`** + Jest em modo CI e **serializado** (`--runInBand`).

**Armadilhas de teste (validadas por `pnpm check:mock-traps`):**

1. **`jest.mock` + `import { jest } from '@jest/globals'` proibido.** O binding importado **desativa o hoisting do `jest.mock`** pelo SWC (next/jest): os `require()` dos imports são emitidos antes da chamada `jest.mock(...)` e o módulo mockado é capturado **real** (sintoma: `TypeError: ...mockResolvedValue is not a function`). Correção: remover `jest` do import e usar o **`jest` global** (injetado em todo ambiente Jest; `@types/jest` cobre o tipo).
2. **`@jest-environment` deve terminar no fim da linha.** Formas válidas: `/** @jest-environment jsdom */` ou linha própria dentro do docblock (` * @jest-environment jsdom`). Com texto sobrando na linha, o Jest captura o resto do parágrafo como nome do ambiente ("jsdom ... cannot be found"). O check falha em qualquer linha com a diretiva fora dessas formas (inclusive em comentário `//`, onde a diretiva não seria aplicada).

**Ambientes de teste:** API/domínio rodam em ambiente **node**; componentes em **jsdom**. O banco de CI é PostgreSQL isolado por job; falhas de instalação, geração do Prisma, schema, typecheck, skips, testes ou cobertura **interrompem a pipeline**.

**Isolamento de recursos obrigatório:** todo teste que altera timers, spies, armazenamento, listeners, IndexedDB, EventSource ou BroadcastChannel **deve restaurar o recurso no próprio escopo**. O setup global restaura spies automaticamente, mas **não substitui** a responsabilidade do teste de fechar conexões e remover listeners criados manualmente.

**Estrutura de testes:** colocados em `__tests__/` ao lado do código (`*.test.ts[x]`), com sufixo `.characterization.test.ts` para caracterização e `.regression.test.ts` para regressões.

---

## 6. CI (`.github/workflows/quality.yml`)

Roda em `push` e `pull_request` (Node 22, pnpm 10, PostgreSQL 16 como service):

```
pnpm install --frozen-lockfile --ignore-scripts
→ pnpm audit --prod --audit-level=high
→ pnpm exec prisma generate
→ pnpm lint
→ pnpm db:check:hygiene
→ criação de racket_mvp_shadow + pnpm db:check:drift
→ pnpm exec prisma db push --skip-generate
→ verificação de role non-owner PostgreSQL e contexto RLS transaction-local (`rkt_app_user`)
→ pnpm test:strict (typecheck + no-skips + check:mock-traps + check:r03 + Jest serializado)
→ pnpm test:coverage
```

---

## 7. Política "Characterization-First"

**Regra de ouro:** nenhum refactor no legado sem characterization tests verdes primeiro.

Characterization tests **não testam se o código está certo** — testam **o que o código faz** (comportamento observado), mesmo que tenha bugs.

| Situação | Ação |
|---|---|
| Vai refatorar módulo legado? | ✅ Characterization tests ANTES |
| Vai adicionar feature em módulo existente? | ✅ Characterization tests ANTES |
| Módulo tem bug crítico em produção? | ✅ Characterization tests do bug primeiro |
| Só quer "limpar" código sem mudar comportamento? | ✅ Characterization tests OBRIGATÓRIO |

**Processo (5 passos):**
1. **Mapear comportamentos observados** — ler o código, logs de produção, bugs reportados, testes existentes.
2. **Escrever testes "dumb"** — capturar o que o código **faz**, não o que deveria fazer.
3. **Marcar suspeitas** — comportamentos estranhos viram item em `TASKS.md` (Anexo A — dívida técnica) como `[TD-XXX]`, sem corrigir agora.
4. **Medir cobertura** — `pnpm test:coverage`.
5. **Handoff** — `@qa → @backend` com os resultados.

**Naming:** `*.characterization.test.ts[x]`, em `__tests__/` junto ao código-alvo.

**Enforcement (inativo):** `scripts/validate-characterization.js`, via `lint-staged`, rejeita commits que tocam arquivos listados em `TASKS.md` (Anexos A/B) sem um `*.characterization.test.ts` no mesmo commit. Hoje **não roda** porque `.husky/` não existe (seção 4). Bypass explícito, só para trabalho experimental: `git commit --no-verify`.

---

## 8. Política de Refatoração

**Limites:**

| Métrica | Limite | Ação ao estourar |
|---|---|---|
| Linhas por arquivo | **≤ 100** *(STE-DEV R-03, §8.1 — prevalece sobre o limite legado de 500L)* | dividir em módulos coesos (ou `ste-exception R-03` aprovada) |
| Linhas por função/método | **≤ 30** (ideal ≤ 15) | extrair função |
| Complexidade ciclomática | **≤ 10** | simplificar lógica |
| Cobertura de código | ≥ 80% (alvo) — piso real do Jest: 65/80/60/65 (seção 5) | — |

**Gatilhos para refatorar:** código duplicado em 2+ lugares → extrair; nomenclatura ambígua → renomear; comentário explicando "o quê faz" → substituir por código expressivo; dependência circular → refatorar arquitetura.

**Estratégias de divisão:** `*.service.ts` (negócio) · `*.repository.ts` (dados) · `*.validator.ts` · `*.types.ts` · `*.constants.ts` · `*.utils.ts` · `*.mappers.ts` · subcomponentes de UI.

**Checklist antes de refatorar:**
```
[ ] Testes existentes passando
[ ] Escopo da refatoração definido
[ ] Plano de etapas documentado
[ ] Backups versionados (git)
[ ] CI/CD monitorando
[ ] Revisor/peer identificado
```

**Fluxo:** `IDENTIFICAR → MEDIR → TESTAR → REFATORAR → VERIFICAR → COMITAR` (mensagem `refactor: [o quê]`).

**Anti-patterns proibidos:** God Class · Shotgun Surgery · Divergent Change · Spaghetti Code · Magic Numbers · Deep Nesting (>3 níveis → early returns/extrair métodos).

**Critérios de PR com refatoração:** sem aumento de complexidade acidental · ≤ 100 linhas/arquivo (R-03, §8.1; baseline em `scripts/r03-baseline.json`) · ≤ 30 linhas/função · nenhum novo code smell · cobertura mantida ou aumentada · revisão de 1 peer.

**Armadilhas ao dividir/criar suítes de teste:** nunca combinar `jest.mock` com `import { jest } from '@jest/globals'` (desativa o hoist do SWC e captura o módulo real) e manter `@jest-environment` em docblock de linha única — validado por `pnpm check:mock-traps` (detalhes na seção 5).

---

## 8.1. Regra R-03 — Limite de Arquivo (≤ 100 linhas)

**Regra STE-DEV R-03 (MUST):** Arquivos de produção não devem exceder **100 linhas cruas**.

### Mecanismo Ratchet (Anti-Regressão)
- Baseline congelado em `scripts/r03-baseline.json` — lista violações conhecidas aceitas temporariamente.
- `pnpm check:r03` falha se:
  1. Novo arquivo >100L fora do baseline (nova violação);
  2. Arquivo do baseline **cresceu** (regressão de tamanho);
  3. Arquivo do baseline ficou ≤100L (baseline obsoleto — remover entrada).
- Isenção: cabeçalho com `// ste-exception R-03: <motivo detalhado>`.

### Integração no Pipeline
- `check:r03` roda em `test:strict` (CI + local) e no workflow `quality.yml`.
- **Checklist de PR:** "arquivos alterados ≤ 100L".

### Precedentes de Divisão (Fases 1–3)
| Padrão | Exemplo | Redução |
|---|---|---|
| Extrair seções internas | `gestor/*-section.tsx` | 293→47 |
| Shell + corpo + rodapé (modais) | `ServerEffectModal` | 172→95 |
| Sub-hooks | `NewAthleteModalForm` | 128→60 |
| Linhas/tabela em módulo irmão | `club-matches-table` | 143→<100 |
| Separar validação pura | `db-target.validate.ts` | 216→<100 |

---

## 9. Política de Ambientes e Variáveis — Premissa Inquebrantável P-01

> [!CRITICAL]
> **PREMISSA P-01 (INQUEBRANTÁVEL — TOLERÂNCIA ZERO):**
> 1. **Servidor Local (`development`):** usa **SOMENTE** o banco local `racket_mvp` (loopback: `localhost`, `127.0.0.1`, `::1`). **JAMAIS** conecta ao banco de produção do Neon.
> 2. **Testes (`test`):** rodam **SOMENTE** no banco local `racket_mvp_test` (loopback). Testes nunca usam `racket_mvp` (dev) nem o banco de produção.
> 3. **Produção (`production`):** usa **SOMENTE** o banco do Neon (`*.neon.tech`), provisionado via painel da Vercel / Neon console. Requer marcadores explícitos de deploy (`VERCEL=1` ou `APP_ENV=production`).
> Toda e qualquer alteração de código, script ou pipeline DEVE respeitar esta regra sem exceção. Qualquer violação falha rápido com `DbTargetError`.

| Ambiente | Arquivo `.env` | Variável de Banco | Destino Obrigatório | Propósito |
|---|---|---|---|---|
| `development` | `.env.local` / `.env` | `DATABASE_URL_DEV` | `localhost:5432/racket_mvp` | Desenvolvimento diário |
| `test` | `.env.test` | `DATABASE_URL_TEST` | `localhost:5432/racket_mvp_test` | Unit/E2E/Mutation/Playwright |
| `production` | Painel Vercel/Neon | `DATABASE_URL` | `*.neon.tech/neondb` | Produção em nuvem |

**Regras e Mecanismos de Proteção:**
- **Segregação de Variáveis:** Não existe variável genérica `DATABASE_URL` em ambiente local. Cada ambiente possui sua variável dedicada (`DATABASE_URL_DEV` e `DATABASE_URL_TEST`), eliminando compartilhamento acidental de credenciais.
- **Tripla Barreira de Runtime:**
  1. **Pré-voo (`scripts/db/preflight.ts`):** Todos os comandos do `package.json` (`dev`, `build`, `start`, `test*`, `db:*`) executam o pré-voo antes do processo-alvo, validando host e nome de banco.
  2. **Gate de Deploy (`scripts/db/deploy-migrate.ts` + `src/lib/db/db-direct-url.logic.ts`):** No `build` de produção (`VERCEL_ENV=production` ou `APP_ENV=production` sem `VERCEL_ENV`), valida `DIRECT_URL` direta (sem `-pooler`) e executa `prisma migrate deploy` + `prisma migrate status`, abortando o deploy se houver pendência ou falha (prevenindo `P2022`). Em local/preview não toca o banco de produção.
  3. **Next.js Boot (`src/instrumentation.ts`):** Hook nativo do Next.js valida o alvo no boot do servidor Node.js antes de qualquer requisição.
  4. **Prisma Client Guard (`src/lib/prisma.ts`) & Readiness (`GET /api/health`):** O cliente Prisma obtém a URL validada via `assertDbTarget()` e injeta `datasourceUrl: dbTarget.url`; `/api/health` verifica `SELECT 1` e pendências em `_prisma_migrations`.
- **Proibições Estritas:**
  - **PROIBIDO:** Usar credenciais de produção do Neon em máquinas locais de desenvolvimento ou criar `.env.production` localmente.
  - **PROIBIDO:** Apontar scripts de desenvolvimento para `racket_mvp_test`.
  - **PROIBIDO:** Executar testes contra `racket_mvp` ou produção.
  - **PROIBIDO:** Instanciar `new PrismaClient()` solto em código de aplicação fora de `src/lib/prisma.ts` (ou `scripts/db/script-prisma.ts` em scripts).
- **Git Hygiene:** `.env.local`, `.env.production` são gitignored e **nunca** devem ser commitados. `.env.example` é a referência canônica sem segredos.

**Scripts de Banco:**
- `pnpm db:where` — inspeciona e valida o alvo atual do banco.
- `pnpm db:check:status` — verifica migrations pendentes no banco local (`pnpm dev` exibe aviso não-bloqueante via `scripts/db/check-local-migrations.ts`).
- `pnpm db:check:hygiene` / `pnpm db:check:drift` — gates de CI para exigir migration ao alterar `prisma/schema.prisma` e validar drift incremental em banco shadow.
- `pnpm db:push` / `pnpm db:migrate` / `pnpm db:seed` — executam contra `racket_mvp` local com pré-voo.
- `pnpm test:setup` / `pnpm db:test:create` / `pnpm db:test:push` / `pnpm db:test:seed` — executam contra `racket_mvp_test` local com pré-voo.

**Troubleshooting:**
- *"BLOQUEADO: ambiente development exige banco local"* ➔ Verifique se `DATABASE_URL_DEV` em `.env` aponta para `localhost:5432/racket_mvp`.
- *"BLOQUEADO: ambiente test exige banco local"* ➔ Verifique se `DATABASE_URL_TEST` em `.env.test` aponta para `localhost:5432/racket_mvp_test`.
- *"Database does not exist"* ➔ Execute `pnpm test:setup` (para testes) ou crie `racket_mvp` no PostgreSQL local.

---

## 10. Convenções de Projeto

- **Package manager:** exclusivamente `pnpm` (ou `npx`); **`npm` proibido**.
- **Design system:** somente tokens `telemetry-*`; proibido reintroduzir `bg-gray-*`/`text-gray-*`/`border-gray-*`/`bg-sky-*`/`bg-emerald-*` em `/scoring`, `/dashboard`, `/match/new`, `/atletas` (detalhes em `DESIGN.md` §6).
- **Fronteira de código:** código novo (após 2026-07-20) segue 100% as specs; código legado só é tocado por feature/bug crítico/item de `TASKS.md` (Anexo B — fila de refatoração), com raio mínimo de mudança, teste de caracterização antes (seção 7) e documentação no PR.
- **Handoffs explícitos** entre agentes (`@backend → @qa`, etc.); **fail loud** — sem contexto, parar e pedir.
- **Context isolation** — carregar somente os arquivos do próprio domínio.
- **Única fonte de diretrizes:** `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/RULES.md`, `docs/DESIGN.md`, `docs/TASKS.md`, `docs/MEMORY.md`. Qualquer outro documento de processo é histórico, não vigente.

---

## 11. Padrões de Código Observados (idioma)

- **Inglês** para identificadores, arquivos e mensagens de erro de API (`UNAUTHORIZED`, `SEQUENCE_CONFLICT`).
- **Português** para UI, comentários de domínio e mensagens voltadas ao usuário.
- Nomes de página/rota em português (`/partidasanotadas`, `/aguardandoanotador`).
- Módulos de serviço/helper fragmentados por responsabilidade: `matchService.create.helpers.ts`, `useScoringHandlers.point-sync.ts`, `dashboard.resume.helpers.ts`.
- Export nomeado para componentes (`export function DashboardViewRouter`), default export apenas para pages.
- `'use client'` explícito em páginas com estado/efeitos.

---

## 12. Comandos do Projeto

```bash
pnpm dev              # Desenvolvimento (0.0.0.0:3000)
pnpm build            # Build (prisma generate + help:index + next build)
pnpm help:index       # Gera índice de busca da Central de Ajuda
pnpm start            # Produção
pnpm lint             # ESLint
pnpm typecheck        # TypeScript (tsc --noEmit)
pnpm spec:validate    # Validação de spec drift
pnpm check:r03        # Ratchet de limite de linhas R-03
pnpm check:mock-traps # Armadilhas de teste (jest.mock/@jest-environment)
pnpm test             # Jest (CI serializado)
pnpm test:strict      # typecheck + no-skips + check:mock-traps + check:r03 + Jest serializado
pnpm test:watch       # Jest watch
pnpm test:coverage    # Jest com coverage
pnpm test:components  # Jest (componentes, jsdom)
pnpm test:design      # Anti-regressão Telemetry Design System
pnpm test:e2e         # Playwright
pnpm test:mutation    # Stryker
pnpm test:setup       # Prepara ambiente de teste
pnpm db:push          # Prisma db push
pnpm db:migrate:deploy # Aplica migrations (pnpm db:migrate está desativado)
pnpm db:check:status   # Verifica pendências de migrations no banco local
pnpm db:check:hygiene  # Exige migration ao alterar prisma/schema.prisma
pnpm db:check:drift    # Valida drift incremental em banco shadow (CI)
pnpm db:seed          # Seed do banco
pnpm db:test:create   # Recria banco de teste
pnpm db:test:push     # Schema no banco de teste
pnpm db:test:seed     # Seed do banco de teste
```

---

## 13. Regras de API e Infraestrutura Transversal

1. **Validação Obrigatória com Zod:**
   - Proibido implementar validações manuais de body/query com condicionais soltas.
   - Toda entrada de API deve ser validada via schemas centralizados (`src/schemas/`) consumidos por `await validatedRequest(request, Schema)` (`src/lib/api-response.logic.ts`).

2. **Tratamento de Exceções Padronizado:**
   - Toda rota de API (`route.ts`) deve capturar erros em bloco `try/catch` e delegar a resposta a `return reportApiError(error)`.
   - Lance instâncias da hierarquia `ApiError` (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`). Nunca lance strings puras.

3. **Paginação Estrita em Listagens:**
   - Proibido criar endpoints de listagem que retornem coleções completas sem limites.
   - Endpoints de listagem devem aceitar query params `cursor` e `limit` (validado com teto máximo de 100).
   - O retorno deve sempre seguir o envelope `{ data: { [items]: [...], nextCursor: string | null } }`.

4. **Isolamento de Segurança e RLS:**
   - Rotas autenticadas devem utilizar `withAccessHandler`, `withRLSHandler` ou `withPermissionHandler`.
   - Operações em services que acessem o banco de dados sob tenant devem utilizar `runWithRLS(user, fn)` ou `withRLSFilter`.

