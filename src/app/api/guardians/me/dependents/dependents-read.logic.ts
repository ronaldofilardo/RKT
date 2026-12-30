import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { evaluateMinorLifecycle } from '@/domain/guardian-emancipation-rules';
import { mapDependentProfileFields } from './dependents-profile.logic';
import { listFamilyAdultBeneficiaries } from './dependents-family-adults.logic';

export interface DependentConsentStatus {
  DATA: boolean;
  BROADCAST: boolean;
  STATS: boolean;
}

export interface AcceptedLinkSummary {
  id: string;
  kind: 'CT' | 'COACH';
  name: string;
  since: string;
}

export interface DependentSummary {
  playerId: string;
  name: string;
  nickname: string | null;
  relation: string;
  birthDate: string | null;
  daysUntilMajority: number | null;
  trainingCenterName: string;
  trainingCenterId: string | null;
  consents: DependentConsentStatus;
  acceptedLinks?: AcceptedLinkSummary[];
  cpf?: string | null;
  cpfLast2?: string | null;
  hasAccount?: boolean;
  mustChangePassword?: boolean;
  isAdultBeneficiary?: boolean;
  email?: string | null;
  gender?: string | null;
  dominance?: string | null;
  backhand?: string | null;
}

export async function getGuardianDependents(userId: string): Promise<DependentSummary[]> {
  const [minors, adults] = await Promise.all([
    withMinorTenantTx({ userId, activeArea: 'RESPONSAVEL' }, async (tx) => {
      const links = await tx.guardianLink.findMany({
        where: { guardianUserId: userId, status: 'ACTIVE', revokedAt: null },
        include: {
          player: {
            select: {
              id: true, name: true, nickname: true, birthDate: true,
              cpf: true, cpfLast2: true, userId: true, email: true, gender: true, dominance: true, backhand: true,
              user: { select: { cpf: true, email: true, mustChangePassword: true } },
              playerCts: { where: { status: 'ACTIVE' }, include: { ct: { select: { id: true, name: true } } } },
              coachAthleteLinks: { where: { status: 'ACTIVE' }, include: { coach: { select: { id: true, name: true } } } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      if (links.length === 0) return [];
      const activeConsents = await tx.consentRecord.findMany({
        where: { guardianUserId: userId, playerId: { in: links.map((l) => l.playerId) }, revokedAt: null },
        select: { playerId: true, purpose: true },
      });
      const consentsByPlayer = new Map<string, Set<string>>();
      for (const c of activeConsents) {
        const set = consentsByPlayer.get(c.playerId) ?? new Set<string>();
        set.add(c.purpose);
        consentsByPlayer.set(c.playerId, set);
      }
      return links.map((l) => {
        const playerConsents = consentsByPlayer.get(l.playerId) ?? new Set<string>();
        const trainingCenterNames = l.player.playerCts.map((p) => p.ct.name).filter(Boolean);
        const ct = l.player.playerCts[0]?.ct;
        const lifecycle = evaluateMinorLifecycle(l.player.birthDate);
        const acceptedLinks: AcceptedLinkSummary[] = [
          ...l.player.playerCts.map((p) => ({ id: p.id, kind: 'CT' as const, name: p.ct.name, since: p.since.toISOString() })),
          ...(l.player.coachAthleteLinks ?? []).map((c) => ({ id: c.id, kind: 'COACH' as const, name: c.coach.name, since: (c.respondedAt ?? c.requestedAt).toISOString() })),
        ];
        return {
          playerId: l.playerId, name: l.player.name, nickname: l.player.nickname ?? null, relation: l.relation || 'Responsável',
          birthDate: l.player.birthDate ? l.player.birthDate.toISOString() : null,
          daysUntilMajority: lifecycle.status === 'NOTICE_30D' ? lifecycle.daysUntilMajority : null,
          trainingCenterName: trainingCenterNames.join(' · ') || 'Sem Academia vinculada', trainingCenterId: ct?.id || null,
          consents: { DATA: playerConsents.has('DATA'), BROADCAST: playerConsents.has('BROADCAST'), STATS: playerConsents.has('STATS') },
          acceptedLinks,
          isAdultBeneficiary: false,
          ...mapDependentProfileFields(l.player),
        };
      });
    }),
    listFamilyAdultBeneficiaries(userId),
  ]);
  return [...minors, ...adults];
}
