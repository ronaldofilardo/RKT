# Plano de Performance — Perfil Gestor & Anotação (`/scoring`) (Onda 1 → 4)

## Contexto & Objetivo
- **Projeto**: `c:\apps\RKT`
- **Objetivo**: Reduzir drasticamente a latência de carregamento das abas do Perfil Gestor (especialmente `/api/gestor/matches`, atualmente >90s para ~60 partidas em produção no Neon) e eliminar gargalos/risco de deadlock no salvamento durante a anotação de partidas (`POST /api/matches/[id]/point` e `PATCH /api/matches/[id]/state`), executando a **Onda 1 → 4** (maior ganho, menor risco) fatia por fatia.
- **Escopo fora desta spec (Onda 5 → 6 futura)**: Reescrita do `OR` de `gestor-matches` para `UNION` 2-step + batch `coachAthleteLinks`, paginação server-side coordenada (API + Front) em `/api/gestor/matches` e `/api/gestor/affiliates`, e `loadingTab` em `use-gestor-dashboard-data.ts`.
- **Standards / Referências**: `docs/ARCHITECTURE.md`, `docs/RULES.md`, `docs/MEMORY.md`, STE-DEV v3.4.1 (`R-03`, `R-10`, `R-15`), Elephant–Goldfish Model (EGM).

## Requisitos & Critérios de Aceitação
- [ ] Baseline de testes 100% verde antes da primeira edição (STE-DEV R-15).
- [ ] Migration Prisma determinística (`R-10`) criando os 5 índices ausentes em `Match`.
- [ ] `/api/gestor/matches` nunca serializa `scoreState.history` para o cliente, mantendo intactas partidas legadas sem `PointLog` (`src/core/scoring/timeline-rebuild.ts:45`).
- [ ] `PATCH /api/matches/[id]/state` deixa de re-injetar `history` completo em `Match.scoreState` para partidas com `PointLog`, preservando `MatchScoreEdit` e `/report`.
- [ ] Todas as rotas `/api/gestor/*` compartilham a mesma chave de cache de `getActor()` com `withAccessHandler` (eliminando a 2ª query de 6 tabelas em cold start, sem quebrar mocks de caracterização).
- [ ] `POST /api/matches/[id]/point` não chama `getActor()` morto, não faz `include` dos 4 `Player`, não chama `resolveCtAccessLevel` dentro de `prisma.$transaction` (elimina risco de deadlock `P2024` no pool Neon `connection_limit=5`) e não executa `updateMany` incondicional em `PointLog`.
- [ ] Nenhum arquivo criado ou alterado viola STE-DEV R-03 (100 linhas/arquivo padrão; complexidade <= 15; sem novos `eslint-disable` ou `as any`).

## Mapa de Arquivos, Papéis e Limites (STE-DEV R-03)

