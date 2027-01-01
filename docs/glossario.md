# Glossário do Projeto RKT

> Documento canônico (ver `AGENTS.md`). Define os termos de domínio usados no código,
> nas telas e na documentação, para garantir consistência de comunicação.
>
> Fonte de verdade: `prisma/schema.prisma` (entidades e enums), `src/schemas/*.ts` (contratos Zod),
> `src/core/scoring/types.ts` (domínio de pontuação), `src/core/access/` (permissões, perfis e governança),
> `src/core/spectate/` (transmissão e projeção de partida), `src/core/billing/` (quotas, planos e cobrança),
> `src/core/legal/` (instrumentos jurídicos) e `src/app/help/` (Central de Ajuda).
>
> **Atualizado em:** 2026-12-31 (`HEAD a7d58a3b` — alinhamento com `MatchFormat` 10 formatos, `FAMILY_ADULT`, `BillingExemption` avançado, `ClubUnlinkRequest`, Grupo Familiar, Camada 1, Sessão Única, Carência 7d, Quique 1º Saque e Cache Compartilhado).
>
> **Codificação: UTF-8.** Se você editar este arquivo, mantenha UTF-8 sem BOM.

---

## 1. Produto e papéis

| Termo | Definição |
|---|---|
| **RKT** | Aplicação web (Next.js App Router) de anotação tática ao vivo de partidas de tênis. |
| **ANNOTATOR** | Papel padrão do usuário no banco (`enum Role`). Capacidade base de anotar partidas, registrar pontos, comentários e áudio, corrigir placares e ver relatórios. |
| **ADMIN** | Papel de gestão da plataforma no banco (`enum Role`). Além de tudo do ANNOTATOR, faz gestão global de usuários e entidades em `/admin`. |
| **Acompanhante da Partida** | Usuário ou convidado com concessão temporária (`MatchSpectator`) via link compartilhável (`MatchShareLink`) ou vínculo direto (`canReadMatch`) para assistir ao feed em modo somente-leitura. *(A antiga área/perfil cadastral `ESPECTADOR` foi removida em `ec8e3068`.)* |
| **Perfis de Exibição (Profile Labels)** | Rótulos de UI para perfis contextuais (não armazenados no banco): `ADMIN`, `Suporte`, `Responsável/gestor de clube`, `Treinador de clube`, `Treinador particular`, **`vinculado`** (para `ATLETA_CLUBE`), **`Atleta independente`** (para `ATLETA_INDEPENDENTE`, usuário com conta e sem clube), `Responsável`, `Anotador`. Definidos em `src/app/admin/admin-profile-options.ts` e `src/services/admin-service-profile.logic.ts`. |
| **Atleta Independente** | Usuário real da plataforma com conta própria (`Player.userId ≠ null`, `identityStatus = CONFIRMED`) e **sem vínculo ativo** com Academia (`PlayerCT`). Possui login, franquia própria (3 partidas / `Atleta Pro`, Termo B.2), cria partidas em `/atleta/match/new` e controla seu `@nickname` e `poolVisible` (opt-in). **Nunca deve ser chamado de "Atleta avulso".** |
| **Atleta Avulso** | Adversário ocasional **sem conta no sistema** (`Player.userId = null`, `identityStatus = PROVISIONAL`, `birthDate = null`), cadastrado rapidamente na hora do jogo em `/match/new` informando **somente o nome**. Não faz login, não recebe convite, fica visível apenas para quem o criou (`"Meus Atletas Avulsos"`), restringe a partida ao modo `CIRCLE`/`PRIVATE` e aparece sempre anonimizado (`Atleta #XXXXXX`) para espectadores. |
| **Scoring Engine** | Motor puro de pontuação (`src/core/scoring/engine.ts`), agnóstico de UI e backend. Processa cada ponto e calcula o estado de game/set/match segundo os formatos oficiais. |
| **Cartaz de Partida** | Registro template de metadados (`Match.isTemplate` / `isPublicTemplate`) sem `PointLog` próprio, listado no pool para que anotadores criem anotações derivadas (`sourceMatchId`). |
| **Bloqueio de Criação por Atleta de Clube** | Regra em `match-create-guard.logic.ts`: atleta vinculado a clube (`athleteCtIds.length > 0`) na área `ATLETA` recebe `403 CLUB_ATHLETE_CANNOT_CREATE_MATCH` ao tentar criar nova partida, podendo apenas anotar cartazes (`sourceMatchId`). |
| **Soft-Delete de Partida `FINISHED`** | Arquivamento lógico permitido exclusivamente ao Gestor do CT (`allowFinishedSoftDelete`) preservando `state = FINISHED` e vetado durante período de degustação (`403 TRIAL_DELETE_FORBIDDEN`). |
| **Central de Ajuda** | Base de conhecimento em MDX acessível em `/help` (autenticada): FAQ, conteúdo por perfil (`/help/[perfil]`), glosário (`/help/glosario`) e busca com Fuse.js, com menu condicional e botão flutuante. |
| **Academia** | Nome de uso na interface para o Centro de Treinamento (`TrainingCenter`). A renomeação é de UI; o modelo e as regras de negócio continuam "CT". |
| **vinculado** | Rótulo de exibição (UI) para o perfil `ATLETA_CLUBE` — atleta com vínculo ativo a um Centro de Treinamento (`PlayerCT.status = ACTIVE`). Substitui o termo anterior "Atleta vinculado a clube". |
| **Aceite Qualificado A.1** | Registro formal de aceite do Contrato de Prestação de Serviços (Instrumento A.1, v2.1, incluindo o **Anexo I — DPA**) pelo representante legal do clube, com timestamp (`acceptedAt`), versão (`2.1`), hash SHA-256 do conteúdo (`contentHash`), hash de IP (`ipHash`), user-agent e snapshot dos dados do representante (`legalRepName`, `legalRepCpf`). Alterações substanciais exigem **re-aceite expresso** (vedado aceite tácito). |
| **BE SMART LTDA (Omni Sistemas) & DPO** | Razão social operadora da Plataforma RKT: **BE SMART LTDA** (nome fantasia **Omni Sistemas**), CNPJ `55.405.487/0001-84`, Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP `80610-265`. Canal atual de suporte e Encarregado (DPO): `suporte@omni-sistemas.com` (publicação nominal e alias dedicado `dpo@omni-sistemas.com` no backlog `A0.27`, Res. CD/ANPD nº 18/2024). |
| **Ordenação Admin (Admin Users Sort)** | Funcionalidade de ordenação ascendente/descendente nas colunas Nome, CPF e Clube da tabela de usuários em `/admin` (componente `AdminUsersTable`). Estado mantido em `sortState: { field: 'name'|'cpf'|'club', direction: 'asc'|'desc' }`. |
| **Filtro de Ranking por Idade** | Regra de elegibilidade que oculta tipos de ranking incompatíveis com a faixa etária do atleta: `ESTADUAL` (idade ≥ 11), `ATP`/`WTA` (idade ≤ 40), `ITF_Juniors` (14 ≤ idade ≤ 18). Implementado em `computeAvailableTypes` (`src/app/atletas/ranking-logic-derive.ts`). |

