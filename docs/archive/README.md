# docs/archive — Planos concluídos / históricos

Esta pasta reúne planos de execução e artefatos já finalizados (status "Concluído" ou meta alcançada), mantidos como referência histórica. Não devem ser editados; servem de auditoria do que foi entregue.

## Critério de inclusão

Um documento vai para `archive/` quando:

- tem seção/status **Concluído** ou **Meta alcançada** no próprio documento, **e**
- não é referenciado como "pendente de execução" em `docs/MEMORY.md` (§2.x) nem em `docs/TASKS.md` como tarefa em aberto.

## Conteúdo

| Arquivo | Origem | Status no documento | Motivo do arquivo |
|---------|--------|---------------------|-------------------|
| `PLANO_EXECUCAO_UNIFICADA.md` | Master plan unificado | Concluído (Etapa 0, Ondas 1 a 4, 100% verde) | Plano mestre consolidado de endurecimento, perfis, core e UX |
| `PLANO_REFATORACAO_STEDEV.md` | Engenharia Reversa (skill ste-dev) | Concluído (Fases 1-4 + R-02/R-03/R-06/R-08) | Execução detalhada fase a fase, já entregue |
| `PLANO_CORRECAO_AUDITORIA_STE_DEV.md` | Auditoria STE-DEV (skill ste-dev) | Concluído (Fases 1-4 executadas, DoD 100% verde) | Correções de RLS, rotas, Zod, modularização, glossário |
| `PLANO_DUPLAS_2026-10-21.md` | Jogo em duplas | Concluído (2026-10-22, TASKS A0) | Funcionalidade entregue |
| `PLANO_R03_TOP10_S3.md` | R-03 (≤100 linhas) | Concluído — meta alcançada (baseline 124 → 0) | Backlog R-03 zerado |
| `PLANO_REMEDIACAO_ACESSO_E_SEGURANCA.md` | Auditoria de modelo de acesso | Concluída (2026-10-26) | Todas as vulnerabilidades remediadas |
| `PLANO_POOL_BUSCA_CADASTRO_ATLETAS_E_CLAIM_2026-10-27.md` | Pool de busca / cadastro / claim | Concluído (Fases 0-6, MEMORY §2.3) | Todas as fases entregues |
| `PLANO – Estatísticas Avançadas.md` | Estatísticas avançadas (ITF/ATP) | Concluído (2026-10-25, TASKS A0.1) | 5 fases entregues |
| `PLANO_EXECUCAO_EDITAR_PLACAR_2026-10-24.md` | Execução PRs "Editar placar" | Plano de execução (PR-0..PR-8) | Mapa de PRs concluído |
| `PLANO_CORRECAO_ROTEAMENTO_AUTORIZACAO_E_PERFIS_2026-10-27.md` | Roteamento por perfil e autorização | Concluído (Onda 1) | Entregue no plano unificado |
| `PLANO_GESTOR_CLUBE_E_SUPORTE_2026-10-26.md` | Painéis Gestor e Suporte | Concluído (Onda 2) | Entregue no plano unificado |
| `PLANO_EDICAO_SUPORTE_E_GESTOR_2026-10-27.md` | Edição de Clubes, Gestores e Membros | Concluído (Onda 2) | Entregue no plano unificado |
| `PLANO_MENU_PERFIL_POOL_ECOSISTEMA_2026-10-26.md` | Menus dinâmicos e ecossistema | Concluído (Ondas 1 e 2) | Entregue no plano unificado |
| `PLANO_ALTERACOES_RKT_2026-10-27.md` | Funcionalidade Core e placar | Concluído (Onda 3) | Entregue no plano unificado |
| `PLANO_TRATAMENTO_E_MENSAGENS_DE_ERRO_UX_2026-10-27.md` | Tratamento de erros e UX | Concluído (Onda 4) | Entregue no plano unificado |
| `PLANO_ENDURECIMENTO_2026-10-06.md` | Endurecimento e testes | Concluído (Etapa 0) | Entregue no plano unificado |
| `PLANO_ENDURECIMENTO_TAREFAS_NAO_EXECUTADAS.md` | Pendências de endurecimento | Concluído (Etapa 0) | Entregue no plano unificado |
| `Painel_Geral.md` | Fundação de perfis e acessos | Concluído / Referência histórica | Especificação original de domínio já materializada |
| `PR9_MIGRATION.sql` | Migration SQL manual PR-9 | Histórico | Migration de integridade referencial do Editar Placar |
| `baseline-2026-16-07.md` | Baseline inicial de testes | Histórico (commit 6e401a2) | Referência de linha de base legada |
| `PLANO_ACOMPANHAMENTO_PARTIDAS_AO_VIVO_2026-10-29.md` | Transmissão ao vivo / espectador | Concluído (2026-10-29, TASKS A0.7, MEMORY §2.7) | 6 fases entregues (domínio, DB, APIs, heartbeat, UI, 10 estados) |
| `PLANO_AREAS_ATIVAS_E_URLS_POR_AREA_2026-11-01.md` | Área ativa e URLs semânticas | Concluído (2026-11-01, TASKS A0.9, MEMORY §2.12) | Fases 0 a 7 entregues |
| `PLANO_DUPLAS_JUST_IN_TIME_E_EDICAO_SACADOR_2026-11-04.md` | Duplas just-in-time e edição de sacador | Concluído (2026-11-04, MEMORY §2.21) | 3 pilares entregues (JIT, ponto decisivo No-Ad, troca de sacador) |
| `PLANO_UI_TRANSMISSAO_COMPARTILHADA_E_GESTOR_2026-11-07.md` | UI da transmissão compartilhada e do Gestor | Concluído (2026-11-07, MEMORY §2.27) | Hierarquia visual entregue sem alteração de dados/feed |
| `PLANO_ISOLAMENTO_ANOTACOES_POR_ANOTADOR_2026-11-11.md` | Isolamento de anotações por anotador | Concluído (2026-11-12, TASKS A0.18, MEMORY §2.33) | 7/7 itens do DoD entregues (deploy da migration é pendência operacional) |
| `PLANO_CORRECAO_MENUS_ROTAS_E_SESSAO_2026-11-12.md` | Menus, rotas e blindagem de sessão | Concluído (2026-11-12, TASKS A0.19, MEMORY §2.34) | Fases 1 a 5 entregues |
| `PLANO_REVISAO_UX_WRITING_2026-11-05.md` | Revisão de UX Writing (baby steps) | Concluído (2026-11-14, MEMORY §2.41) | 5 fases verificadas no código; strings antigas removidas de `src/` |
| `PLANO_ONBOARDING_UX_FEEDBACK_2026-11-07.md` | Toast, validação inline, empty states e `/onboarding` | Concluído (2026-11-14, MEMORY §2.40/§2.45) | 4,5 frentes entregues; resíduo §3.4 (progresso + onBlur) resolvido em 2026-11-14 no `TASKS.md` TD-067 |
| `PLANO_USABILIDADE_OUTDOOR_E_CORES_PERCEPTUAIS_2026-11-03.md` | Cores OKLCH outdoor e contraste AAA | Concluído (2026-11-14, MEMORY §2.42/§2.44) | Tokens, acentos de quadra e suíte WCAG entregues; os 3 resíduos do TD-066 corrigidos em 2026-11-14 (wiring `score`, modo outdoor e court-pill) |
| `PLANO_CADASTRO_ATLETA_OUTRO_CLUBE_UF_CIDADE_2026-11-01.md` | Cadastro de atleta de outro clube (UF/cidade/clube) | Concluído (2026-11-01/09, MEMORY §2.3/§2.43/§2.45) | Fases 1-7 entregues; resíduos DoD 5 e 6 resolvidos em 2026-11-14 (`TASKS.md` A0.12) |
| `PLANO_CORRECAO_FILTROS_PARTIDAS_2026-11-11.md` | Correção dos filtros de partidas | Concluído (2026-11-14, MEMORY §2.43/§2.46) | Fases A-E entregues; Fase E (diagnóstico, saneamento e testes) resolvida em 2026-11-14 (`TASKS.md` TD-065) |
| `PLANO_POOL_PARTIDAS_PUBLICAS_E_NICKNAME_ATLETA_2026-11-09.md` | Pool de partidas públicas + nickname | Concluído (2026-11-09; item 7 dispensado por ECA Digital em 2026-12-06) | 15 itens de DoD entregues; E2E `08` + migrations resolvidos em 2026-11-14 (A0.13); item 7 de A0.14 encerrado por política ECA Digital |
| `PLANO_LGPD_PROTECAO_MENORES_E_GOVERNANCA_2026-10-31.md` | LGPD, proteção de menores e governança | Concluído (auditado em 2026-12-06, TASKS A0.8) | Fases 1–4 entregues em produção e evoluídas em A0.20–A0.22 |
| `PLANO_PRIVACIDADE_VISIBILIDADE_MENORES_PARTIDAS_2026-11-15.md` | Privacidade e visibilidade de menores | Concluído (2026-11-15, TASKS A0.20, MEMORY §2.36) | Círculo restrito, randomização `Atleta #XXXX`, monotutela e fluxos por ator |
| `PLANO_CADASTRO_RESPONSAVEL_ESPECTADOR_E_INDICACAO_2026-11-18.md` | Espectador, Responsável e indicação de equipe | Concluído (2026-11-18, TASKS A0.21, MEMORY §2.45/2.59/2.60) | Desmembramento no `/signup`, modal 3 etapas, indicação de staff e abas |
| `PLANO_PROTECAO_MENORES_TREINADOR_E_GESTOR_2026-11-18.md` | ECA Digital no Treinador e Gestor | Concluído (2026-11-18, TASKS A0.22, MEMORY §2.61) | Termo ECA, saneamento `/signup`, classificador 4 camadas e conta familiar |
| `PLANO_GESTOR_SOLICITACOES_E_RESPONSAVEL_ABAS_2026-11-18.md` | Aba Solicitações e 4 abas do Responsável | Concluído (TASKS A0.21 Fase 7, MEMORY §2.60) | Aba Solicitações no Gestor e 4 abas no painel do Responsável |
| `PLANO_CORRECAO_R03_GESTOR_SCORING_RANKING_2026-11-18.md` | Correção de 13 violações R-03 | Concluído (2026-11-18, MEMORY §2.58) | 13 arquivos de Gestor, Scoring e Ranking reduzidos para $\le 100$ linhas |
| `PLANO_INTEGRACAO_GATEWAY_ASAAS_COBRANCA_2026-11-25.md` | Integração gateway Asaas | Concluído (2026-11-26, TASKS A0.24, MEMORY §2.48) | Checkout, assinaturas, faturas e webhooks Asaas v3 |
| `PLANO_CENTRAL_DE_AJUDA_2026-11-26.md` | Central de Ajuda (`/help`) | Concluído (2026-11-26, MEMORY §2.61–§2.62) | Fatias 1–4 entregues (MDX por perfil, busca Fuse.js e botão flutuante) |
| `PLANO_SEGURANCA.md` | Checklist dos 15 testes de segurança | Concluído (2026-12-02, commit `c1f7fbf8`; auditado em 2026-12-06) | RLS, rate-limit, IDOR, CSRF, concorrência, AuditLog e audit no CI |
| `PLANO_PERFORMANCE_GESTOR_SCORING_2026-12-05.md` | Performance Gestor & Scoring (Ondas 1–4) | Concluído (2026-12-05, commit `dd2d220c`) | Índices, remoção de history em listagens e otimização de `/point` |
| `SPIKE_NEXTJS_URL_REWRITE.md` | Spike Next.js 15.3 URL Rewrite | Concluído / Validado (2026-11-01, TASKS A0.9 Fase 0) | Prova de compatibilidade com `usePathname()`, `<Link>` e modais |
| `AUDIT_REPORT.md` | Auditoria pontual STE-DEV / EGM (2026-11-30) | Histórico (higienização da raiz em 2026-12-06) | Relatório antigo de lint, typecheck e R-03 substituído pelos checks em CI |
| `LEIA-ME_FASE_1A.md` | Guia de pacote `.zip` da Fase 1A (2026-10-25) | Histórico (higienização da raiz em 2026-12-06) | Instruções legadas de aplicação manual da Fase 1A (`PLANO_FUNDACAO_PERFIS_v2`) |
| `PLANO_SOLUCAO_PRINCIPAIS_ACHADOS.md` | Plano de limpeza de código morto (2026-07-31) | Histórico (movido de `reports/` em 2026-12-06) | Referência histórica pós-limpeza de código morto de 2026-09-30 |

