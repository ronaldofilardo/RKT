import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { UNLINK_SLA_BUSINESS_DAYS, addBusinessDays } from '@/domain/account-closure-grace-rules';
import { resolveExpiredUnlinkRequests } from '@/services/club-unlink-sla.logic';
import { writeAuditLog } from '@/services/audit-log.service';
import { validateUnlinkTarget } from './club-unlink-guard.logic';

const CreateUnlinkSchema = z.object({
  ctId: z.string().min(1),
  targetType: z.enum(['ATHLETE', 'COACH']),
  playerId: z.string().min(1).optional(),
  membershipId: z.string().min(1).optional(),
  reason: z.string().trim().max(300).optional(),
});

export async function GET(request: NextRequest) {
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  await resolveExpiredUnlinkRequests({ requestedByUserId: user.id });
  const items = await prisma.clubUnlinkRequest.findMany({
    where: { requestedByUserId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      ct: { select: { id: true, name: true } },
      player: { select: { id: true, name: true } },
    },
    take: 50,
  });
  return NextResponse.json({ count: items.length, items });
}

export async function POST(request: NextRequest) {
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const parsed = CreateUnlinkSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });

  const { ctId, targetType, playerId, membershipId, reason } = parsed.data;
  const blocked = await validateUnlinkTarget(user.id, { ctId, targetType, playerId, membershipId });
  if (blocked) return blocked;

  const created = await prisma.clubUnlinkRequest.create({
    data: {
      ctId, targetType, playerId: targetType === 'ATHLETE' ? playerId : null,
      membershipId: targetType === 'COACH' ? membershipId : null,
      requestedByUserId: user.id, reason: reason ?? null,
      slaExpiresAt: addBusinessDays(new Date(), UNLINK_SLA_BUSINESS_DAYS),
    },
  });
  await writeAuditLog({
    actorUserId: user.id,
    action: 'CLUB_UNLINK_REQUESTED',
    resourceType: 'ClubUnlinkRequest',
    resourceId: created.id,
    ctId,
    meta: { targetType, playerId: created.playerId, membershipId: created.membershipId },
  }).catch(() => null);
  return NextResponse.json({ ok: true, request: created }, { status: 201 });
}
