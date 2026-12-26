import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { getActor, bumpSessionVersion } from '@/services/accessService';
import { isAdminOrSuporteActor } from '@/core/access/personal-data-guard.logic';
import { anonymizeUserAndPlayer } from '@/core/access/user-anonymize.logic';
import { writeAuditLog } from '@/services/audit-log.service';

async function requirePlatformSupport(request: NextRequest) {
  const user = await getAccessUserFromRequest(request);
  if (!user) return { ok: false as const, response: NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 }) };
  const actor = await getActor(user.id);
  if (!actor || !isAdminOrSuporteActor(actor, user.role)) {
    return { ok: false as const, response: NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 }) };
  }
  return { ok: true as const, user };
}

export async function GET(request: NextRequest) {
  const auth = await requirePlatformSupport(request);
  if (!auth.ok) return auth.response;

  const now = new Date();
  const rows = await prisma.user.findMany({
    where: { isActive: true, deletionScheduledFor: { lte: now } },
    select: { id: true, name: true, email: true, deletionRequestedAt: true, deletionScheduledFor: true },
    orderBy: { deletionScheduledFor: 'asc' },
    take: 100,
  });
  return NextResponse.json({
    count: rows.length,
    items: rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      deletionRequestedAt: r.deletionRequestedAt?.toISOString() ?? null,
      deletionScheduledFor: r.deletionScheduledFor?.toISOString() ?? null,
    })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requirePlatformSupport(request);
  if (!auth.ok) return auth.response;

  const now = new Date();
  const overdue = await prisma.user.findMany({
    where: { isActive: true, deletionScheduledFor: { lte: now } },
    select: { id: true },
    take: 50,
  });

  const anonymizedIds: string[] = [];
  const deferredIds: string[] = [];
  for (const row of overdue) {
    const res = await anonymizeUserAndPlayer(row.id, { deferIfInProgress: true });
    if (res.deferredInProgress) {
      deferredIds.push(row.id);
      continue;
    }
    await bumpSessionVersion(row.id);
    await writeAuditLog({
      actorUserId: auth.user.id,
      action: 'USER_ANONYMIZED_OVERDUE_GRACE',
      resourceType: 'User',
      resourceId: row.id,
    });
    anonymizedIds.push(row.id);
  }

  return NextResponse.json({ ok: true, anonymizedCount: anonymizedIds.length, anonymizedIds, deferredIds });
}
