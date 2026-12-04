import { prisma } from '@/lib/prisma';
import { evaluateMinorLifecycle } from '@/domain/guardian-emancipation-rules';

interface ParticipantRef {
  id: string;
  name: string;
  birthDate: Date | null;
}

function maskOtherParticipant(p: ParticipantRef | null, targetPlayerId: string) {
  if (!p) return null;
  if (p.id === targetPlayerId) return { id: p.id, name: p.name };
  // Sem data de nascimento não há como provar maioridade → trata como menor
  // e pseudonimiza (§10.1), alinhado a `isMinor(null) === true`.
  const mustPseudonymize =
    !p.birthDate || evaluateMinorLifecycle(p.birthDate).status !== 'EMANCIPATED';
  return mustPseudonymize
    ? { id: null, name: `Atleta #${p.id.slice(-6).toUpperCase()}` }
    : { id: p.id, name: p.name };
}

/** Exportação administrativa completa de um atleta (inclui partidas como um todo para CT/treinador inativo). */
export async function exportAdminPlayerData(playerId: string) {
  const player = await prisma.player.findUnique({
    where: { id: playerId },
    select: { id: true, name: true, nickname: true, birthDate: true, club: true, ranking: true, retentionExpiresAt: true, userId: true },
  });
  if (!player) return null;

  const matches = await prisma.match.findMany({
    where: {
      deletedAt: null,
      OR: [{ player1Id: playerId }, { player2Id: playerId }, { player1PartnerId: playerId }, { player2PartnerId: playerId }],
    },
    select: {
      id: true, format: true, state: true, sportType: true, courtType: true,
      scheduledAt: true, startedAt: true, finishedAt: true, scoreState: true, winnerId: true,
      player1: { select: { id: true, name: true, birthDate: true } },
      player2: { select: { id: true, name: true, birthDate: true } },
      player1Partner: { select: { id: true, name: true, birthDate: true } },
      player2Partner: { select: { id: true, name: true, birthDate: true } },
      pointLog: {
        orderBy: { timestamp: 'asc' },
        select: { id: true, winnerId: true, type: true, serverId: true, sequenceNumber: true, timestamp: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return {
    player: {
      ...player,
      birthDate: player.birthDate ? player.birthDate.toISOString() : null,
      retentionExpiresAt: player.retentionExpiresAt ? player.retentionExpiresAt.toISOString() : null,
    },
    matches: matches.map((m) => ({
      id: m.id, format: m.format, state: m.state, sportType: m.sportType, courtType: m.courtType,
      scheduledAt: m.scheduledAt?.toISOString() ?? null,
      startedAt: m.startedAt?.toISOString() ?? null,
      finishedAt: m.finishedAt?.toISOString() ?? null,
      winnerId: m.winnerId,
      scoreState: m.scoreState,
      participants: {
        player1: maskOtherParticipant(m.player1, playerId),
        player2: maskOtherParticipant(m.player2, playerId),
        player1Partner: maskOtherParticipant(m.player1Partner, playerId),
        player2Partner: maskOtherParticipant(m.player2Partner, playerId),
      },
      pointLogs: m.pointLog,
    })),
  };
}
