import { calculateBillingState, resolveBillingTarget } from '../quota-engine.logic';
import { canWatchMatch } from '@/core/access/visibility';
import { getShortcuts } from '@/app/dashboard/components/dashboard-shortcuts.logic';
import type { Actor, MatchAccess } from '@/core/access/types';

describe('Responsável conta básica — billing, ao vivo e atalhos', () => {
  it('resolveBillingTarget sempre retorna RESPONSAVEL mesmo com canOperate=false', () => {
    expect(resolveBillingTarget({ activeArea: 'RESPONSAVEL', canOperate: false })).toBe('RESPONSAVEL');
    expect(resolveBillingTarget({ activeArea: 'RESPONSAVEL', canOperate: true })).toBe('RESPONSAVEL');
  });

  it('concede degustação de 3 partidas e bloqueia ao esgotar sem plano pago', () => {
    const trial = calculateBillingState({
      activeArea: 'RESPONSAVEL', canOperate: false, matchesCount: 0, accountCreatedAt: new Date(),
    });
    expect(trial.status).toBe('FREE_TRIAL');
    expect(trial.target).toBe('RESPONSAVEL');
    expect(trial.canCreateMatch).toBe(true);
    expect(trial.matchesLimit).toBe(3);

    const expired = calculateBillingState({
      activeArea: 'RESPONSAVEL', canOperate: false, matchesCount: 3, accountCreatedAt: new Date(),
    });
    expect(expired.status).toBe('EXPIRED');
    expect(expired.canCreateMatch).toBe(false);
  });

  it('canWatchMatch exige allowGuardianLive=true para responsável assistir ao vivo', () => {
    const actor: Actor = {
      userId: 'u-guard', isActive: true, memberships: [], canOperate: false,
      guardianOfPlayerIds: ['p-minor'], activeContextId: null, athletePlayerId: null,
    };
    const match: MatchAccess = {
      createdByUserId: 'u-coach', ctId: null, isTemplate: false,
      isOfficialClubAnnotation: false, annotatorUserIds: [],
      participantPlayerIds: ['p-minor'], participantCtIds: [],
    };
    expect(canWatchMatch(actor, match, false, false)).toBe(false);
    expect(canWatchMatch(actor, match, false, true)).toBe(true);
  });

  it('getShortcuts para RESPONSAVEL não mostra atalho Anotar Partida', () => {
    const shortcuts = getShortcuts('RESPONSAVEL');
    expect(shortcuts.some((s) => s.href === '/match/new')).toBe(false);
    expect(shortcuts.some((s) => s.href === '/responsavel')).toBe(true);
  });
});
