import { prisma } from '@/lib/prisma';
import { cachedQuery, safeRevalidateTag } from '@/lib/server-cache.logic';
import { BILLING_PLANS } from './billing-plans';
import { mapDbPlanToDefinition, type UpsertPlanInput } from './plans-mapper.logic';
import type { PlanDefinition } from '@/types/billing';

export { mapDbPlanToDefinition, type UpsertPlanInput };
export const BILLING_PLANS_CACHE_TAG = 'billing-plans';

export async function queryPlansFromDb(): Promise<PlanDefinition[]> {
  const dbPlans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { monthlyPrice: 'asc' },
  });
  if (dbPlans.length > 0) return dbPlans.map(mapDbPlanToDefinition);

  for (const p of BILLING_PLANS) {
    await prisma.plan.create({
      data: {
        tierCode: p.id,
        name: p.name,
        target: p.target,
        monthlyPrice: p.monthlyPrice,
        yearlyPrice: p.yearlyPrice,
        quotaAthletes: p.quotaAthletes,
        quotaCoaches: p.quotaCoaches,
        quotaMatches: p.quotaMatches,
        extraAthletePrice: p.extraAthletePrice,
        extraCoachPrice: p.extraCoachPrice,
        tooltip: p.tooltip,
        features: p.features as any,
        isActive: true,
      },
    }).catch(() => null);
  }
  const seeded = await prisma.plan.findMany({ orderBy: { monthlyPrice: 'asc' } });
  return seeded.length > 0 ? seeded.map(mapDbPlanToDefinition) : BILLING_PLANS;
}

const getCachedPlans = cachedQuery(
  queryPlansFromDb,
  ['billing-plans'],
  { revalidate: 300, tags: [BILLING_PLANS_CACHE_TAG] },
);

export async function fetchAllPlans(): Promise<PlanDefinition[]> {
  if (!prisma.plan?.findMany) return BILLING_PLANS;
  try {
    return await getCachedPlans();
  } catch {
    return BILLING_PLANS;
  }
}

export async function savePlan(input: UpsertPlanInput): Promise<PlanDefinition> {
  const data = {
    name: input.name,
    target: input.target,
    monthlyPrice: input.monthlyPrice,
    yearlyPrice: input.yearlyPrice,
    quotaAthletes: input.quotaAthletes ?? null,
    quotaCoaches: input.quotaCoaches ?? null,
    quotaMatches: input.quotaMatches ?? null,
    extraAthletePrice: input.extraAthletePrice ?? null,
    extraCoachPrice: input.extraCoachPrice ?? null,
    tooltip: input.tooltip ?? '',
    features: input.features ?? [],
    poolMinGames: input.poolMinGames ?? 10,
    poolMinAthletes: input.poolMinAthletes ?? 10,
    isActive: input.isActive ?? true,
  };

  const updated = await prisma.plan.upsert({
    where: { tierCode: input.tierCode },
    update: data,
    create: { tierCode: input.tierCode, ...data },
  });

  safeRevalidateTag(BILLING_PLANS_CACHE_TAG);
  return mapDbPlanToDefinition(updated);
}
