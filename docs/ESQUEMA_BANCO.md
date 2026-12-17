# Esquema do Banco de Dados — RKT

> **Atualizado em:** 2026-12-17

PostgreSQL 16 + Prisma ORM (`prisma/schema.prisma`: **37 models + 27 enums**, **58 migrations**).

Regras de leitura por tabela aplicadas em duas camadas:

1. **Aplicação (autorização efetiva):** `withAccessHandler` / `withRLSHandler` / `withRLSFilter` (`src/lib/access-handler.ts`, `src/lib/auth.ts`, `src/lib/rls-context.ts`) e visibilidade por vínculo ativo (`src/core/access/visibility.ts`, `scope.ts`).
2. **Banco (defesa em profundidade):** políticas RLS criadas nas migrations `add_rls_policies*` (`CREATE POLICY` sobre `current_setting('app.current_user_id'/'app.current_user_role')`). O middleware `set_config` que populava essas variáveis foi removido de `src/lib/prisma.ts` (TD-003 — ver `docs/MEMORY.md`, `docs/TASKS.md`) e a conexão usa a role `neondb_owner`. Onde houver divergência entre as tabelas abaixo e o texto das policies, a autorização aplicável é a da camada de aplicação.

---

## Tabelas Principais

### users
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Próprio registro (via JWT `sub`); ADMIN lê todos; Suporte lê contas de sua jurisdição |
| `name` | String | | Mesmo que acima |
| `email` | String @unique | | Mesmo que acima (mascarado para não-dono) |
| `cpf` | String? @unique | | Apenas o próprio usuário e ADMIN/Suporte (LGPD) |
| `role` | Role @default(ANNOTATOR) | | Próprio registro; ADMIN lê todos |
| `isActive` | Boolean @default(true) | | Próprio registro; ADMIN/Suporte/Gestor lêem |
| `canOperate` | Boolean @default(true) | | Base operacional (anotador/criação); `false` para conta básica de Responsável |
| `billingExempt` | Boolean @default(false) | | Isenção de cobrança por usuário; ADMIN/Suporte/próprio |
| `onboardedAt` | DateTime? | | Data de conclusão do onboarding inicial |
| `sessionVersion` | Int @default(0) | | Próprio registro (invalidação de sessão) |
| `createdAt/updatedAt` | DateTime | | Próprio registro; ADMIN lê todos |

**Quem pode ler:** dono do usuário, ADMIN (todos), Suporte (escopo de suporte).  
**Relação 1:N:** `users` → `memberships`, `players` (via `userId`/`createdPlayers`), `matches` (criados), `annotationSessions`, `scoreEdits`, `comments`, `notifications`, `subscriptions`, `legalAcceptances`, `guardianLinks`, `coachAthleteLinks`, `consentRecords`, `spectatingMatches`, `matchDesignations`.  
**Nota de esquema:** também possui `passwordHash`, `club`, `mustChangePassword`, `tempPasswordExpiresAt` e `lastLoginAt`.

---

### Player (atleta)
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Vínculo ativo (atleta, treinador vinculado, gestor do clube, ADMIN) |
| `name` | String | | Mesmo que acima |
| `nickname` | String? @unique | | Pool público se `poolVisible = true` (opt-in, nunca para menores); caso contrário apenas vínculos ativos |
| `cpf` | String? | | Apenas gestor do clube vinculado e ADMIN (atletas sem conta); atleta com conta usa `User.cpf` |
| `cpfHash` | String? | | Busca/deduplicação (somente serviços internos) |
| `cpfLast2` | String? | | Exibição mascarada (`***.***.**9-12`) para vínculos ativos |
| `poolVisible` | Boolean @default(false) | | Próprio atleta/responsável; ADMIN |
| `identityStatus` | IdentityStatus | | Vínculos ativos; ADMIN |
| `createdByUserId` | String? | | Criador (treinador/gestor), atleta dono, ADMIN |
| `userId` | String? @unique | | Vínculo 1:1 com `User` (conta atleta) |

**Quem pode ler:**  
- Próprio atleta (se vinculado a conta)  
- Treinador com `CoachAthleteLink` ativo  
- Gestor do clube via `PlayerCT`  
- Responsável via `GuardianLink` (menor)  
- ADMIN / Suporte (todos)  
- Público autenticado apenas se `poolVisible = true` (nome + nickname mascarado para menores)

