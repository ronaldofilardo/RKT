import { BILLING_PLANS } from './billing-plans';
import type { PlanDefinition } from '@/types/billing';

const DUPLICATE_QUOTA_RE = /treinador.*atleta|atleta.*extra|treinador.*extra|dependentes|atletas ativos|partidas ilimitadas/i;

function isCoveredByQuota(quotaLine: string | null, title: string): boolean {
  if (!quotaLine) return false;
  if (DUPLICATE_QUOTA_RE.test(title)) return true;
  if (/anotação ilimitada/i.test(title) && /anotação ilimitada/i.test(quotaLine)) return true;
  return false;
}

function formatBrl(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

function buildQuotaLine(plan: PlanDefinition): string | null {
  const coaches = plan.quotaCoaches ?? 0;
  const athletes = plan.quotaAthletes ?? 0;
  if (coaches === 1 && athletes > 0) return `1 treinador + até ${athletes} atletas ativos`;
  if (coaches > 1 && athletes > 0) return `Até ${coaches} treinadores + ${athletes} atletas ativos`;
  if (plan.target === 'RESPONSAVEL') {
    return athletes > 0
      ? `Responsável + até ${athletes} dependentes (Atleta Pro)`
      : 'Anotação ilimitada pelo responsável · Supervisão ECA';
  }
  if (plan.target === 'ATLETA_INDEPENDENTE') return '1 atleta ativo · Partidas ilimitadas';
  return null;
}

function buildExtraLine(plan: PlanDefinition): string | null {
  if (plan.extraCoachPrice && plan.extraAthletePrice) {
    return `Treinador extra: +R$ ${formatBrl(plan.extraCoachPrice)} | Atleta extra: +R$ ${formatBrl(plan.extraAthletePrice)}`;
  }
  if (plan.extraAthletePrice) {
    return `Atleta extra: +R$ ${formatBrl(plan.extraAthletePrice)}/mês`;
  }
  return null;
}

function pickFeatureSource(plan: PlanDefinition): Array<{ title: string; included: boolean }> {
  if (plan.features.length >= 2) return plan.features;
  const fallback = BILLING_PLANS.find((p) => p.id === plan.id);
  return fallback?.features ?? plan.features;
}

export function resolvePlanTooltip(plan: PlanDefinition): string {
  const trimmed = plan.tooltip?.trim();
  if (trimmed) return trimmed;
  return BILLING_PLANS.find((p) => p.id === plan.id)?.tooltip ?? '';
}

export function buildPlanFranchiseLines(plan: PlanDefinition): string[] {
  const lines: string[] = [];
  const quotaLine = buildQuotaLine(plan);
  if (quotaLine) lines.push(quotaLine);

  const extraLine = buildExtraLine(plan);
  const featureSource = pickFeatureSource(plan);
  const maxBeforeExtra = extraLine ? 2 : 3;

  for (const feat of featureSource) {
    if (lines.length >= maxBeforeExtra) break;
    if (!feat.included || isCoveredByQuota(quotaLine, feat.title)) continue;
    if (!lines.includes(feat.title)) lines.push(feat.title);
  }

  if (extraLine) lines.push(extraLine);
  return lines.slice(0, 3);
}
