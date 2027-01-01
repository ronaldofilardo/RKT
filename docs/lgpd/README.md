# Docs LGPD

Esta pasta contém runbooks e SQL auxiliar relacionados à governança de dados pessoais.

O conteúdo de `backfill-player-cpf-hash.sql` não é uma migration Prisma. Ele é complementado pelo script TypeScript executável `scripts/backfill-player-cpf-hash.ts` (`9d1db229`). Execute qualquer um deles somente em ambiente controlado, com:

- revisão dos pré-requisitos;
- backup do banco;
- janela operacional definida;
- validação da quantidade de registros afetados;
- procedimento de rollback ou reversão aprovado.
