import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { computeDiscountedValue } from '@/core/billing/exemption-summary.logic';
import { atualizarValorAssinaturaAsaas } from '@/lib/asaas/asaas-subscription.service';
import type { FeeDiscountExemptionRecord } from '@/core/billing/exemption-policy.types';

async function resolveCatalogPrice(planTier: string, cycle: string): Promise<number | null> {
  const plans = await fetchAllPlans();
  const plan = plans.find((p) => p.id === planTier);
  if (!plan) return null;
  return cycle === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice;
}

/** Restaura o valor cheio no Asaas quando um FEE_DISCOUNT vinculado a assinatura ativa é revogado. */
export async function restoreSubscriptionsAfterDiscountRevoke(exemptionId: string): Promise<void> {
  if (typeof prisma.subscription?.findMany !== 'function') return;
  const subs = await prisma.subscription.findMany({
    where: { billingExemptionId: exemptionId, status: { in: ['ACTIVE', 'PAST_DUE'] } },
    select: { id: true, asaasSubscriptionId: true, planTier: true, cycle: true },
  });
  for (const sub of subs) {
    const fullPrice = await resolveCatalogPrice(sub.planTier, sub.cycle);
    if (sub.asaasSubscriptionId && fullPrice) {
      await atualizarValorAssinaturaAsaas(sub.asaasSubscriptionId, fullPrice).catch((err) =>
        logger.warn('[EXEMPTION REVOKE] Falha ao restaurar valor cheio no Asaas:', err),
      );
    }
    await prisma.subscription.update({
      where: { id: sub.id },
      data: { billingExemptionId: null, effectiveValue: null },
    }).catch(() => null);
  }
}

/** Aplica ou atualiza o valor com desconto no Asaas se já existir assinatura ACTIVE/PAST_DUE para o alvo. */
export async function applyDiscountToActiveSubscription(
  targetType: 'CT' | 'USER',
  targetId: string,
  discount: FeeDiscountExemptionRecord,
): Promise<void> {
  if (typeof prisma.subscription?.findFirst !== 'function') return;
  const where = targetType === 'CT'
    ? { ctId: targetId, status: { in: ['ACTIVE' as const, 'PAST_DUE' as const] } }
    : { userId: targetId, ctId: null, status: { in: ['ACTIVE' as const, 'PAST_DUE' as const] } };
  const sub = await prisma.subscription.findFirst({
    where,
    orderBy: { updatedAt: 'desc' },
    select: { id: true, asaasSubscriptionId: true, planTier: true, cycle: true },
  });
  if (!sub) return;
  const fullPrice = await resolveCatalogPrice(sub.planTier, sub.cycle);
  if (!fullPrice) return;
  const effectiveValue = computeDiscountedValue(fullPrice, discount);
  if (sub.asaasSubscriptionId) {
    await atualizarValorAssinaturaAsaas(sub.asaasSubscriptionId, effectiveValue).catch((err) =>
      logger.warn('[EXEMPTION GRANT] Falha ao aplicar desconto na assinatura ativa no Asaas:', err),
    );
  }
  await prisma.subscription.update({
    where: { id: sub.id },
    data: { billingExemptionId: discount.id, effectiveValue, discountInvoicesPaid: 0 },
  }).catch(() => null);
}
