import { z } from 'zod';

export const PoolMatchPayloadSchema = z.object({
  matchId: z.string(),
  templateId: z.string(),
  player1Name: z.string(),
  player2Name: z.string(),
  player1PartnerName: z.string().optional(),
  player2PartnerName: z.string().optional(),
  tournamentName: z.string().optional(),
  scheduledAt: z.string().optional(),
  createdByName: z.string().optional(),
});

export type PoolMatchPayload = z.infer<typeof PoolMatchPayloadSchema>;

export const AssignedToAnnotatePayloadSchema = z.object({
  matchId: z.string(),
  templateId: z.string(),
  player1Name: z.string(),
  player2Name: z.string(),
  player1PartnerName: z.string().optional(),
  player2PartnerName: z.string().optional(),
  assignedByName: z.string(),
  scheduledAt: z.string().optional(),
});

export type AssignedToAnnotatePayload = z.infer<typeof AssignedToAnnotatePayloadSchema>;

export const BillingExemptNotificationPayloadSchema = z.object({
  reasonCode: z.string().optional(),
  layers: z.array(z.string()).optional(),
  exemptionId: z.string().optional(),
  layer: z.string().optional(),
  revokeMode: z.enum(['IMMEDIATE', 'END_OF_CYCLE']).optional(),
  finalCycle: z.number().int().optional(),
});

export type BillingExemptNotificationPayload = z.infer<typeof BillingExemptNotificationPayloadSchema>;

export function formatBillingExemptionNotification(
  type: 'BILLING_EXEMPT_GRANTED' | 'BILLING_EXEMPT_REVOKED',
  payload?: BillingExemptNotificationPayload | null,
): string {
  if (type === 'BILLING_EXEMPT_GRANTED') {
    const hasDiscount = payload?.layers?.includes('FEE_DISCOUNT');
    const hasAccess = payload?.layers?.includes('ACCESS_GRANT');
    if (hasAccess && hasDiscount) return 'Sua conta recebeu isenção de acesso gratuito e desconto na mensalidade.';
    if (hasDiscount) return 'Sua conta recebeu um desconto especial na mensalidade/anuidade.';
    return 'Sua conta recebeu uma isenção de cobrança ativa.';
  }
  if (payload?.revokeMode === 'END_OF_CYCLE') {
    return 'A renovação automática da sua isenção foi desabilitada e encerrará ao fim do ciclo atual.';
  }
  return 'Sua política de isenção foi encerrada pelo suporte.';
}

