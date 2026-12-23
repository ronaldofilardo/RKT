import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth-credentials.logic';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { extractClientIp, hashIp } from '@/lib/hash-ip';
import { recordTermsAcceptance } from '@/services/terms-acceptance.service';

export async function POST(request: NextRequest) {
  try {
    const auth = await getUserFromRequest(request);
    if (!auth?.id) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const coachMembership = await prisma.membership.findFirst({
      where: { userId: auth.id, kind: 'TREINADOR', status: 'ACTIVE' },
      select: { id: true },
    });
    if (!coachMembership && auth.role !== 'ADMIN') {
      return NextResponse.json({ error: 'FORBIDDEN_COACH_REQUIRED' }, { status: 403 });
    }

    const userAgent = request.headers.get('user-agent') ?? 'unknown';
    const ipHash = hashIp(extractClientIp(request));
    await recordTermsAcceptance({
      userId: auth.id,
      kind: 'TREINADOR_ECA',
      origin: 'COACH_ECA',
      ipHash,
      userAgent,
      auditAction: 'COACH_ECA_TERMS_ACCEPTED',
    });

    return NextResponse.json({ success: true, acceptedAt: new Date().toISOString() });
  } catch (err) {
    logger.error('[COACH ECA TERMS] Falha ao registrar aceite:', err);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
