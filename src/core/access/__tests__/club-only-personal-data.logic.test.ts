import { isClubOnlyPersonalData, resolvePersonalDataReadOnlyReason } from '../club-only-personal-data.logic';

const adultBirth = new Date(1995, 0, 1);
const minorBirth = new Date(new Date().getFullYear() - 14, 0, 1);

describe('club-only-personal-data.logic', () => {
  it.each([
    ['treinador só de clube', { role: 'ANNOTATOR', memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }], coachAthleteLinks: [], createdPlayers: [] }, true],
    ['atleta adulto só de clube', { role: 'ANNOTATOR', memberships: [], athleteProfile: { birthDate: adultBirth, playerCts: [{ ctId: 'ct-1', status: 'ACTIVE' }] } }, true],
    ['treinador clube + particular', { role: 'ANNOTATOR', memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }, { kind: 'TREINADOR', ctId: null, status: 'ACTIVE' }] }, false],
    ['treinador clube com atleta fora do CT', { role: 'ANNOTATOR', memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }], coachAthleteLinks: [{ player: { playerCts: [] } }] }, false],
    ['treinador clube com createdPlayer do próprio CT', { role: 'ANNOTATOR', memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }], createdPlayers: [{ playerCts: [{ ctId: 'ct-1', status: 'ACTIVE' }] }] }, true],
    ['gestor de clube', { role: 'ANNOTATOR', memberships: [{ kind: 'GESTOR', ctId: 'ct-1', status: 'ACTIVE' }, { kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }] }, false],
    ['responsável com dependente', { role: 'ANNOTATOR', memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }], guardianLinks: [{ id: 'g-1' }] }, false],
    ['atleta avulso sem CT', { role: 'ANNOTATOR', memberships: [], athleteProfile: { birthDate: adultBirth, playerCts: [] } }, false],
    ['ADMIN/SUPORTE', { role: 'ADMIN', memberships: [{ kind: 'PLATAFORMA', preset: 'ADMIN', status: 'ACTIVE' }] }, false],
  ])('isClubOnlyPersonalData(%s) -> %s', (_label, row, expected) => {
    expect(isClubOnlyPersonalData(row)).toBe(expected);
  });

  it('prioriza MINOR sobre CLUB_ONLY para atleta menor de clube', () => {
    const row = {
      role: 'ANNOTATOR',
      memberships: [],
      athleteProfile: { birthDate: minorBirth, playerCts: [{ ctId: 'ct-1', status: 'ACTIVE' }] },
    };
    expect(resolvePersonalDataReadOnlyReason(row)).toBe('MINOR');
  });

  it('retorna CLUB_ONLY para adulto vinculado somente a clube', () => {
    const row = {
      role: 'ANNOTATOR',
      memberships: [{ kind: 'TREINADOR', ctId: 'ct-1', status: 'ACTIVE' }],
    };
    expect(resolvePersonalDataReadOnlyReason(row)).toBe('CLUB_ONLY');
  });
});
