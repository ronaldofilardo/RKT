import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { runGuardianHandoffTransaction } from '@/services/guardian-handoff.logic';
import { writeAuditLog } from '@/services/audit-log.service';

const HandoffSchema = z.object({
  linkId: z.string().min(1),
  mode: z.enum(['TRANSFER', 'RELEASE_WITHOUT_GUARDIAN']),
  successorName: z.string().trim().min(2).max(100).optional(),
  successorCpf: z.string().trim().optional(),
  successorContact: z.string().trim().max(120).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const parsed = HandoffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
    }

    const { linkId, mode, successorName, successorCpf, successorContact } = parsed.data;
    const link = await prisma.guardianLink.findFirst({
      where: { id: linkId, guardianUserId: user.id, status: 'ACTIVE', revokedAt: null },
      select: { id: true, playerId: true },
    });
    if (!link) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Vínculo de tutela ativo não encontrado.' }, { status: 404 });
    }

    const result = await runGuardianHandoffTransaction({
      linkId: link.id,
      actorUserId: user.id,
      successor: mode === 'TRANSFER'
        ? { name: successorName, cpf: successorCpf, contact: successorContact }
        : null,
    });

    await writeAuditLog({
      actorUserId: user.id,
      action: mode === 'TRANSFER' ? 'GUARDIAN_HANDOFF_INITIATED' : 'GUARDIAN_RELEASED_WITHOUT_SUCCESSOR',
      resourceType: 'GuardianLink',
      resourceId: link.id,
      meta: { playerId: result.playerId, notifiedCount: result.notifiedCount },
    });

    const inviteUrl = result.inviteToken ? `/responsavel/convite/${result.inviteToken}` : null;
    return NextResponse.json({
      ok: true,
      playerId: result.playerId,
      inviteUrl,
      inviteExpiresAt: result.inviteExpiresAt?.toISOString() ?? null,
      notifiedCount: result.notifiedCount,
    });
  } catch (error) {
    logger.error('[GUARDIAN CLOSURE HANDOFF POST]', error);
    return reportApiError(error);
  }
}
