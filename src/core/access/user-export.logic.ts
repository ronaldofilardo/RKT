import { prisma } from '@/lib/prisma';
import { evaluateMinorLifecycle } from '@/domain/guardian-emancipation-rules';

export interface ExportMatchHistory {
  matchId: string;
  opponentName: string;
  opponentId?: string | null;
  result: 'WIN' | 'LOSS' | 'DRAW' | null;
  score?: string | null;
  date?: string | null;
}

export interface UserExportData {
  user: { id: string; email: string | null; name: string | null; role: string; club: string | null; isActive: boolean; canOperate: boolean; createdAt: string; updatedAt: string };
  player: { id: string; name: string | null; club: string | null; ranking: number | null; birthDate: string | null } | null;
  matchHistory: ExportMatchHistory[];
}

function formatOpponentForExport(opp: { id: string; name: string; birthDate: Date | null }): { name: string; id: string | null } {
  // Sem data de nascimento não há como provar maioridade → trata como menor
  // e pseudonimiza (§10.1), alinhado a `isMinor(null) === true`.
  const mustPseudonymize =
    !opp.birthDate || evaluateMinorLifecycle(opp.birthDate).status !== 'EMANCIPATED';
  if (mustPseudonymize) {
    return { name: `Atleta #${opp.id.slice(-6).toUpperCase()}`, id: null };
  }
  return { name: opp.name, id: opp.id };
}

export async function exportUserData(userId: string): Promise<UserExportData> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, club: true, isActive: true, canOperate: true, createdAt: true, updatedAt: true },
  });
  if (!user) throw new Error('USER_NOT_FOUND');

  const player = await prisma.player.findUnique({ where: { userId }, select: { id: true, name: true, club: true, ranking: true, birthDate: true } });

  const matchHistory: ExportMatchHistory[] = [];
  if (player) {
    const pid = player.id;
    const matches = await prisma.match.findMany({
      where: { deletedAt: null, OR: [{ player1Id: pid }, { player2Id: pid }, { player1PartnerId: pid }, { player2PartnerId: pid }] },
      select: {
        id: true, finishedAt: true, scoreState: true, winnerId: true,
        player1: { select: { id: true, name: true, birthDate: true } },
        player2: { select: { id: true, name: true, birthDate: true } },
        player1Partner: { select: { id: true, name: true, birthDate: true } },
        player2Partner: { select: { id: true, name: true, birthDate: true } },
      },
    });
    for (const m of matches) {
      const opp = [m.player1, m.player2, m.player1Partner, m.player2Partner].find((p) => p != null && p.id !== pid);
      if (!opp) continue;
      const safeOpp = formatOpponentForExport(opp);
      matchHistory.push({
        matchId: m.id, opponentName: safeOpp.name, opponentId: safeOpp.id,
        result: m.winnerId === pid ? 'WIN' : m.winnerId ? 'LOSS' : null,
        score: typeof m.scoreState === 'string' ? m.scoreState : JSON.stringify(m.scoreState ?? null),
        date: m.finishedAt ? new Date(m.finishedAt).toISOString() : null,
      });
    }
  }

  return {
    user: { id: user.id, email: user.email, name: user.name, role: user.role, club: user.club, isActive: user.isActive, canOperate: user.canOperate, createdAt: user.createdAt.toISOString(), updatedAt: user.updatedAt.toISOString() },
    player: player ? { id: player.id, name: player.name, club: player.club, ranking: player.ranking, birthDate: player.birthDate ? new Date(player.birthDate).toISOString() : null } : null,
    matchHistory,
  };
}
