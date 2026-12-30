import { deriveFinancialUserProfiles } from './users-financial-profiles';
import { isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';
import type { ActiveExemptionBadgeInfo } from './users-financial-exemptions.logic';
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

function resolveExemptionTarget(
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

function isBasicGuardianAccount(
  user: FinancialUserQueryRow,
  activeGestorMembership: MembershipRow | undefined,
  effectiveSub: RawFinancialSubscription | null,
): boolean {
  if (user.guardianLinks.length === 0 || user.canOperate !== false || activeGestorMembership) return false;
  return effectiveSub?.status !== 'ACTIVE' && effectiveSub?.status !== 'PAST_DUE';
}

export function buildRawFinancialUserData(
  user: FinancialUserQueryRow,
  matchesCount: number,
  exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>,
): RawFinancialUserData {
  const { clubName, isActiveClubExempt, hasOtherPayingCt, activeGestorMembership } = resolveClubContext(user);
  const profiles = deriveFinancialUserProfiles(user);
  const personalSub = user.subscriptions[0] ?? null;
  const effectiveSub = pickEffectiveSubscription(personalSub, activeGestorMembership);
  const isLinkedToClubPlan = !activeGestorMembership && personalSub?.status !== 'ACTIVE' && hasOtherPayingCt;
  const { isClubOnlyMember, targetType, targetId, exInfo } = resolveExemptionTarget(user.id, profiles, activeGestorMembership, exemptionsMap);
  const isBasicGuardian = isBasicGuardianAccount(user, activeGestorMembership, effectiveSub);
  const activeArea = activeGestorMembership ? 'GESTOR' : (isBasicGuardian ? 'RESPONSAVEL' : null);

  const hasValidBasicExemption = Boolean(exInfo?.accessSummary && isGrantedGuardianPlanTier(exInfo.grantedPlanTier));
  const isBillingExempt = isBasicGuardian
    ? hasValidBasicExemption
    : Boolean(exInfo?.accessSummary || (!exInfo?.exemptionExpired && (user.billingExempt || isActiveClubExempt)));

  return {
    id: user.id, name: user.name, email: user.email, cpf: user.cpf, role: user.role,
    profiles, createdAt: user.createdAt, matchesCount, clubName,
    isLinkedToPayingEntity: isLinkedToClubPlan, subscription: effectiveSub, isActive: user.isActive,
    isBillingExempt,
    isExemptionExpired: !isBasicGuardian && Boolean(exInfo?.exemptionExpired && !exInfo?.accessSummary),
    isLinkedToClubPlan, isBasicGuardian, isClubOnlyMember,
    exemptionTargetType: targetType, exemptionTargetId: targetId,
    exemptionSummary: isBillingExempt ? (exInfo?.accessSummary ?? null) : null,
    exemptionGrantedPlanTier: isBillingExempt ? (exInfo?.grantedPlanTier ?? null) : null,
    feeDiscountSummary: exInfo?.discountSummary ?? null,
    activeArea,
    activeContextId: activeGestorMembership?.ctId ?? null,
    billingAccountCreatedAt: activeGestorMembership?.ct?.createdAt ?? user.createdAt,
  };
}
