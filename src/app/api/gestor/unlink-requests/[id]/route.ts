import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getGestorCtId, denyGestor } from '../../_logic';
import { withAccessHandler } from '@/lib/access-handler';
import { applyClubUnlinkApproval } from '@/services/club-unlink-sla.logic';

const DecisionSchema = z.object({ decision: z.enum(['APPROVE', 'REJECT']) });

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado.');
  const { id } = await params;

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    const parsed = DecisionSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });

    const reqRow = await prisma.clubUnlinkRequest.findFirst({
      where: { id, ctId, status: 'PENDING' },
      select: { id: true, ctId: true, targetType: true, playerId: true, membershipId: true },
    });
    if (!reqRow) return NextResponse.json({ error: 'NOT_FOUND', message: 'Solicitação pendente não encontrada.' }, { status: 404 });

    if (parsed.data.decision === 'REJECT') {
      await prisma.clubUnlinkRequest.update({
        where: { id },
        data: { status: 'REJECTED', resolvedByUserId: user.id, resolvedAt: new Date() },
      });
      return NextResponse.json({ ok: true, status: 'REJECTED' });
    }

    await prisma.$transaction((tx) => applyClubUnlinkApproval(tx, reqRow, 'APPROVED', user.id));
    return NextResponse.json({ ok: true, status: 'APPROVED' });
  });
}