---

## 2. Entidades de dados (Prisma)

| Termo | Tabela | Definição |
|---|---|---|
| **User** | `users` | Conta de acesso com credencial, status ativo, onboarding (`onboardedAt`), clube (`club`), isenção de cobrança (`billingExempt`), base operacional (`canOperate`), senha temporária (`mustChangePassword`, `tempPasswordExpiresAt`), último login (`lastLoginAt`) e versão de sessão (`sessionVersion`). |
| **LoginAttempt** | `login_attempts` | Registro auditável de tentativa de login (`ipHash`, `cpfHash`, data, sucesso/falha). |
| **RateLimitBucket** | `rate_limit_buckets` | Balde atômico em PostgreSQL (`key`, `window_start`, `count`, `expires_at`) para rate limit distribuído sem Redis (`src/lib/db-ratelimit.logic.ts`). |
| **Player** | `Player` | Atleta cadastrado, contendo dados biográficos, rankings, lateralidade, vínculos a CTs e códigos públicos (`athleteCode`, `nickname`). |
| **Match** | `Match` | Partida disputada entre atletas (simples ou duplas), composta de sets, games, pontos e estado de pontuação serializado (`scoreState`). |
| **PointLog** | `PointLog` | Registro imutável e auditável de cada ponto disputado (quem anotou, momento, anotação tática e metadados de áudio). |
| **MatchScoreEdit** | `match_score_edits` | Registro de correção manual do placar; armazena o snapshot anterior (`previousScoreState`), o estado resultante (`newScoreState`) e justificativa (`note`). |
| **MatchComment** | `match_comments` | Comentário do anotador sobre trecho ou momento da partida, com suporte a nota de áudio anexada. |
| **MatchAnnotationSession** | `match_annotation_sessions` | Segmento cronológico de anotação: quem anotou qual trecho e por quanto tempo. |
| **AnnotationEndorsement** | `annotation_endorsements` | Endosso formal de um anotador sobre a precisão do trabalho de outro em uma sessão. |
| **MatchShareLink** | `match_share_links` | Convite revogável de acompanhamento via token aleatório de 32 bytes armazenado exclusivamente em formato hash SHA-256. |
| **MatchSpectator** | `match_spectators` | Concessão temporária por partida permitindo leitura em tempo real do placar e timeline. |
| **MatchAssignedCoach** | `MatchAssignedCoach` | Atribuição formal de um treinador para acompanhamento ou anotação de uma partida específica. |
| **Tournament** | `tournaments` | Torneio ou campeonato oficial promovido por um Centro de Treinamento (`TrainingCenter`). |
| **Club** | `clubs` | Clube ou agremiação externa. Funciona como referência de local (venue) ou adversário de fora; pode vincular-se a um CT operacional (`ctId`). |
| **TrainingCenter** | `training_centers` | Centro de Treinamento (CT), **Controlador** dos dados operacionais (LGPD) e tenant esportivo principal da plataforma (com BE SMART LTDA / RKT como **Operadora** nos termos do Anexo I — DPA do Contrato A.1). Inclui fluxo de encerramento (`closureStatus`: `NONE \| PENDING \| APPROVED \| REJECTED`) e flags de isenção de cobrança (`billingExempt`, `billingExemptRevokedAt`, `billingExemptNotifiedAt`). |
| **PlayerCT** | `player_cts` | Vínculo associativo n:m entre um atleta (`Player`) e um Centro de Treinamento (`TrainingCenter`), com origem bilateral (`initiatedBy`: `'GUARDIAN'` ou `'GESTOR'`), `status`, `since` e `endedAt`. |
| **Membership** | `memberships` | Vínculo de papel e permissões de um usuário em um escopo institucional (CT ou Plataforma). |
| **GuardianLink** | `guardian_links` | Vínculo de tutela legal entre um responsável (`guardianUserId`) e um atleta menor (`playerId`), sob **monotutela operacional** (1 único responsável legal ativo; sujeita ao **Protocolo Administrativo Cautelar** em contestações documentadas). |
| **GuardianInvite** | `guardian_invites` | Convite revogável de tutela (**7 dias** para expiração/bloqueio; **30 dias** para expurgo/anonimização definitiva se não validado) com cruzamento cadastral preventivo (`preGuardianCpfHash`) e invalidação atômica. |
| **ConsentRecord** | `consent_records` | Registro imutável de consentimento legal (LGPD Art. 14 / ECA Digital) vinculado a uma finalidade (`purpose`), versão de termos e `ipHash`. |
| **ConsentEvent** | `consent_events` | Rastro cronológico de auditoria de eventos de consentimento (`GRANT`/`REVOKE`) com trilha de prova jurídica (`contentHash`, `ipHash`, `userAgent`). |
| **AthleteClaim** | `athlete_claims` | Solicitação formal de reivindicação de perfil de atleta por um usuário autenticado (`ClaimStatus`). |
| **CoachAthleteLink** | `coach_athlete_links` | Vínculo de acompanhamento técnico direto entre um treinador particular e um atleta (`CoachAthleteLinkStatus`). |
| **CoachInvitationToken** | `coach_invitation_tokens` | Convite assinado e emitido pelo responsável legal para outorgar acompanhamento a treinador externo (token de 7 dias em hash SHA-256). |
| **SupportAccessRequest** | `support_access_requests` | Solicitação controlada e temporária de acesso ao suporte para atuar em conta de usuário sob autorização formal. |
| **LinkInvite** | `link_invites` | Convite de adesão a um CT entregue manualmente (link + código em hash SHA-256, com teto de usos `maxUses`). |
| **PasswordResetRequest** | `password_reset_requests` | Registro de solicitação e emissão de link de redefinição de senha com token hash e expiração. |
| **Notification** | `Notification` | Notificação interna do sistema destinada a um usuário com payload estruturado e controle de leitura. |
| **AuditLog** | `audit_logs` | Registro imutável de ações operacionais e de segurança com hash-chain (`chainSeq`, `prevHash`, `hash`), contexto (`actorProfile`, `actorCtId`, `requestId`, `userAgent`) e `meta` sanitizado sem PII em texto puro. |
| **Subscription** | `subscriptions` | Assinatura no gateway Asaas por usuário (`userId`), CT (`ctId`) ou atleta dependente (`playerId`): tier do plano, ciclo (`BillingCycle`), status (`SubscriptionStatus`), janela do período (`currentPeriodStart`/`currentPeriodEnd`) e marcadores de atraso/governança (`pastDueSince`, `rescissionReason`, `reajusteNotifiedAt`, `inactivatedAt`). |
| **Invoice** | `invoices` | Fatura de uma assinatura com valor, vencimento, tipo de cobrança (boleto/PIX/cartão), URLs de pagamento, PIX copia-e-cola/QR Code e data de quitação. |
| **Plan** | `plans` | Item do catálogo de planos: `tierCode` único, preços mensal/anual, quotas (`quotaAthletes`, `quotaCoaches`, `quotaMatches`), preços excedentes, features em JSON e mínimos do pool de estatísticas (`poolMinGames`, `poolMinAthletes`). |
| **AsaasWebhookEvent** | `asaas_webhook_events` | Evento recebido do webhook do Asaas com idempotência por `asaasEventId`, payload bruto e status de processamento/erro. |
| **LegalAcceptance** | `legal_acceptances` | Registro imutável de aceite qualificado de instrumentos jurídicos (ex.: Contrato A.1) por usuário/CT. Contém `userId`, `documentKey`, `documentVersion`, `ctId`, `acceptedAt`, `ipHash`, `userAgent`, `legalRepName` e `legalRepCpf` (chave única `userId_documentKey_documentVersion`). |
| **AccessEvent** | `access_events` | Trilha auditável de eventos de acesso (login, falha, logout, troca de área) com `userId`, `identifierHash`, `profile`, `ctId`, `event`, `reason`, `method`, `ipHash` e `userAgent`. |
| **TermsVersion** | `terms_versions` | Catálogo de versões publicadas dos termos legais (`kind`, `version`, `contentHash`, `effectiveAt`, `archivedUrl`). |
| **TermsAcceptance** | `terms_acceptances` | Registro de aceite versionado por usuário vinculado a `TermsVersion`, contendo `contentHash`, `origin`, `ipHash`, `userAgent` e `acceptedAt`. |

