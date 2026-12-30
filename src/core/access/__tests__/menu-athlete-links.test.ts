import { atletaItems } from '../menu-items';

describe('atletaItems — visibilidade de Vincular a clube', () => {
  it('exibe Vincular a clube para atleta adulto sem vínculo de clube ou treinador', () => {
    const items = atletaItems({ playerId: 'p-1', ctIds: [], hasCoachLink: false, isMinor: false });
    expect(items.some((i) => i.key === 'atleta-clubes')).toBe(true);
  });

  it('oculta Vincular a clube para atleta vinculado a clube', () => {
    const items = atletaItems({ playerId: 'p-1', ctIds: ['ct-1'], hasCoachLink: false, isMinor: false });
    expect(items.some((i) => i.key === 'atleta-clubes')).toBe(false);
  });

  it('oculta Vincular a clube para atleta vinculado a treinador particular', () => {
    const items = atletaItems({ playerId: 'p-1', ctIds: [], hasCoachLink: true, isMinor: false });
    expect(items.some((i) => i.key === 'atleta-clubes')).toBe(false);
  });

  it('oculta Vincular a clube para atleta menor de idade', () => {
    const items = atletaItems({ playerId: 'p-1', ctIds: [], hasCoachLink: false, isMinor: true });
    expect(items.some((i) => i.key === 'atleta-clubes')).toBe(false);
  });
});
