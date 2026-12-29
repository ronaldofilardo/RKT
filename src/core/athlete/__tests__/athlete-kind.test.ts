import {
  classifyAthleteKind,
  formatAthleteKindLabel,
  isAvulsoAthlete,
  isIndependentAthlete,
} from '../athlete-kind';

describe('athlete-kind (R-01 distinção Atleta Independente × Atleta Avulso)', () => {
  it('classifica adversário PROVISIONAL sem conta e sem nascimento como ATLETA_AVULSO', () => {
    const avulso = { userId: null, identityStatus: 'PROVISIONAL', birthDate: null };
    expect(isAvulsoAthlete(avulso)).toBe(true);
    expect(isIndependentAthlete(avulso)).toBe(false);
    expect(classifyAthleteKind(avulso)).toBe('ATLETA_AVULSO');
    expect(formatAthleteKindLabel('ATLETA_AVULSO')).toBe('Atleta avulso');
  });

  it('classifica usuário com conta e sem academia como ATLETA_INDEPENDENTE', () => {
    const ind = { userId: 'u-1', identityStatus: 'CONFIRMED', birthDate: '1995-03-10', playerCts: [] };
    expect(isAvulsoAthlete(ind)).toBe(false);
    expect(isIndependentAthlete(ind)).toBe(true);
    expect(classifyAthleteKind(ind)).toBe('ATLETA_INDEPENDENTE');
    expect(formatAthleteKindLabel('ATLETA_INDEPENDENTE')).toBe('Atleta independente');
  });

  it('classifica atleta com PlayerCT ativo como ATLETA_CLUBE', () => {
    const club = { userId: 'u-2', identityStatus: 'CONFIRMED', playerCts: [{ status: 'ACTIVE' }] };
    expect(isIndependentAthlete(club)).toBe(false);
    expect(classifyAthleteKind(club)).toBe('ATLETA_CLUBE');
    expect(formatAthleteKindLabel('ATLETA_CLUBE')).toBe('Vinculado');
  });
});