**Relação 1:N:** `Player` → `matchesAsPlayer1/2`, `matchesAsPlayer1Partner/2Partner`, `playerCts`, `guardianLinks`, `coachAthleteLinks`, `consentRecords`, `subscriptions`.

**Nota de esquema:** o modelo também possui `athleteCode String? @unique`, `email`, `club`, `clubId`, `city`/`state`, `gender`, `age`, `birthDate`, `dominance`, `backhand`, `poolVisibleSince`, `guardianGate` (`GuardianGateStatus`), `ranking`/`rankings`, `retentionExpiresAt DateTime?` e marcação de merge (`mergedIntoId`/`mergedFrom`). A política RLS do banco para `Player` é `player_read_all ... USING (true)` — a restrição por vínculo/pool descrita acima é aplicada na camada de aplicação.

---

### Match
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Conforme `eventScope` e vínculos |
| `format` | MatchFormat | | Mesmo que acima |
| `state` | MatchState | | Mesmo que acima |
| `player1Id/player2Id` | String | | Mesmo que acima |
| `scoreState` | Json? | | Mesmo que acima (placar ao vivo) |
| `ctId` | String? | | Contexto do clube (tenant), não dono; gestor do CT lê |
| `isPublicTemplate` | Boolean | | Pool público: qualquer autenticado lê templates públicos |
| `eventScope` | MatchEventScope | | Define quem pode ver (PUBLIC / PRIVATE_CLUB / PRIVATE_COACH / PRIVATE_PLAYERS / PRIVATE_PERSONAL) |
| `createdByUserId` | String? | | Criador lê; ADMIN lê todos |
| `assignedCoachId` | String? | | Treinador designado lê (anotação oficial do clube) |
| `deletedAt/deletedBy` | | | Soft-delete; não exibido por padrão |

**Quem pode ler:**  
- `PUBLIC` / pool: qualquer usuário autenticado (templates públicos)  
- `PRIVATE_CLUB`: gestor, treinadores do CT, atletas envolvidos, responsáveis  
- `PRIVATE_COACH`: treinador criador e seus atletas envolvidos  
- `PRIVATE_PLAYERS`: atletas diretamente envolvidos + responsáveis  
- `PRIVATE_PERSONAL`: apenas o criador ("Só Eu")  
- ADMIN / Suporte: irrestrito

**Relação 1:N:** `Match` → `pointLog`, `annotationSessions`, `scoreEdits`, `comments`, `shareLinks`, `spectators`.

**Nota de esquema:** suporte a duplas (`matchType`, `player1PartnerId`, `player2PartnerId`, `doublesSetup`), cartazes/derivações (`isTemplate`, `sourceMatchId`, `isOfficialClubAnnotation`), `visibility` (default `"PRIVATE"`), `openForAnnotation`, `tournamentId`, `venueClubId`, `winnerId`, `finishReason` e metadados (`initialServerId`, `scheduledAt`, `startedAt`, `finishedAt`, `sportType`, `courtType`, `nickname`, `tournamentName`, `round`, `bracketType`, `temperature`, `humidity`, `version`, `category`, `details`, `clubName`, `finishNote`, `isResuming`). O soft-delete `deletedAt`/`deletedBy` é bloqueado durante degustação e permitido para `FINISHED` pelo Gestor.

---

### PointLog (pontos anotados)
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Conforme o `Match` pai |
| `matchId` | String | | Mesmo que o match |
| `winnerId` | String | | Mesmo que o match |
| `type` | PointType | | Mesmo que o match |
| `serverId` | String | | Mesmo que o match |
| `annotations` | Json? | | Anotações táticas do rally (inclui `rallyDetails.courtZone` do Pique na Quadra) |
| `audioNote` | Bytes? | | Mesmo que o match (áudio da anotação; acompanha `audioNoteMime` e `audioNoteDuration`) |
| `sequenceNumber` | Int? | | Mesmo que o match |
| `clientEventId` | String? | | Idempotência offline (único por match) |
| `voidedAt` | DateTime? | | Mesmo que o match |
| `voidedByUserId` | String? | | Autoria da anulação do ponto |
| `voidReason` | String? | | Motivo da anulação do ponto |

