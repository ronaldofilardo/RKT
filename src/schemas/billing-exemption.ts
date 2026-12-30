import { z } from 'zod';

export const ExemptionReasonCodeSchema = z.enum([
  'COMMERCIAL_PARTNERSHIP',
  'COURTESY',
  'TOURNAMENT_EVENT',
  'INCIDENT_COMPENSATION',
  'BETA_PROGRAM',
  'LEGACY_MIGRATION',
  'OTHER',
]);

const AccessGrantInputSchema = z.object({
  timeEnabled: z.boolean().default(false),
  cycleDays: z.number().int().min(1).max(365).default(30),
  autoRenew: z.boolean().default(false),
  maxCycles: z.number().int().min(1).max(120).nullable().optional(),
  matchesEnabled: z.boolean().default(false),
  matchLimit: z.number().int().min(1).max(10_000).nullable().optional(),
  combineMode: z.enum(['OR', 'AND']).default('OR'),
  expiresAt: z.string().datetime().nullable().optional(),
  grantedPlanTier: z.enum(['RESPONSAVEL_PRO', 'FAMILY']).nullable().optional(),
}).refine(
  (v) => v.timeEnabled || v.matchesEnabled,
  { message: 'Ative prazo e/ou limite de partidas na camada de acesso gratuito.' },
).refine(
  (v) => !v.matchesEnabled || (v.matchLimit != null && v.matchLimit >= 1),
  { message: 'Informe um número válido de partidas.' },
).refine(
  (v) => !(v.combineMode === 'AND' && v.timeEnabled && v.autoRenew),
  { message: "No modo 'E' (ambos devem encerrar), desative a renovação automática e informe a quantidade de ciclos." },
);

const FeeDiscountInputSchema = z.object({
  discountPercent: z.number().int().min(1).max(99).nullable().optional(),
  discountFixedCents: z.number().int().min(100).max(500_000).nullable().optional(),
  durationCycles: z.number().int().min(1).max(120).nullable().optional(),
}).refine(
  (v) => Boolean(v.discountPercent) !== Boolean(v.discountFixedCents),
  { message: 'Informe desconto percentual (1–99%) OU valor fixo.' },
);

export const GrantExemptionSchema = z.object({
  targetType: z.enum(['CT', 'USER']),
  targetId: z.string().min(1),
  reasonCode: ExemptionReasonCodeSchema,
  notes: z.string().max(500).optional(),
  accessGrant: AccessGrantInputSchema.optional(),
  feeDiscount: FeeDiscountInputSchema.optional(),
}).refine(
  (v) => Boolean(v.accessGrant || v.feeDiscount),
  { message: 'Selecione ao menos uma camada de isenção (Acesso Gratuito e/ou Desconto).' },
);

export const RevokeExemptionSchema = z.object({
  revokeMode: z.enum(['IMMEDIATE', 'END_OF_CYCLE']).default('IMMEDIATE'),
  revokeReason: z.string().max(300).optional(),
});

export type GrantExemptionInput = z.infer<typeof GrantExemptionSchema>;
export type RevokeExemptionInput = z.infer<typeof RevokeExemptionSchema>;
