import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';

/** Bloqueia emissão de link de primeiro acesso para menor sem tutela e consentimento `DATA` ativos. */
export async function assertMinorHasGuardianConsent(
  player: { id: string; birthDate: Date | null },
): Promise<NextResponse | null> {
  if (!isMinor(player.birthDate, new Date())) return null;
  const [guardianLink, dataConsent] = await Promise.all([
    prisma.guardianLink.findFirst({ where: { playerId: player.id, status: 'ACTIVE', revokedAt: null }, select: { id: true } }),
    prisma.consentRecord.findFirst({ where: { playerId: player.id, purpose: 'DATA', revokedAt: null }, select: { id: true } }),
  ]);
  if (!guardianLink || !dataConsent) {
    return NextResponse.json(
      { error: 'GUARDIAN_CONSENT_REQUIRED', message: 'Atleta menor exige responsável legal e consentimento DATA ativos.' },
      { status: 403 },
    );
  }
  return null;
}
