import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserFromRequest } from '@/lib/auth-credentials.logic';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { provisionDependentUserTx } from './provision-account.logic';

const BodySchema = z.object({
  email: z.string().trim().email('E-mail inválido').optional().or(z.literal('')),
}).optional();

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await getUserFromRequest(request);
    if (!auth?.id) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const { id: playerId } = await params;
    const link = await prisma.guardianLink.findFirst({
      where: { guardianUserId: auth.id, playerId, status: 'ACTIVE', revokedAt: null },
      include: { player: true },
    });
    if (!link) return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem tutela ativa.' }, { status: 403 });
    if (link.player.userId) {
      return NextResponse.json({ error: 'ACCOUNT_ALREADY_EXISTS', message: 'Conta já habilitada.' }, { status: 409 });
    }

    const rawBody = await request.json().catch(() => ({}));
    const parsed = BodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
    }
    const requestedEmail = parsed.data?.email ? parsed.data.email.toLowerCase() : undefined;

    const result = await provisionDependentUserTx({
      authUserId: auth.id,
      playerId,
      playerName: link.player.name,
      playerCpf: link.player.cpf,
      requestedEmail,
      ipHash: hashIp(extractClientIp(request)),
      userAgent: request.headers.get('user-agent') ?? null,
    });

    return NextResponse.json({
      success: true,
      identifier: result.user.email,
      tempPassword: result.tempPassword,
      playerName: link.player.name,
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'ACCOUNT_ALREADY_EXISTS') {
      return NextResponse.json({ error: 'ACCOUNT_ALREADY_EXISTS', message: 'Conta já habilitada.' }, { status: 409 });
    }
    logger.error('[PROVISION ACCOUNT]', err);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
