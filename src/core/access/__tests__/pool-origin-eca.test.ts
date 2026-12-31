import { buildAdultPoolDefaults, toPoolPlayerView } from '../pool';

const NOW = new Date('2026-12-30T12:00:00Z');
const ADULT_DOB = new Date('1995-04-10T00:00:00Z');
const MINOR_DOB = new Date('2013-08-15T00:00:00Z');

describe('Core Access: origem no pool Outros e conformidade ECA', () => {
  it('resolve origem CLUB a partir de playerCts ativo', () => {
    const view = toPoolPlayerView(
      {
        id: 'p-club',
        name: 'Lucas Ferreira',
        birthDate: ADULT_DOB,
        playerCts: [{ ct: { name: 'Academia Alpha' } }],
        coachAthleteLinks: [{ coach: { name: 'Coach Ignorado' } }],
      },
      NOW,
    );

    expect(view.originType).toBe('CLUB');
    expect(view.originLabel).toBe('Clube · Academia Alpha');
    expect(view.club).toBe('Academia Alpha');
    expect(view.minor).toBe(false);
  });

  it('resolve origem COACH quando atleta adulto nao tem clube mas tem treinador particular', () => {
    const view = toPoolPlayerView(
      {
        id: 'p-coach',
        name: 'Ana Costa',
        birthDate: ADULT_DOB,
        playerCts: [],
        coachAthleteLinks: [{ coach: { name: 'Carlos Silva' } }],
      },
      NOW,
    );

    expect(view.originType).toBe('COACH');
    expect(view.originLabel).toBe('Treinador · Carlos Silva');
    expect(view.club).toBeNull();
  });

  it('resolve origem INDEPENDENT quando atleta adulto nao tem clube nem treinador', () => {
    const view = toPoolPlayerView(
      {
        id: 'p-ind',
        name: 'Bruno Lima',
        birthDate: ADULT_DOB,
        playerCts: [],
        coachAthleteLinks: [],
      },
      NOW,
    );

    expect(view.originType).toBe('INDEPENDENT');
    expect(view.originLabel).toBe('Independente');
    expect(view.club).toBeNull();
  });

  it('pseudonimiza menor com nickname sem expor nome civil nem clube', () => {
    const view = toPoolPlayerView(
      {
        id: 'p-minor-1',
        name: 'Joao Pedro Silva',
        birthDate: MINOR_DOB,
        nickname: 'joaozinho',
        athleteCode: 'ABC123',
        playerCts: [{ ct: { name: 'Clube Secreto' } }],
        poolVisible: true,
      },
      NOW,
    );

    expect(view.minor).toBe(true);
    expect(view.name).toBe('@joaozinho');
    expect(view.nickname).toBeNull();
    expect(view.athleteCode).toBe('ABC123');
    expect(view.club).toBeNull();
    expect(view.originType).toBe('MINOR_PROTECTED');
    expect(view.originLabel).toBe('Atleta menor (Pool)');
  });

  it('pseudonimiza menor sem nickname usando athleteCode ou sufixo do id', () => {
    const withCode = toPoolPlayerView(
      { id: 'cuid-123456', name: 'Menor Com Codigo', birthDate: MINOR_DOB, athleteCode: 'K9P2Q1' },
      NOW,
    );
    const withoutCode = toPoolPlayerView(
      { id: 'cuid-xyz789', name: 'Menor Sem Codigo', birthDate: MINOR_DOB },
      NOW,
    );

    expect(withCode.name).toBe('Atleta #K9P2Q1');
    expect(withoutCode.name).toBe('Atleta #XYZ789');
  });

  it('buildAdultPoolDefaults ativa poolVisible apenas para adultos (18+)', () => {
    expect(buildAdultPoolDefaults(ADULT_DOB, NOW)).toEqual({ poolVisible: true, poolVisibleSince: NOW });
    expect(buildAdultPoolDefaults(MINOR_DOB, NOW)).toEqual({});
    expect(buildAdultPoolDefaults(null, NOW)).toEqual({});
  });
});
