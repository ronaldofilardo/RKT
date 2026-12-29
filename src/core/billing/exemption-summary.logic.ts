import type { FeeDiscountExemptionRecord } from './exemption-policy.types';

const MIN_DISCOUNTED_PRICE = 5;

export function computeDiscountedValue(
  catalogPrice: number,
  discount: FeeDiscountExemptionRecord | null | undefined,
): number {
  if (!discount || discount.status !== 'ACTIVE') return catalogPrice;
  let next = catalogPrice;
  if (discount.discountPercent && discount.discountPercent > 0 && discount.discountPercent < 100) {
    next = catalogPrice * (1 - discount.discountPercent / 100);
  } else if (discount.discountFixedCents && discount.discountFixedCents > 0) {
    next = catalogPrice - discount.discountFixedCents / 100;
  }
  return Math.max(MIN_DISCOUNTED_PRICE, Math.round(next * 100) / 100);
}

export interface ExemptionSummaryInput {
  timeEnabled?: boolean;
  cycleDays?: number;
  autoRenew?: boolean;
  maxCycles?: number | null;
  matchesEnabled?: boolean;
  matchLimit?: number | null;
  discountEnabled?: boolean;
  discountPercent?: number | null;
  discountFixedCents?: number | null;
  durationCycles?: number | null;
}

function describeAccessLayer(input: ExemptionSummaryInput): string | null {
  const days = input.cycleDays ?? 30;
  if (input.timeEnabled && input.matchesEnabled && input.matchLimit) {
    return input.autoRenew
      ? `Franquia gratuita de até ${input.matchLimit} partidas por ciclo de ${days} dias (renovável até desabilitar)`
      : `Acesso gratuito por até ${days} dias ou ${input.matchLimit} partidas (o que vencer primeiro)`;
  }
  if (input.timeEnabled) {
    if (!input.autoRenew) return `Acesso gratuito por ${input.maxCycles ?? 1} ciclo(s) de ${days} dias`;
    return input.maxCycles
      ? `Acesso gratuito por até ${input.maxCycles} ciclos de ${days} dias`
      : `Acesso gratuito em ciclos de ${days} dias (renovável até desabilitar)`;
  }
  if (input.matchesEnabled && input.matchLimit) {
    return `Pacote gratuito de ${input.matchLimit} partidas`;
  }
  return null;
}

function describeDiscountLayer(input: ExemptionSummaryInput): string | null {
  if (!input.discountEnabled) return null;
  const amount = input.discountPercent
    ? `${input.discountPercent}% de desconto`
    : input.discountFixedCents
      ? `R$ ${(input.discountFixedCents / 100).toFixed(2).replace('.', ',')} de desconto`
      : 'desconto';
  const duration = input.durationCycles ? `por ${input.durationCycles} fatura(s)` : 'contínuo enquanto ativo';
  return `${amount} na mensalidade/anuidade (${duration})`;
}

export function describeExemptionPolicy(input: ExemptionSummaryInput): string {
  const blocks = [describeAccessLayer(input), describeDiscountLayer(input)].filter(Boolean) as string[];
  if (blocks.length === 0) return 'Nenhuma camada selecionada.';
  return `${blocks.join(' + ')}. Sem degustação após encerramento.`;
}