### Enums de Partida e Pontuação

| Enum | Valores |
|---|---|
| **MatchState** | `SCHEDULED`, `IN_PROGRESS`, `FINISHED`, `CANCELLED` |
| **MatchFinishReason** | `COMPLETED`, `ABANDONED`, `WALKOVER`, `INJURY`, `OUTRO` |
| **MatchFormat** | `BEST_OF_3`, `BEST_OF_3_MATCH_TB`, `BEST_OF_5`, `BEST_OF_5_MATCH_TB`, `BEST_OF_3_NO_AD`, `SHORT_SET_2V2_NO_AD`, `MATCH_TB_10`, `PRO_SET_8`, `SINGLE_SET`, `SINGLE_SET_NO_AD` (**10 formatos**) |
| **MatchType** | `SINGLES` (simples), `DOUBLES` (duplas) |
| **PointType** | `ACE`, `WINNER`, `FORCED_ERROR`, `UNFORCED_ERROR`, `DOUBLE_FAULT`, `FAULT_FIRST`, `FAULT_SECOND` |
| **AnnotationSessionStatus** | `IN_PROGRESS`, `COMPLETED`, `ABANDONED` |
| **MatchEventScope** | `PUBLIC` (pool global), `PRIVATE_CLUB` (restrito ao CT), `PRIVATE_COACH` (treinador particular e atletas), `PRIVATE_PLAYERS` (atletas envolvidos), `PRIVATE_PERSONAL` (individual/anotação pessoal) |

### Enums de Gestão, Acesso e Associação

| Enum | Valores |
|---|---|
| **Role** | `ANNOTATOR`, `ADMIN` |
| **PlatformPreset** | `ADMIN`, `SUPORTE` |
| **MembershipKind** | `PLATAFORMA`, `GESTOR`, `TREINADOR` |
| **MembershipStatus** | `ACTIVE`, `SUSPENDED`, `ENDED` |
| **IdentityStatus** | `CONFIRMED` (atleta regular com conta ou validação formal), `PROVISIONAL` (atleta pré-cadastrado sem conta própria) |
| **ClaimStatus** | `PENDING`, `APPROVED`, `REJECTED` |
| **ResetStatus** | `PENDING`, `LINK_ISSUED`, `DONE`, `REJECTED` |
| **InviteKind** | `TREINADOR`, `ATLETA`, `GESTOR` |
| **CoachAthleteLinkStatus** | `PENDING`, `ACTIVE`, `REJECTED`, `ENDED` |
| **LinkInitiator** | `COACH`, `ATHLETE`, `GUARDIAN` |
| **SupportAccessStatus** | `PENDING`, `APPROVED`, `REJECTED` |
| **NotificationType** | `POOL_MATCH_WITH_MY_ATHLETE`, `POOL_MATCH_AVAILABLE`, `ASSIGNED_TO_ANNOTATE`, `GUARDIAN_MAJORITY_NOTICE_30D` (aviso de maioridade em 30 dias), `BILLING_EXEMPT_REVOKED` (isenção de cobrança revogada) |

### Enums de Cobrança e Assinatura (A0.23)

| Enum | Valores |
|---|---|
| **SubscriptionStatus** | `TRIAL` (aguardando 1º pagamento/checkout), `ACTIVE`, `PAST_DUE` (em atraso), `CANCELED`, `INACTIVE` (inativa pós-D+60) |
| **BillingCycle** | `MONTHLY`, `YEARLY` |

> Nota: **`RankingType`** (`ESTADUAL`, `NACIONAL`, `COSAT`, `ITF_Juniors`, `ATP`, `WTA`, `BEACH_TENNIS`) é um type TypeScript de aplicação (não enum Prisma), filtrado por idade e gênero via `computeAvailableTypes` (`src/app/atletas/ranking-logic-derive.ts`).

### Enums de Tutela, Consentimento e Conformidade (LGPD & ECA Digital)

| Enum | Valores |
|---|---|
| **GuardianLinkStatus** | `INVITED`, `ACTIVE`, `REVOKED`, `EMANCIPATED`, `DORMANT` |
| **GuardianGateStatus** | `AGUARDANDO_RESPONSAVEL`, `LIBERADO`, `RESTRITO`, `LIBERADO_MAIOR`, `FAMILY_ADULT` (beneficiário maior de 18 anos no Plano Família) |
| **GuardianInviteStatus** | `PENDING`, `USED`, `EXPIRED`, `REVOKED`, `SUPERSEDED` |
| **ConsentPurpose** | `DATA` (operação esportiva), `BROADCAST` (transmissão/compartilhamento externo **sempre** com pseudonimização obrigatória `Atleta #XXXXXX` para menores), `POOL_VISIBILITY` (opt-in explícito para visibilidade no Pool Público por `athleteCode`/`nickname`, oculto por padrão), `STATS` (estatísticas agregadas e anonimizadas, $N \ge 10$) |
| **ConsentAction** | `GRANT`, `REVOKE` |
| **InviteCreatorKind** | `GESTOR`, `MENOR` |

