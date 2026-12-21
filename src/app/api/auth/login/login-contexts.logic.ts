import { prisma } from '@/lib/prisma';
import {
  buildAvailableContexts,
  buildClosedContexts,
  type ClosedContextOption,
  type ContextSourceRow,
  type SessionContextOption,
} from './login-contexts-builders.logic';

export {
  buildAvailableContexts,
  buildClosedContexts,
  type ClosedContextOption,
  type ContextSourceRow,
  type SessionContextOption,
} from './login-contexts-builders.logic';

export async function resolveAvailableContexts(
  userId: string,
  preloaded?: ContextSourceRow | null,
): Promise<SessionContextOption[]> {
  try {
    if (preloaded) return buildAvailableContexts(preloaded);
    if (!prisma?.user?.findUnique) return [];

    const row = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        memberships: {
          where: { status: 'ACTIVE' },
          select: {
            kind: true,
            ctId: true,
            preset: true,
            ct: { select: { id: true, name: true, status: true, closureStatus: true, closureDecidedAt: true } },
          },
        },
        coachAthleteLinks: {
          where: { status: 'ACTIVE' },
          select: { playerId: true },
          take: 1,
        },
        athleteProfile: {
          select: {
            playerCts: {
              where: { status: 'ACTIVE' },
              select: { ctId: true, ct: { select: { id: true, name: true, status: true, closureStatus: true, closureDecidedAt: true } } },
            },
          },
        },
      },
    });

    return row ? buildAvailableContexts(row) : [];
  } catch {
    return [];
  }
}

export async function resolveClosedContexts(
  userId: string,
): Promise<ClosedContextOption[]> {
  try {
    const row = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        memberships: {
          where: { status: { in: ['ACTIVE', 'ENDED'] }, ct: { closureStatus: 'APPROVED' } },
          select: {
            kind: true,
            ctId: true,
            ct: { select: { id: true, name: true, status: true, closureStatus: true, closureDecidedAt: true } },
          },
        },
        athleteProfile: {
          select: {
            playerCts: {
              where: { status: { in: ['ACTIVE', 'ENDED'] }, ct: { closureStatus: 'APPROVED' } },
              select: { ctId: true, ct: { select: { id: true, name: true, status: true, closureStatus: true, closureDecidedAt: true } } },
            },
          },
        },
      },
    });
    return row ? buildClosedContexts(row as ContextSourceRow) : [];
  } catch {
    return [];
  }
}
