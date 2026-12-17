import { z } from 'zod';

export const CheckoutSessionSchema = z.object({
  planTier: z.string().trim().min(2).max(60),
  cycle: z.enum(['MONTHLY', 'YEARLY']).default('MONTHLY'),
  billingType: z.enum(['PIX', 'BOLETO', 'CREDIT_CARD']).default('PIX'),
  dependentPlayerId: z.string().optional(),
});

export type CheckoutSessionInput = z.infer<typeof CheckoutSessionSchema>;