**Quem pode ler:** apenas quem tem acesso ao `Match` pai (mesmas regras de `Match`).  
**Constraints:** `@@unique([matchId, clientEventId])`, `@@unique([matchId, sequenceNumber])`.  
**Nota de esquema:** também possui `timestamp`, `receivedAt` e `updatedAt`.

---

### MatchScoreEdit (edições de placar)
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Conforme o `Match` pai |
| `matchId` | String | | Mesmo que o match |
| `editedByUserId` | String? | | Quem editou; ADMIN |
| `previousScoreState` | Json | | Mesmo que o match (snapshot antes) |
| `newScoreState` | Json | | Mesmo que o match (snapshot depois) |
| `note` | String? | | Justificativa opcional da edição |
| `editedAt` | DateTime | | Mesmo que o match |

**Quem pode ler:** quem tem acesso ao `Match` pai; anotador que fez a edição; ADMIN.

---

### MatchComment (comentários)
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Conforme o `Match` pai |
| `matchId` | String | | Mesmo que o match |
| `authorId` | String | | Autor lê; participantes do match lêem |
| `content` | String @db.Text | | Mesmo que o match |
| `pointId` | String? | | Vinculado a um `PointLog` |
| `audioNote` | Bytes? | | Mesmo que o match |
| `deletedAt` | DateTime? | | Soft-delete; não exibido por padrão |
| `deletedByUserId` | String? | | Autoria da exclusão lógica do comentário |

**Quem pode ler:** quem tem acesso ao `Match` pai; autor do comentário; ADMIN.  
**Nota de esquema:** também possui `category`, `audioNoteMime`, `audioNoteDuration`, `createdAt` e `updatedAt`.

---

### MatchAnnotationSession (sessões de anotação)
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Conforme o `Match` pai |
| `matchId` | String | | Mesmo que o match |
| `annotatorUserId` | String | | Anotador da sessão lê; gestor do CT; ADMIN |
| `isActive` | Boolean | | Mesmo que o match |
| `status` | AnnotationSessionStatus | | Mesmo que o match |
| `lastHeartbeatAt` | DateTime? | | Mesmo que o match |

**Quem pode ler:** anotador da sessão, gestor do clube do match, ADMIN.

---

### AnnotationEndorsement (respaldos de sessão)
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Conforme a sessão pai |
| `sessionId` | String | | Mesmo que a sessão |
| `endorsedByUserId` | String | | Quem respaldou; ADMIN |
| `endorsedAt` | DateTime | | Mesmo que a sessão |

**Quem pode ler:** participantes da sessão, gestor do CT, ADMIN.

---

### MatchShareLink + MatchSpectator (compartilhamento/espectadores)
| Tabela | Regra de leitura |
|--------|------------------|
| `MatchShareLink` | Criador do link, participantes do match, ADMIN |
| `MatchSpectator` | Usuário vinculado ao espectador, criador do match, ADMIN |

---

## Tabelas de Acesso e Governança (Plataforma / CT / Clube)

### TrainingCenter (CT)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Dados do CT | Gestor do CT, Suporte da plataforma, ADMIN; associados (membros ativos) veem dados básicos |

**Nota de esquema:** inclui fluxo de encerramento de conta/clube (`closureStatus`: `NONE \| PENDING \| APPROVED \| REJECTED`, `closureRequestedAt`, `closureRequestedByUserId`, `closureRequestedByName`, `closureRequestedByEmail`, `closureReason`, `closureDecidedAt`, `closureDecidedByUserId`) e controle de isenção (`billingExempt`, `billingExemptRevokedAt`, `billingExemptNotifiedAt`).

### Membership (vínculo usuário ↔ CT / plataforma)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Vínculos do usuário | Próprio usuário; gestor do CT; Suporte; ADMIN |

### PlayerCT (atleta ↔ CT)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Vínculos atleta-CT | Gestor do CT, atleta próprio, treinador vinculado, ADMIN |

**Nota de esquema:** campos `status`, `since`, `endedAt` e **`initiatedBy`** (default `'GUARDIAN'`, pode ser `'GESTOR'` no fluxo bilateral de vinculação).

