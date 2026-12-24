import { classifySubscriptionClosureOrigin } from '@/domain/account-closure-audit-rules';
import type { AccessStatusSource, AdminUserAccessStatus } from './admin-user-access-status.types';

export type { AccessStatusSource, AdminUserAccessStatus } from './admin-user-access-status.types';

function checkCoachCanceledStatus(user: AccessStatusSource, now: Date): { accessStatus: AdminUserAccessStatus; accessStatusDetail: string | null } | null {
  const coachLinks = user.athleteProfile?.coachAthleteLinks ?? [];
  if (coachLinks.length === 0) return null;
  const hasActiveCoach = coachLinks.some(({ coach }) => {
    if (!coach?.isActive) return false;
    const sub = coach.subscriptions?.[0];
    return !classifySubscriptionClosureOrigin({
      isUserActive: coach.isActive,
      subscriptionStatus: sub?.status,
      rescissionReason: sub?.rescissionReason,
      pastDueSince: sub?.pastDueSince,
      now,
    });
  });
  if (hasActiveCoach || !coachLinks[0]?.coach) return null;
  return { accessStatus: 'COACH_CANCELED_PERSONAL_KEPT', accessStatusDetail: `Treinador ${coachLinks[0].coach.name} cancelado · conta pessoal` };
}

function checkClubAccessStatus(
  user: AccessStatusSource,
  clubMems: NonNullable<AccessStatusSource['memberships']>,
  athleteCts: NonNullable<NonNullable<AccessStatusSource['athleteProfile']>['playerCts']>,
  hasOtherActiveContext: boolean,
): { accessStatus: AdminUserAccessStatus; accessStatusDetail: string | null } | null {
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
  return null;
}

export function deriveAdminUserAccessStatus(
  user: AccessStatusSource,
  now: Date = new Date(),
): { accessStatus: AdminUserAccessStatus; accessStatusDetail: string | null } {
  if (!user.isActive) return { accessStatus: 'USER_INACTIVE', accessStatusDetail: 'Conta desativada' };

  const activeMems = (user.memberships ?? []).filter((m) => m.status === 'ACTIVE');
  const clubMems = activeMems.filter((m) => (m.kind === 'GESTOR' || m.kind === 'TREINADOR') && m.ct);
  const athleteCts = (user.athleteProfile?.playerCts ?? []).filter((pc) => pc.status === 'ACTIVE' && pc.ct);
  const hasOtherActiveContext = clubMems.some((m) => m.ct?.status === 'ACTIVE')
    || activeMems.some((m) => m.kind === 'TREINADOR' && !m.ctId)
    || (user.coachAthleteLinks?.length ?? 0) > 0
    || athleteCts.some((pc) => pc.ct?.status === 'ACTIVE');

  const clubStatus = checkClubAccessStatus(user, clubMems, athleteCts, hasOtherActiveContext);
  if (clubStatus) return clubStatus;

  const coachStatus = checkCoachCanceledStatus(user, now);
  if (coachStatus) return coachStatus;

  const sub = user.subscriptions?.[0] ?? clubMems.find((m) => m.ct?.status === 'ACTIVE')?.ct?.subscriptions?.[0];
  const delinq = sub ? classifySubscriptionClosureOrigin({ subscriptionStatus: sub.status, rescissionReason: sub.rescissionReason, pastDueSince: sub.pastDueSince, now }) : null;
  if (delinq === 'NON_PAYMENT_CLOSED' || delinq === 'NON_PAYMENT_PAST_DUE') {
    return { accessStatus: 'PAST_DUE', accessStatusDetail: 'Pagamento pendente / cancelado' };
  }

  return { accessStatus: 'ACTIVE', accessStatusDetail: null };
}
