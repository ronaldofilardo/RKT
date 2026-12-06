# Fluxo do Usuário — RKT

Do login ao fim da partida, baseado nas telas reais do repositório (`src/app`).

> Fluxo simplificado do núcleo de partida: abaixo constam também os fluxos complementares de cadastro/LGPD, roteamento por área, vínculos, acompanhamento de espectador, recuperação de senha e ajuda.

```mermaid
graph TD
    A[Login] -->|POST /api/auth/login| B{Autenticado?}
    B -->|Nao / Erro| C[Erro: credenciais invalidas]
    C --> B
    B -->|Sim| D[Dashboard]
    
    D -->|Nova partida| E[Nova partida /match/new]
    D -->|Partida ao vivo| F[Partida ao vivo]
    D -->|Historico| G[Historico]
    D -->|Partidas anotadas| H[Partidas anotadas]
    D -->|Atletas| I[Atletas]
    
    E -->|Criada com sucesso| J[Scoring ao vivo]
    E -->|Erro de validacao| K[Erro: dados invalidos]
    K --> E
    
    J -->|Anotar ponto| L{Ponto valido?}
    L -->|Nao| M[Erro: ponto invalido]
    M --> J
    L -->|Sim| N[Placar atualizado]
    N --> J
    
    J -->|Editar placar| O[Edicao de placar]
    O --> J
    
    J -->|Finalizar partida| P{Partida encerrada?}
    P -->|Nao| J
    P -->|Sim| Q[Relatorio /match/[id]/report]
    
    F -->|Selecionar partida| J
    G -->|Selecionar partida| J
    H -->|Selecionar partida| J
    
    Q --> R[Etapa final: relatorio gerado]
```

## Telas do fluxo

| # | Tela | Caminho | Função |
|---|------|---------|--------|
| 1 | Login | `/login` | Autenticação JWT (cookies `rkt_access_token`, `access_token`) |
| 2 | Dashboard | `/dashboard` | Hub principal: partidas finalizadas, ao vivo, pendentes |
| 3 | Criação de partida | `/match/new` | Formato, atletas, torneio, saque inicial, condição de quadra |
| 4 | Scoring ao vivo | `/match/[id]/scoring` | Anotação ponto a ponto, placar, timeline, undo/redo, edição de placar |
| 5 | Relatório | `/match/[id]/report` | Estatísticas por set, momentum, saque/recepção, exportação |

## Decisões (losangos)

| Decisão | Caminho "Sim" | Caminho "Não / Erro" |
|---------|---------------|----------------------|
| Autenticado? | Dashboard | Tela de erro (caixa azul) |
| Ponto válido? | Atualiza placar | Tela de erro (caixa azul) |
| Partida encerrada? | Relatório final | Continua no scoring |

## Caixas de erro (azul)

- Credenciais inválidas no login
- Dados da partida inválidos na criação
- Ponto inválido / regras do formato não respeitadas no scoring

## Etapa final (caixa amarela)

- Relatório da partida gerado com estatísticas completas e opção de exportação

## Fluxos complementares (áreas, cadastro, vínculos e espectador)

| Fluxo | Rotas principais | Objetivo |
|---|---|---|
| Cadastro & Gate de menor | `/signup` → `/aguardando-responsavel` (se menor) ou `/onboarding` + `/termos`, `/termos/responsavel`, `/privacidade` | Criação de conta, trava de autocadastro para menores de 18 anos e aceites legais |
| Roteamento por área | `/escolher-area` → `/admin`, `/suporte`, `/gestor`, `/treinador`, `/atleta`, `/responsavel`, `/painel` | Seleção e redirecionamento para o workspace do perfil ativo |
| Vínculos e convites | `/responsavel/convite/[token]`, `/responsavel/aviso-ativacao/[token]`, `/atleta/clubes`, `/treinador/solicitacoes` | Aceite de tutela, ativação de responsável e solicitações de vínculo atleta/treinador/clube |
| Espectador / Público | `/matches/convite/[token]` → `/matches/acompanhar/[matchId]`, `/matches/locate`, `/partidas-publicas` | Acompanhamento ao vivo em modo somente-leitura e localização de partidas |
| Suporte & Ajuda | `/forgot`, `/trocar-senha`, `/help` (`/help/[perfil]`, `/help/faq`, `/help/glosario`) | Recuperação/troca de senha e base de conhecimento autenticada |