### Club (clube referência/venue)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Dados do clube | Qualquer autenticado (dados básicos, via aplicação); gestor/CT vinculado (detalhes). A política RLS do banco (`clubs_ct_or_platform`) restringe SELECT a gestor do CT + ADMIN/Suporte |

### Tournament
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Torneios do CT | Gestor do CT, treinadores, atletas vinculados, ADMIN |

---

## Tabelas de Menores e Consentimentos (LGPD / ECA Digital)

### GuardianLink (responsável ↔ atleta menor)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Vínculo de tutela | O próprio responsável, o atleta (se maior/confirmado), ADMIN, Suporte |

### ConsentRecord (`DATA` / `BROADCAST` / `POOL_VISIBILITY` / `STATS`)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Consentimentos | O responsável, o atleta dono, ADMIN (auditoria LGPD) |

### GuardianInvite / CoachInvitationToken (convites)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Convites pendentes | Criador do convite, destinatário (via token), ADMIN |

### AthleteClaim (reivindicação de atleta provisório)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Pedidos de claim | Solicitante, decisor (gestor/suporte), ADMIN |

### CoachAthleteLink (treinador ↔ atleta)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Vínculos treinador-atleta | Treinador, atleta, gestor do clube, ADMIN |

---

## Tabelas de Auditoria e Segurança

### AuditLog (somente eventos sensíveis, nunca leituras)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Logs de auditoria | ADMIN (plataforma), SUPORTE (plataforma) e GESTOR (escopo do CT) via ação `audit:read` (`src/core/access/profile-matrix.ts`); a política RLS do banco (`audit_logs_own_or_platform`) permite ainda ao próprio usuário ler seus logs (`actorUserId`). Sem FK para contas, sobrevive a exclusões |

**Nota de esquema:** possui hash-chain imutável (`chainSeq`, `prevHash`, `hash`) e metadados contextuais (`actorProfile`, `actorCtId`, `userAgent`, `requestId`).

### LoginAttempt
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Tentativas de login | Uso interno (rate-limit de login) e ADMIN. Tanto `login-ratelimit.logic.ts` quanto `forgot-ratelimit.logic.ts` já consultam e gravam via `ipHash` / `cpfHash` (HMAC-SHA256); as colunas legadas nullable `ip` e `cpf` permanecem no schema apenas para compatibilidade |

### AccessEvent (`access_events`)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Trilha de acessos (login/logout/área) | ADMIN e Suporte (Central de Auditoria); registra `userId`, `identifierHash`, `profile`, `ctId`, `event`, `reason`, `method`, `ipHash`, `userAgent` |

### TermsVersion (`terms_versions`) + TermsAcceptance (`terms_acceptances`)
| Tabela | Regra de leitura |
|--------|------------------|
| `TermsVersion` | Usuários autenticados (catálogo de versões: `kind`, `version`, `contentHash`, `effectiveAt`, `archivedUrl`); ADMIN e Suporte |
| `TermsAcceptance` | Próprio usuário (`userId`), ADMIN e Suporte (Central de Auditoria); registra `termsVersionId`, `contentHash`, `origin`, `ipHash`, `userAgent`, `acceptedAt` |

### SupportAccessRequest (acesso de suporte a contas)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Solicitações de acesso | Solicitante, alvo, aprovador, ADMIN |

---

## Tabelas de Cobrança (Assinaturas / Planos / Notas)

### Subscription
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Assinatura do usuário/CT/dependente | Próprio usuário (`userId`), gestor do CT (`ctId`), responsável pelo menor (`playerId`), ADMIN |

**Nota de esquema:** possui `userId?`, `ctId?`, `playerId?` (adicionado na migration `20261217160000_add_subscription_player_id` para assinaturas de dependentes menores), `planTier`, `cycle` (`BillingCycle`), `status` (`SubscriptionStatus` incluindo `INACTIVE`), `asaasCustomerId`, `asaasSubscriptionId`, `currentPeriodStart`, `currentPeriodEnd`, `pastDueSince`, `rescissionReason`, `reajusteNotifiedAt` e `inactivatedAt`.

### Invoice
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Faturas | Próprio assinante, gestor do CT, ADMIN |

