import type { ActiveFeeDiscountInfo, BillingAccountState } from '@/types/billing';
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
  if (billing.matchesLimit != null) parts.push(`${billing.matchesUsed}/${billing.matchesLimit}`);
  if (billing.daysRemaining != null) parts.push(`${billing.daysRemaining}d`);
  return parts.length > 0 ? `Isenção · ${parts.join(' · ')}` : 'Isenção Ativa';
}

export function resolveExemptionBarCopy(
  billing: BillingAccountState,
  prefix: string,
  isClubCoach: boolean,
  discountPill: string | null,
): BillingBarCopy | null {
  if (billing.exemptionKind === 'CYCLE_QUOTA_REACHED') {
    return {
      badgeText: 'Franquia do Ciclo',
      message: `${prefix}${billing.message}`,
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
    const limit = billing.matchesLimit ?? 1;
    return {
      badgeText: 'Última da Isenção',
      message: `${prefix}Última partida da sua isenção (${billing.matchesUsed}/${limit}). Sem período de degustação após encerramento.`,
      ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'amber', discountPill,
    };
  }
  if (billing.status === 'EXEMPT' && (billing.exemptionKind === 'ACTIVE_LIMITED' || billing.exemptionKind === 'ACTIVE_RENEWING')) {
    return {
      badgeText: buildActiveExemptionBadge(billing),
      message: `${prefix}${billing.message}`,
      ctaLabel: 'Ver Planos', showCta: !isClubCoach, tone: 'info', discountPill,
    };
  }
  return null;
}
