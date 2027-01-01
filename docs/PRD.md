# PRD — RKT (RKT App)

> **Atualizado em:** 2026-12-31 · **Commit:** `a7d58a3b` (regras de schema em [ESQUEMA_BANCO.md](ESQUEMA_BANCO.md); arquitetura em [ARCHITECTURE.md](ARCHITECTURE.md))

## 1. Visão Geral

**O que é:** Aplicação web (Next.js App Router) de anotação tática ao vivo de partidas de tênis. O núcleo é um motor de pontuação puro (Scoring Engine) que processa cada ponto e calcula o estado de game/set/match segundo **10 formatos de jogo** (incluindo `SINGLE_SET` e `SINGLE_SET_NO_AD`, além de Best of 3/5, Match Tiebreak 10 e Pro Set 8).

**Para quem:** Anotadores de partidas, treinadores (de academia e particulares), gestores de **Academias** (termo de interface para CT/clube), atletas (**Independentes**, **Avulsos** e vinculados a academia), responsáveis legais e administradores/suporte da plataforma. *(Não existe mais área/perfil `ESPECTADOR`; o acompanhamento ao vivo ocorre via links compartilháveis gratuitos.)*

## 2. O que o app faz

- Autenticação JWT (login/logout) com **sessão única ativa entre dispositivos** (`sessionVersion`), controle de acesso por papel (RBAC), fluxo de onboarding inicial (`User.onboardedAt`), **aceite legal Camada 1 obrigatório no primeiro acesso de convidados**, **validação inline orientada pela Lei de Postel**, **recusa amigável anti-enumeração de CPF duplicado** (`8cb0a80a`), **blindagem CWE-598** (`method="post"` em todos os formulários, guarda pré-hidratação, redirect `303` no middleware para credenciais em query string e redação de segredos nos logs) e trilha de auditoria de acessos e termos versionados.
- Gestão de atletas (cadastro, edição, busca inline alinhada a Localidade/Rankings, aba somente leitura **Atletas encerrados** com mascaramento LGPD, distinção canônica **Atleta Independente × Atleta Avulso** com badges de origem, deep merge transacional pós-cadastro via `AthleteClaim`, solicitações bilaterais `PlayerCT.initiatedBy`, cadastro multi-filhos ECA + beneficiários 18+ no Plano Família com Link de Primeiro Acesso, grupo familiar unificado em `Meu Atleta` e Pool `"Outros"` com origem estruturada e pseudonimização ECA de menores).
- Criação de partidas de simples e duplas (formato, atletas, formação, torneio, saque inicial, condição de quadra), além de cartazes/templates de partidas para o pool e soft-delete (arquivamento) de partidas finalizadas pelo Gestor.
- Anotação ao vivo ponto a ponto com placar em tempo real (formato curto + tooltip no cabeçalho), **`Winners` ao vivo** em *Estatísticas ao Vivo*, menu **`Mais`** no rodapé, indicador real de salvamento (`"Salvando ponto..."`), timeline, undo/redo, anulação auditada de ponto, marcação de **Quique/Pique na Quadra** (incluindo **1º saque e registro imediato**) e edição de placar sem perder o histórico.
- Comentários por partida e por ponto (com exclusão auditada) e notas de áudio.
- Sessões de anotação: iniciar, suspender/retomar, abandonar e respaldar por outro usuário.
- Relatório analítico da partida (estatísticas por set, momentum / Fio do Jogo, saque/recepção, radar de 9 eixos e **Heatmap de Pique na Quadra**) com exportação.
- Modo offline-first (IndexedDB) com fila de criação de partidas e sincronização posterior.
- Tempo real via SSE para atualização de placar entre clientes e acompanhamento ao vivo por link compartilhável (espectador).
- Proteção de menores (LGPD Art. 14 / ECA Digital): monotutela estrita, tríade/quatro finalidades de consentimentos (`DATA`, `BROADCAST`, `POOL_VISIBILITY`, `STATS`), pseudonimização em transmissões, emancipação aos 18 anos, reemissão de convites ECA e distinção entre idade esportiva e maioridade civil.
- Central de Auditoria com hash-chain imutável (`AuditLog`), eventos de partida, acessos e aceites de termos versionados.
- Administração de usuários e papéis (página `/admin` somente ADMIN; Suporte gerencia contas-alvo não-plataforma, auditoria e encerramentos via `/suporte`).
- Roteamento semântico por perfil/área (`ADMIN`, `SUPORTE`, `GESTOR`, `TREINADOR_CLUBE`, `TREINADOR_AVULSO`, `ATLETA`, `ANOTADOR`, `RESPONSAVEL`) e Central de Ajuda (`/help`).
- **Cobrança, Degustação e Assinaturas (Asaas):**
  - Catálogo dinâmico persistido no banco (`Plan`) com 5 planos (`Atleta Pro`, `Coach Start`, `Coach Pro`, `Academia Performance`, `Academia Full`) em ciclos mensal e anual.
  - **Degustação unificada (`561c614d`):** **30 dias** para Academias (`GESTOR_CT`) e **3 partidas / 30 dias** (o que ocorrer primeiro) para contas pessoais (`ATLETA_INDEPENDENTE`, `TREINADOR_PARTICULAR`, `ANOTADOR`). Contas `RESPONSAVEL` (modo básico) são gratuitas; `ADMIN` e `SUPORTE` são isentos. Um **banner persistente** exibe o status de degustação ou isenção em todas as telas.
  - **Política de Isenção em 2 Camadas (`BillingExemption`):** concessões ortogonais de acesso (`ACCESS_GRANT`: tempo e/ou partidas com combinador `E`/`OU`, promoção opcional de Conta Básica para `Responsável Pro`/`Família` via `grantedPlanTier`) e desconto financeiro (`FEE_DISCOUNT`: percentual/fixo e ciclos), geridas exclusivamente pelo Suporte com histórico global/por conta (`matchesUsedAtClose`), sincronizadas com o Asaas e com consistência refinada entre financeiro e regras de acesso (`774cb83e`).
  - **Experiência mobile aprimorada (`3fb91676`, `a7d58a3b`):** telas de Responsável, Atleta e faturas do Gestor adaptadas para dispositivos móveis, incluindo banner de degustação/isenção com disclosure compacto no celular.
  - **Módulo Financeiro global (`/financeiro` + aba em `/responsavel`):** exibe plano atual, cobertura, método de pagamento, descontos e histórico de faturas para todas as contas pagantes (bloqueado para menores tutelados com `403 MINOR_NO_BILLING`).
  - **Encerramento com carência de 7 dias:** encerramento self-service de conta aplica janela de arrependimento de 7 dias com handoff obrigatório de menores e fluxo bilateral `ClubUnlinkRequest`.
  - **Bloqueio de exclusão em degustação:** partidas não podem ser excluídas (`DELETE`) durante o período de degustação (`FREE_TRIAL`/`LAST_FREE`).
  - **Hierarquia PF e tutela:** planos de Treinador Particular (`COACH_START`/`COACH_PRO`) também liberam a área `ATLETA` (o inverso não se aplica); Responsáveis podem assinar por dependentes menores (`Subscription.playerId`).
  - **Atletas vinculados:** herdam acesso enquanto o clube ou treinador particular estiver ativo/isento (ou em carência D0–D5); caso o clube/treinador expire ou encerre, o atleta retorna à sua franquia pessoal de 3 partidas.
  - **Inadimplência e reativação:** régua progressiva D+0..D+5 (carência com acesso ativo), D+5..D+30 (modo consulta `PAST_DUE`), D+30..D+60 (rescisão com multa de 10% para reativação) e D+60+ (`INACTIVE`), além de reajuste IPCA, isenção imediata e encerramento de conta/clube.

