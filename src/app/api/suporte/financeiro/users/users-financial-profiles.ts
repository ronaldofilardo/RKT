import type { FinancialUserQueryRow, MembershipRow } from './users-financial-types';

const ATLETA_PRO_STATUSES = new Set(['ACTIVE', 'PAST_DUE', 'TRIAL']);

function isOperationalCt(ct: { status: string; closureStatus: string } | null | undefined): boolean {
  return Boolean(ct && ct.status !== 'SUSPENDED' && ct.closureStatus !== 'APPROVED');
}

function isMembershipEligible(m: MembershipRow, allowEnded: boolean): boolean {
  const validStatus = m.status === 'ACTIVE' || (allowEnded && m.status === 'ENDED');
  if (!validStatus) return false;
  if (!m.ctId) return true;
  if (m.status === 'ENDED' && allowEnded) return Boolean(m.ct);
  return isOperationalCt(m.ct);
}

function resolveCoachProfile(user: FinancialUserQueryRow, memberships: MembershipRow[], allowEnded: boolean): string | null {
  const coachMems = memberships.filter((m) => m.kind === 'TREINADOR');
  const hasClub = coachMems.some((m) => Boolean(m.ctId));
  const hasCoachLink = user.coachAthleteLinks.some((l) => l.status === 'ACTIVE' || (allowEnded && l.status === 'ENDED'));
  const hasParticular = coachMems.some((m) => !m.ctId) || hasCoachLink;
  if (hasClub && hasParticular) return 'Treinador (Clube e Particular)';
  if (hasClub) return 'Treinador de Clube';
  if (hasParticular) return 'Treinador Particular';
  return null;
}

function resolveAthleteProfile(user: FinancialUserQueryRow, allowEnded: boolean): string | null {
  if (!user.athleteProfile) return null;
  const hasClub = user.athleteProfile.playerCts.some(
    (pc) => (pc.status === 'ACTIVE' && isOperationalCt(pc.ct)) || (allowEnded && pc.status === 'ENDED' && Boolean(pc.ct)),
  );
  const hasAthletePro = user.subscriptions.some((s) => s.planTier === 'ATLETA_PRO' && ATLETA_PRO_STATUSES.has(s.status));
  const hasParticularSignal = user.athleteProfile.coachAthleteLinks.length > 0 || hasAthletePro;
  if (hasClub && hasParticularSignal) return 'Atleta (Clube e Particular)';
  if (hasClub) return 'Atleta de Clube';
  return 'Atleta Particular';
}

export function deriveFinancialUserProfiles(user: FinancialUserQueryRow): string[] {
  const allowEnded = !user.isActive;
  const memberships = user.memberships.filter((m) => isMembershipEligible(m, allowEnded));
  const profiles: string[] = [];

  if (user.role === 'ADMIN' || memberships.some((m) => m.kind === 'PLATAFORMA' && m.preset === 'ADMIN')) {
    profiles.push('Admin');
  }
  if (memberships.some((m) => m.kind === 'PLATAFORMA' && m.preset === 'SUPORTE')) {
    profiles.push('Suporte');
  }
  if (memberships.some((m) => m.kind === 'GESTOR' && Boolean(m.ctId))) {
    profiles.push('Gestor');
  }

  const coachProfile = resolveCoachProfile(user, memberships, allowEnded);
  if (coachProfile) profiles.push(coachProfile);

  const athleteProfile = resolveAthleteProfile(user, allowEnded);
  if (athleteProfile) profiles.push(athleteProfile);

  if (user.guardianLinks.length > 0 || (user.createdPlayers?.length ?? 0) > 0) profiles.push('Responsável');
  if (user.spectatingMatches.length > 0) profiles.push('Espectador');

  return profiles.length > 0 ? profiles : ['Anotador'];
}