### Plan
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Planos disponíveis | Qualquer autenticado (catálogo); ADMIN gerencia |

### AsaasWebhookEvent
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Eventos de webhook | Apenas sistema/backend; ADMIN (auditoria) |

---

## Outras tabelas (não detalhadas acima)

| Modelo | Função |
|--------|--------|
| `ConsentEvent` | Histórico de eventos da tríade de consentimentos |
| `LinkInvite` | Convites de vínculo usuário ↔ CT |
| `PasswordResetRequest` | Pedidos de redefinição de senha |
| `Notification` | Notificações por usuário (atribuídas/agendadas) |
| `MatchAssignedCoach` | Treinadores designados por partida (M:N) |
| `LegalAcceptance` | Aceites legais qualificados (`documentKey`, `documentVersion`, `ipAddress`, `ipHash`, `userAgent`, `legalRepName`, `legalRepCpf`) por usuário/CT |

---

## Enums do Prisma (27 enums)

| Categoria | Enums e Valores |
|---|---|
| **Partida & Pontuação (7)** | `Role` (`ADMIN`, `ANNOTATOR`); `MatchState` (`SCHEDULED`, `IN_PROGRESS`, `FINISHED`, `CANCELLED`); `MatchFinishReason` (`COMPLETED`, `ABANDONED`, `WALKOVER`, `INJURY`, `OUTRO`); `MatchFormat` (8 formatos); `MatchType` (`SINGLES`, `DOUBLES`); `PointType` (`ACE`, `WINNER`, `FORCED_ERROR`, `UNFORCED_ERROR`, `DOUBLE_FAULT`, `FAULT_FIRST`, `FAULT_SECOND`); `AnnotationSessionStatus` (`IN_PROGRESS`, `COMPLETED`, `ABANDONED`); `MatchEventScope` (`PUBLIC`, `PRIVATE_CLUB`, `PRIVATE_COACH`, `PRIVATE_PLAYERS`, `PRIVATE_PERSONAL`) *(8 enums nesta faixa)* |
| **Gestão & Vínculos (9)** | `PlatformPreset` (`ADMIN`, `SUPORTE`); `MembershipKind` (`PLATAFORMA`, `GESTOR`, `TREINADOR`); `MembershipStatus` (`ACTIVE`, `SUSPENDED`, `ENDED`); `IdentityStatus` (`CONFIRMED`, `PROVISIONAL`); `ClaimStatus` (`PENDING`, `APPROVED`, `REJECTED`); `ResetStatus` (`PENDING`, `LINK_ISSUED`, `DONE`, `REJECTED`); `InviteKind` (`TREINADOR`, `ATLETA`, `GESTOR`); `CoachAthleteLinkStatus` (`PENDING`, `ACTIVE`, `REJECTED`, `ENDED`); `LinkInitiator` (`COACH`, `ATHLETE`, `GUARDIAN`); `SupportAccessStatus` (`PENDING`, `APPROVED`, `REJECTED`); `NotificationType` (`POOL_MATCH_WITH_MY_ATHLETE`, `POOL_MATCH_AVAILABLE`, `ASSIGNED_TO_ANNOTATE`, `GUARDIAN_MAJORITY_NOTICE_30D`, `BILLING_EXEMPT_REVOKED`) *(11 enums nesta faixa)* |
| **LGPD & ECA Digital (6)** | `ConsentPurpose` (`DATA`, `BROADCAST`, `POOL_VISIBILITY`, `STATS`); `InviteCreatorKind` (`GESTOR`, `MENOR`); `GuardianInviteStatus` (`PENDING`, `USED`, `EXPIRED`, `REVOKED`, `SUPERSEDED`); `GuardianLinkStatus` (`INVITED`, `ACTIVE`, `REVOKED`, `EMANCIPATED`, `DORMANT`); `ConsentAction` (`GRANT`, `REVOKE`); `GuardianGateStatus` (`AGUARDANDO_RESPONSAVEL`, `LIBERADO`, `RESTRITO`, `LIBERADO_MAIOR`) |
| **Cobrança (2)** | `SubscriptionStatus` (`TRIAL`, `ACTIVE`, `PAST_DUE`, `CANCELED`, `INACTIVE`); `BillingCycle` (`MONTHLY`, `YEARLY`) |

