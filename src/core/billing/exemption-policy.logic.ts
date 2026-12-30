import type { AccessGrantEvaluation, AccessGrantExemptionRecord } from './exemption-policy.types';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function computeCycleWindow(
  grantedAt: Date | string,
  cycleDays: number,
  now: Date = new Date(),
): { cycleNumber: number; cycleStartAt: Date; cycleEndAt: Date; daysRemaining: number } {
  const safeDays = Math.max(1, cycleDays || 30);
  const startMs = new Date(grantedAt).getTime();
  const cycleMs = safeDays * MS_PER_DAY;
  const cycleIndex = Math.floor(Math.max(0, now.getTime() - startMs) / cycleMs);
  const cycleStartMs = startMs + cycleIndex * cycleMs;
  const cycleEndMs = cycleStartMs + cycleMs;
  const daysRemaining = Math.max(0, Math.ceil((cycleEndMs - now.getTime()) / MS_PER_DAY));
  return { cycleNumber: cycleIndex + 1, cycleStartAt: new Date(cycleStartMs), cycleEndAt: new Date(cycleEndMs), daysRemaining };
}

export function resolveMatchCountWindowStart(exemption: AccessGrantExemptionRecord, now: Date = new Date()): Date {
  if (exemption.timeEnabled && exemption.autoRenew) {
    return computeCycleWindow(exemption.grantedAt, exemption.cycleDays, now).cycleStartAt;
  }
  return new Date(exemption.grantedAt);
}

function buildActiveMessage(
  ex: AccessGrantExemptionRecord,
  cycleNumber: number,
  daysRemaining: number | null,
  matchesUsed: number,
  matchLimit: number | null,
): string {
  const parts: string[] = [];
  if (ex.timeEnabled) {
    parts.push(ex.autoRenew ? `ciclo ${cycleNumber} (${daysRemaining}d)` : `${daysRemaining}d restante(s)`);
  }
  if (matchLimit !== null) {
    parts.push(`${matchesUsed}/${matchLimit} partidas${ex.timeEnabled && ex.autoRenew ? '/ciclo' : ''}`);
  }
  return parts.length > 0 ? `Isenção ativa: ${parts.join(' · ')}.` : 'Conta isenta de cobrança.';
}

function isDefinitivelyExhausted(
  ex: AccessGrantExemptionRecord,
  cycleNumber: number,
  matchLimit: number | null,
  matchesInWindow: number,
  now: Date,
): boolean {
  if (ex.expiresAt && now.getTime() >= new Date(ex.expiresAt).getTime()) return true;
  if (ex.timeEnabled) {
    const cap = ex.autoRenew ? ex.maxCycles : (ex.maxCycles ?? 1);
    if (cap !== null && cycleNumber > cap) return true;
  }
  const hasNextRenewableCycle = ex.timeEnabled && ex.autoRenew && (ex.maxCycles === null || cycleNumber < ex.maxCycles);
  return !hasNextRenewableCycle && matchLimit !== null && matchesInWindow >= matchLimit;
}

function resolveActiveExemptionKind(ex: AccessGrantExemptionRecord): 'ACTIVE_RENEWING' | 'ACTIVE_LIMITED' {
  return ex.timeEnabled && ex.autoRenew && ex.maxCycles === null && !ex.matchesEnabled ? 'ACTIVE_RENEWING' : 'ACTIVE_LIMITED';
}

export function evaluateAccessGrant(
  exemption: AccessGrantExemptionRecord | null | undefined,
  matchesInWindow: number,
  now: Date = new Date(),
): AccessGrantEvaluation | null {
  if (!exemption || exemption.status !== 'ACTIVE') return null;
  const grantedAt = new Date(exemption.grantedAt);
  const cycle = exemption.timeEnabled
    ? computeCycleWindow(grantedAt, exemption.cycleDays, now)
    : { cycleNumber: 1, cycleStartAt: grantedAt, cycleEndAt: null, daysRemaining: null };
  const matchLimit = exemption.matchesEnabled ? (exemption.matchLimit ?? 0) : null;

  if (isDefinitivelyExhausted(exemption, cycle.cycleNumber, matchLimit, matchesInWindow, now)) {
    return {
      active: false, exhausted: true, cycleQuotaReached: false, exemptionKind: 'EXEMPT_ENDED',
      cycleNumber: cycle.cycleNumber, cycleStartAt: cycle.cycleStartAt, cycleEndAt: cycle.cycleEndAt,
      matchesLimit: matchLimit, matchesUsed: matchesInWindow, daysRemaining: 0, isLastFree: false,
      message: 'Sua isenção foi encerrada. Escolha um plano para continuar.',
    };
  }
  if (matchLimit !== null && matchesInWindow >= matchLimit) {
    return {
      active: false, exhausted: false, cycleQuotaReached: true, exemptionKind: 'CYCLE_QUOTA_REACHED',
      cycleNumber: cycle.cycleNumber, cycleStartAt: cycle.cycleStartAt, cycleEndAt: cycle.cycleEndAt,
      matchesLimit: matchLimit, matchesUsed: matchesInWindow, daysRemaining: cycle.daysRemaining, isLastFree: false,
      message: `Franquia do ciclo ${cycle.cycleNumber} atingida (${matchesInWindow}/${matchLimit} partidas). Renova em ${cycle.daysRemaining ?? 0} dia(s).`,
    };
  }
  const isLastFree = matchLimit !== null && matchLimit > 0 && matchesInWindow === matchLimit - 1;
  return {
    active: true, exhausted: false, cycleQuotaReached: false, exemptionKind: resolveActiveExemptionKind(exemption),
    cycleNumber: cycle.cycleNumber, cycleStartAt: cycle.cycleStartAt, cycleEndAt: cycle.cycleEndAt,
    matchesLimit: matchLimit, matchesUsed: matchesInWindow, daysRemaining: cycle.daysRemaining,
    isLastFree, message: buildActiveMessage(exemption, cycle.cycleNumber, cycle.daysRemaining, matchesInWindow, matchLimit),
  };
}
