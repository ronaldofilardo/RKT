import { prisma } from '@/lib/prisma';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';
import type { AsaasWebhookPayload } from './webhook-dedup.logic';

export async function processWebhookSubscriptionEvent(
  subscriptionData: NonNullable<AsaasWebhookPayload['subscription']>,
  event: string,
) {
  const subscription = await prisma.subscription.findUnique({
    where: { asaasSubscriptionId: subscriptionData.id },
  });

  if (!subscription) return;

  if (event === 'SUBSCRIPTION_DELETED') {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'CANCELED' },
    });
    if (subscription.ctId) invalidateCtAccessCache(subscription.ctId);
    return;
  }

  const canActivate =
    subscription.status !== 'PAST_DUE' && subscription.status !== 'INACTIVE';

  if (event === 'SUBSCRIPTION_UPDATED' && subscriptionData.status === 'ACTIVE' && canActivate) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'ACTIVE', pastDueSince: null },
    });
    if (subscription.ctId) invalidateCtAccessCache(subscription.ctId);
  }
}
