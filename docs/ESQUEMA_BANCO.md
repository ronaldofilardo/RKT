# Esquema do Banco de Dados — RKT

PostgreSQL 16 + Prisma ORM (`prisma/schema.prisma`: 29 models + 24 enums).  
Regras de leitura por tabela aplicadas via `withRLSHandler` / `withRLSFilter` (Row Level Security) no backend (`src/lib/auth.ts`, `src/lib/rls-context.ts`) e visibilidade por vínculo ativo (`src/core/access/visibility.ts`, `scope.ts`).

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
| `sessionVersion` | Int @default(0) | | Próprio registro (invalidação de sessão) |
| `createdAt/updatedAt` | DateTime | | Próprio registro; ADMIN lê todos |

**Quem pode ler:** dono do usuário, ADMIN (todos), Suporte (escopo de suporte).  
**Relação 1:N:** `users` → `memberships`, `players` (via `userId`), `matches` (criados), `annotationSessions`, `scoreEdits`, `comments`, `notifications`.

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

**Relação 1:N:** `Player` → `matchesAsPlayer1/2`, `playerCts`, `guardianLinks`, `coachAthleteLinks`, `consentRecords`.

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

---

### PointLog (pontos anotados)
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Conforme o `Match` pai |
| `matchId` | String | | Mesmo que o match |
| `winnerId` | String | | Mesmo que o match |
| `type` | PointType | | Mesmo que o match |
| `serverId` | String | | Mesmo que o match |
| `audioNote` | Bytes? | | Mesmo que o match (áudio da anotação) |
| `sequenceNumber` | Int? | | Mesmo que o match |
| `clientEventId` | String? | | Idempotência offline (único por match) |
| `voidedAt` | DateTime? | | Mesmo que o match |

**Quem pode ler:** apenas quem tem acesso ao `Match` pai (mesmas regras de `Match`).  
**Constraints:** `@@unique([matchId, clientEventId])`, `@@unique([matchId, sequenceNumber])`.

---

### MatchScoreEdit (edições de placar)
| Campo | Tipo | PK | Regra de leitura |
|-------|------|-----|------------------|
| `id` | cuid | ✅ | Conforme o `Match` pai |
| `matchId` | String | | Mesmo que o match |
| `editedByUserId` | String? | | Quem editou; ADMIN |
| `previousScoreState` | Json | | Mesmo que o match (snapshot antes) |
| `newScoreState` | Json | | Mesmo que o match (snapshot depois) |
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

**Quem pode ler:** quem tem acesso ao `Match` pai; autor do comentário; ADMIN.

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

### Membership (vínculo usuário ↔ CT / plataforma)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Vínculos do usuário | Próprio usuário; gestor do CT; Suporte; ADMIN |

### PlayerCT (atleta ↔ CT)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Vínculos atleta-CT | Gestor do CT, atleta próprio, treinador vinculado, ADMIN |

### Club (clube referência/venue)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Dados do clube | Qualquer autenticado (dados básicos); gestor/CT vinculado (detalhes) |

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

### ConsentRecord (tríade DATA/BROADCAST/STATS)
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
| Logs de auditoria | Apenas ADMIN e Suporte da plataforma (sem FK para contas, sobrevive a exclusões) |

### LoginAttempt
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Tentativas de login | Próprio usuário (via CPF/IP hash); ADMIN; Suporte |

### SupportAccessRequest (acesso de suporte a contas)
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Solicitações de acesso | Solicitante, alvo, aprovador, ADMIN |

---

## Tabelas de Cobrança (Assinaturas / Planos / Notas)

### Subscription
| Regra de leitura | Quem pode ler |
|------------------|---------------|
| Assinatura do usuário/CT | Próprio usuário/CT, gestor do CT, ADMIN |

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

## Resumo de Regras de Leitura por Perfil

| Perfil | Pode ler |
|--------|----------|
| **Próprio usuário** | Seus dados, seus players, seus matches, suas notificações |
| **Anotador** | Matches que criou ou está anotando; players vinculados |
| **Treinador** | Seus atletas (links ativos), matches que anota, players do clube |
| **Gestor (CT)** | Todos os players, matches e assinaturas do seu CT; usuários vinculados |
| **Responsável** | Atletas sob sua tutela (`GuardianLink`), consentimentos, convites |
| **ADMIN** | Todas as tabelas (irrestrito) |
| **Suporte** | Contas e dados de sua jurisdição; auditoria |
| **Público autenticado** | Templates de match públicos (`isPublicTemplate`), players com `poolVisible = true` |

---

## Exceção ADMIN no RLS (Decisão Arquitetural)

**Contexto:** O `withRLSFilter` em `src/lib/rls-context.ts` ignora o filtro de tenant/ownership quando o usuário tem role `ADMIN`. Isso permite que ADMIN acesse dados de qualquer CT/usuário sem restrição de vínculo.

**Justificativa:** ADMIN é papel de plataforma (Suporte/Plataforma) que precisa de visibilidade total para auditoria, suporte e gestão de incidentes. Não é um papel de CT/clube.

**Controles compensatórios:**
1. **Log de auditoria obrigatório:** Todo acesso ADMIN a dados de terceiros gera entrada em `AuditLog` (`actorUserId`, `action`, `resourceType`, `resourceId`, `ipHash`, `meta`).
2. **Princípio do menor privilégio:** ADMIN não é atribuído a contas de CT/clube; apenas a contas de suporte da plataforma.
3. **Rotação de segredos:** `JWT_SECRET` e `CPF_HASH_PEPPER` são rotacionados periodicamente.

**Localização no código:**
- `src/lib/auth-permissions.logic.ts`: `ROLE_PERMISSIONS.ADMIN` inclui `manage:users`, `manage:clubs`, `view:all_matches`
- `src/lib/access-handler.ts`: `legacyRlsUser()` retorna role `ADMIN` sem downgrade
- `src/lib/rls-context.ts`: `withRLSFilter` ignora filtro se `user.role === 'ADMIN'`

**Critério de aceite:** Acesso ADMIN a dados de terceiros (ex: `GET /api/admin/users`, `GET /api/matches` sem filtro de CT) deve gerar entrada em `AuditLog` com `action` iniciando com `ADMIN_` (ex: `ADMIN_READ_USERS`, `ADMIN_READ_MATCHES`).