## Estrutura da raiz de `docs/`

A raiz da pasta `docs/` permanece rigorosamente limpa e higienizada, contendo apenas diretrizes e linha de base:

### Arquivos Canônicos (Fonte Única de Verdade)
- `PRD.md` — Product Requirements Document
- `ARCHITECTURE.md` — Arquitetura do Sistema
- `RULES.md` — Regras de Desenvolvimento (STE-DEV)
- `DESIGN.md` — Design System
- `TASKS.md` — Backlog do Projeto
- `MEMORY.md` — Histórico e Contexto

### Arquivos de Apoio e Linha de Base
- `TRD.md` — Documento de Requisitos Técnicos
- `ESQUEMA_BANCO.md` — Esquema do Banco de Dados e Regras de Leitura
- `FLUXO_USUARIO.md` — Fluxos de Usuário
- `glossario.md` — Glossário de termos ubíquos (R-01)
- `ste-dev.md` — Rastreabilidade da metodologia STE-DEV
- `BASELINE-2026-10-29.md` — Linha de base estrita de testes (397 suítes, 3.910 testes)

### Subdiretórios
- `legal/` — Documentos jurídicos e contratos (`POLITICA_DE_PRIVACIDADE.md`, `POLITICA_DE_PRIVACIDADE_MENORES.md`, `TERMOS_DE_USO.md`, `TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md`, `TERMO_B1_TREINADOR_PARTICULAR.md`, `TERMO_B2_ATLETA_INDEPENDENTE.md`, `TERMO_B3_RESPONSAVEL_MENOR.md`, `TERMO_B4_ANOTADOR.md` e `CONTRATO_A1_CLUBE_ACADEMIA.md`, este último lido em runtime por `src/app/api/gestor/contract/contract-clauses.ts`)
- `plans/` — Planos de execução ativos / a executar (`PLANO_PIQUE_QUADRA_2026-12-05.md`)
- `archive/` — Planos e artefatos concluídos e imutáveis (este diretório)
- `golden/` — Snapshots dourados de regressão, sem credenciais ou dados pessoais
- `lgpd/` — Runbooks operacionais de LGPD, separados das migrations
- `rls/` — Rascunhos RLS bloqueados até a conclusão do checklist
- `legal/` — Políticas, contratos e termos vigentes

> **Não usar `.gitignore` para planos concluídos:** o histórico versionado é a auditoria do que foi entregue (critério acima). Ignorar arquivos já rastreados exigiria `git rm --cached` e quebraria os links de `MEMORY.md`/`TASKS.md`.