---

## 3. Domínio de pontuação (`src/core/scoring`)

| Termo | Definição |
|---|---|
| **ScoringState** | Estado completo da pontuação: `sets`, `currentGame`, `server`, `isFinished`, `winner`, `setsWon`, `secondServe`. |
| **SetScore** | Placar de um set: `player1`, `player2`, `isTiebreak`, `tiebreakScore`. |
| **GameScore** | Placar do game em curso: `player1`, `player2`, `isDeuce`, `advantage`, `secondServe`. |
| **HistoryEntry** | Par `(stateBefore, point)` que permite rebobinar a partida ponto a ponto via undo. |
| **PointDetails** | Detalhes táticos de um ponto: `winnerId`, `type`, saques (`isFirstServe`/`isSecondServe`/`isLet`), `serverId`, `rallyDetails`, `firstFaultDetail`. |
| **TimelinePoint** | Projeção de um ponto para exibição na timeline com predicados contextuais (`isBreakPoint`, `isGameBall`, `isSetBall`) e placares recalculados. |
| **PointFlow** | Payload de entrada de um ponto submetido ao motor de pontuação. |
| **MatchScoreStateEnvelope** | Envelope `{ state, history }` que encapsula o estado de pontuação persistido no banco. |

### Situações de Ponto e Formatos

| Termo | Definição |
|---|---|
| **Deuce** | Empate em 40-40 no game (`GameScore.isDeuce`). |
| **Advantage (Adv.)** | Vantagem de um dos competidores após o deuce (`GameScore.advantage`). |
| **Break Point** | Ponto em que o recebedor pode quebrar o serviço do sacador (`TimelinePoint.isBreakPoint`). |
| **Game Ball** | Ponto que pode encerrar o game corrente (`TimelinePoint.isGameBall`). |
| **Set Ball** | Ponto que pode encerrar o set corrente (`TimelinePoint.isSetBall`). |
| **Match Ball** | Ponto que pode encerrar a partida como um todo. |
| **Tiebreak** | Game especial de desempate disputado até 7 pontos (com margem de 2) dentro do set. |
| **Match Tiebreak** | Set de desempate final jogado como tiebreak até 10 pontos (`MATCH_TB_10`, `BEST_OF_3_MATCH_TB`, `BEST_OF_5_MATCH_TB`). |
| **No-Ad (Sem Vantagem)** | Regra em que, no deuce (40-40), o próximo ponto define o vencedor do game, sem vantagem. |
| **Pro Set** | Formato de set expandido até 8 games com margem de 2 (`PRO_SET_8`). |

---

## 4. Anotação de rally (`src/schemas/rally.ts`)

| Campo | Valores |
|---|---|
| **vencedor** | `sacador`, `devolvedor` |
| **situacao** | `devolucao`, `fundo`, `passada`, `rede`, `saque` |
| **tipo** | `erro_nao_forcado`, `erro_forcado`, `winner`, `dupla_falta` (rótulo de UI em "Como terminou o ponto": `2º saque`) |
| **golpe** | `fh` (forehand), `bh` (backhand), `vfh`, `vbh`, `smash`, `sw`, `saque`, `approach_fh`, `approach_bh` |
| **efeito** | `topspin`, `slice`, `flat` |
| **direcao** | `cruzada`, `paralela`, `centro`, `inside_out`, `inside_in`, `aberto`, `fechado` |
| **golpe_esp** | `lob`, `drop_shot`, `bate_pronto`, `swing_volley` |
| **subtipo1** | `passing_shot`, `devolucao_saque` |
| **subtipo2** | `out`, `net` |
| **duracao** | `opcao_1` (1-4 bolas), `opcao_2` (5-8 bolas), `opcao_3` (9+ bolas) |
| **DoublesFormation** | `1_fundo_1_rede`, `2_fundo`, `2_rede` (formação da dupla em quadra) |
| **CourtZone (Pique na Quadra)** | Coordenada espacial normalizada (`x`, `y`, `side: 'server' \| 'receiver'`) em `PointLog.annotations.rallyDetails.courtZone`, alimentando o Heatmap no relatório (`AdvancedStats`, mínimo de 3 marcas para exibição analítica). |

### Abreviações da Timeline

| Sigla | Significado |
|---|---|
| **ENF** | Erro Não Forçado (`UNFORCED_ERROR`) |
| **EF** | Erro Forçado (`FORCED_ERROR`) |
| **W** | Winner (ponto vencedor direto) |
| **DF** | Dupla Falta (`DOUBLE_FAULT`) |
| **FH / BH** | Forehand / Backhand |
| **VFH / VBH** | Voleio de Forehand / Backhand |
| **Sm** | Smash |
| **DEV** | Devolução |
| **FQ** | Falta no saque (1º saque na rede ou fora) |
| **Sq** | Saque |
| **Pass** | Passada (*passing shot*) |

---

## 5. Espectador e Transmissão em Tempo Real (`src/core/spectate`)

| Termo | Definição |
|---|---|
| **SpectatorProjection** | Projeção sanitizada de partida preparada para consumo em tempo real por acompanhantes e cartazes públicos. |
| **PointLabels** | Dicionário de rotulagem semântica pura que converte dados brutos do ponto em descrições amigáveis de exibição na transmissão ao vivo. |
| **RhythmStatus** | Indicador de ritmo da partida baseado no intervalo de tempo decorrido entre os últimos pontos anotados. |
| **SignalStatus** | Estado de integridade e sincronização da conexão SSE (*Server-Sent Events*) entre o cliente espectador e o servidor. |
| **CorrectionDiff** | Estrutura de auditoria visual de correção retroativa de placar, alertando os espectadores sobre ajustes de histórico sem descontinuar a sessão. |

---

## 6. Acesso, vínculos e pool de atletas (`src/core/access`)

