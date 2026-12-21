import { prisma } from '@/lib/prisma';
import {
  resolvePersonalDataReadOnlyReason,
  type PersonalDataReadOnlyReason,
} from '@/core/access/club-only-personal-data.logic';

export const CLUB_ONLY_EDIT_MESSAGE =
  'Seus dados cadastrais são gerenciados pelo clube. Solicite alterações ao gestor.';

const PERSONAL_DATA_SCOPE_SELECT = {
  role: true,
  memberships: {
    where: { status: 'ACTIVE' as const },
    select: { kind: true, preset: true, ctId: true, status: true },
  },
  athleteProfile: {
    select: {
      birthDate: true,
      playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } },
    },
  },
  guardianLinks: {
    where: { status: 'ACTIVE' as const, revokedAt: null },
    select: { id: true },
    take: 1,
  },
  coachAthleteLinks: {
    where: { status: 'ACTIVE' as const },
    select: {
      player: {
        select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } } },
      },
    },
  },
  createdPlayers: {
    select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } } },
  },
};

export async function getUserPersonalDataReadOnlyReason(
  userId: string,
): Promise<PersonalDataReadOnlyReason> {
  if (!prisma?.user?.findUnique) return null;
  const row = await prisma.user.findUnique({
    where: { id: userId },
    select: PERSONAL_DATA_SCOPE_SELECT,
  });
  return row ? resolvePersonalDataReadOnlyReason(row) : null;
}
