# Esquema do Banco de Dados — RKT

> **Atualizado em:** 2026-12-31 · **Commit:** `a7d58a3b`

PostgreSQL 16 + Prisma ORM (`prisma/schema.prisma`: **40 models + 29 enums**, **74 migrations** — incluindo `billing_exemptions_granted_plan_tier`, `billing_exemptions_combine_mode`, `billing_exemptions_matches_used_at_close`, `guardian_gate_family_adult`, `backfill_adult_pool_visible` e `optimize_indexes_and_trgm`).

Regras de leitura por tabela aplicadas conforme a estratégia híbrida em 2 fases ([ste-dev.md](ste-dev.md)):

1. **Aplicação (autorização efetiva — Fase 1 vigente):** `withAccessHandler` / `withRLSHandler` / `withRLSFilter` (`src/lib/access-handler.ts`, `src/lib/auth.ts`, `src/lib/rls-context.ts`), visibilidade por vínculo ativo (`src/core/access/visibility.ts`, `scope.ts`) e constraints físicas (`20261224120000_wave2_integrity_constraints`).
2. **Banco (RLS nativa — desativada na Fase 1, alvo Fase 2):** a migration `20261224121000_disable_broken_inactive_rls` removeu policies históricas quebradas/inativas e desativou o RLS nas 19 tabelas históricas (ver [docs/rls/phase2-minors.md](rls/phase2-minors.md)). Onde houver divergência com policies antigas, a autorização aplicável é a da camada de aplicação.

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
| `sessionVersion` | Int @default(0) | | Próprio registro (invalidação de sessão / sessão única ativa entre dispositivos) |
| `version` | Int @default(0) | | Lock otimista (`20261220210000`) |
| `trialExpiredAt` | DateTime? | | Fim da degustação gratuita (`trial_expired_at`, início da régua D+0/D+30/D+60) |
| `deletionRequestedAt/deletionScheduledFor` | DateTime? | | Carência de arrependimento de 7 dias para encerramento self-service (sem cron) |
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

**Nota de esquema:** o modelo também possui `athleteCode String? @unique`, `email`, `club`, `clubId`, `city`/`state`, `gender`, `age`, `birthDate`, `dominance`, `backhand`, `poolVisibleSince`, `guardianGate` (`GuardianGateStatus`), `version` (lock otimista), `ranking`/`rankings`, `retentionExpiresAt DateTime?` e marcação de merge (`mergedIntoId`/`mergedFrom`). A policy antiga `USING (true)` foi removida pela migration `20261224121000_disable_broken_inactive_rls`; a restrição por vínculo/pool descrita acima é aplicada na camada de aplicação (`player-read-access.logic.ts`, `player-service-pool.logic.ts`).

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

**Nota de esquema:** suporte a duplas (`matchType`, `player1PartnerId`, `player2PartnerId`, `doublesSetup`), cartazes/derivações (`isTemplate`, `sourceMatchId`, `isOfficialClubAnnotation`), `visibility` (default **`PRIVATE`** desde `20261217120000_match_visibility_private_default`, com migração de `PLAYERS_ONLY` legado para `CIRCLE`/`PRIVATE`), `openForAnnotation`, `tournamentId`, `venueClubId`, `winnerId`, `finishReason` e metadados (`initialServerId`, `scheduledAt`, `startedAt`, `finishedAt`, `sportType`, `courtType`, `nickname`, `tournamentName`, `round`, `bracketType`, `temperature`, `humidity`, `version`, `category`, `details`, `clubName`, `finishNote`, `isResuming`). O soft-delete `deletedAt`/`deletedBy` é bloqueado durante degustação e permitido para `FINISHED` pelo Gestor.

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

**Nota de esquema:** inclui fluxo de encerramento de conta/clube (`closureStatus`: `NONE \| PENDING \| APPROVED \| REJECTED`, `closureRequestedAt`, `closureRequestedByUserId`, `closureRequestedByName`, `closureRequestedByEmail`, `closureReason`, `closureDecidedAt`, `closureDecidedByUserId`), `trialExpiredAt` (`trial_expired_at`, `20261229010000`), `version` (lock otimista) e flags legadas de isenção (`billingExempt`, `billingExemptRevokedAt`, `billingExemptNotifiedAt`, agora complementadas por `BillingExemption`).