| Arquivo | Papel | Atual (linhas) | Limite R-03 | Observação |
|---|---|---|---|---|
| `prisma/schema.prisma` | Schema declarativo (`Match` + 5 índices) | 1106 | Exceção declarativa (schema) | Apenas índices em `model Match` |
| `src/app/api/gestor/_logic.ts` | Resolução de `ctId` do gestor | 20 | 100 | Alinha chamada `getActor` |
| `src/app/api/gestor/matches/gestor-matches.logic.ts` | Carregamento de partidas do CT | 85 | 100 | Extrair helper `gestor-match-score-strip.logic.ts` (<= 40L) |
| `src/app/api/gestor/matches/gestor-external-matches.logic.ts` | Carregamento de partidas externas | 49 | 100 | Reusar `gestor-match-score-strip.logic.ts` |
| `src/app/api/gestor/matches/gestor-match-score-strip.logic.ts` *(novo)* | Sanitização de `scoreState` sem `history` | 0 | 40 (meta) / 100 | Helper puro compartilhado |
| `src/hooks/useScoringHandlers.persistence.ts` | Retry/persistência `PATCH /state` | 95 | 100 | Alteração pontual <= 3 linhas, sem crescer arquivo |
| `src/app/api/matches/[id]/point/route-transaction.logic.ts` | Orquestração da transação de ponto | 90 | 100 | Remove `getActor` morto + move `resolveCtAccessLevel` para fora da `$transaction` (manter <= 95L) |
| `src/app/api/matches/[id]/point/route-load.logic.ts` | Leitura inicial da partida no ponto | 89 | 100 | Reduz linhas ao trocar `include` por `select` e remover `resolveCtAccessLevel` |
| `src/app/api/matches/[id]/point/route-sequence.logic.ts` | Resolução do próximo `sequenceNumber` | 39 | 100 | Reduz linhas ao remover `updateMany` redundante |
| `src/services/ct-billing-guard.ts` | Guarda de acesso/billing do CT | **116** *(viola R-03)* | 100 | **Obrigatório extrair** cache para `ct-billing-cache.logic.ts`, reduzindo este arquivo para < 100L |
| `src/services/ct-billing-cache.logic.ts` *(novo)* | Cache TTL 60s + invalidação de acesso CT | 0 | 50 (meta) / 100 | `invalidateCtAccessCache(ctId)` |

> **Nota de lint**: O repositório utiliza `.eslintrc.json` legado; toda validação final executará comandos via `rtk` (`pnpm test`, `tsc --noEmit`, `pnpm lint`) e contagem PowerShell de linhas prevista na skill EGM.

## Plano de Implementação por Fatias (The Elephant)

### Fatia 0 — Baseline Verde (STE-DEV R-15)
Executar antes de qualquer edição de código ou schema:
1. Testes de caracterização e unitários de Gestor: `src/app/api/gestor/matches/__tests__/` e `src/app/api/gestor/__tests__/`.
2. Testes de Scoring e Billing Guard: `src/app/api/matches/[id]/point/`, `src/hooks/__tests__/useScoringHandlers.persistence*.test.ts` e `src/services/__tests__/ct-billing-guard*`.
3. Type-check global: `npx tsc --noEmit`.

### Fatia 1 — Índices em `Match` (Migration Prisma, R-10)
1. Adicionar em `model Match` (`prisma/schema.prisma`):
   - `@@index([ctId, deletedAt, createdAt(sort: Desc)])`
   - `@@index([player1Id, createdAt(sort: Desc)])`
   - `@@index([player2Id, createdAt(sort: Desc)])`
   - `@@index([player1PartnerId])`
   - `@@index([player2PartnerId])`
2. Gerar migration numerada via `prisma migrate dev --create-only` e revisar o SQL gerado (avaliar `CREATE INDEX CONCURRENTLY` para aplicação em produção sem lock de escrita).

### Fatia 2 — Eliminação de `scoreState.history` no tráfego do Gestor e no `PATCH /state`
1. Criar helper puro `src/app/api/gestor/matches/gestor-match-score-strip.logic.ts` (<= 40 linhas) que extrai apenas `{ state }` (ou estado normalizado sem `history`) antes de serializar a resposta de `/api/gestor/matches`, aplicando em `gestor-matches.logic.ts` e `gestor-external-matches.logic.ts`. Avaliar projeção direta no SQL (`"scoreState" -> 'state'`) respeitando `runWithRLS` para nem trafegar o blob do Neon até o Node.
2. Em `src/hooks/useScoringHandlers.persistence.ts:38`, enviar `scoreState: { state, history: [] }` (ou omitir `history` quando a partida já persiste pontos em `PointLog`), preservando `MatchScoreEdit` (que salva `previousScoreState` no banco) e **sem** executar limpeza destrutiva em partidas legadas com `pointLog.count === 0` (`timeline-rebuild.ts:45`).
3. *(Etapa separada opcional pós-deploy)*: backfill SQL seguro em produção limpando `scoreState.history` **apenas** onde `EXISTS (SELECT 1 FROM "PointLog" pl WHERE pl."matchId" = "Match".id)` e `jsonb_array_length("scoreState"->'history') > 0`.

