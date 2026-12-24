import { resolvePlayerDisplayName } from '../minor-name-resolver';

describe('resolvePlayerDisplayName — atleta avulso', () => {
  const avulso = { id: 'p-avulso', name: 'Adversário Real', birthDate: null, identityStatus: 'PROVISIONAL' };

  it('anonimiza atleta avulso para espectadores mesmo quando diretamente envolvidos', () => {
    const display = resolvePlayerDisplayName({
      player: avulso,
      matchId: 'm-1',
      isDirectlyInvolved: true,
      isSpectator: true,
    });
    expect(display).toMatch(/^Atleta #/);
    expect(display).not.toBe('Adversário Real');
  });

  it('exibe nome real do atleta avulso para criador/anotador (não espectador)', () => {
    const display = resolvePlayerDisplayName({
      player: avulso,
      matchId: 'm-1',
      isDirectlyInvolved: true,
      isSpectator: false,
    });
    expect(display).toBe('Adversário Real');
  });
});