| Termo | Definição |
|---|---|
| **Conta** | Identidade de acesso única identificada internamente por **ID opaco (`cuid()`)** — o **CPF não é chave primária**, sendo tratado de forma minimizada para login alternativo, prevenção à duplicidade e validação de tutela (com `cpfHash` HMAC-SHA256 e `cpfLast2` em `Player`). Uma pessoa, uma conta, múltiplos papéis. |
| **Vínculo (`Membership`)** | Associação de escopo entre uma conta e a plataforma ou um CT: `PLATAFORMA` (`ADMIN`, `SUPORTE`), `GESTOR` ou `TREINADOR`. ATLETA não é linha de Membership, mas sim `Player.userId`. |
| **Base operacional (`User.canOperate`)** | Flag booleana que habilita a capacidade de cadastrar/buscar atletas, criar partidas e operar a mesa de anotação. |
| **Perfil (`Profile`)** | Perfil contextual calculado em tempo de execução via `getProfiles(actor)`: `ADMIN`, `SUPORTE`, `GESTOR`, `TREINADOR`, `ATLETA`, `RESPONSAVEL`, `OPERACIONAL`. Não é armazenado no banco. |
| **Área Ativa (`AreaCode`)** | Os 8 workspaces públicos canônicos (`src/core/access/areas.ts`): `ADMIN` (`/admin`), `SUPORTE` (`/suporte`), `GESTOR` (`/clube/gestor`), `TREINADOR_CLUBE` (`/clube/treinador`), `TREINADOR_AVULSO` (`/treinador`), `ATLETA` (`/atleta`), `ANOTADOR` (`/anotador`), `RESPONSAVEL` (`/responsavel`). *(A área `ESPECTADOR` foi removida em `ec8e3068`; links ao vivo seguem via `MatchShareLink`.)* |
| **Escopos de Acesso (`Scope`)** | Níveis de restrição avaliados pelo motor de permissões: `ANY`, `P` (Plataforma), `CT` (Centro de Treinamento), `PROP` (Próprio/Criador), `SELF` (O próprio atleta), `RESP` (Responsável Legal ativo), `FOLLOW` (Treinador com vínculo ativo), `NON_PLATFORM_TARGET`. |
| **Papel Avulso** | Treinador, atleta ou espectador cadastrado sem vínculo obrigatório a um CT. Pode criar e anotar partidas no escopo individual ou particular. |
| **Pool Global de Atletas** | Cadastro consolidado de atletas (`Player`) com busca protegida e identificadores públicos desvinculados de dados sensíveis (`athleteCode`). |
| **`sessionVersion` / claim `sv`** | Contador numérico por conta; sua incrementação invalida e expira imediatamente todas as sessões ativas (troca de senha, suspensão ou revogação). |
| **Claim Legado Derivado** | Mapeamento de retrocompatibilidade (`ADMIN`, `ANNOTATOR` ou `NONE`) injetado no token JWT para rotas legadas (`deriveLegacyRole`). |

---

## 7. Proteção de Menores, Governança e LGPD / ECA Digital

Conceitos e mecanismos implementados para conformidade rigorosa com a LGPD (Lei 13.709/2018, Art. 14) e o ECA Digital (Lei 15.211/2025).