### Fatia 3 — Alinhamento de cache `getActor()` em todas as abas `/api/gestor/*`
1. Em `src/app/api/gestor/_logic.ts:10`, alterar `await getActor(user.id)` para `await getActor(user.id, user.contextId, undefined, user.activeArea)`.
2. **Efeito**: A chave de cache passa a coincidir com `withAccessHandler` (`${userId}:${contextId}:${activeArea}`), eliminando a 2ª consulta de 6 tabelas em cold start sem alterar assinatura nem quebrar mocks de testes.

### Fatia 4 — Limpeza do caminho quente de `POST /api/matches/[id]/point`
- **4a**: Remover `const actor = userId ? await getActor(userId) : null;` em `route-transaction.logic.ts:25` (e parâmetro morto `actorPlayerId` se não exigido por testes).
- **4b**: Em `route-load.logic.ts:22-27`, substituir `include: { player1: true, player2: true, player1Partner: true, player2Partner: true }` por `select` estrito dos campos escalares de `Match` efetivamente lidos na transação (zero JOINs com `Player`).
- **4c**: Criar `src/services/ct-billing-cache.logic.ts` (cache em memória TTL 60s + `invalidateCtAccessCache(ctId)`), reduzindo `ct-billing-guard.ts` para < 100 linhas. Chamar `invalidateCtAccessCache(ctId)` nos pontos de mutação de assinatura/isenção:
  - `src/app/api/webhooks/asaas/webhook-payment.logic.ts`
  - `src/app/api/webhooks/asaas/webhook-subscription.logic.ts`
  - `src/app/api/checkout/create-session/checkout-session.logic.ts`
  - `src/app/api/admin/clubs/route.ts`
  Em `route-transaction.logic.ts`, checar `resolveCtAccessLevel(match.ctId)` **fora** da `prisma.$transaction` (ou passar `tx` quando não houver cache hit), eliminando a abertura de 2ª conexão simultânea no pool Neon (`connection_limit=5`).
- **4d**: Confirmar via query read-only em produção que não existem linhas antigas com `voidedAt IS NOT NULL AND sequenceNumber IS NOT NULL` (se existirem, limpar uma única vez via script/migration) e remover o `tx.pointLog.updateMany` incondicional de `route-sequence.logic.ts:10-15`, pois `point-void-delete.logic.ts:46` e `match-service-voidpoint.logic.ts:25,45` já gravam `sequenceNumber: null` ao anular.

## Auditoria de Risco & Pontos Cegos (The Goldfish)
- **Premissas Verificadas**:
  1. `findMatchWithPlayers` (`route-load.logic.ts:25`) não tem nenhum consumidor usando campos de `Player` além das FKs escalares já presentes em `Match`.
  2. `timeline-rebuild.ts:45` retorna `history` quando `pointLogs.length === 0`; partidas legadas sem `PointLog` dependem desse snapshot e ficam protegidas.
  3. `point-void-delete.logic.ts:46` e `match-service-voidpoint.logic.ts:25,45` já zeram `sequenceNumber: null` no momento da anulação.
- **Risco de Regressão em Código Existente**: **Baixo** — mocks de `getGestorCtId` preservados; invalidação explícita de cache TTL nos webhooks Asaas e rota admin; opção `CONCURRENTLY` prevista para índices em produção.
- **Conformidade de Padrões (`standards` & R-03)**: **OK** — split obrigatório previsto em `ct-billing-guard.ts` (116L → <100L) e extração de helper dedicado em `gestor-matches`.
- **Economia de Tokens & Bypass de Lint**: Validações via `rtk` por fatia; **nenhum** `eslint-disable` ou `as any` novo necessário.
- **Veredito do Goldfish**: **APROVADO PARA EXECUÇÃO** (fatia por fatia, iniciando pela **Fatia 0 — Baseline R-15**).
