import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export interface TournamentSuggestionScope {
  userId: string;
  activeCtId: string | null;
  isPlatform: boolean;
}

function buildSuggestionScopeWhere(scope?: TournamentSuggestionScope): Prisma.MatchWhereInput {
  const base: Prisma.MatchWhereInput = { deletedAt: null };
  if (!scope || scope.isPlatform) {
    return base;
  }
  const visibilityBranches: Prisma.MatchWhereInput[] = scope.activeCtId
    ? [{ ctId: scope.activeCtId }, { isPublicTemplate: true }, { createdByUserId: scope.userId }]
    : [{ isPublicTemplate: true }, { createdByUserId: scope.userId }];
  return { ...base, OR: visibilityBranches };
}

export async function getTournamentSuggestions(query: string, scope?: TournamentSuggestionScope) {
  const scopeWhere = buildSuggestionScopeWhere(scope);

  const tournaments = await prisma.match.findMany({
    where: {
      ...scopeWhere,
      tournamentName: {
        contains: query,
        mode: 'insensitive',
      },
    },
    select: { tournamentName: true },
    distinct: ['tournamentName'],
    take: 10,
  });

  const rounds = await prisma.match.findMany({
    where: {
      ...scopeWhere,
      tournamentName: {
        contains: query,
        mode: 'insensitive',
      },
      round: { not: null },
    },
    select: { round: true },
    distinct: ['round'],
    take: 10,
  });

  return {
    tournaments: tournaments.map((t) => t.tournamentName).filter(Boolean),
    rounds: rounds.map((r) => r.round).filter(Boolean),
  };
}

export { findDuplicateMatch } from './match-duplicate.service';