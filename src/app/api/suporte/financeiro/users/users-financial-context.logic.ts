import { isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';
import type { ActiveExemptionBadgeInfo } from './users-financial-exemptions.logic';
import type {
  CtSummary,
  FinancialUserQueryRow,
  MembershipRow,
  RawFinancialSubscription,
} from './users-financial-types';

function isCtOperational(ct: { status: string; closureStatus: string } | null | undefined): ct is CtSummary {
  return Boolean(ct && ct.status !== 'SUSPENDED' && ct.closureStatus !== 'APPROVED');
}

export function pickEffectiveSubscription(
  personalSub: RawFinancialSubscription | null,
  activeGestorMembership: MembershipRow | undefined,
): RawFinancialSubscription | null {
  if (personalSub && (personalSub.status === 'ACTIVE' || personalSub.status === 'PAST_DUE')) return personalSub;
  const gestorCtSub = activeGestorMembership?.ct?.subscriptions?.[0] ?? null;
  return activeGestorMembership && gestorCtSub ? gestorCtSub : personalSub;
}

export function resolveClubContext(
  user: FinancialUserQueryRow,
  exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>,
) {
  const activeMemberships = user.memberships.filter((m) => m.status === 'ACTIVE' && isCtOperational(m.ct));
  const endedMembership = user.memberships.find((m) => m.status === 'ENDED' && m.ct);
  const activePlayerCts = (user.athleteProfile?.playerCts ?? []).filter((pc) => pc.status === 'ACTIVE' && isCtOperational(pc.ct));
  const endedPlayerCt = (user.athleteProfile?.playerCts ?? []).find((pc) => pc.status === 'ENDED' && pc.ct);
  // Evita vazar o nome de um clube encerrado quando a conta está ativa e desvinculada.
  const activeClubName = activeMemberships[0]?.ct?.name ?? activePlayerCts[0]?.ct?.name ?? null;
  const clubName = user.isActive ? activeClubName : (activeClubName ?? endedMembership?.ct?.name ?? endedPlayerCt?.ct?.name ?? null);
  const isCtExempt = (ct: { id: string; billingExempt: boolean } | null | undefined) => {
    if (!ct) return false;
    const exInfo = exemptionsMap?.get(`CT:${ct.id}`);
    if (exInfo?.accessSummary) return true;
    if (exInfo?.exemptionExpired) return false;
    return Boolean(ct.billingExempt);
  };
  const isActiveClubExempt = activeMemberships.some((m) => isCtExempt(m.ct))
    || activePlayerCts.some((pc) => isCtExempt(pc.ct));
  const hasOtherPayingCt = activeMemberships.some((m) => m.ct?.subscriptions.some((s) => s.status === 'ACTIVE'))
    || activePlayerCts.some((pc) => pc.ct?.subscriptions.some((s) => s.status === 'ACTIVE'));
  const activeGestorMembership = activeMemberships.find((m) => m.kind === 'GESTOR' && m.ct);
  return { clubName, isActiveClubExempt, hasOtherPayingCt, activeGestorMembership };
}

export function resolveExemptionTarget(
  userId: string,
  profiles: string[],
  activeGestorMembership: MembershipRow | undefined,
  exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>,
) {
  const isClubOnlyMember = !profiles.includes('Gestor') && !profiles.includes('Responsável')
    && profiles.length > 0 && profiles.every((p) => p === 'Atleta de Clube' || p === 'Treinador de Clube');
  const targetType: 'CT' | 'USER' | null = activeGestorMembership?.ctId ? 'CT' : (isClubOnlyMember ? null : 'USER');
  const targetId = activeGestorMembership?.ctId ?? (isClubOnlyMember ? null : userId);
  const exInfo = targetType && targetId ? exemptionsMap?.get(`${targetType}:${targetId}`) : undefined;
  return { isClubOnlyMember, targetType, targetId, exInfo };
}

export function resolveBillingExemptionFlags(
  isBasicGuardian: boolean,
  userBillingExempt: boolean,
  isActiveClubExempt: boolean,
  exInfo: ActiveExemptionBadgeInfo | undefined,
) {
  const hasValidBasicExemption = Boolean(exInfo?.accessSummary && isGrantedGuardianPlanTier(exInfo.grantedPlanTier));
  const isBillingExempt = isBasicGuardian
    ? hasValidBasicExemption
    : Boolean(exInfo?.accessSummary || (!exInfo?.exemptionExpired && (userBillingExempt || isActiveClubExempt)));
  return {
    isBillingExempt,
    isExemptionExpired: !isBasicGuardian && Boolean(exInfo?.exemptionExpired && !exInfo?.accessSummary),
    exemptionSummary: isBillingExempt ? (exInfo?.accessSummary ?? null) : null,
    exemptionGrantedPlanTier: isBillingExempt ? (exInfo?.grantedPlanTier ?? null) : null,
    feeDiscountSummary: exInfo?.discountSummary ?? null,
  };
}
