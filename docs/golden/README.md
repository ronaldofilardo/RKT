# Docs Golden

Esta pasta mantém snapshots sintéticos usados como referência de respostas da API.

## Regras

- Não armazenar tokens, cookies, CPF, e-mails reais ou nomes pessoais.
- Não usar dados de produção.
- Substituir IDs e entidades por valores sintéticos estáveis.
- Ao renovar um fixture, remover antes os artefatos da execução anterior.

## Arquivos atuais

- `golden_login.json` — resposta sintética de login
- `golden_login_cookies.txt` — cookies sintéticos de referência (sem tokens vivos)
- `golden_login_headers.txt` — headers HTTP sintéticos de referência
- `golden_matches.json` — snapshot de listagem de partidas
- `golden_point.json` — snapshot de registro de ponto
- `golden_report_empty.json` — snapshot de relatório vazio
- `golden_report_with_points.json` — snapshot de relatório com pontos