---

## Índices Compostos de Performance Relevantes

- **`Match` (20 índices):** `[ctId, deletedAt, createdAt(Desc)]`, `[isPublicTemplate, deletedAt, scheduledAt(Desc), createdAt(Desc)]`, `[createdByUserId, deletedAt, createdAt(Desc)]`, índices compostos por `player1Id`, `player2Id`, `player1PartnerId`, `player2PartnerId` com `deletedAt`.
- **`Membership`:** `[ctId, kind, status, createdAt(Desc)]`, `[userId, status]`.
- **`PlayerCT`:** `[ctId, status, since(Desc)]`, `[playerId, status]`.
- **`GuardianInvite`:** `[playerId, createdAt(Desc)]`, `[preGuardianCpfHash]`.
- **`Subscription` & `Invoice`:** `Subscription` com `[ctId, status, updatedAt(Desc)]`, `[userId, ctId, status, updatedAt(Desc)]`, `[playerId, status, updatedAt(Desc)]`; `Invoice` com `[subscriptionId, createdAt(Desc)]`.
- **`AccessEvent`:** 5 índices por `userId`, `ctId`, `event`, `identifierHash` e `createdAt`.

---

## Resumo de Regras de Leitura por Perfil

| Perfil | Pode ler |
|--------|----------|
| **Próprio usuário** | Seus dados, seus players, seus matches, suas notificações |
| **Anotador** | Matches que criou ou está anotando; players vinculados |
| **Treinador** | Seus atletas (links ativos), matches que anota, players do clube |
| **Gestor (CT)** | Todos os players, matches e assinaturas do seu CT; usuários vinculados |
| **Responsável** | Atletas sob sua tutela (`GuardianLink`), consentimentos, convites |
| **ADMIN** | Todas as tabelas, irrestrito na camada de aplicação (`withRLSFilter` ignora o filtro para ADMIN) |
| **Suporte** | Contas e dados de sua jurisdição, Central de Auditoria (`audit:read` em escopo `P`), encerramentos e financeiro |
| **Público autenticado** | Templates de match públicos (`isPublicTemplate`), players com `poolVisible = true` |

---

## Exceção ADMIN no RLS (Decisão Arquitetural)

**Contexto:** O `withRLSFilter` (definido em `src/lib/rls-context-middleware.logic.ts`, re-exportado por `src/lib/rls-context.ts`) ignora o filtro de tenant/ownership quando o usuário tem role `ADMIN`. Isso permite que ADMIN acesse dados de qualquer CT/usuário sem restrição de vínculo.

**Justificativa:** ADMIN é papel de plataforma (Suporte/Plataforma) que precisa de visibilidade total para auditoria, suporte e gestão de incidentes. Não é um papel de CT/clube.

**Controles compensatórios:**
1. **Log de auditoria obrigatório:** Todo acesso ADMIN a dados de terceiros gera entrada em `AuditLog` (`actorUserId`, `action`, `resourceType`, `resourceId`, `ipHash`, `meta`).
2. **Princípio do menor privilégio:** ADMIN não é atribuído a contas de CT/clube; apenas a contas de suporte da plataforma.
3. **Rotação de segredos:** `JWT_SECRET` e `CPF_HASH_PEPPER` são rotacionados periodicamente.

**Localização no código:**
- `src/lib/auth-permissions.logic.ts`: `ROLE_PERMISSIONS.ADMIN` inclui `manage:users` e `manage:clubs` (apenas essas duas; `view:all_matches` está declarada em `AppAction` mas não é atribuída a nenhuma role)
- `src/lib/access-handler.ts`: `legacyRlsUser()` retorna role `ADMIN` sem downgrade
- `src/lib/rls-context-middleware.logic.ts` (re-exportado por `src/lib/rls-context.ts`): `withRLSFilter` ignora filtro se `user.role === 'ADMIN'`

**Critério de aceite:** Acesso ADMIN a dados de terceiros (ex: `GET /api/admin/users`, `GET /api/matches` sem filtro de CT) deve gerar entrada em `AuditLog` com `action` iniciando com `ADMIN_` (ex: `ADMIN_READ_USERS`, `ADMIN_READ_MATCHES`).
