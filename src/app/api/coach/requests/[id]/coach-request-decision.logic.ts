import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { isMinor } from '@/core/access/age';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';

export async function guardCoachRequestAcceptance(params: {
  coachUserId: string;
  playerId: string;
  birthDate: Date | null;
  now: Date;
}): Promise<NextResponse | null> {
  const { coachUserId, playerId, birthDate, now } = params;
  const dbUser = await prisma.user.findUnique({
    where: { id: coachUserId },
    select: { createdAt: true, role: true, billingExempt: true, canOperate: true },
  });
  if (dbUser) {
    const billing = await resolveUserBillingState({
      userId: coachUserId,
      role: dbUser.role,
      createdAt: dbUser.createdAt,
      userBillingExempt: dbUser.billingExempt,
      canOperate: dbUser.canOperate,
      activeContextId: 'PARTICULAR',
      activeArea: 'TREINADOR_AVULSO',
      memberships: [],
    });
    if (!billing.canAddAthletes) {
      return NextResponse.json({ error: 'READ_ONLY_MODE', message: billing.message }, { status: 403 });
    }
  }
  if (isMinor(birthDate, now)) {
    const dataConsent = await withMinorTenantTx(
      { userId: coachUserId, activeArea: 'TREINADOR_AVULSO' },
      (tx) => tx.consentRecord.findFirst({
        where: { playerId, purpose: 'DATA', revokedAt: null },
        select: { id: true },
      }),
    );
    if (!dataConsent) {
      return NextResponse.json(
        { error: 'DATA_CONSENT_REQUIRED', message: 'Consentimento DATA do responsável é obrigatório antes do aceite.' },
        { status: 403 },
      );
    }
  }
  return null;
}
