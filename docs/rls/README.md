# Docs RLS

Esta pasta mantém rascunhos e decisões de RLS que ainda não devem ser aplicados pelas migrations Prisma.

## Regras

- Não copiar SQL desta pasta para `prisma/migrations/` sem aprovação explícita.
- Não executar o SQL de `phase2-minors.md` automaticamente.
- A ativação requer cobertura integral dos chamadores das tabelas alvo e testes PostgreSQL com role `non-owner`.
- Enquanto RLS nativa estiver desativada, a autorização efetiva continua na camada de aplicação.
