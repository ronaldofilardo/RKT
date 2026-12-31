import type { AccessGrantEvaluation, AccessGrantExemptionRecord } from './exemption-policy.types';

export interface CycleWindowInfo {
  cycleNumber: number;
  cycleStartAt: Date;
  cycleEndAt: Date | null;
  daysRemaining: number | null;
  timeExhausted?: boolean;
}

export function buildActiveMessage(
  ex: AccessGrantExemptionRecord, cycleNumber: number, daysRemaining: number | null,
  matchesUsed: number, matchLimit: number | null, timeExhausted: boolean = false,
): string {
  const isAnd = ex.combineMode === 'AND' && ex.timeEnabled && ex.matchesEnabled && matchLimit !== null;
  if (isAnd) {
    if (timeExhausted) return `Isenção ativa (E): ${matchesUsed}/${matchLimit} partidas (prazo encerrado).`;
    if (matchesUsed >= matchLimit) return `Isenção ativa (E): prazo restante ${daysRemaining ?? 0}d (partidas ${matchesUsed}/${matchLimit} já usadas).`;
    return `Isenção ativa (E): ${daysRemaining ?? 0}d restante(s) e ${matchesUsed}/${matchLimit} partidas.`;
  }
  const parts: string[] = [];
  if (ex.timeEnabled) parts.push(ex.autoRenew ? `ciclo ${cycleNumber} (${daysRemaining}d)` : `${daysRemaining}d restante(s)`);
  if (matchLimit !== null) parts.push(`${matchesUsed}/${matchLimit} partidas${ex.timeEnabled && ex.autoRenew ? '/ciclo' : ''}`);
  return parts.length > 0 ? `Isenção ativa: ${parts.join(' · ')}.` : 'Conta isenta de cobrança.';
}

export function buildExhaustedEvaluation(
  ex: AccessGrantExemptionRecord, cycle: CycleWindowInfo, matchLimit: number | null, matchesUsed: number,
): AccessGrantEvaluation {
  return {
    active: false, exhausted: true, cycleQuotaReached: false, exemptionKind: 'EXEMPT_ENDED',
    combineMode: ex.combineMode ?? 'OR', grantedPlanTier: ex.grantedPlanTier ?? null,
    cycleNumber: cycle.cycleNumber, cycleStartAt: cycle.cycleStartAt, cycleEndAt: cycle.cycleEndAt,
    matchesLimit: matchLimit, matchesUsed, daysRemaining: 0, isLastFree: false,
    message: 'Sua isenção foi encerrada. Escolha um plano para continuar.',
  };
}

export function buildCycleQuotaEvaluation(
  ex: AccessGrantExemptionRecord, cycle: CycleWindowInfo, matchLimit: number, matchesUsed: number,
): AccessGrantEvaluation {
  return {
    active: false, exhausted: false, cycleQuotaReached: true, exemptionKind: 'CYCLE_QUOTA_REACHED',
    combineMode: ex.combineMode ?? 'OR', grantedPlanTier: ex.grantedPlanTier ?? null,
    cycleNumber: cycle.cycleNumber, cycleStartAt: cycle.cycleStartAt, cycleEndAt: cycle.cycleEndAt,
    matchesLimit: matchLimit, matchesUsed, daysRemaining: cycle.daysRemaining, isLastFree: false,
    message: `Franquia do ciclo ${cycle.cycleNumber} atingida (${matchesUsed}/${matchLimit} partidas). Renova em ${cycle.daysRemaining ?? 0} dia(s).`,
  };
}

function computeIsLastFree(
  ex: AccessGrantExemptionRecord, cycle: CycleWindowInfo, matchLimit: number | null,
  matchesUsed: number, isAnd: boolean, matchesExhausted: boolean,
): boolean {
  if (isAnd && matchLimit !== null) {
    return (Boolean(cycle.timeExhausted) && matchesUsed === matchLimit - 1) || (matchesExhausted && cycle.daysRemaining === 1);
  }
  return (matchLimit !== null && matchLimit > 0 && matchesUsed === matchLimit - 1)
    || (!ex.autoRenew && ex.timeEnabled && cycle.daysRemaining === 1);
}

function isAndModeActive(ex: AccessGrantExemptionRecord, matchLimit: number | null): boolean {
  return ex.combineMode === 'AND' && ex.timeEnabled && ex.matchesEnabled && matchLimit !== null;
}

function resolveActiveKind(ex: AccessGrantExemptionRecord, isAnd: boolean): 'ACTIVE_RENEWING' | 'ACTIVE_LIMITED' {
  return !isAnd && ex.timeEnabled && ex.autoRenew && ex.maxCycles === null && !ex.matchesEnabled
    ? 'ACTIVE_RENEWING'
    : 'ACTIVE_LIMITED';
}

export function buildActiveEvaluation(
  ex: AccessGrantExemptionRecord,
  cycle: CycleWindowInfo,
  matchLimit: number | null,
  matchesUsed: number,
): AccessGrantEvaluation {
  const timeExhausted = Boolean(cycle.timeExhausted);
  const isAnd = isAndModeActive(ex, matchLimit);
  const matchesExhausted = matchLimit !== null && matchesUsed >= matchLimit;

  return {
    active: true, exhausted: false, cycleQuotaReached: false,
    exemptionKind: resolveActiveKind(ex, isAnd),
    combineMode: ex.combineMode ?? 'OR', grantedPlanTier: ex.grantedPlanTier ?? null,
    cycleNumber: cycle.cycleNumber, cycleStartAt: cycle.cycleStartAt, cycleEndAt: cycle.cycleEndAt,
    matchesLimit: isAnd && matchesExhausted ? null : matchLimit,
    matchesUsed,
    daysRemaining: isAnd && timeExhausted ? null : cycle.daysRemaining,
    isLastFree: computeIsLastFree(ex, cycle, matchLimit, matchesUsed, isAnd, matchesExhausted),
    message: buildActiveMessage(ex, cycle.cycleNumber, cycle.daysRemaining, matchesUsed, matchLimit, timeExhausted),
  };
}
