import { classifySubscriptionClosureOrigin } from '@/domain/account-closure-audit-rules';

export type AdminUserAccessStatus =
  | 'ACTIVE'
  | 'USER_INACTIVE'
  | 'CLUB_CLOSED_BLOCKED'
  | 'CLUB_SUSPENDED_BLOCKED'
  | 'CLUB_CLOSED_PERSONAL_KEPT'
  | 'COACH_CANCELED_PERSONAL_KEPT'
  | 'PAST_DUE'
  | 'EXPIRED';

export interface AccessStatusSource {
  isActive: boolean;
  memberships?: Array<{
    kind: string;
    preset?: string | null;
    status: string;
    ctId?: string | null;
    ct?: {
      name: string;
      status?: string | null;
      closureStatus?: string | null;
      subscriptions?: Array<{ status: string; pastDueSince?: Date | string | null; rescissionReason?: string | null }>;
    } | null;
  }> | null;
  coachAthleteLinks?: Array<{ id?: string }> | null;
  athleteProfile?: {
    id: string;
    club?: string | null;
    playerCts?: Array<{
      status: string;
      ct?: { name: string; status?: string | null; closureStatus?: string | null } | null;
    }> | null;
    coachAthleteLinks?: Array<{
      coach?: {
        name: string;
        isActive: boolean;
        subscriptions?: Array<{ status: string; pastDueSince?: Date | string | null; rescissionReason?: string | null }>;
      } | null;
    }> | null;
  } | null;
  subscriptions?: Array<{ status: string; pastDueSince?: Date | string | null; rescissionReason?: string | null }> | null;
}

export function deriveAdminUserAccessStatus(
  user: AccessStatusSource,
  now: Date = new Date(),
): { accessStatus: AdminUserAccessStatus; accessStatusDetail: string | null } {
  if (!user.isActive) return { accessStatus: 'USER_INACTIVE', accessStatusDetail: 'Conta desativada' };

  const activeMems = (user.memberships ?? []).filter((m) => m.status === 'ACTIVE');
  const clubMems = activeMems.filter((m) => (m.kind === 'GESTOR' || m.kind === 'TREINADOR') && m.ct);
  const athleteCts = (user.athleteProfile?.playerCts ?? []).filter((pc) => pc.status === 'ACTIVE' && pc.ct);
  const hasOtherActiveContext =
    clubMems.some((m) => m.ct?.status === 'ACTIVE') ||
    activeMems.some((m) => m.kind === 'TREINADOR' && !m.ctId) ||
    (user.coachAthleteLinks?.length ?? 0) > 0 ||
    athleteCts.some((pc) => pc.ct?.status === 'ACTIVE');

  const closedClubMem = (user.memberships ?? []).find(
    (m) => (m.status === 'ACTIVE' || m.status === 'ENDED') && (m.kind === 'GESTOR' || m.kind === 'TREINADOR') && m.ct?.closureStatus === 'APPROVED',
  );
  if (closedClubMem && !hasOtherActiveContext) {
    return { accessStatus: 'CLUB_CLOSED_BLOCKED', accessStatusDetail: `Clube ${closedClubMem.ct!.name} encerrado` };
  }

  const suspendedClubMem = clubMems.find((m) => m.ct?.status === 'SUSPENDED');
  if (suspendedClubMem && !hasOtherActiveContext) {
    return { accessStatus: 'CLUB_SUSPENDED_BLOCKED', accessStatusDetail: `Clube ${suspendedClubMem.ct!.name} bloqueado` };
  }

  const closedAthleteCt = (user.athleteProfile?.playerCts ?? []).find(
    (pc) => (pc.status === 'ACTIVE' || pc.status === 'ENDED') && pc.ct?.closureStatus === 'APPROVED',
  );
  if (closedAthleteCt || closedClubMem) {
    const clubName = closedAthleteCt?.ct?.name ?? closedClubMem?.ct?.name ?? 'vinculado';
    return { accessStatus: 'CLUB_CLOSED_PERSONAL_KEPT', accessStatusDetail: `Clube ${clubName} encerrado · bloqueado no clube (conta pessoal)` };
  }

  const suspendedAthleteCt = athleteCts.find((pc) => pc.ct?.status === 'SUSPENDED');
  if (suspendedAthleteCt) {
    return { accessStatus: 'CLUB_SUSPENDED_BLOCKED', accessStatusDetail: `Clube ${suspendedAthleteCt.ct!.name} bloqueado · vínculo suspenso` };
  }

  const coachLinks = user.athleteProfile?.coachAthleteLinks ?? [];
  if (coachLinks.length > 0) {
    const hasActiveCoach = coachLinks.some(({ coach }) => {
      if (!coach?.isActive) return false;
      const sub = coach.subscriptions?.[0];
      return !classifySubscriptionClosureOrigin({ isUserActive: coach.isActive, subscriptionStatus: sub?.status, rescissionReason: sub?.rescissionReason, pastDueSince: sub?.pastDueSince, now });
    });
    if (!hasActiveCoach && coachLinks[0]?.coach) {
      return { accessStatus: 'COACH_CANCELED_PERSONAL_KEPT', accessStatusDetail: `Treinador ${coachLinks[0].coach.name} cancelado · conta pessoal` };
    }
  }

  const sub = user.subscriptions?.[0] ?? clubMems.find((m) => m.ct?.status === 'ACTIVE')?.ct?.subscriptions?.[0];
  const delinq = sub ? classifySubscriptionClosureOrigin({ subscriptionStatus: sub.status, rescissionReason: sub.rescissionReason, pastDueSince: sub.pastDueSince, now }) : null;
  if (delinq === 'NON_PAYMENT_CLOSED' || delinq === 'NON_PAYMENT_PAST_DUE') {
    return { accessStatus: 'PAST_DUE', accessStatusDetail: 'Pagamento pendente / cancelado' };
  }

  return { accessStatus: 'ACTIVE', accessStatusDetail: null };
}
