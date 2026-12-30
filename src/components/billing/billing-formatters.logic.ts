import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { GRANTED_GUARDIAN_PLAN_LABELS, isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';

const BILLING_TYPE_LABELS: Record<string, string> = {
  PIX: 'PIX',
  BOLETO: 'Boleto bancário',
  CREDIT_CARD: 'Cartão de crédito',
  DEBIT_CARD: 'Cartão de débito',
  UNDEFINED: 'A definir',
};

export function formatPlanName(planTier: string | null | undefined): string {
  if (!planTier) return 'Sem plano ativo';
  const found = BILLING_PLANS.find((p) => p.id === planTier);
  if (found) return found.name;
  if (isGrantedGuardianPlanTier(planTier)) return GRANTED_GUARDIAN_PLAN_LABELS[planTier];
  return planTier;
}

export function formatBillingType(billingType: string | null | undefined): string {
  if (!billingType) return '—';
  return BILLING_TYPE_LABELS[billingType.toUpperCase()] ?? billingType;
}

export function formatBrl(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return '—';
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatFeeDiscountSummary(
  discount: { discountPercent?: number | null; discountFixedCents?: number | null; durationCycles?: number | null } | null | undefined,
): string | null {
  if (!discount) return null;
  const amount = discount.discountPercent
    ? `${discount.discountPercent}% de desconto`
    : discount.discountFixedCents
      ? `${formatBrl(discount.discountFixedCents / 100)} de desconto`
      : null;
  if (!amount) return null;
  const dur = discount.durationCycles ? `por ${discount.durationCycles} fatura(s)` : 'contínuo';
  return `${amount} na mensalidade (${dur})`;
}
