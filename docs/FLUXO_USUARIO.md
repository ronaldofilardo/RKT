# Fluxo do Usuário — RKT

> **Atualizado em:** 2026-12-31 · **Commit:** `a7d58a3b` — baseado nas telas e rotas reais de `src/app/` e `src/core/access/areas.ts`.

Do login ao fim da partida, incluindo sessão única, aceite legal Camada 1, degustação/isenção com banner persistente, vínculos ECA, encerramento 7d, Quique no 1º saque/imediato e roteamento por área.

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
| 1 | Login | `/login` | Autenticação JWT (`method="post"` + guarda pré-hidratação + sanitização CWE-598 no middleware; cookies `rkt_access_token`, `access_token`) |
| 2 | Onboarding | `/onboarding` | Boas-vindas iniciais (`POST /api/auth/onboarding/complete`, grava `User.onboardedAt`) |
| 3 | Dashboard | `/dashboard` | Hub principal: partidas finalizadas, ao vivo, pendentes, barra de degustação e atalho para `/financeiro` |
| 4 | Criação de partida | `/match/new` | Formato, atletas (grupo familiar em `Meu Atleta` + Pool `"Outros"` com origem e pseudonimização ECA), torneio, saque inicial, condição de quadra; bloqueado para atleta de clube (`ClubAthleteBlockedView`) |
| 5 | Detalhe / Pré-jogo | `/match/[id]` | Destino de partidas agendadas no futuro, visualização pré-jogo e sessões |
| 6 | Scoring ao vivo | `/match/[id]/scoring` | Anotação ponto a ponto, Quique/Pique na quadra (**1º saque e registro imediato**), placar (formato curto + tooltip), `Winners` ao vivo, menu **`Mais`**, status real `"Salvando ponto..."`, timeline, undo/redo, edição de placar |
| 7 | Relatório | `/match/[id]/report` | Estatísticas por set, Fio do Jogo, radar, saque/recepção, **Heatmap de Pique na Quadra** e exportação |

## Decisões (losangos) e regras de transição

| Decisão | Comportamento real |
|---|---|
| Autenticado? | Redireciona para área ativa (`/escolher-area` se múltiplas áreas) ou `/onboarding` no 1º acesso |
| Atleta vinculado a clube em `/match/new`? | Se `activeArea === 'ATLETA'` com `athleteCtIds.length > 0`, exibe `ClubAthleteBlockedView` (`403 CLUB_ATHLETE_CANNOT_CREATE_MATCH`), permitindo apenas anotar cartazes do pool (`sourceMatchId`) |
| Destino pós-criação de partida | **5 destinos:** Gestor → `/gestor?tab=matches`; Cartaz (`isTemplate`) → `/historico`; Agendada futura → `/match/[id]`; Imediata → `/match/[id]/scoring`; Offline sem ID → `/dashboard` |
| Degustação, Isenção e Paywall | **Banner persistente** de degustação (`3 partidas / 30 dias`) ou isenção em 2 camadas em todas as telas (com **disclosure compacto em telas móveis**, `a7d58a3b`). `BillingOverlayOrchestrator` (`/dashboard` e `/gestor`) exibe `LastFreeAccessModal`, `PaywallModal` e `CheckoutModal` (Pix QR Code com polling em `/api/checkout/pix-status` ou Cartão hospedado Asaas via `invoiceUrl`). Durante `FREE_TRIAL`/`LAST_FREE`, `DELETE /api/matches/[id]` é bloqueado (`403 TRIAL_DELETE_FORBIDDEN`) |
| Sessão Única Ativa | Novo login incrementa `sessionVersion`, invalidando sessões abertas em outros dispositivos (`622878ff`) |
| Saída de academia & vínculo | Seção `Solicitar vínculo` é ocultada quando o usuário/dependente já possui vínculo (`2ee04eab`); saída da academia exibe aviso de transição para degustação (`/vinculo-encerrado`, `f37a26d0`) |

## Fluxos complementares (áreas, cadastro ECA, encerramento 7d e cobrança)

| Fluxo | Rotas principais | Objetivo |
|---|---|---|
| Cadastro, Camada 1 & Gate de menor | `/signup` → `/aguardando-responsavel` (menor) ou `/onboarding`; convidados passam pelo `Layer1TermsGate` (`/api/legal/layer1`) | Criação de conta, aceite legal obrigatório no 1º acesso, trava `MINOR_REQUIRES_GUARDIAN`, recusa amigável anti-enumeração para conflitos de CPF/e-mail (`8cb0a80a`) e aceites versionados |
| Roteamento por 8 áreas | `/escolher-area` → `/admin`, `/suporte`, `/clube/gestor`, `/clube/treinador`, `/treinador`, `/atleta`, `/anotador`, `/responsavel` | Seleção e redirecionamento para os prefixos canônicos do perfil ativo (`ESPECTADOR` removida em `ec8e3068`) |
| Responsável Legal & ECA | `/responsavel`, `/responsavel/convite/[token]`, `/responsavel/aviso-ativacao/[token]` | Gestão multi-filhos e beneficiários 18+ (`POST /api/guardians/me/dependents`), destaque do dependente em caixa alta, responsividade mobile (`3fb91676`, `a7d58a3b`), aceite/recusa de solicitações de academia (`PlayerCT.initiatedBy = 'GESTOR'`), trava `ACCOUNT_ALREADY_ACTIVE`, assinatura `Atleta Pro` para dependente e upgrade opcional (`canOperate`) |
| Academia, Treinador e Atleta | `/clube/gestor`, `/clube/treinador`, `/treinador`, `/treinador/solicitacoes`, `/atleta`, `/atleta/clubes`, `/atletas` | Gestão de atletas/avulsos/encerrados (LGPD), badge `Ao vivo` diferenciado, busca inline, solicitações bilaterais, soft-delete de `FINISHED`, financeiro/faturas mobile (`club-invoice-mobile-card.tsx`) e encerramento |
| Encerramento com carência 7d | `/dados-pessoais`, `/encerramento-agendado`, `/vinculo-encerrado` | Pedido de encerramento com janela de arrependimento de 7 dias, handoff obrigatório de menores e transição pós-saída de academia |
| Acompanhamento ao vivo / Público | `/matches/convite/[token]` → `/matches/acompanhar/[matchId]`, `/matches/locate`, `/partidas-publicas` | Visualização gratuita em modo somente leitura via link compartilhável (`MatchShareLink`) |
| Suporte, Admin & Academy | `/suporte`, `/admin`, `/forgot`, `/trocar-senha`, `/help` (`/help/[perfil]`, `/help/[perfil]/[slug]`, `/help/planos`, `/help/faq`, `/help/glosario`) | Cards clicáveis de Academias com drawer, isenção em 2 camadas, auditoria, encerramentos, recuperação de senha e Academy (`/help`) |
