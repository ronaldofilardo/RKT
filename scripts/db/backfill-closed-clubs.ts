import { PrismaClient } from '@prisma/client';
import { executeCloseClubCascade } from '../../src/app/api/suporte/clubs/[id]/closure/close-club-cascade.logic';

const dryRun = process.argv.includes('--dry-run');
const prisma = new PrismaClient();

async function main() {
  const closedClubs = await prisma.trainingCenter.findMany({
    where: { closureStatus: 'APPROVED' },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  console.info(`[backfill-closed-clubs] Encontrados ${closedClubs.length} clube(s) encerrado(s). dryRun=${dryRun}`);

  for (const club of closedClubs) {
    if (dryRun) {
      const [activeMems, activePlayers] = await Promise.all([
        prisma.membership.count({ where: { ctId: club.id, status: 'ACTIVE' } }),
        prisma.playerCT.count({ where: { ctId: club.id, status: 'ACTIVE' } }),
      ]);
      console.info(`  - [DRY-RUN] ${club.name} (${club.id}): ${activeMems} memberships ACTIVE, ${activePlayers} playerCT ACTIVE`);
      continue;
    }

    const res = await prisma.$transaction((tx) => executeCloseClubCascade(tx, club.id));
    console.info(
      `  - [APLICADO] ${club.name} (${club.id}): ${res.affectedUserIds.length} afetado(s), ${res.deactivatedUserIds.length} conta(s) desativada(s)`,
    );
  }
}

main()
  .catch((error) => {
    console.error('[backfill-closed-clubs] Erro:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
