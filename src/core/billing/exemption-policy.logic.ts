import type { AccessGrantEvaluation, AccessGrantExemptionRecord } from './exemption-policy.types';
import {
  buildActiveEvaluation,
  buildCycleQuotaEvaluation,
  buildExhaustedEvaluation,
  type CycleWindowInfo,
} from './exemption-eval-builders.logic';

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
  if (exemption.combineMode !== 'AND' && exemption.timeEnabled && exemption.autoRenew) {
    return computeCycleWindow(exemption.grantedAt, exemption.cycleDays, now).cycleStartAt;
  }
  return new Date(exemption.grantedAt);
}

function resolveTimeWindow(ex: AccessGrantExemptionRecord, now: Date): CycleWindowInfo {
  const grantedAt = new Date(ex.grantedAt);
  const expiresMs = ex.expiresAt ? new Date(ex.expiresAt).getTime() : null;
  if (!ex.timeEnabled) {
    return {
      cycleNumber: 1, cycleStartAt: grantedAt, cycleEndAt: ex.expiresAt ? new Date(ex.expiresAt) : null,
      daysRemaining: null, timeExhausted: expiresMs !== null && now.getTime() >= expiresMs,
    };
  }
  const safeDays = Math.max(1, ex.cycleDays || 30);
  if (ex.autoRenew && ex.combineMode !== 'AND') {
    const c = computeCycleWindow(grantedAt, safeDays, now);
    const overCap = ex.maxCycles !== null && c.cycleNumber > ex.maxCycles;
    const expired = expiresMs !== null && now.getTime() >= expiresMs;
    return { ...c, timeExhausted: overCap || expired };
  }
  const cap = Math.max(1, ex.maxCycles ?? 1);
  const finalEndMs = grantedAt.getTime() + cap * safeDays * MS_PER_DAY;
  const effectiveEndMs = expiresMs !== null ? Math.min(finalEndMs, expiresMs) : finalEndMs;
  const timeExhausted = now.getTime() >= effectiveEndMs;
  const daysRemaining = Math.max(0, Math.ceil((effectiveEndMs - now.getTime()) / MS_PER_DAY));
  const cycleNumber = Math.min(cap, Math.floor(Math.max(0, now.getTime() - grantedAt.getTime()) / (safeDays * MS_PER_DAY)) + 1);
  return { cycleNumber, cycleStartAt: grantedAt, cycleEndAt: new Date(effectiveEndMs), daysRemaining, timeExhausted };
}

function hasNextRenewableCycle(ex: AccessGrantExemptionRecord, cycleNumber: number): boolean {
  return ex.timeEnabled && ex.autoRenew && (ex.maxCycles === null || cycleNumber < ex.maxCycles);
}

function isAndCombineActive(ex: AccessGrantExemptionRecord, matchLimit: number | null): boolean {
  return ex.combineMode === 'AND' && ex.timeEnabled && ex.matchesEnabled && matchLimit !== null;
}

export function evaluateAccessGrant(
  exemption: AccessGrantExemptionRecord | null | undefined,
  matchesInWindow: number,
  now: Date = new Date(),
): AccessGrantEvaluation | null {
  if (!exemption || exemption.status !== 'ACTIVE') return null;
  const time = resolveTimeWindow(exemption, now);
  const matchLimit = exemption.matchesEnabled ? (exemption.matchLimit ?? 0) : null;
  const reachedMatches = matchLimit !== null && matchesInWindow >= matchLimit;

  if (isAndCombineActive(exemption, matchLimit)) {
    return time.timeExhausted && reachedMatches
      ? buildExhaustedEvaluation(exemption, time, matchLimit, matchesInWindow)
      : buildActiveEvaluation(exemption, time, matchLimit, matchesInWindow);
  }

  const exhaustedByMatches = !hasNextRenewableCycle(exemption, time.cycleNumber) && reachedMatches;
  if (time.timeExhausted || exhaustedByMatches) {
    return buildExhaustedEvaluation(exemption, time, matchLimit, matchesInWindow);
  }
  if (reachedMatches && matchLimit !== null) {
    return buildCycleQuotaEvaluation(exemption, time, matchLimit, matchesInWindow);
  }
  return buildActiveEvaluation(exemption, time, matchLimit, matchesInWindow);
}
