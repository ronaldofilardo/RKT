import { deriveFinancialUserProfiles } from './users-financial-profiles';
import {
  pickEffectiveSubscription,
  resolveBillingExemptionFlags,
  resolveClubContext,
  resolveExemptionTarget,
} from './users-financial-context.logic';
import { pickPersonalSubscription, resolveInheritedCoverage } from './users-financial-inherited.logic';
import type { ActiveExemptionBadgeInfo } from './users-financial-exemptions.logic';
import type {
  FinancialUserQueryRow,
  MembershipRow,
  RawFinancialSubscription,
  RawFinancialUserData,
} from './users-financial-types';

function isBasicGuardianAccount(
  user: FinancialUserQueryRow,
  activeGestorMembership: MembershipRow | undefined,
  effectiveSub: RawFinancialSubscription | null,
): boolean {
  if (user.guardianLinks.length === 0 || user.canOperate !== false || activeGestorMembership) return false;
  return effectiveSub?.status !== 'ACTIVE' && effectiveSub?.status !== 'PAST_DUE';
}

function resolveCoverageMeta(params: {
  user: FinancialUserQueryRow;
  activeGestorMembership: MembershipRow | undefined;
  effectiveSub: RawFinancialSubscription | null;
  exemptionFlags: ReturnType<typeof resolveBillingExemptionFlags>;
  isClubOnlyMember: boolean;
  targetType: RawFinancialUserData['exemptionTargetType'];
  targetId: string | null;
  usersById?: Map<string, FinancialUserQueryRow>;
  exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>;
}) {
  const { user, activeGestorMembership, effectiveSub, exemptionFlags, isClubOnlyMember, targetType, targetId, usersById, exemptionsMap } = params;
  const hasOwnCoverage = Boolean(
    activeGestorMembership || effectiveSub?.status === 'ACTIVE' || exemptionFlags.isBillingExempt || exemptionFlags.isExemptionExpired,
  );
  const inheritedCoverage = !hasOwnCoverage && usersById
    ? resolveInheritedCoverage(user, usersById, exemptionsMap)
    : null;
  const coveredByLabel = inheritedCoverage?.coveredByLabel ?? (isClubOnlyMember ? 'Via Academia' : null);
  return {
    inheritedCoverage,
    coveredByLabel,
    exemptionTargetType: inheritedCoverage?.holderUserId ? 'USER' as const : targetType,
    exemptionTargetId: inheritedCoverage?.holderUserId ?? targetId,
  };
}

export function buildRawFinancialUserData(
  user: FinancialUserQueryRow,
  matchesCount: number,
  exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>,
  usersById?: Map<string, FinancialUserQueryRow>,
): RawFinancialUserData {
  const { clubName, isActiveClubExempt, hasOtherPayingCt, activeGestorMembership } = resolveClubContext(user, exemptionsMap);
  const profiles = deriveFinancialUserProfiles(user);
  const personalSub = pickPersonalSubscription(user.subscriptions);
  const effectiveSub = pickEffectiveSubscription(personalSub, activeGestorMembership);
  const isLinkedToClubPlan = !activeGestorMembership && personalSub?.status !== 'ACTIVE' && hasOtherPayingCt;
  const { isClubOnlyMember, targetType, targetId, exInfo } = resolveExemptionTarget(user.id, profiles, activeGestorMembership, exemptionsMap);
  const isBasicGuardian = isBasicGuardianAccount(user, activeGestorMembership, effectiveSub);
  const activeArea = activeGestorMembership ? 'GESTOR' : (isBasicGuardian ? 'RESPONSAVEL' : null);
  const exemptionFlags = resolveBillingExemptionFlags(isBasicGuardian, Boolean(user.billingExempt), isActiveClubExempt, exInfo);
  const coverage = resolveCoverageMeta({
    user, activeGestorMembership, effectiveSub, exemptionFlags,
    isClubOnlyMember, targetType, targetId, usersById, exemptionsMap,
  });

  return {
    id: user.id, name: user.name, email: user.email, cpf: user.cpf, role: user.role,
    profiles, createdAt: user.createdAt, matchesCount, clubName,
    isLinkedToPayingEntity: isLinkedToClubPlan || Boolean(coverage.inheritedCoverage),
    subscription: effectiveSub, isActive: user.isActive,
    ...exemptionFlags,
    isLinkedToClubPlan, isBasicGuardian, isClubOnlyMember,
    ...coverage,
    activeArea,
    activeContextId: activeGestorMembership?.ctId ?? null,
    billingAccountCreatedAt: activeGestorMembership?.ct?.createdAt ?? user.createdAt,
  };
}
