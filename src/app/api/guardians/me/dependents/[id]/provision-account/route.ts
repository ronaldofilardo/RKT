import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAccessHandler } from '@/lib/access-handler';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { getPrismaUniqueTarget } from '@/lib/prisma-error.logic';
import { provisionDependentUserTx } from './provision-account.logic';

const BodySchema = z.object({
  email: z.string().trim().email('E-mail inválido').optional().or(z.literal('')),
  cpf: z.string().trim().optional(),
}).optional();

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id: playerId } = await params;
  return withAccessHandler(request, 'guardian:link', () => ({ playerId }), async ({ user }) => {
    try {
      const link = await withMinorTenantTx(
        { userId: user.id, activeArea: 'RESPONSAVEL' },
        (tx) =>
          tx.guardianLink.findFirst({
            where: { guardianUserId: user.id, playerId, status: 'ACTIVE', revokedAt: null },
            include: { player: true },
          }),
      );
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
      // LGPD ADR-0010: aceita CPF explícito no request; Player.cpf é fallback transitório.
      const resolvedCpf = parsed.data?.cpf ?? link.player.cpf;

      const result = await provisionDependentUserTx({
        authUserId: user.id,
        playerId,
        playerName: link.player.name,
        playerCpf: resolvedCpf,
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
      const uniqueTarget = getPrismaUniqueTarget(err);
      if (uniqueTarget !== null) {
        if (uniqueTarget.includes('cpf')) {
          return NextResponse.json({ error: 'CPF_ALREADY_IN_USE', message: 'Este CPF já está cadastrado em outra conta.' }, { status: 409 });
        }
        if (uniqueTarget.includes('email')) {
          return NextResponse.json({ error: 'EMAIL_ALREADY_IN_USE', message: 'Este e-mail já está cadastrado em outra conta.' }, { status: 409 });
        }
        return NextResponse.json({ error: 'CONFLICT', message: 'Já existe uma conta com estes dados.' }, { status: 409 });
      }
      logger.error('[PROVISION ACCOUNT]', err);
      return NextResponse.json({ error: 'INTERNAL_ERROR', message: 'Erro interno do servidor' }, { status: 500 });
    }
  });
}