| Termo | Definição |
|---|---|
| **Monotutela Operacional** | Regra operacional pela qual cada atleta menor possui exatamente 1 único responsável legal ativo (`GuardianLink.status = ACTIVE`) na plataforma, **sem afastar o poder familiar civil**. Sujeita ao **Protocolo Administrativo Cautelar** em caso de disputa ou fraude documentada. |
| **Protocolo Administrativo Cautelar** | Fluxo de proteção em contestações documentadas de tutela (certidão de nascimento, termo de guarda ou indício de fraude): aplica **bloqueio preventivo imediato de `BROADCAST` e `POOL_VISIBILITY`** e condiciona a transferência/substituição da tutela à **ordem judicial OU comprovação documental inequívoca de fraude ou guarda exclusiva**, com prazo administrativo de manifestação de **5 dias úteis**. |
| **4 Autorizações Granulares** | Conjunto granular e independente de permissões do responsável legal (Art. 14, § 1º LGPD, sem caixas pré-marcadas): `DATA` (obrigatória — operação esportiva), `BROADCAST` (opcional — transmissão externa **sempre** com pseudonimização obrigatória `Atleta #XXXXXX`, nunca nome civil nem iniciais), `STATS` (opcional — estatísticas agregadas e anonimizadas, $N \ge 10$) e `POOL_VISIBILITY` (opcional — Pool Público por `athleteCode`/`nickname`, oculto por padrão). |
| **Círculo Restrito de Acesso ao Nome Real** | Escopo restrito de visualização do nome civil completo de menores: Gestor/Treinadores do CT envolvido na partida, Treinadores com vínculo ativo (`CoachAthleteLink`), Atletas participantes em quadra, Responsável Legal ativo e o **Anotador quando integra o grupo diretamente envolvido na partida**. *(Treinadores particulares são **bloqueados por design** de cadastrar menores: o responsável legal cadastra e solicita o vínculo.)* |
| **Randomização Obrigatória de Menor** | Substituição mandatória do nome civil de atleta menor por pseudônimo aleatório e estável por partida (**`Atleta #XXXXXX`** — 6 dígitos hexadecimais via `minor-name-randomizer.ts`, **nunca iniciais**) em cartazes públicos, links compartilhados, feeds ao vivo e para **anotadores fora do grupo diretamente envolvido na partida**, mesmo quando `BROADCAST` está ativo. |
| **Pseudônimo Estável por Partida** | Código hexadecimal de 6 caracteres derivado de HMAC-SHA256 (`matchId:playerId`), garantindo consistência durante toda a partida sem permitir correlação longitudinal entre jogos distintos. |
| **Emancipação Atômica aos 18 Anos** | Transição de tutela disparada no dia em que o atleta completa 18 anos (`idade >= 18`): o `GuardianLink` passa a `EMANCIPATED`, os poderes parentais cessam **de imediato** e o atleta assume a titularidade da conta. Nos **30 dias anteriores**, a plataforma exibe aviso administrativo (`GUARDIAN_MAJORITY_NOTICE_30D`). A guarda probatória de 5 anos pós-maioridade **não apaga conta emancipada ativa**. |
| **Continuidade Atômica da Partida (`IN_PROGRESS`)** | Regra v2.1 de preservação esportiva: a revogação de consentimento (`DATA` ou `BROADCAST`) tem efeito imediato para partidas futuras e novos compartilhamentos; **para partidas já em andamento (`IN_PROGRESS`), o corte/efeito da revogação ocorre somente após o término da partida**, preservando o placar e mantendo o pseudônimo `Atleta #XXXXXX` para espectadores externos. |
| **Trava de Autocadastro de Menor (`/signup`)** | Interceptação preventiva na tela de cadastro: se a data de nascimento informada resultar em idade $< 18$ anos, o cadastro é bloqueado e o fluxo redireciona para a criação da conta pelo Responsável Legal (`MINOR_REQUIRES_GUARDIAN`). |
| **Classificador de Atletas no Gestor (A0.22)** | Algoritmo em 4 camadas que classifica os CPFs informados em `/gestor`: `ADULT_ATHLETE`, `MINOR_WITH_GUARDIAN`, `GUARDIAN_USER` e `DEPENDENT_PLAYER_WITHOUT_USER`, prevenindo vínculos indevidos. |
| **Bloqueio por Design do Treinador Particular (ECA v2.1)** | O Treinador Particular **não consegue cadastrar atletas menores de 18 anos** (`403 FORBIDDEN`) — o responsável legal cadastra o menor e envia solicitação de vínculo ao treinador. Reforçado pelo termo auditado (`AuditLog` com `COACH_ECA_TERMS_ACCEPTED`, v2.1) no 1º acesso à área `/treinador`. |
| **Papéis LGPD por Instrumento** | **CT/Clube (`A.1`):** CT = Controlador / RKT = Operadora (**Anexo I — DPA**) + Controladora Autônoma (contas, faturamento, segurança, estatísticas anonimizadas $N \ge 10$). **Treinador Particular (`B.1`):** Controlador de atletas adultos cadastrados (cláusula-resumo de DPA) / RKT = Operadora. **Atleta Independente (`B.2`), Responsável Autônomo (`B.3`) e Anotador (`B.4`):** RKT = Controladora. |
| **Anexo I — DPA (Contrato A.1)** | Adendo de Tratamento de Dados incorporado ao Contrato A.1 (v2.1): instruções documentadas, medidas técnicas, subprocessadores (`Vercel`, `Neon`, `Asaas`), cooperação gratuita no Art. 18 LGPD e notificação de incidentes ao Controlador em até **48h**. |
| **Resolução CD/ANPD nº 15/2024 (Incidentes)** | Fluxo oficial de incidentes com risco relevante: comunicação inicial em até **3 dias úteis contados da ciência** (ANPD/titulares), notificação ao CT em até **48h** (DPA), complementação em até **20 dias úteis** e registro interno por **5 anos** (sem uso de regime simplificado da Res. 2/2022). |
| **Subprocessadores** | Infraestrutura homologada na v2.1: **Vercel Inc.** (hospedagem/aplicação), **Neon Inc.** (PostgreSQL em São Paulo/Brasil — dados estruturados e **notas de áudio binárias**) e **Asaas** (cobrança/faturamento). Não há provedor automático de e-mail integrado atualmente. |
| **Conta Básica de Acompanhamento Parental** | Perfil do responsável legal (`canOperate = false`) voltado estritamente à supervisão familiar: permite auditar quais partidas foram criadas e quem as anotou, sem acesso a placares ao vivo detalhados. |
| **Conta de Espectador & Anotador** | Perfil pleno do responsável (`canOperate = true`) que autoriza o acompanhamento com transmissão ao vivo ponto a ponto e concede capacidade operacional de criar e anotar partidas próprias. |
| **Anonimização de Titular (LGPD Art. 18)** | Rotina de direito ao esquecimento (`user-anonymize.logic.ts`) que anonimiza irreversivelmente dados civis em até **30 dias** após encerramento/pedido, **descarta notas de áudio vinculadas** (sem retenção perpétua de voz) e preserva o histórico técnico neutro das partidas de adversários. *(Lacunas de código rastreadas em `TASKS.md` A0.27.)* |
| **Sanitização de Logs de Auditoria** | Higienização de `AuditLog.meta`, substituindo dados pessoais e CPFs por identificadores opacos (`resourceId`), garantindo prova jurídica sem violar a minimização de dados. |
| **Central de Auditoria & Hash-Chain Imutável** | Painel unificado para ADMIN e Suporte (`audit:read`) com leitura de `AuditLog` encadeado (`chainSeq`, `prevHash`, `hash`), eventos de acesso (`AccessEvent`) e aceites de termos versionados (`TermsVersion`/`TermsAcceptance`). |
| **Idade Esportiva vs. Maioridade Civil** | Separação entre categoria competitiva por ano civil (ranking/torneio) e maioridade civil exata aos 18 anos (exige data de nascimento completa para travas LGPD/ECA Digital). |
| **Corte Temporal por Início do Vínculo** | Regra que limita a visibilidade detalhada de partidas/estatísticas de um atleta a partir da data de início do vínculo ativo, exibindo apenas resumo agregado para o período anterior (`/api/players/[id]/pre-link-summary`). |
| **Anulação Auditada de Ponto / Exclusão de Comentário** | Registro obrigatório de autoria e motivo em ações corretivas: `PointLog` (`voidedByUserId`, `voidReason`) e `MatchComment` (`deletedByUserId`). |

---

## 8. Movimentos e módulos do código

| Termo | Definição |
|---|---|
| **Camada 1 (service)** | Extração de regra de negócio de componentes e rotas para serviços puros e testáveis. |
| **Camada 2 (partition UI)** | Decomposição de componentes grandes em subcomponentes puros de apresentação ($\le 100$ linhas). |
| **Characterization test** | Teste que congela o comportamento observado de código legado antes de qualquer refatoração (R-15). |
| **Strangler (Padrão Estrangulador)** | Padrão de migração gradual: implementação de nova lógica em paralelo à antiga, com chaveamento seguro. |
| **ste-exception** | Comentário `/* eslint-disable max-lines -- ste-exception R-03: <motivo> */` que documenta formalmente uma exceção aprovada pelo usuário. |
| **edit-score-*** | Família de módulos puros de edição retroativa de placar (`edit-score-domain.ts`, `edit-score-state.ts`, `edit-score-validation.ts`, `edit-score-calculator.ts`). |
| **withRLSHandler / withAccessHandler** | Wrappers de segurança de API routes que injetam contexto do usuário autenticado, executam sanitização de headers e aplicam as matrizes de permissão. |
| **reportApiError** | Helper canônico de resposta de erro de API (`src/lib/api-response.logic.ts`, re-exportado por `src/lib/api.logic.ts`): envolve `ApiError` no padrão `{ error, message, details, data }` e oculta stack traces em produção. Substituiu o antigo `handleApiError` (`src/lib/api-helpers.ts`, inexistente). |
| **Limitador de concorrência** | Rate-limit por janela de 60s em memória (`src/lib/concurrency-limiter.ts`): 50 req/min para `POST /api/matches/[id]/point` e 20 para `GET /api/matches/[id]/events` (demais endpoints: 100). |
| **Rate-limit de autenticação** | Controle em duas frentes para `/api/auth/login`: (1) burst atômico por IP em `rate_limit_buckets` (`auth:login-ip`, `30 req / 5 min`, *fail-open*, ignora `'unknown'`) e (2) contagem de **falhas** em `LoginAttempt` (`5` IP / `15` identificador em `5 min`, `retryAfterSeconds` real com fallback `300`, countdown `MM:SS` no front via `useLoginLockout`). Também ativo em `POST /api/auth/change-password` (`auth:change-password`, `5 req / 5 min` por `user.id`), `signup`/`signup-gestor` (`rate_limit_buckets`) e `forgot`/`reset` (`LoginAttempt`). |

