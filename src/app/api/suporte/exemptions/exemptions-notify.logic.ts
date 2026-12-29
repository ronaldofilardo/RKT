import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/errors';

/** Impede concessão de acesso gratuito (Camada 1) quando há assinatura paga ativa no Asaas (anti-cobrança dupla). */
export async function assertNoActiveSubscriptionForAccessGrant(
  targetType: 'CT' | 'USER',
  targetId: string,
): Promise<void> {
  if (typeof prisma.subscription?.findFirst !== 'function') return;
  const where = targetType === 'CT'
    ? { ctId: targetId, status: 'ACTIVE' as const }
    : { userId: targetId, ctId: null, status: 'ACTIVE' as const };
  const activeSub = await prisma.subscription.findFirst({ where, select: { id: true } });
  if (activeSub) {
    throw new ApiError(
      'ACTIVE_SUBSCRIPTION_CONFLICT',
      { subscriptionId: activeSub.id },
      409,
      'Esta conta já possui assinatura paga ativa no Asaas. Cancele ou pause a assinatura antes de conceder acesso gratuito para evitar cobrança dupla.',
    );
  }
}

export async function notifyExemptionRecipients(
  tx: any,
  targetType: 'CT' | 'USER',
  targetId: string,
  type: 'BILLING_EXEMPT_GRANTED' | 'BILLING_EXEMPT_REVOKED',
  payload: Record<string, unknown>,
): Promise<void> {
  if (typeof tx.notification?.createMany !== 'function') return;
  let recipientIds: string[] = [];
  if (targetType === 'USER') {
    recipientIds = [targetId];
  } else if (typeof tx.membership?.findMany === 'function') {
    const gestores = await tx.membership.findMany({
      where: { ctId: targetId, kind: 'GESTOR', status: 'ACTIVE' },
      select: { userId: true },
    });
    recipientIds = gestores.map((g: { userId: string }) => g.userId);
  }
  if (recipientIds.length === 0) return;
  await tx.notification.createMany({
    data: Array.from(new Set(recipientIds)).map((recipientId) => ({
      recipientId,
      type,
      payload,
    })),
  });
}
