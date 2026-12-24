import { calculateBillingState, resolveBillingTarget } from '../quota-engine.logic';
import { canWatchMatch } from '@/core/access/visibility';
import { getShortcuts } from '@/app/dashboard/components/dashboard-shortcuts.logic';
import type { Actor, MatchAccess } from '@/core/access/types';

describe('Responsável conta básica — billing, ao vivo e atalhos', () => {
  it('resolveBillingTarget sempre retorna RESPONSAVEL mesmo com canOperate=false', () => {
    expect(resolveBillingTarget({ activeArea: 'RESPONSAVEL', canOperate: false })).toBe('RESPONSAVEL');
    expect(resolveBillingTarget({ activeArea: 'RESPONSAVEL', canOperate: true })).toBe('RESPONSAVEL');
  });

  it('trata RESPONSAVEL com canOperate=false como EXEMPT sem criação de partidas', () => {
    const basic = calculateBillingState({
      activeArea: 'RESPONSAVEL', canOperate: false, matchesCount: 0, accountCreatedAt: new Date(),
    });
    expect(basic.status).toBe('EXEMPT');
    expect(basic.target).toBe('RESPONSAVEL');
    expect(basic.canCreateMatch).toBe(false);
    expect(basic.canAddAthletes).toBe(false);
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
