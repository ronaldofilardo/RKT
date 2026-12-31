/**
 * Preenche `cpfHash` e `cpfLast2` em registros legados de `Player` que ainda possuem
 * apenas `cpf` em texto claro, permitindo remover `OR: [{ cpf }, { cpfHash }]`.
 * Uso: npx tsx scripts/backfill-player-cpf-hash.ts
 */
import { PrismaClient } from '@prisma/client';
import { cleanCpf, getCpfLast2 } from '../src/core/athlete/cpf';
import { hashCpf } from '../src/core/athlete/cpf-hash';

const BATCH_SIZE = 200;

async function main(): Promise<void> {
  const pepper = process.env.CPF_HASH_PEPPER;
  if (!pepper) {
    throw new Error('CPF_HASH_PEPPER ausente no ambiente.');
  }

  const prisma = new PrismaClient();
  let updated = 0;

  try {
    while (true) {
      const players = await prisma.player.findMany({
        where: { cpf: { not: null }, cpfHash: null },
        select: { id: true, cpf: true },
        take: BATCH_SIZE,
      });
      if (players.length === 0) break;

      for (const player of players) {
        const digits = cleanCpf(player.cpf ?? '');
        if (!digits) continue;
        await prisma.player.update({
          where: { id: player.id },
          data: {
            cpfHash: hashCpf(digits, pepper),
            cpfLast2: getCpfLast2(digits),
          },
        });
        updated += 1;
      }
      if (players.length < BATCH_SIZE) break;
    }
    console.log(`[backfill-player-cpf-hash] Atualizados: ${updated}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[backfill-player-cpf-hash] Falha:', err);
  process.exit(1);
});
