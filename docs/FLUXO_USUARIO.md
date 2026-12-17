# Fluxo do Usuário — RKT

> **Atualizado em:** 2026-12-17 — baseado nas telas e rotas reais de `src/app/` e `src/core/access/areas.ts`.

Do login ao fim da partida, incluindo degustação/checkout Asaas, vínculos ECA, Pique na Quadra e roteamento por área.

```mermaid
graph TD
    A[Login /login] -->|POST /api/auth/login| B{Autenticado?}
    B -->|Nao / Erro| C[Erro: credenciais invalidas]
    C --> B
    B -->|Primeiro acesso| OB[Onboarding /onboarding]
    OB --> D[Dashboard /dashboard ou Area Ativa]
    B -->|Sim| D

    D -->|Nova partida| E{Atleta vinculado a clube?}
    E -->|Sim na area ATLETA| EB[ClubAthleteBlockedView]
    E -->|Nao / Treinador / Gestor| N[Nova partida /match/new]

    N -->|Criada para hoje/passado| J[Scoring ao vivo /match/id/scoring]
    N -->|Agendada no futuro| DT[Detalhe da partida /match/id]
    N -->|Cartaz template| H[Historico /historico]
    N -->|Fluxo Gestor| G[Gestao do clube /clube/gestor]
    N -->|Offline sem ID remoto| D
    N -->|Erro / Quota expirada 402| K[PaywallModal / Erro]

    J -->|Anotar ponto + Pique| L{Ponto valido?}
    L -->|Nao| M[Erro: ponto invalido]
    M --> J
    L -->|Sim| N2[Placar atualizado + SSE]
    N2 --> J

    J -->|Editar placar| O[Edicao de placar]
    O --> J

    J -->|Finalizar partida| P{Partida encerrada?}
    P -->|Nao| J
    P -->|Sim| Q[Relatorio + Heatmap /match/id/report]

    Q --> R[Etapa final: relatorio gerado]
```

## Telas do núcleo da partida

| # | Tela | Caminho | Função |
|---|------|---------|--------|
| 1 | Login | `/login` | Autenticação JWT (cookies `rkt_access_token`, `access_token`) |
| 2 | Onboarding | `/onboarding` | Boas-vindas iniciais (`POST /api/auth/onboarding/complete`, grava `User.onboardedAt`) |
| 3 | Dashboard | `/dashboard` | Hub principal: partidas finalizadas, ao vivo, pendentes, barra de degustação |
| 4 | Criação de partida | `/match/new` | Formato, atletas, torneio, saque inicial, condição de quadra; bloqueado para atleta de clube (`ClubAthleteBlockedView`) |
| 5 | Detalhe / Pré-jogo | `/match/[id]` | Destino de partidas agendadas no futuro, visualização pré-jogo e sessões |
| 6 | Scoring ao vivo | `/match/[id]/scoring` | Anotação ponto a ponto, toggle `📍 Pique` na quadra, placar, timeline, undo/redo, edição de placar |
| 7 | Relatório | `/match/[id]/report` | Estatísticas por set, Fio do Jogo, radar, saque/recepção, **Heatmap de Pique na Quadra** e exportação |

## Decisões (losangos) e regras de transição

| Decisão | Comportamento real |
|---|---|
| Autenticado? | Redireciona para área ativa (`/escolher-area` se múltiplas áreas) ou `/onboarding` no 1º acesso |
| Atleta vinculado a clube em `/match/new`? | Se `activeArea === 'ATLETA'` com `athleteCtIds.length > 0`, exibe `ClubAthleteBlockedView` (`403 CLUB_ATHLETE_CANNOT_CREATE_MATCH`), permitindo apenas anotar cartazes do pool (`sourceMatchId`) |
| Destino pós-criação de partida | **5 destinos:** Gestor → `/gestor?tab=matches`; Cartaz (`isTemplate`) → `/historico`; Agendada futura → `/match/[id]`; Imediata → `/match/[id]/scoring`; Offline sem ID → `/dashboard` |
| Degustação e Paywall | Exibidos pelo `BillingOverlayOrchestrator` (`/dashboard` e `/gestor`): `TrialCounterBar`, `LastFreeAccessModal` (3ª partida avulsa ou 30º dia do CT), `PaywallModal` e `CheckoutModal` (Pix QR Code com polling em `/api/checkout/pix-status` ou Cartão hospedado Asaas via `invoiceUrl`). Durante `FREE_TRIAL`/`LAST_FREE`, `DELETE /api/matches/[id]` é bloqueado (`403 TRIAL_DELETE_FORBIDDEN`) |

## Fluxos complementares (áreas, cadastro ECA, cobrança e espectador)

| Fluxo | Rotas principais | Objetivo |
|---|---|---|
| Cadastro & Gate de menor | `/signup` → `/aguardando-responsavel` (se menor) ou `/onboarding` + `/termos`, `/termos/responsavel`, `/privacidade` | Criação de conta, trava `MINOR_REQUIRES_GUARDIAN` e aceites legais |
| Roteamento por 9 áreas | `/escolher-area` → `/admin`, `/suporte`, `/clube/gestor`, `/clube/treinador`, `/treinador`, `/atleta`, `/anotador`, `/espectador`, `/responsavel` | Seleção e redirecionamento para os prefixos canônicos do perfil ativo (`src/core/access/areas.ts`) |
| Responsável Legal & ECA | `/responsavel`, `/responsavel/convite/[token]`, `/responsavel/aviso-ativacao/[token]` | Gestão multi-filhos (`POST /api/guardians/me/dependents`), aceite/recusa de solicitações de clube (`PlayerCT.initiatedBy = 'GESTOR'`), trava `ACCOUNT_ALREADY_ACTIVE`, assinatura `Atleta Pro` para dependente (`dependentPlayerId`) e upgrade opcional para Espectador & Anotador (`canOperate`) |
| Clube, Treinador e Atleta | `/clube/gestor`, `/clube/treinador`, `/treinador`, `/treinador/solicitacoes`, `/atleta`, `/atleta/clubes` | Gestão de atletas/treinadores/afiliados, solicitações bilaterais, soft-delete de partidas `FINISHED` pelo Gestor, financeiro/contrato A.1 e encerramento de clube |
| Espectador / Público | `/matches/convite/[token]` → `/matches/acompanhar/[matchId]`, `/matches/locate`, `/partidas-publicas` | Acompanhamento ao vivo em modo somente-leitura (`ESPECTADOR` gratuito) e localização de partidas |
| Suporte, Admin & Ajuda | `/suporte`, `/admin`, `/forgot`, `/trocar-senha`, `/help` (`/help/[perfil]`, `/help/faq`, `/help/glosario`) | Auditoria, encerramentos, gestão de planos/isenções/reativações, recuperação de senha e base de conhecimento |