---

## 9. Classificação de Dados Pessoais e Prazos de Retenção (LGPD Arts. 15 e 16 / CF-06)

| Entidade / Dado | Classificação | Finalidade Legal | Prazo de Retenção | Rotina de Expurgo / Anonimização |
|---|---|---|---|---|
| **User (Conta de Acesso)** | Dado Pessoal Comum | Execução de contrato (Art. 7º, V) e autenticação segura | Enquanto ativa; **até 30 dias** após encerramento (dados civis). Registros probatórios/fiscais: **5 anos** | Anonimização irreversível dos dados civis e descarte de notas de áudio em até 30 dias (`user-anonymize.logic.ts`) |
| **Player (Atleta Adulto)** | Dado Pessoal Comum | Execução de contrato desportivo e organização de partidas no CT | Enquanto perdurar o cadastro; **até 30 dias** após pedido de encerramento | Anonimização irreversível (`Atleta Anonimizado`) mantendo telemetria técnica neutra |
| **Player (Atleta Menor de 18 Anos)** | Dado Pessoal de Menor (Art. 14 LGPD / ECA Digital) | Operação desportiva sob consentimento do responsável legal (`DATA`) | Até 18 anos (`EMANCIPATED`); encerramento anonimiza dados civis em **até 30 dias**. Convite não validado: **7 dias** (bloqueio) / **30 dias** (expurgo/anonimização) | Em partidas `IN_PROGRESS`, revogação só corta **após o término**; pseudonimização pública obrigatória **`Atleta #XXXXXX`** (6 hex, nunca iniciais) |
| **GuardianLink / GuardianInvite** | Dado Pessoal de Responsável Legal | Cumprimento de obrigação legal e validação de tutela parental | Vigência da tutela + **5 anos** para fins probatórios (contados da maioridade/vínculo — **sem apagar conta emancipada ativa**) | Convites expiram em **7 dias** (bloqueio) e são expurgados/anonimizados em **30 dias** se não validados |
| **ConsentRecord / ConsentEvent / TermsAcceptance** | Registro de Conformidade Regulatória (Prova Jurídica) | Cumprimento de obrigação legal (Art. 16, I LGPD; arts. 27 CDC e 206, § 5º, I CC) | **5 anos** (para menores: 5 anos contados da maioridade ou encerramento do vínculo) | Registros com `onDelete: Restrict`; arquivo probatório com `ipHash`, versão e `contentHash` SHA-256 |
| **Match / PointLog (Telemetria Desportiva)** | Dados Desportivos Técnicos (Estatísticas de Jogo) | Legítimo interesse desportivo e execução de contrato | **Permanente e anonimizado** (sem dados civis nem voz) | Na exclusão/anonimização de conta, placar e pontos permanecem preservados de forma neutra para o adversário |
| **MatchComment / Notas de Áudio** | Comunicação Tática / Anotações de Áudio (binário no **Neon/PostgreSQL**) | Acompanhamento técnico da partida pelo anotador/CT (sem biometria) | Enquanto ativa ou até exclusão pontual (`clearAudioNote`) | Exclusão pontual sob demanda; **descarte na anonimização da conta em até 30 dias** (sem retenção perpétua de voz) |
| **LoginAttempt / Registros de Conexão** | Logs de Conexão e Segurança | Cumprimento de obrigação legal (Marco Civil da Internet, Art. 15) e prevenção a fraudes | **Mínimo de 6 meses** (logs de acesso, art. 15 MCI); **90 dias** (`LoginAttempt`) | Rotina periódica de expurgo automatizado |
| **Dados Fiscais e de Faturamento** | Obrigação Tributária (CTN) | Emissão fiscal e gestão financeira (Asaas) | **5 anos** | Descarte seguro após prazo legal |
| **AuditLog** | Trilha de Auditoria de Segurança | Segurança da informação e prestação de contas (Art. 37 LGPD) | **5 anos** a partir do registro | Higienização nativa (sem PII pura no `meta`); guarda protegida |

---

## 10. Cobrança, Assinaturas e Central de Ajuda (A0.23+)

