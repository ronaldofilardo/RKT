# PRD — RKT (RKT App)

## 1. Visão Geral

**O que é:** Aplicação web (Next.js App Router) de anotação tática ao vivo de partidas de tênis. O núcleo é um motor de pontuação puro (Scoring Engine) que processa cada ponto e calcula o estado de game/set/match segundo 8 formatos de jogo oficiais (ex.: Best of 3, Best of 5 com Match Tiebreak, Match Tiebreak 10, Pro Set 8).

**Para quem:** Anotadores de partidas, treinadores, gestores de clubes/academias de tênis, atletas e responsáveis legais, além de administradores e suporte da plataforma.

## 2. O que o app faz

- Autenticação JWT (login/logout) com controle de acesso por papel (RBAC).
- Gestão de atletas (cadastro, edição, busca, ranking estruturado).
- Criação de partidas (formato, atletas, torneio, saque inicial, condição de quadra).
- Anotação ao vivo ponto a ponto com placar em tempo real, timeline, undo/redo e edição de placar sem perder o histórico.
- Comentários por partida e por ponto, com notas de áudio.
- Sessões de anotação: iniciar, suspender/retomar, abandonar e respaldar por outro usuário.
- Relatório analítico da partida (estatísticas por set, momentum, saque/recepção) com exportação.
- Modo offline-first (IndexedDB) com fila de criação de partidas e sincronização posterior.
- Tempo real via SSE para atualização de placar entre clientes.
- Administração de usuários e papéis (página `/admin` somente ADMIN; Suporte gerencia contas-alvo não-plataforma via `/suporte`).
- Roteamento semântico por perfil/área (administrador, suporte, gestor, treinador, atleta, anotador, espectador, responsável legal).
- Cobrança e assinaturas via gateway Asaas (checkout, planos, faturas e webhooks).

## 3. O que NÃO faz

- Chat com IA ou qualquer geração de conteúdo por inteligência artificial.
- Transmissão de vídeo ou áudio ao vivo da partida.
- Captura automática de estatísticas por câmera/sensores (tudo é anotado manualmente).
- Rede social ou mensageria entre usuários.
- Apostas ou apostas esportivas.

## 4. Quem usa

| Papel | O que faz |
|-------|-----------|
| Anotador | Cria/gerencia partidas, anota pontos, edita placar, grava áudio, vê relatórios |
| Treinador | Acompanha atletas, anota partidas, vê relatórios dos atletas que acompanha |
| Gestor (clube/academia) | Cadastra treinadores e atletas, gerencia logins, vê e anota partidas do clube |
| Atleta | Cria partidas, cadastra adversários, acompanha seu histórico esportivo |
| Responsável legal | Cadastra menores, indica equipe técnica, gerencia consentimentos |
| Admin / Suporte | Gerencia usuários e papéis, suspende/reativa clubes, atende solicitações |

## 5. Como medir sucesso

- Partidas anotadas por semana (volume de uso do scoring).
- Partidas finalizadas com placar consistente (taxa de correções de placar).
- Usuários ativos semanais por papel (anotador, treinador, gestor, atleta).
- Taxa de sucesso da sincronização offline (partidas criadas offline e enviadas após reconexão).
- Tempo médio de resposta do placar via SSE (tempo real).
- Número de relatórios de partida gerados e exportados.
