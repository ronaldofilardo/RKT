import { deriveFinancialUserProfiles } from './users-financial-profiles';
import type {
  CtSummary,
  FinancialUserQueryRow,
  MembershipRow,
  RawFinancialSubscription,
  RawFinancialUserData,
} from './users-financial-types';

function isCtOperational(ct: { status: string; closureStatus: string } | null | undefined): ct is CtSummary {
  return Boolean(ct && ct.status !== 'SUSPENDED' && ct.closureStatus !== 'APPROVED');
}

function pickEffectiveSubscription(
  personalSub: RawFinancialSubscription | null,
  activeGestorMembership: MembershipRow | undefined,
): RawFinancialSubscription | null {
  if (personalSub && (personalSub.status === 'ACTIVE' || personalSub.status === 'PAST_DUE')) return personalSub;
  const gestorCtSub = activeGestorMembership?.ct?.subscriptions?.[0] ?? null;
  return activeGestorMembership && gestorCtSub ? gestorCtSub : personalSub;
}

function resolveClubContext(user: FinancialUserQueryRow) {
  const activeMemberships = user.memberships.filter((m) => m.status === 'ACTIVE' && isCtOperational(m.ct));
  const endedMembership = user.memberships.find((m) => m.status === 'ENDED' && m.ct);
  const activePlayerCts = (user.athleteProfile?.playerCts ?? []).filter((pc) => pc.status === 'ACTIVE' && isCtOperational(pc.ct));
  const endedPlayerCt = (user.athleteProfile?.playerCts ?? []).find((pc) => pc.status === 'ENDED' && pc.ct);
  const clubName = activeMemberships[0]?.ct?.name ?? activePlayerCts[0]?.ct?.name ?? endedMembership?.ct?.name ?? endedPlayerCt?.ct?.name ?? null;
  const isActiveClubExempt = activeMemberships.some((m) => Boolean(m.ct?.billingExempt))
    || activePlayerCts.some((pc) => Boolean(pc.ct?.billingExempt));
  const hasOtherPayingCt = activeMemberships.some((m) => m.ct?.subscriptions.some((s) => s.status === 'ACTIVE'))
    || activePlayerCts.some((pc) => pc.ct?.subscriptions.some((s) => s.status === 'ACTIVE'));
  const activeGestorMembership = activeMemberships.find((m) => m.kind === 'GESTOR' && m.ct);
  return { clubName, isActiveClubExempt, hasOtherPayingCt, activeGestorMembership };
}

export function buildRawFinancialUserData(
  user: FinancialUserQueryRow,
  matchesCount: number,
): RawFinancialUserData {
  const { clubName, isActiveClubExempt, hasOtherPayingCt, activeGestorMembership } = resolveClubContext(user);
  const personalSub = user.subscriptions[0] ?? null;
  const effectiveSub = pickEffectiveSubscription(personalSub, activeGestorMembership);
  const isLinkedToClubPlan = !activeGestorMembership && (!personalSub || personalSub.status !== 'ACTIVE') && hasOtherPayingCt;

  return {
    id: user.id, name: user.name, email: user.email, cpf: user.cpf, role: user.role,
    profiles: deriveFinancialUserProfiles(user), createdAt: user.createdAt, matchesCount, clubName,
    isLinkedToPayingEntity: isLinkedToClubPlan, subscription: effectiveSub, isActive: user.isActive,
    isBillingExempt: Boolean(user.billingExempt) || isActiveClubExempt, isLinkedToClubPlan,
    activeArea: activeGestorMembership ? 'GESTOR' : null,
    activeContextId: activeGestorMembership?.ctId ?? null,
    billingAccountCreatedAt: activeGestorMembership?.ct?.createdAt ?? user.createdAt,
  };
}
