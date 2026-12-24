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

function appendMembershipContexts(contexts: SessionContextOption[], row: ContextSourceRow): void {
  const memberships = row.memberships ?? [];
  for (const m of memberships) {
    if (!m.ctId || !m.ct || m.ct.status === 'SUSPENDED') continue;
    contexts.push({
      id: m.ctId,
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

function appendAthleteContexts(contexts: SessionContextOption[], row: ContextSourceRow): void {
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
}

/** Deriva os contextos disponíveis a partir de uma linha de usuário já carregada. */
export function buildAvailableContexts(row: ContextSourceRow): SessionContextOption[] {
  const contexts: SessionContextOption[] = [];
  appendMembershipContexts(contexts, row);
  appendAthleteContexts(contexts, row);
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
