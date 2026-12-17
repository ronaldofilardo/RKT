import { atletaItems } from '@/core/access/menu-items';
import { getShortcuts } from '../dashboard-shortcuts.logic';
import { getDashboardEmptyState } from '../dashboard-empty-state.logic';
import { buildFirstSteps } from '@/components/onboarding/first-steps.logic';

describe('Restrição de criação de partida para atleta de clube (UI/Access)', () => {
  it('atletaItems omite Nova Partida quando ctIds não está vazio e inclui quando avulso', () => {
    const clubMenu = atletaItems({ playerId: 'p1', ctIds: ['ct1'], isMinor: false });
    const soloMenu = atletaItems({ playerId: 'p2', ctIds: [], isMinor: false });

    expect(clubMenu.map((i) => i.key)).not.toContain('atleta-nova-partida');
    expect(soloMenu.map((i) => i.key)).toContain('atleta-nova-partida');
  });

  it('getShortcuts omite card nova quando ATLETA pertence a clube', () => {
    const club = getShortcuts('ATLETA', { isClubAthlete: true });
    const solo = getShortcuts('ATLETA', { isClubAthlete: false });

    expect(club.map((s) => s.key)).not.toContain('nova');
    expect(solo.map((s) => s.key)).toContain('nova');
  });

  it('getDashboardEmptyState direciona atleta de clube para Partidas Públicas em vez de /match/new', () => {
    const club = getDashboardEmptyState('ATLETA', { isClubAthlete: true });
    const solo = getDashboardEmptyState('ATLETA', { isClubAthlete: false });

    expect(club?.primaryCta.href).toBe('/partidas-publicas');
    expect(solo?.primaryCta.href).toBe('/match/new');
  });

  it('buildFirstSteps omite passo match para atleta de clube', () => {
    const clubSteps = buildFirstSteps('ATHLETE', { matchesCount: 0, isClubAthlete: true });
    const soloSteps = buildFirstSteps('ATHLETE', { matchesCount: 0, isClubAthlete: false });

    expect(clubSteps.map((s) => s.id)).not.toContain('match');
    expect(soloSteps.map((s) => s.id)).toContain('match');
  });
});
