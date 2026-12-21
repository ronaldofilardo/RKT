import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createHash } from 'crypto';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

const AcceptSchema = z.object({
  token: z.string().min(10),
  code: z.string().min(4).optional(),
  userId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  return withAccessHandler(request, 'athlete:create', null, async ({ user }) => {
    try {
      const parsed = AcceptSchema.safeParse(await request.json());
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }
      const { token, code } = parsed.data;
      const targetUserId = user.id;

      const tokenHash = createHash('sha256').update(token).digest('hex');
      const invite = await prisma.linkInvite.findFirst({
        where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
      });
      if (!invite) {
        return NextResponse.json({ error: 'INVALID_INVITE', message: 'Convite inválido ou expirado' }, { status: 400 });
      }

      if (invite.codeHash) {
        if (!code) {
          return NextResponse.json({ error: 'INVALID_CODE', message: 'Código de validação obrigatório' }, { status: 400 });
        }
        const codeHash = createHash('sha256').update(code.trim().toUpperCase()).digest('hex');
        if (codeHash !== invite.codeHash) {
          return NextResponse.json({ error: 'INVALID_CODE', message: 'Código de validação incorreto' }, { status: 400 });
        }
      }

      const player = invite.kind === 'ATLETA'
        ? await prisma.player.findFirst({ where: { userId: targetUserId } })
        : null;
      if (invite.kind === 'ATLETA' && !player) {
        return NextResponse.json({ error: 'PLAYER_NOT_FOUND', message: 'Usuário não possui perfil de atleta' }, { status: 400 });
      }

      const result = await prisma.$transaction(async (tx) => {
        const claimed = await tx.linkInvite.updateMany({
          where: { id: invite.id, usedAt: null },
          data: { usedAt: new Date() },
        });
        if (claimed.count !== 1) return { ok: false as const };

        if (invite.kind === 'ATLETA' && player) {
          await tx.playerCT.upsert({
            where: { playerId_ctId: { playerId: player.id, ctId: invite.ctId } },
            create: { playerId: player.id, ctId: invite.ctId, status: 'ACTIVE' },
            update: { status: 'ACTIVE', endedAt: null },
          });
        } else {
          const membershipKind = invite.kind === 'TREINADOR' ? 'TREINADOR' : 'GESTOR';
          await tx.membership.create({
            data: { userId: targetUserId, kind: membershipKind, ctId: invite.ctId ?? undefined, status: 'ACTIVE' },
          });
        }
        await tx.user.update({ where: { id: targetUserId }, data: { canOperate: true } });
        return { ok: true as const };
      });

      if (!result.ok) {
        return NextResponse.json({ error: 'INVALID_INVITE', message: 'Convite já utilizado' }, { status: 409 });
      }

      const message = invite.kind === 'ATLETA' ? 'Vínculo de atleta aceito com sucesso.' : 'Vínculo aceito com sucesso.';
      return NextResponse.json({ message }, { status: 200 });
    } catch (error) {
      logger.error('[INVITE ACCEPT POST]', error);
      return reportApiError(error);
    }
  });
}
