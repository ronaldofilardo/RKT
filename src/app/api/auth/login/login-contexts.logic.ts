import { prisma } from '@/lib/prisma';

export interface SessionContextOption {
  id: string;
  label: string;
  role: string;
  type: 'CT' | 'PARTICULAR' | 'PLATAFORMA';
}

export interface ClosedContextOption {
  ctId: string;
  clubName: string;
  decidedAt: string | null;
}

/** Dados mínimos de usuário necessários para montar os contextos disponíveis. */
export interface ContextSourceRow {
  memberships?: Array<{
    kind: string;
    ctId: string | null;
    ct?: { id: string; name: string; status: string; closureStatus?: string; closureDecidedAt?: Date | null } | null;
  }>;
  coachAthleteLinks?: Array<{ playerId: string }>;
  athleteProfile?: {
    playerCts?: Array<{ ctId: string; ct?: { id: string; name: string; status: string; closureStatus?: string; closureDecidedAt?: Date | null } | null }>;
  } | null;
}

/** Deriva os contextos disponíveis a partir de uma linha de usuário já carregada. */
export function buildAvailableContexts(row: ContextSourceRow): SessionContextOption[] {
  const contexts: SessionContextOption[] = [];
  const memberships = row.memberships ?? [];

  for (const m of memberships) {
    if (m.ctId && m.ct) {
      if (m.ct.status === 'SUSPENDED') continue;
      contexts.push({
        id: m.ctId,
        label: `${m.ct.name} (${m.kind === 'GESTOR' ? 'Gestor' : 'Treinador'})`,
        role: m.kind,
        type: 'CT',
      });
    }
  }

  const hasParticular = memberships.some((m) => m.kind === 'TREINADOR' && m.ctId === null);
  const isCoach = memberships.some((m) => m.kind === 'TREINADOR');
  const hasLinks = (row.coachAthleteLinks?.length ?? 0) > 0;

  if (hasParticular || (isCoach && hasLinks)) {
    contexts.push({
      id: 'PARTICULAR',
      label: 'Particular (Atletas Avulsos)',
      role: 'TREINADOR',
      type: 'PARTICULAR',
    });
  }

  const athleteCts = row.athleteProfile?.playerCts ?? [];
  for (const pc of athleteCts) {
    const ct = pc.ct;
    if (!ct || ct.status === 'SUSPENDED') continue;
    if (contexts.some((c) => c.id === ct.id && c.role === 'ATLETA')) continue;
    contexts.push({ id: ct.id, label: `${ct.name} (Atleta)`, role: 'ATLETA', type: 'CT' });
  }
  if ((athleteCts.length > 0 || Boolean(row.athleteProfile)) && !contexts.some((c) => c.id === 'PARTICULAR')) {
    contexts.push({ id: 'PARTICULAR', label: 'Conta Pessoal (Atleta)', role: 'ATLETA', type: 'PARTICULAR' });
  }

  return contexts;
}

export function buildClosedContexts(row: ContextSourceRow): ClosedContextOption[] {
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

    if (!row) return [];

    return buildAvailableContexts(row);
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
