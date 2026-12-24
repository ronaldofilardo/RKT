import { z } from 'zod';
import { fetchAllPlans, savePlan } from '@/core/billing/plans-repository';

export const UpsertPlanSchema = z.object({
  tierCode: z.string().min(2),
  name: z.string().min(2),
  target: z.enum(['ATLETA_INDEPENDENTE', 'TREINADOR_PARTICULAR', 'GESTOR_CT', 'RESPONSAVEL']),
  monthlyPrice: z.number().positive(),
  yearlyPrice: z.number().positive(),
  quotaAthletes: z.number().int().nonnegative().nullable().optional(),
  quotaCoaches: z.number().int().nonnegative().nullable().optional(),
  quotaMatches: z.number().int().nonnegative().nullable().optional(),
  extraAthletePrice: z.number().nonnegative().nullable().optional(),
  extraCoachPrice: z.number().nonnegative().nullable().optional(),
  tooltip: z.string().default(''),
  features: z.array(z.object({ title: z.string(), included: z.boolean() })).default([]),
  poolMinGames: z.number().int().min(1).default(10),
  poolMinAthletes: z.number().int().min(1).default(10),
  isActive: z.boolean().default(true),
});

export type UpsertPlanDto = z.infer<typeof UpsertPlanSchema>;

export async function listAllPlansLogic() {
  const items = await fetchAllPlans();
  return { items };
}

export async function updateOrCreatePlanLogic(input: UpsertPlanDto) {
  const saved = await savePlan(input);
  return { ok: true, plan: saved };
}
