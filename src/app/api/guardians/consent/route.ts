import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { isMinor } from '@/core/access/age';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { GUARDIAN_TERMS_VERSION } from '@/core/access/terms-constants';
import { persistGuardianConsent } from './consent-post.logic';

const BodySchema = z.object({
  playerId: z.string().min(1),
  purpose: z.enum(['DATA', 'BROADCAST', 'POOL_VISIBILITY', 'STATS']),
  action: z.enum(['grant', 'revoke']),
  termsVersion: z.string().min(1).default(GUARDIAN_TERMS_VERSION),
});

export async function POST(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const body = await request.json();
      const parsed = BodySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }

      const { playerId, purpose, action, termsVersion } = parsed.data;

      // D3: DATA é autorização mínima e não pode ser revogada sem encerrar a conta.
      if (purpose === 'DATA' && action === 'revoke') {
        return NextResponse.json(
          { error: 'DATA_REVOCATION_NOT_ALLOWED', message: 'O consentimento DATA é obrigatório e não pode ser revogado. Para revogar dados, encerre a conta.' },
          { status: 400 },
        );
      }

      // O responsável deve ter vínculo ativo confirmado com o atleta
      const link = await withMinorTenantTx(
        { userId: user.id, activeArea: 'RESPONSAVEL' },
        (tx) =>
          tx.guardianLink.findFirst({
            where: { guardianUserId: user.id, playerId, status: 'ACTIVE', confirmedAt: { not: null }, revokedAt: null },
            include: { player: { select: { birthDate: true, userId: true } } },
          }),
      );
      if (!link) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Vínculo de tutela não confirmado ou inexistente' }, { status: 403 });
      }

      // O atleta deve ser menor (tutela só se aplica a menores)
      if (!isMinor(link.player.birthDate ?? null, new Date())) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Consentimento de tutela só aplica a menores de 18 anos' }, { status: 403 });
      }

      // O próprio atleta não pode consentir por si mesmo
      if (link.player.userId === user.id) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'O atleta não pode autorizar seu próprio responsável' }, { status: 403 });
      }

      const ipHash = hashIp(extractClientIp(request));
      const userAgent = request.headers.get('user-agent') ?? null;

      await persistGuardianConsent({
        guardianUserId: user.id,
        playerId,
        purpose,
        action,
        termsVersion: termsVersion ?? '2.0',
        ipHash,
        userAgent,
      });

      return NextResponse.json({ ok: true, playerId, purpose, action }, { status: 200 });
    } catch (error) {
      logger.error('[GUARDIAN CONSENT POST]', error);
      return reportApiError(error);
    }
  });
}
