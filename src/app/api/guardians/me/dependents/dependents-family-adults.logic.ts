import { prisma } from '@/lib/prisma';
import { mapDependentProfileFields } from './dependents-profile.logic';
import type { AcceptedLinkSummary, DependentSummary } from './dependents-read.logic';

export async function listFamilyAdultBeneficiaries(guardianUserId: string): Promise<DependentSummary[]> {
  if (typeof prisma.player?.findMany !== 'function') return [];
  const adults = await prisma.player.findMany({
    where: { createdByUserId: guardianUserId, guardianGate: 'FAMILY_ADULT' as any },
    select: {
      id: true, name: true, nickname: true, birthDate: true,
      cpf: true, cpfLast2: true, userId: true, email: true, gender: true, dominance: true, backhand: true,
      user: { select: { cpf: true, email: true, mustChangePassword: true } },
      playerCts: { where: { status: 'ACTIVE' }, include: { ct: { select: { id: true, name: true } } } },
      coachAthleteLinks: { where: { status: 'ACTIVE' }, include: { coach: { select: { id: true, name: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return adults.map((p) => {
    const trainingCenterNames = p.playerCts.map((c) => c.ct.name).filter(Boolean);
    const acceptedLinks: AcceptedLinkSummary[] = [
      ...p.playerCts.map((c) => ({ id: c.id, kind: 'CT' as const, name: c.ct.name, since: c.since.toISOString() })),
      ...(p.coachAthleteLinks ?? []).map((c) => ({ id: c.id, kind: 'COACH' as const, name: c.coach.name, since: (c.respondedAt ?? c.requestedAt).toISOString() })),
    ];
    return {
      playerId: p.id,
      name: p.name,
      nickname: p.nickname ?? null,
      relation: 'Beneficiário Família (18+)',
      birthDate: p.birthDate ? p.birthDate.toISOString() : null,
      daysUntilMajority: null,
      trainingCenterName: trainingCenterNames.join(' · ') || 'Sem Academia vinculada',
      trainingCenterId: p.playerCts[0]?.ct?.id ?? null,
      consents: { DATA: true, BROADCAST: false, STATS: false },
      acceptedLinks,
      isAdultBeneficiary: true,
      ...mapDependentProfileFields(p),
    };
  });
}