### Membership (vínculo usuário ↔ CT / plataforma)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Vínculos do usuário | Próprio usuário; gestor do CT; Suporte; ADMIN |

**Nota de esquema:** inclui `version`, `endedAt`, `endedReason` (`ended_reason`) e `endedByUserId` (`ended_by_user_id`, migration `20261226190000_add_link_ended_reason`).

### PlayerCT (atleta ↔ CT)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Vínculos atleta-CT | Gestor do CT, atleta próprio, treinador vinculado, ADMIN |

**Nota de esquema:** campos `status`, `since`, `endedAt`, `endedReason`, `endedByUserId` (`20261226190000_add_link_ended_reason`) e **`initiatedBy`** (default `'GUARDIAN'`, pode ser `'GESTOR'` no fluxo bilateral de vinculação — `20261217000000`).

### ClubUnlinkRequest (`club_unlink_requests`)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Solicitações de desvínculo de atleta/treinador | Solicitante, gestor do CT, Suporte, ADMIN |

**Nota de esquema:** criada em `20261226180000_add_account_closure_grace_and_unlink`; campos `ctId`, `targetType` (`ClubUnlinkTargetType`: `ATHLETE \| COACH`), `playerId?`, `membershipId?`, `requestedByUserId`, `resolvedByUserId?`, `reason?`, `status` (`ClubUnlinkRequestStatus`: `PENDING \| APPROVED \| REJECTED \| AUTO_APPROVED`), `slaExpiresAt`, `createdAt`, `resolvedAt`.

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

**Nota de esquema:** possui `userId?`, `ctId?`, `playerId?` (`20261217160000`), `planTier`, `cycle` (`BillingCycle`), `status` (`SubscriptionStatus` incluindo `INACTIVE`), `asaasCustomerId`, `asaasSubscriptionId`, `currentPeriodStart`, `currentPeriodEnd`, `pastDueSince`, `rescissionReason`, `reajusteNotifiedAt`, `inactivatedAt`, `billingExemptionId?`, `effectiveValue?`, `discountInvoicesPaid` (`20261229010000`) e `version`. **Retenção fiscal e unicidade (`20261224103000`):** FKs de `Subscription` e `Invoice` migradas de `CASCADE` para **`RESTRICT`**; índices únicos parciais garantem no máximo 1 assinatura `ACTIVE` por `ct_id`, por `player_id` e por `user_id` pessoal.

### BillingExemption (`billing_exemptions`)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Política de isenção em 2 camadas (`ACCESS_GRANT` e `FEE_DISCOUNT`) | Suporte, ADMIN e próprio titular/gestor (resumo efetivo via API) |

**Nota de esquema:** criada em `20261229010000_add_billing_exemptions` e endurecida com CHECK constraints em `20261230010000_billing_exemptions_check_constraints` (`discount_fixed_cents >= 100`, `match_limit >= 1`). Campos: `targetType`, `ctId?`, `userId?`, `layer`, `status`, concessão de tempo/partidas (`timeEnabled`, `cycleDays`, `autoRenew`, `maxCycles`, `matchesEnabled`, `matchLimit`, `expiresAt`), desconto (`discountPercent`, `discountFixedCents`, `durationCycles`), trilha (`reasonCode`, `notes`, `grantedByUserId`, `grantedAt`, `revokedByUserId`, `revokedAt`, `revokeMode`, `revokeReason`).

### RateLimitBucket (`rate_limit_buckets`)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Baldes de rate limit atômico em PostgreSQL (sem Redis) | Uso interno de servidor (`consumeRateLimitBucket`) |

**Nota de esquema:** criada em `20261220210000_add_rate_limit_buckets_and_entity_versions`; PK composta `(key, window_start)`, `count`, `expires_at` indexado.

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

## Enums do Prisma (29 enums)

