/**
 * Projeção Prisma para carregar o ator de autorização em accessService.ts.
 * Em áreas que não atuam como treinador (`ATLETA`, `RESPONSAVEL`), omite
 * `coachAthleteLinks` e `createdPlayers` (e seus joins aninhados em `playerCts`).
 */
const BASE_ACTOR_USER_SELECT = {
  id: true,
  role: true,
  isActive: true,
  canOperate: true,
  memberships: {
    where: { status: 'ACTIVE' as const },
    select: { kind: true, preset: true, ctId: true, status: true },
  },
  athleteProfile: {
    select: {
      id: true,
      playerCts: { where: { status: 'ACTIVE' as const, ct: { status: 'ACTIVE' as const } }, select: { ctId: true } },
    },
  },
  guardianLinks: {
    where: { status: 'ACTIVE' as const, revokedAt: null, confirmedAt: { not: null } },
    select: {
      confirmedAt: true,
      revokedAt: true,
      player: { select: { id: true, birthDate: true } },
    },
  },
  createdPlayers: {
    where: { guardianGate: 'FAMILY_ADULT' as any },
    select: {
      id: true,
      guardianGate: true,
      playerCts: { where: { status: 'ACTIVE' as const }, select: { ctId: true, status: true } },
    },
  },
} as const;

const COACH_LINKS_SELECT = {
  coachAthleteLinks: {
    where: { status: 'ACTIVE' as const },
    select: {
      playerId: true,
      player: {
        select: { playerCts: { where: { status: 'ACTIVE' as const }, select: { ctId: true, status: true } } },
      },
    },
  },
  createdPlayers: {
    where: { NOT: { identityStatus: 'PROVISIONAL' as const, userId: null } },
    select: {
      id: true,
      guardianGate: true,
      playerCts: { where: { status: 'ACTIVE' as const }, select: { ctId: true, status: true } },
    },
  },
} as const;

export const ACTOR_USER_SELECT = {
  ...BASE_ACTOR_USER_SELECT,
  ...COACH_LINKS_SELECT,
} as const;

export function buildActorUserSelect(activeArea?: string | null) {
  if (activeArea === 'ATLETA' || activeArea === 'RESPONSAVEL') {
    return BASE_ACTOR_USER_SELECT;
  }
  return ACTOR_USER_SELECT;
}

