import { prisma } from '@/lib/prisma';

export interface ClosedContextOption {
  ctId: string;
  clubName: string;
  decidedAt: string | null;
}

export interface ClosedContextSourceRow {
  memberships?: Array<{
    ct?: { id: string; name: string; status: string; closureStatus?: string; closureDecidedAt?: Date | null } | null;
  }>;
  athleteProfile?: {
    playerCts?: Array<{
      ct?: { id: string; name: string; status: string; closureStatus?: string; closureDecidedAt?: Date | null } | null;
    }>;
  } | null;
}

export function buildClosedContexts(row: ClosedContextSourceRow): ClosedContextOption[] {
  const closed = new Map<string, ClosedContextOption>();
  for (const membership of row.memberships ?? []) {
    const ct = membership.ct;
    if (ct?.closureStatus === 'APPROVED') {
      closed.set(ct.id, { ctId: ct.id, clubName: ct.name, decidedAt: ct.closureDecidedAt?.toISOString() ?? null });
    }
  }
  for (const playerCt of row.athleteProfile?.playerCts ?? []) {
    const ct = playerCt.ct;
    if (ct?.closureStatus === 'APPROVED') {
      closed.set(ct.id, { ctId: ct.id, clubName: ct.name, decidedAt: ct.closureDecidedAt?.toISOString() ?? null });
    }
  }
  return Array.from(closed.values());
}

export async function resolveClosedContexts(userId: string): Promise<ClosedContextOption[]> {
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
    return row ? buildClosedContexts(row as ClosedContextSourceRow) : [];
  } catch {
    return [];
  }
}