| Categoria | Enums e Valores |
|---|---|
| **Partida & Pontuação (8)** | `Role` (`ADMIN`, `ANNOTATOR`); `MatchState` (`SCHEDULED`, `IN_PROGRESS`, `FINISHED`, `CANCELLED`); `MatchFinishReason` (`COMPLETED`, `ABANDONED`, `WALKOVER`, `INJURY`, `OUTRO`); `MatchFormat` (**10 formatos**, incluindo `SINGLE_SET` e `SINGLE_SET_NO_AD` de `20261224_add_single_set_formats`); `MatchType` (`SINGLES`, `DOUBLES`); `PointType` (`ACE`, `WINNER`, `FORCED_ERROR`, `UNFORCED_ERROR`, `DOUBLE_FAULT`, `FAULT_FIRST`, `FAULT_SECOND`); `AnnotationSessionStatus` (`IN_PROGRESS`, `COMPLETED`, `ABANDONED`); `MatchEventScope` (`PUBLIC`, `PRIVATE_CLUB`, `PRIVATE_COACH`, `PRIVATE_PLAYERS`, `PRIVATE_PERSONAL`) |
| **Gestão & Vínculos (13)** | `PlatformPreset` (`ADMIN`, `SUPORTE`); `MembershipKind` (`PLATAFORMA`, `GESTOR`, `TREINADOR`); `MembershipStatus` (`ACTIVE`, `SUSPENDED`, `ENDED`); `IdentityStatus` (`CONFIRMED`, `PROVISIONAL`); `ClaimStatus` (`PENDING`, `APPROVED`, `REJECTED`); `ResetStatus` (`PENDING`, `LINK_ISSUED`, `DONE`, `REJECTED`); `InviteKind` (`TREINADOR`, `ATLETA`, `GESTOR`); `CoachAthleteLinkStatus` (`PENDING`, `ACTIVE`, `REJECTED`, `ENDED`); `LinkInitiator` (`COACH`, `ATHLETE`, `GUARDIAN`); `SupportAccessStatus` (`PENDING`, `APPROVED`, `REJECTED`); `ClubUnlinkTargetType` (`ATHLETE`, `COACH`); `ClubUnlinkRequestStatus` (`PENDING`, `APPROVED`, `REJECTED`, `AUTO_APPROVED`); `NotificationType` (inclui `POOL_MATCH_WITH_MY_ATHLETE`, `POOL_MATCH_AVAILABLE`, `ASSIGNED_TO_ANNOTATE`, `GUARDIAN_MAJORITY_NOTICE_30D`, `BILLING_EXEMPT_REVOKED`, `BILLING_EXEMPT_GRANTED`, `MINOR_WITHOUT_GUARDIAN`) |
| **LGPD & ECA Digital (6)** | `ConsentPurpose` (`DATA`, `BROADCAST`, `POOL_VISIBILITY`, `STATS`); `InviteCreatorKind` (`GESTOR`, `MENOR`, `RESPONSAVEL`); `GuardianInviteStatus` (`PENDING`, `USED`, `EXPIRED`, `REVOKED`, `SUPERSEDED`); `GuardianLinkStatus` (`INVITED`, `ACTIVE`, `REVOKED`, `EMANCIPATED`, `DORMANT`); `ConsentAction` (`GRANT`, `REVOKE`); `GuardianGateStatus` (`AGUARDANDO_RESPONSAVEL`, `LIBERADO`, `RESTRITO`, `LIBERADO_MAIOR`, `FAMILY_ADULT`) |
| **Cobrança (2)** | `SubscriptionStatus` (`TRIAL`, `ACTIVE`, `PAST_DUE`, `CANCELED`, `INACTIVE`); `BillingCycle` (`MONTHLY`, `YEARLY`) |

---

## Índices Compostos de Performance Relevantes

