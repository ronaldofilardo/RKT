# PRD — RKT (RKT App)

## 1. Visão Geral

**O que é:** Aplicação web (Next.js App Router) de anotação tática ao vivo de partidas de tênis. O núcleo é um motor de pontuação puro (Scoring Engine) que processa cada ponto e calcula o estado de game/set/match segundo 8 formatos de jogo oficiais (ex.: Best of 3, Best of 5 com Match Tiebreak, Match Tiebreak 10, Pro Set 8).

**Para quem:** Anotadores de partidas, treinadores, gestores de clubes/academias de tênis, atletas e responsáveis legais, além de administradores e suporte da plataforma.

## 2. O que o app faz

- Autenticação JWT (login/logout) com controle de acesso por papel (RBAC) e trilha de auditoria de acessos e termos versionados.
- Gestão de atletas (cadastro, edição, busca, ranking estruturado com elegibilidade por idade/gênero e solicitações de vínculo).
- Criação de partidas de simples e duplas (formato, atletas, formação, torneio, saque inicial, condição de quadra).
- Anotação ao vivo ponto a ponto com placar em tempo real, timeline, undo/redo, anulação auditada de ponto e edição de placar sem perder o histórico.
- Comentários por partida e por ponto (com exclusão auditada) e notas de áudio.
- Sessões de anotação: iniciar, suspender/retomar, abandonar e respaldar por outro usuário.
- Relatório analítico da partida (estatísticas por set, momentum, saque/recepção) com exportação.
- Modo offline-first (IndexedDB) com fila de criação de partidas e sincronização posterior.
- Tempo real via SSE para atualização de placar entre clientes e acompanhamento ao vivo por link compartilhável (espectador).
- Proteção de menores (LGPD Art. 14 / ECA Digital): monotutela estrita, tríade de consentimentos (`DATA`, `BROADCAST`, `STATS`), pseudonimização em transmissões, emancipação aos 18 anos e distinção entre idade esportiva e maioridade civil.
- Central de Auditoria com hash-chain imutável (`AuditLog`), eventos de partida, acessos e aceites de termos versionados.
- Administração de usuários e papéis (página `/admin` somente ADMIN; Suporte gerencia contas-alvo não-plataforma, auditoria e encerramentos via `/suporte`).
- Roteamento semântico por perfil/área (administrador, suporte, gestor, treinador, atleta, anotador, espectador, responsável legal) e Central de Ajuda (`/help`).
- Cobrança e assinaturas via gateway Asaas (checkout, planos, faturas, webhooks, inadimplência, reajuste IPCA, isenção de cobrança para CTs/usuários e encerramento de conta/clube).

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
| Espectador | Acompanha partidas ao vivo em modo somente-leitura via link compartilhado ou partidas públicas |
| Admin / Suporte | Gerencia usuários e papéis, opera a Central de Auditoria, decide encerramentos de clube/conta, gerencia financeiro/isenções e atende solicitações |

## 5. Como medir sucesso

- Partidas anotadas por semana (volume de uso do scoring).
- Partidas finalizadas com placar consistente (taxa de correções de placar).
- Usuários ativos semanais por papel (anotador, treinador, gestor, atleta).
- Taxa de sucesso da sincronização offline (partidas criadas offline e enviadas após reconexão).
- Tempo médio de resposta do placar via SSE (tempo real).
- Número de relatórios de partida gerados e exportados.
