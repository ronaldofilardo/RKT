import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { Actor } from '@/core/access/types';
import type { RLSUser } from '@/lib/rls-context';
import { assertCtWritable, invalidateCtAccessCache } from '@/services/ct-billing-guard';
import { invalidateRelatedBillingActors } from '@/services/billing-cache-cascade.logic';
import { checkMatchCreationQuota } from './match-billing-quota.logic';

async function resolveEffectiveTemplateCtId(
  templateId: string,
  actor: Actor,
  explicitCtId: string | null | undefined,
): Promise<string | null> {
  if (explicitCtId !== undefined) return explicitCtId;
  if (typeof prisma.match?.findFirst !== 'function') return null;
  const template = await prisma.match.findFirst({
    where: { id: templateId, deletedAt: null },
    select: { ctId: true },
  });
  if (!template?.ctId) return null;
  const isMember = actor.memberships.some((m) => m.status === 'ACTIVE' && m.ctId === template.ctId)
    || actor.athleteCtIds.includes(template.ctId);
  return isMember ? template.ctId : null;
}

export async function assertCanAnnotateTemplate(
  templateId: string,
  user: RLSUser,
  actor: Actor,
  explicitCtId: string | null | undefined,
): Promise<NextResponse | null> {
  const effectiveCtId = await resolveEffectiveTemplateCtId(templateId, actor, explicitCtId);
  if (effectiveCtId) {
    const blocked = await assertCtWritable(effectiveCtId);
    if (blocked) return blocked;
  }
  const quota = await checkMatchCreationQuota(user.id, user);
  if (!quota.allowed) {
    return NextResponse.json(
      { error: 'PAYMENT_REQUIRED', code: 'TRIAL_EXPIRED', message: quota.message },
      { status: 402 },
    );
  }
  return null;
}

export function invalidatePostMatchCreationCaches(userId: string, ctId?: string | null): void {
  if (ctId) invalidateCtAccessCache(ctId);
  void invalidateRelatedBillingActors(userId);
}