- **`Match` (21 índices):** `[ctId, deletedAt, createdAt(Desc)]`, `[isPublicTemplate, deletedAt, scheduledAt(Desc), createdAt(Desc)]`, `[isTemplate, eventScope, deletedAt, scheduledAt(Desc), createdAt(Desc)]`, `[createdByUserId, deletedAt, createdAt(Desc)]`, índices compostos por `player1Id`, `player2Id`, `player1PartnerId`, `player2PartnerId` com `createdAt(Desc)`.
- **`Membership`:** `[ctId, kind, status, createdAt(Desc)]`, `[userId, status]`.
- **`PlayerCT`:** `[ctId, status, since(Desc)]`, `[playerId, status]`.
- **`GuardianInvite`:** `[playerId, createdAt(Desc)]`, `[preGuardianCpfHash]`, `[createdByUserId]`.
- **`Subscription` & `Invoice`:** `Subscription` com `[ctId, status, updatedAt(Desc)]`, `[userId, ctId, status, updatedAt(Desc)]`, `[playerId, status, updatedAt(Desc)]`, `[billing_exemption_id, status]`; `Invoice` com `[subscriptionId, createdAt(Desc)]`.
- **`AccessEvent`:** 5 índices por `userId`, `ctId`, `event`, `identifierHash` e `createdAt`.
- **Otimizações `20261231003000_optimize_indexes_and_trgm`:**
  - **6 B-tree novos:** `Player_email_idx`, `Match_isTemplate_eventScope_deletedAt_scheduledAt_createdAt_idx`, `match_comments_authorId_idx`, `guardian_invites_createdByUserId_idx`, `athlete_claims_userId_status_idx`, `subscriptions_billing_exemption_id_status_idx`.
  - **2 índices parciais:** `users_active_deletion_scheduled_idx` (`isActive = true AND deletion_scheduled_for IS NOT NULL`) e `match_annotation_sessions_active_created_idx` (`isActive = true`).
  - **Extensão `pg_trgm` + 6 índices GIN trigram:** `Player` (`name`, `nickname`, `club`), `Match` (`tournamentName` onde `deletedAt IS NULL`), `training_centers` (`name`) e `users` (`name`).
  - **4 índices redundantes/duplicados removidos:** `Match_unique_active_annotation_per_user_idx`, `Notification_recipient_idx`, `PointLog_matchId_idx`, `PointLog_matchId_voidedAt_idx`.

---

### Migrations desde 2026-12-17 (19 migrations)

| Migration | Resumo |
|---|---|
| `20261217000000_add_player_ct_initiated_by` | Coluna `player_cts.initiated_by` (default `'GUARDIAN'`) para fluxo bilateral |
| `20261217120000_match_visibility_private_default` | `Match.visibility` default `'PRIVATE'` + saneamento de `'PLAYERS_ONLY'` |
| `20261217160000_add_subscription_player_id` | `subscriptions.player_id` + índice para assinaturas de dependentes |
| `20261220210000_add_rate_limit_buckets_and_entity_versions` | Tabela `rate_limit_buckets` + `version` (lock otimista) em 5 entidades |
| `20261224103000_harden_subscriptions_restrict_and_unique_active` | FKs `RESTRICT` em `Subscription`/`Invoice` + índices únicos parciais `ACTIVE` |
| `20261224120000_wave2_integrity_constraints` | `Tournament.ct` `RESTRICT` + índices únicos parciais (Onda 2A) |
| `20261224121000_disable_broken_inactive_rls` | Remove policies RLS inativas/quebradas e desativa RLS nas 19 tabelas históricas (Fase 1) |
| `20261224_add_single_set_formats` | Valores `SINGLE_SET` e `SINGLE_SET_NO_AD` em `MatchFormat` |
| `20261224_add_user_trial_expired_at` | `users.trial_expired_at` (régua D+0/D+30/D+60) |
| `20261226180000_add_account_closure_grace_and_unlink` | Carência 7d (`deletion_*`), `RESPONSAVEL`, `MINOR_WITHOUT_GUARDIAN` e `club_unlink_requests` |
| `20261226190000_add_link_ended_reason` | `ended_reason` e `ended_by_user_id` em `memberships` e `player_cts` |
| `20261229010000_add_billing_exemptions` | Tabela `billing_exemptions`, `training_centers.trial_expired_at`, campos de desconto em `subscriptions` |
| `20261230010000_billing_exemptions_check_constraints` | CHECK constraints (`discount_fixed_cents >= 100`, `match_limit >= 1`) |
| `20261230020000_billing_exemptions_granted_plan_tier` | Coluna `granted_plan_tier` (`RESPONSAVEL_PRO` \| `FAMILY`) + CHECK constraint |
| `20261230030000_billing_exemptions_combine_mode` | Coluna `combine_mode` (`OR` \| `AND`, default `'OR'`) + CHECK constraint |
| `20261230040000_billing_exemptions_matches_used_at_close` | Snapshot `matches_used_at_close` + CHECK constraint + índice `billing_exemptions_granted_at_idx` |
| `20261230050000_guardian_gate_family_adult` | Valor `FAMILY_ADULT` no enum `GuardianGateStatus` (beneficiário 18+ no Plano Família) |
| `20261230060000_backfill_adult_pool_visible` | Backfill `poolVisible = true` para atletas adultos (18+) não-provisionais existentes |
| `20261231003000_optimize_indexes_and_trgm` | 6 B-tree novos, 2 parciais, extensão `pg_trgm` + 6 GIN trigram e remoção de 4 índices redundantes |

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
