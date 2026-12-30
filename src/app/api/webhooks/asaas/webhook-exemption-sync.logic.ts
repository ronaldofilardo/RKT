import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { atualizarValorAssinaturaAsaas } from '@/lib/asaas/asaas-subscription.service';

/**
 * Pós-pagamento confirmado no webhook Asaas:
 * 1) Encerra eventual ACCESS_GRANT (mix) quando a conta ativa assinatura paga.
 * 2) Contabiliza faturas com desconto (FEE_DISCOUNT) e reverte o valor no Asaas ao atingir durationCycles.
 */
export async function syncExemptionAfterPayment(asaasSubscriptionId?: string | null): Promise<void> {
  if (!asaasSubscriptionId || typeof prisma.billingExemption?.findUnique !== 'function') return;
  const sub = await prisma.subscription.findUnique({
    where: { asaasSubscriptionId },
    select: {
      id: true, ctId: true, userId: true, planTier: true, cycle: true,
      billingExemptionId: true, discountInvoicesPaid: true,
    },
  });
  if (!sub) return;

  if (sub.ctId) {
    await prisma.billingExemption.updateMany({
      where: { ctId: sub.ctId, layer: 'ACCESS_GRANT', status: 'ACTIVE' },
      data: { status: 'EXHAUSTED' },
    }).catch(() => null);
    await prisma.trainingCenter.update({ where: { id: sub.ctId }, data: { billingExempt: false } }).catch(() => null);
  } else if (sub.userId) {
    await prisma.billingExemption.updateMany({
      where: { userId: sub.userId, layer: 'ACCESS_GRANT', status: 'ACTIVE' },
      data: { status: 'EXHAUSTED' },
    }).catch(() => null);
    await prisma.user.update({ where: { id: sub.userId }, data: { billingExempt: false } }).catch(() => null);
  }

  if (!sub.billingExemptionId) return;
  const ex = await prisma.billingExemption.findUnique({
    where: { id: sub.billingExemptionId },
    select: { id: true, status: true, durationCycles: true },
  });
  if (!ex || ex.status !== 'ACTIVE' || !ex.durationCycles) return;

  const updatedSub = await prisma.subscription.update({
    where: { id: sub.id },
    data: { discountInvoicesPaid: { increment: 1 } },
    select: { discountInvoicesPaid: true },
  });
  const paidCount = updatedSub?.discountInvoicesPaid ?? (sub.discountInvoicesPaid + 1);
  if (paidCount < ex.durationCycles) return;

  const plans = await fetchAllPlans();
  const plan = plans.find((p) => p.id === sub.planTier);
  const fullPrice = plan ? (sub.cycle === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice) : null;
  if (fullPrice) {
    await atualizarValorAssinaturaAsaas(asaasSubscriptionId, fullPrice).catch((err) =>
      logger.warn('[ASAAS WEBHOOK] Falha ao restaurar valor cheio após fim do desconto:', err),
    );
  }
  await prisma.subscription.update({ where: { id: sub.id }, data: { effectiveValue: null } });
  await prisma.billingExemption.update({ where: { id: ex.id }, data: { status: 'EXHAUSTED' } });
}
