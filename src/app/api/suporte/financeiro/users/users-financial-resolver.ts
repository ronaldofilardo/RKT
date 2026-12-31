import { deriveFinancialUserProfiles } from './users-financial-profiles';
import {
  pickEffectiveSubscription,
  resolveBillingExemptionFlags,
  resolveClubContext,
  resolveExemptionTarget,
} from './users-financial-context.logic';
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
  const exemptionFlags = resolveBillingExemptionFlags(isBasicGuardian, Boolean(user.billingExempt), isActiveClubExempt, exInfo);

  return {
    id: user.id, name: user.name, email: user.email, cpf: user.cpf, role: user.role,
    profiles, createdAt: user.createdAt, matchesCount, clubName,
    isLinkedToPayingEntity: isLinkedToClubPlan, subscription: effectiveSub, isActive: user.isActive,
    ...exemptionFlags,
    isLinkedToClubPlan, isBasicGuardian, isClubOnlyMember,
    exemptionTargetType: targetType, exemptionTargetId: targetId,
    activeArea,
    activeContextId: activeGestorMembership?.ctId ?? null,
    billingAccountCreatedAt: activeGestorMembership?.ct?.createdAt ?? user.createdAt,
  };
}
