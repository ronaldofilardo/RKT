import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { versionConflictResponse } from '@/lib/optimistic-lock.logic';
import {
  MembershipStatusBodySchema,
  canPatchMembership,
  applyMembershipStatusChange,
} from './memberships-patch.logic';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resolveTarget = async () => {
    const row = await prisma.membership.findUnique({ where: { id }, select: { kind: true, ctId: true } });
    return { targetsPlatform: row?.kind === 'PLATAFORMA', ctId: row?.ctId ?? undefined };
  };
  return withAccessHandler(request, 'platform:memberships:manage', resolveTarget, async ({ user, actor }) => {
    try {
      const body = await request.json();
      const parsed = MembershipStatusBodySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }

      const existing = await prisma.membership.findUnique({
        where: { id },
        select: { id: true, userId: true, kind: true, ctId: true, status: true },
      });
      if (!existing) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Vínculo não encontrado' }, { status: 404 });
      }
      if (!canPatchMembership(actor, existing)) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para alterar este vínculo' }, { status: 403 });
      }

      const updated = await applyMembershipStatusChange(user.id, existing, parsed.data.status, parsed.data.version);
      if (!updated) return versionConflictResponse();
      return NextResponse.json(updated, { status: 200 });
    } catch (error) {
      logger.error('[MEMBERSHIP PATCH]', error);
      return reportApiError(error);
    }
  });
}