| Termo | Definição |
|---|---|
| **Plano (`Plan`)** | Item do catálogo persistido no banco (`plans`, consultado por `GET /api/billing/plans` e checkout) com 5 tiers padrão: `Atleta Pro` (`ATLETA_PRO`), `Coach Start` (`COACH_START`), `Coach Pro` (`COACH_PRO`), `Academia Performance` (`CT_PERFORMANCE`) e `Academia Full` (`CT_FULL`). |
| **Degustação & Franquia por Perfil** | Regra em `quota-engine.logic.ts`: **30 dias** corridos para `GESTOR_CT` (e `TREINADOR_CLUBE` via CT); **3 partidas** avulsas (`ctId = null`) para `ATLETA_INDEPENDENTE`, `TREINADOR_PARTICULAR` e `ANOTADOR`. `RESPONSAVEL` é gratuito (`EXEMPT`); `ADMIN` e `SUPORTE` são isentos (`ACTIVE`). Durante `FREE_TRIAL`/`LAST_FREE`, é proibido excluir partidas (`403 TRIAL_DELETE_FORBIDDEN`). |
| **Hierarquia PF de Planos** | Planos `TREINADOR_PARTICULAR` (`COACH_START`/`COACH_PRO`) também liberam a área `ATLETA`; `ATLETA_PRO` não libera `TREINADOR_PARTICULAR` (`plan-target-rules.ts`). Assinatura paga pelo Responsável via `Subscription.playerId` libera apenas o dependente. |
| **Estados de `BillingAccountState` & `CtAccessLevel`** | Estados de conta (`FREE_TRIAL`, `LAST_FREE`, `EXPIRED`, `ACTIVE`, `EXEMPT`, `PAST_DUE`, `INACTIVE`) e níveis de acesso de CT em `ct-billing-guard.ts` (`FULL`, `EXEMPT`, `READ_ONLY`, `NOT_FOUND`). |
| **Modo consulta** | Estado de conta expirada (`EXPIRED`), inadimplente pós-carência (`PAST_DUE`) ou inativa (`INACTIVE`): leitura apenas de partidas finalizadas (`FINISHED`) e bloqueio de novas partidas/edições (`402 TRIAL_EXPIRED` ou `403 READ_ONLY_MODE`). **Partidas já em andamento (`IN_PROGRESS`) não são congeladas.** |
| **Régua de Inadimplência (D+0/5/30/60)** | Avaliada em `delinquency-rules.ts` a partir de `pastDueSince` (sem promessa de e-mail automático em D+0): `GRACE_D0_D5` (alerta na Plataforma), `READ_ONLY_D5_D30` (modo consulta, **sem congelar `IN_PROGRESS`**), `CANCELED_D30_D60` (rescisão automática em D+30), `INACTIVE_D60_PLUS` (`INACTIVE`). **Regras v2.1 por perfil:** **B2B (`A.1`)** — multa rescisória anual **20%**, reativação **10%** (D+30–D+60) e taxa comercial **R$ 150,00** após 30 dias (isenta para direitos do Art. 18 LGPD); **B2C/CDC (`B.1`, `B.2`, `B.4`)** — multa moratória **2%** (art. 52, § 1º CDC), multa rescisória anual **10%** (isenta por falha, reajuste ou alteração unilateral) e **sem taxa indefinida de recuperação**. |
| **SLA 99% e Créditos de Serviço (B2B — A.1)** | Disponibilidade mensal de **99,00%** (excluídas manutenções programadas com aviso de 48h, força maior e falhas exclusivas de Vercel/Neon/Asaas). Créditos na fatura seguinte (teto 20%): `98,00%–98,99%` → **5%**; `95,00%–97,99%` → **10%**; `<95,00%` → **20%**. **Descumprimento reiterado:** abaixo de 99% em **2 meses consecutivos** ou **3 meses alternados em 12 meses** (autoriza rescisão sem multa). |
| **Isenção de cobrança (`TrainingCenter.billingExempt` / `User.billingExempt`)** | Flags de CT ou usuário isento de cobrança. Conforme `src/domain/billing-exempt-rules.ts`, a revogação da isenção (`billingExemptRevokedAt`) tem **efeito imediato**; gera notificação `BILLING_EXEMPT_REVOKED`. |
| **Encerramento de Conta / Clube** | Fluxo contratual (Cláusula A.1 5.1-b, v2.1): a solicitação interrompe renovações futuras na data do pedido (confirmação em até 5 dias úteis sem gerar nova cobrança); `TrainingCenter.closureStatus`: `NONE \| PENDING \| APPROVED \| REJECTED`. |
| **Reajuste IPCA, Reativação e Re-aceite Expresso** | Notificação de reajuste anual pelo Suporte (`notify-reajuste`, aviso prévio de 30 dias com saída sem multa) e reativação administrativa de assinatura cancelada/inadimplente pelo Admin. Alterações contratuais substanciais exigem **re-aceite expresso** (vedado aceite tácito). |
| **Checkout hospedado Asaas** | Fluxo de assinatura com cartão recorrente redirecionado ao ambiente do Asaas; o app não processa dados de cartão. |
| **Webhook Asaas** | Endpoint de eventos do gateway (bypass de CSRF/auth por assinatura) que atualiza `Subscription`/`Invoice` com idempotência por `asaasEventId` (`AsaasWebhookEvent`). |
| **Cancelamento Self-Service PF** | Endpoint `POST /api/billing/subscription/cancel` e UI em `/dados-pessoais` permitindo ao assinante pessoa física cancelar a própria assinatura recorrente sem acionar o suporte (`dc2db03f`). |
| **Aviso de Soft-Cap (`quotaWarning`)** | Sinalização retornada por `/api/gestor/athletes` e `/api/gestor/coaches` e exibida na UI do Gestor quando o CT se aproxima ou atinge a cota do plano contratado. |
| **Política de Isenção em 2 Camadas (`BillingExemption`)** | Concessão ortogonal gerida pelo Suporte combinando **acesso gratuito** (`ACCESS_GRANT`: tempo e/ou partidas com combinador `combineMode` `E`/`OU` e promoção opcional `grantedPlanTier` para `Responsável Pro`/`Família`) e **desconto financeiro** (`FEE_DISCOUNT`: percentual/fixo e ciclos), com snapshot `matchesUsedAtClose` no histórico e sincronização com Asaas (`exemption-policy.logic.ts`). |
| **ClubUnlinkRequest** | Solicitação bilateral de desvínculo entre atleta/treinador e Academia (`PENDING`, `APPROVED`, `REJECTED`, `AUTO_APPROVED`), preservando histórico e disparando transição de franquia quando aplicável. |
| **Grupo Familiar** | Conjunto resolvido de titular e dependentes (menores sob tutela e beneficiários adultos 18+ `FAMILY_ADULT`) exibido em `Meu Atleta` na criação de partida (`/match/new`, `family-group.logic.ts`). |
| **Cache Compartilhado** | Camada server-side em `src/lib/server-cache.logic.ts` (`unstable_cache` + `revalidateTag`) usada para planos, clubes e 1ª página do pool público (`9d1db229`). |
| **Sessão Única Ativa** | Regra de segurança (`sessionVersion`) em que um novo login encerra automaticamente sessões abertas em outros dispositivos (`622878ff`). |
| **Aceite Legal Camada 1** | Confirmação obrigatória dos Termos de Uso e da Política de Privacidade no primeiro acesso de usuários convidados ou ativados (`terms-layer1.service.ts`, `/api/legal/layer1`). |
| **Carência de Encerramento (7 dias)** | Janela de arrependimento (`deletionRequestedAt` / `deletionScheduledFor`) no encerramento self-service de conta, com handoff obrigatório de menores (`89ea2c7d`). |
| **Lei de Postel (UX)** | Princípio aplicado nos formulários (`src/lib/validators/postel.ts`, `birthdate-mask.ts`): ser tolerante no que aceita (formatação/máscara) e rigoroso/claro na validação inline com feedback imediato (0,1s). |
| **Quique (1º saque / imediato)** | Marcação da posição da bola no primeiro saque com falta (`firstFaultDetail.courtZone`) e registro imediato no Heatmap sem abrir modal adicional (`44dd48e5`). |
| **Atletas Encerrados (mascaramento LGPD)** | Aba somente leitura no painel do Gestor que lista ex-atletas da Academia com dados pessoais sensíveis mascarados conforme LGPD (`8b4bd8bf`). |
| **Central de Ajuda / Academy** | Seção MDX em `/help` com guias por perfil, fluxogramas interativos, FAQ, glossário, planos dinâmicos e busca Fuse.js. |
