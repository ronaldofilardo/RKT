import { resolveAthleteClubOrAcademyName, resolveAthleteOrigin } from '../athlete-origin';

describe('athlete-origin', () => {
  it('prioriza Meu clube quando isOwnClub=true', () => {
    expect(resolveAthleteOrigin({ club: 'Outro Clube' }, true)).toEqual({
      kind: 'OWN_CLUB',
      label: 'Meu clube',
    });
  });

  it('identifica Atleta avulso quando sem conta e provisório', () => {
    expect(
      resolveAthleteOrigin({ userId: null, identityStatus: 'PROVISIONAL', birthDate: null }, false),
    ).toEqual({ kind: 'AVULSO', label: 'Atleta avulso' });
  });

  it('prioriza academia/CT ativo no sistema sobre club texto livre', () => {
    const player = {
      userId: 'u-1',
      identityStatus: 'CONFIRMED',
      club: 'Clube Antigo',
      playerCts: [{ status: 'ACTIVE', ct: { name: 'Academia Central' } }],
    };
    expect(resolveAthleteClubOrAcademyName(player)).toBe('Academia Central');
    expect(resolveAthleteOrigin(player, false)).toEqual({
      kind: 'ACADEMY',
      label: 'Academia Central',
    });
  });

  it('usa clubRef.name ou club quando não há PlayerCT ativo', () => {
    expect(
      resolveAthleteOrigin({ userId: 'u-2', clubRef: { name: 'Pinheiros' }, playerCts: [] }, false),
    ).toEqual({ kind: 'CLUB', label: 'Pinheiros' });
    expect(resolveAthleteOrigin({ userId: 'u-3', club: 'Paulistano' }, false)).toEqual({
      kind: 'CLUB',
      label: 'Paulistano',
    });
  });

  it('retorna Treinador quando há CoachAthleteLink e Independente quando sem vínculo', () => {
    expect(
      resolveAthleteOrigin({ userId: 'u-4', coachAthleteLinks: [{ coach: { name: 'Roberto' } }] }, false),
    ).toEqual({ kind: 'COACH', label: 'Treinador: Roberto' });
    expect(resolveAthleteOrigin({ userId: 'u-5', club: null }, false)).toEqual({
      kind: 'INDEPENDENT',
      label: 'Independente',
    });
  });
});
