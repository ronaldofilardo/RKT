import type { ActiveFeeDiscountInfo, BillingAccountState } from '@/types/billing';
import { GRANTED_GUARDIAN_PLAN_LABELS, isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';
import type { BillingBarCopy } from './billing-bar-copy.logic';

export function formatFeeDiscountPill(discount?: ActiveFeeDiscountInfo | null): string | null {
  if (!discount) return null;
  if (discount.discountPercent && discount.discountPercent > 0) {
    return `${discount.discountPercent}% OFF`;
  }
  if (discount.discountFixedCents && discount.discountFixedCents > 0) {
    return `R$ ${(discount.discountFixedCents / 100).toFixed(0)} OFF`;
  }
  return null;
}

function buildActiveExemptionBadge(billing: BillingAccountState): string {
  const parts: string[] = [];
  if (billing.matchesLimit != null && billing.matchesUsed < billing.matchesLimit) {
    parts.push(`${billing.matchesUsed}/${billing.matchesLimit}`);
  }
  if (billing.daysRemaining != null && billing.daysRemaining > 0) {
    parts.push(`${billing.daysRemaining}d`);
  }
  return parts.length > 0 ? `Isenção · ${parts.join(' · ')}` : 'Isenção Ativa';
}

function resolveGuardianPlanPrefix(billing: BillingAccountState): string {
  if (!isGrantedGuardianPlanTier(billing.planId)) return '';
  return `${GRANTED_GUARDIAN_PLAN_LABELS[billing.planId]} (Isento) — `;
}

export function resolveExemptionBarCopy(
  billing: BillingAccountState,
  prefix: string,
  isClubCoach: boolean,
  discountPill: string | null,
): BillingBarCopy | null {
  const planPrefix = resolveGuardianPlanPrefix(billing);
  const fullPrefix = `${prefix}${planPrefix}`;
  if (billing.exemptionKind === 'CYCLE_QUOTA_REACHED') {
    return {
      badgeText: 'Franquia do Ciclo',
      message: `${fullPrefix}${billing.message}`,
      ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'amber', discountPill,
    };
  }
  if (billing.exemptionKind === 'EXEMPT_ENDED') {
    return {
      badgeText: 'Isenção Encerrada',
      message: isClubCoach
        ? `${prefix}A isenção do clube foi encerrada. Fale com o gestor para assinar e liberar novas partidas.`
        : `${prefix}Sua isenção foi encerrada (sem período de degustação). Escolha um plano para continuar.`,
      ctaLabel: 'Assinar Agora', showCta: !isClubCoach, tone: 'red', discountPill,
    };
  }
  if (billing.status === 'LAST_FREE' && billing.exemptionKind === 'ACTIVE_LIMITED') {
    const isLastMatch = billing.matchesLimit != null && billing.matchesUsed === billing.matchesLimit - 1;
    return {
      badgeText: isLastMatch ? 'Última da Isenção' : 'Último Dia',
      message: isLastMatch
        ? `${fullPrefix}Última partida da sua isenção (${billing.matchesUsed}/${billing.matchesLimit}). Sem período de degustação após encerramento.`
        : `${fullPrefix}Último dia da sua isenção (1d restante). Sem período de degustação após encerramento.`,
      ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'amber', discountPill,
    };
  }
  if (billing.status === 'EXEMPT' && (billing.exemptionKind === 'ACTIVE_LIMITED' || billing.exemptionKind === 'ACTIVE_RENEWING')) {
    return {
      badgeText: buildActiveExemptionBadge(billing),
      message: `${fullPrefix}${billing.message}`,
      ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'info', discountPill,
    };
  }
  return null;
}
