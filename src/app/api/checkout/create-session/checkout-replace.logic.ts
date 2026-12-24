import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { cancelarAssinaturaAsaas } from '@/lib/asaas/asaas-subscription.service';
import type { PayerInfo } from './checkout-payer.logic';

export function formatBrtDate(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(date);
}

/** F1(a): cancela assinaturas TRIAL e ACTIVE anteriores no Asaas e no banco local. */
export async function replaceExistingSubscriptions(userId: string, payer: PayerInfo) {
  const scope = payer.isCt
    ? { ctId: payer.ctId }
    : payer.playerId
      ? { playerId: payer.playerId }
      : { userId, ctId: null, playerId: null };

  if (typeof prisma.subscription?.findMany === 'function') {
    const oldSubs = await prisma.subscription.findMany({
      where: { ...scope, status: { in: ['TRIAL', 'ACTIVE'] } },
      select: { id: true, asaasSubscriptionId: true },
    });
    for (const old of oldSubs) {
      if (old.asaasSubscriptionId && typeof cancelarAssinaturaAsaas === 'function') {
        await cancelarAssinaturaAsaas(old.asaasSubscriptionId).catch((err) => {
          logger.warn(`[CHECKOUT] Falha ao cancelar assinatura anterior no Asaas (${old.asaasSubscriptionId}):`, err);
        });
      }
    }
  }

  if (typeof prisma.subscription?.updateMany !== 'function') return;
  await prisma.subscription.updateMany({
    where: { ...scope, status: { in: ['TRIAL', 'ACTIVE'] } },
    data: { status: 'CANCELED', rescissionReason: 'REPLACED_BY_NEW_CHECKOUT' },
  });
}
