import { prisma } from '@/lib/prisma';
import {
  buildClosedContexts,
  resolveClosedContexts,
  type ClosedContextOption,
} from './login-closed-contexts.logic';
import { buildCtContextId } from './login-context-id.logic';

export { buildClosedContexts, resolveClosedContexts, type ClosedContextOption };

export interface SessionContextOption {
  id: string;
  label: string;
  role: string;
  type: 'CT' | 'PARTICULAR' | 'PLATAFORMA' | 'RESPONSAVEL';
  ctId?: string | null;
}

type CtSummary = { id: string; name: string; status: string; closureStatus?: string; closureDecidedAt?: Date | null };

export interface ContextSourceRow {
  memberships?: Array<{ kind: string; ctId: string | null; ct?: CtSummary | null }>;
  coachAthleteLinks?: Array<{ playerId: string }>;
  guardianLinks?: Array<{ playerId: string }>;
  athleteProfile?: { playerCts?: Array<{ ctId: string; ct?: CtSummary | null }> } | null;
}

const CT_SELECT = { id: true, name: true, status: true, closureStatus: true, closureDecidedAt: true };

function pushMembershipContexts(contexts: SessionContextOption[], row: ContextSourceRow): void {
  const memberships = row.memberships ?? [];
  for (const m of memberships) {
    if (!m.ctId || !m.ct || m.ct.status === 'SUSPENDED') continue;
    contexts.push({
      id: buildCtContextId(m.ctId, m.kind),
      ctId: m.ctId,
      label: `${m.ct.name} (${m.kind === 'GESTOR' ? 'Gestor' : 'Treinador'})`,
      role: m.kind,
      type: 'CT',
    });
  }
  const hasParticular = memberships.some((m) => m.kind === 'TREINADOR' && m.ctId === null);
  const isCoach = memberships.some((m) => m.kind === 'TREINADOR');
  if (hasParticular || (isCoach && (row.coachAthleteLinks?.length ?? 0) > 0)) {
    contexts.push({ id: 'PARTICULAR', label: 'Particular (Atletas Avulsos)', role: 'TREINADOR', type: 'PARTICULAR' });
  }
}

function pushAthleteAndGuardianContexts(contexts: SessionContextOption[], row: ContextSourceRow): void {
  const athleteCts = row.athleteProfile?.playerCts ?? [];
  for (const pc of athleteCts) {
    if (!pc.ct || pc.ct.status === 'SUSPENDED') continue;
    if (contexts.some((c) => c.ctId === pc.ct!.id && c.role === 'ATLETA')) continue;
    contexts.push({ id: buildCtContextId(pc.ct.id, 'ATLETA'), ctId: pc.ct.id, label: `${pc.ct.name} (Atleta)`, role: 'ATLETA', type: 'CT' });
  }
  if (Boolean(row.athleteProfile) && athleteCts.length === 0) {
    contexts.push({ id: 'ATLETA_PESSOAL', label: 'Conta Pessoal (Atleta)', role: 'ATLETA', type: 'PARTICULAR' });
  }
  if ((row.guardianLinks?.length ?? 0) > 0) {
    contexts.push({ id: 'RESPONSAVEL', label: 'Responsável Legal', role: 'RESPONSAVEL', type: 'RESPONSAVEL' });
  }
}

/** Deriva os contextos disponíveis a partir de uma linha de usuário já carregada. */
export function buildAvailableContexts(row: ContextSourceRow): SessionContextOption[] {
  const contexts: SessionContextOption[] = [];
  pushMembershipContexts(contexts, row);
  pushAthleteAndGuardianContexts(contexts, row);
  return contexts;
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
        memberships: { where: { status: 'ACTIVE' }, select: { kind: true, preset: true, ctId: true, ct: { select: CT_SELECT } } },
        coachAthleteLinks: { where: { status: 'ACTIVE' }, select: { playerId: true }, take: 1 },
        guardianLinks: { where: { status: 'ACTIVE', revokedAt: null }, select: { playerId: true }, take: 1 },
        athleteProfile: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, ct: { select: CT_SELECT } } } } },
      },
    });
    return row ? buildAvailableContexts(row) : [];
  } catch {
    return [];
  }
}
