import type { SubscriptionStatus } from '@prisma/client';

/** Status de assinatura que determinam o estado efetivo de acesso de um CT. */
export const EFFECTIVE_CT_SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
  'ACTIVE',
  'PAST_DUE',
  'CANCELED',
  'INACTIVE',
];
