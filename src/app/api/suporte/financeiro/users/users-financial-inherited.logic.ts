import type { ActiveExemptionBadgeInfo } from './users-financial-exemptions.logic';
import type { FinancialUserQueryRow, InheritedCoverageInfo } from './users-financial-types';

const isCtOperational = (ct: { status: string; closureStatus: string } | null | undefined) =>
  Boolean(ct && ct.status !== 'SUSPENDED' && ct.closureStatus !== 'APPROVED');

export function pickPersonalSubscription(subs: FinancialUserQueryRow['subscriptions']) {
  if (!subs || subs.length === 0) return null;
  return subs.find((s) => s.status === 'ACTIVE') ?? subs.find((s) => s.status === 'PAST_DUE') ?? subs[0];
}

function resolveCtCoverage(user: FinancialUserQueryRow, exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>): InheritedCoverageInfo | null {
  const activeCts = (user.athleteProfile?.playerCts ?? []).filter((pc) => pc.status === 'ACTIVE' && isCtOperational(pc.ct));
  for (const pc of activeCts) {
    const exInfo = exemptionsMap?.get(`CT:${pc.ct.id}`);
    if (exInfo?.accessSummary) {
      return { via: 'CT', holderName: pc.ct.name, isExempt: true, planName: 'Isento (Clube)', coveredByLabel: 'Via Academia', summary: exInfo.accessSummary };
    }
    if (pc.ct.subscriptions.some((s) => s.status === 'ACTIVE')) {
      return { via: 'CT', holderName: pc.ct.name, isExempt: false, planName: 'Via clube', coveredByLabel: 'Via Academia', summary: null };
    }
    if (!exInfo?.exemptionExpired && pc.ct.billingExempt) {
      return { via: 'CT', holderName: pc.ct.name, isExempt: true, planName: 'Isento (Clube)', coveredByLabel: 'Via Academia', summary: null };
    }
  }
  return null;
}

function resolveCoachCoverage(
  user: FinancialUserQueryRow, usersById: Map<string, FinancialUserQueryRow>, exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>,
): InheritedCoverageInfo | null {
  const link = user.athleteProfile?.coachAthleteLinks?.[0];
  const coachId = link?.coachUserId ?? link?.coach?.id;
  if (!coachId) return null;
  const coach = usersById.get(coachId);
  const coachName = coach?.name ?? link?.coach?.name ?? 'Treinador';
  const coachEx = exemptionsMap?.get(`USER:${coachId}`);
  if (coachEx?.accessSummary) {
    return { via: 'COACH', holderUserId: coachId, holderName: coachName, isExempt: true, planName: 'Via Treinador (Isento)', coveredByLabel: 'Via Treinador', summary: `Via Treinador · ${coachName} · ${coachEx.accessSummary}` };
  }
  if (coach?.subscriptions.some((s) => s.status === 'ACTIVE')) {
    return { via: 'COACH', holderUserId: coachId, holderName: coachName, isExempt: false, planName: 'Via Treinador', coveredByLabel: 'Via Treinador', summary: `Via Treinador · ${coachName}` };
  }
  return null;
}

function resolveFamilyCoverage(
  user: FinancialUserQueryRow, usersById: Map<string, FinancialUserQueryRow>, exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>,
): InheritedCoverageInfo | null {
  const profile = user.athleteProfile;
  if (!profile) return null;
  const minorLink = profile.guardianLinks?.[0];
  const holderId = minorLink?.guardianUserId ?? (String(profile.guardianGate) === 'FAMILY_ADULT' ? profile.createdByUserId ?? null : null);
  if (!holderId || holderId === user.id) return null;
  const holder = usersById.get(holderId);
  const holderName = holder?.name ?? minorLink?.guardian?.name ?? 'Responsável';
  const holderEx = exemptionsMap?.get(`USER:${holderId}`);
  if (holderEx?.accessSummary && holderEx.grantedPlanTier === 'FAMILY') {
    return { via: 'FAMILY', holderUserId: holderId, holderName, isExempt: true, planTier: 'FAMILY', planName: 'Família (Isento)', coveredByLabel: 'Via Família', summary: `Via Família · ${holderName} · ${holderEx.accessSummary}` };
  }
  if (holder?.subscriptions.some((s) => s.status === 'ACTIVE' && s.planTier === 'FAMILY')) {
    return { via: 'FAMILY', holderUserId: holderId, holderName, isExempt: false, planTier: 'FAMILY', planName: 'Família (Via titular)', coveredByLabel: 'Via Família', summary: `Via Família · ${holderName}` };
  }
  return null;
}

export function resolveInheritedCoverage(
  user: FinancialUserQueryRow, usersById: Map<string, FinancialUserQueryRow>, exemptionsMap?: Map<string, ActiveExemptionBadgeInfo>,
): InheritedCoverageInfo | null {
  if (!user.athleteProfile) return null;
  return resolveCtCoverage(user, exemptionsMap) ?? resolveCoachCoverage(user, usersById, exemptionsMap) ?? resolveFamilyCoverage(user, usersById, exemptionsMap);
}
