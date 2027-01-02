import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';
import { assertCtWritable } from '@/services/ct-billing-guard';
import type { Actor } from '@/core/access';

export type PersonalWritableActorContext = Pick<Actor, 'activeArea' | 'activeContextId'>;

/** Bloqueia escrita pessoal (`ctId === null`) quando a conta está `PAST_DUE`, `INACTIVE` ou `EXPIRED`. */
export async function assertPersonalWritable(
  userId: string,
  actor?: PersonalWritableActorContext | null,
): Promise<NextResponse | null> {
  if (typeof prisma.user?.findUnique !== 'function') return null;
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      createdAt: true,
      role: true,
      billingExempt: true,
      canOperate: true,
      athleteProfile: { select: { id: true } },
      memberships: { where: { status: 'ACTIVE' }, select: { kind: true, ctId: true, status: true } },
    },
  });
  if (!dbUser || dbUser.role === 'ADMIN') return null;

  const billing = await resolveUserBillingState({
    userId,
    role: dbUser.role ?? 'ANNOTATOR',
    createdAt: dbUser.createdAt,
    userBillingExempt: Boolean(dbUser.billingExempt),
    canOperate: Boolean(dbUser.canOperate),
    playerId: dbUser.athleteProfile?.id ?? null,
    activeContextId: actor?.activeContextId ?? null,
    activeArea: actor?.activeArea ?? null,
    memberships: dbUser.memberships ?? [],
  });
  if (billing.status === 'PAST_DUE' || billing.status === 'INACTIVE' || billing.status === 'EXPIRED' || !billing.canCreateMatch) {
    return NextResponse.json({ error: 'READ_ONLY_MODE', message: billing.message }, { status: 403 });
  }
  return null;
}

/** Valida escrita para partidas de CT ou pessoais de forma simétrica. */
export async function assertMatchWritable(
  ctId: string | null | undefined,
  userId: string,
  actor?: Actor | null,
): Promise<NextResponse | null> {
  if (ctId) return assertCtWritable(ctId);
  if (!userId) return null;
  return assertPersonalWritable(userId, actor);
}