## 3. O que NÃO faz

- Chat com IA ou qualquer geração de conteúdo por inteligência artificial.
- Transmissão de vídeo ou áudio ao vivo da partida.
- Captura automática de estatísticas por câmera/sensores (tudo é anotado manualmente).
- Rede social ou mensageria entre usuários.
- Apostas ou apostas esportivas.

## 4. Quem usa

| Papel / Área | O que faz |
|-------|-----------|
| **Anotador** (`ANOTADOR`) | Cria/gerencia partidas avulsas, anota pontos e pique na quadra, edita placar, grava áudio, vê relatórios (franquia de 3 partidas ou `Atleta Pro`) |
| **Treinador de Clube** (`TREINADOR_CLUBE`) | Acompanha atletas do CT, cria/anota partidas do clube e vê relatórios (coberto pelo plano/trial do CT) |
| **Treinador Particular** (`TREINADOR_AVULSO`) | Acompanha atletas vinculados, cria/anota partidas particulares e vê relatórios (franquia de 3 partidas ou `Coach Start`/`Coach Pro`, que também libera uso como Atleta) |
| **Gestor (Clube/Academia)** (`GESTOR`) | Criação exclusiva via `ADMIN`/`SUPORTE` (sem autocadastro público). Cadastra treinadores e atletas, gerencia logins, vê/anota/arquiva partidas do clube e gerencia assinatura da Academia (trial de 30 dias ou `Academia Performance`/`Full`) |
| **Atleta Independente** (`ATLETA` sem CT) | Cria partidas próprias, cadastra adversários e acompanha seu histórico esportivo (franquia de 3 partidas ou `Atleta Pro`) |
| **Atleta Vinculado a Clube** (`ATLETA` com `PlayerCT`) | Acompanha seu histórico, relatórios e **anota cartazes do pool** (`sourceMatchId`); na área `ATLETA`, **não cria novas partidas** (`403 CLUB_ATHLETE_CANNOT_CREATE_MATCH`), podendo alternar para área de Treinador/Gestor se possuir vínculo |
| **Responsável Legal** (`RESPONSAVEL`) | Conta gratuita; cadastra dependentes menores, decide solicitações bilaterais de clube, indica equipe técnica, gerencia consentimentos (`DATA` é obrigatório e não revogável sem encerrar a conta), pode contratar `Atleta Pro` para o dependente e fazer upgrade opcional para `canOperate` |
| **Admin / Suporte** (`ADMIN` / `SUPORTE`) | Gerencia usuários e papéis (`/admin`), opera a Central de Auditoria, decide encerramentos de clube/conta, gerencia financeiro/isenções/reativações e atende solicitações (`/suporte`) |

## 5. Como medir sucesso

- Partidas anotadas por semana (volume de uso do scoring).
- Partidas finalizadas com placar consistente (taxa de correções de placar).
- Usuários ativos semanais por papel (anotador, treinador, gestor, atleta).
- Taxa de sucesso da sincronização offline (partidas criadas offline e enviadas após reconexão).
- Tempo médio de resposta do placar via SSE (tempo real).
- Número de relatórios de partida gerados e exportados.
- Taxa de conversão de degustação (3 partidas / 30 dias) para assinaturas ativas e taxa de regularização na carência D0–D5.
