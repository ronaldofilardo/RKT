import { buildMenu } from '../menu';
import type { MenuContext } from '../menu-types';

function makeCtx(overrides: Partial<MenuContext>): MenuContext {
  return {
    isActive: true,
    mustChangePassword: false,
    canOperate: true,
    isAdmin: false,
    isSuporte: false,
    isGuardian: false,
    athlete: null,
    coach: null,
    gestor: null,
    ...overrides,
  };
}

describe('buildMenu — Financeiro por perfil e bloqueio de menores', () => {
  it('exibe Financeiro (/financeiro) para Atleta adulto', () => {
    const sections = buildMenu(makeCtx({
      activeArea: 'ATLETA',
      athlete: { playerId: 'p1', ctIds: [], isMinor: false },
    }));
    const item = sections[0]?.items.find((i) => i.key === 'financeiro');
    expect(item?.href).toBe('/financeiro');
    expect(item?.disabled).toBeFalsy();
  });

  it('oculta Financeiro para Atleta menor de idade tutelado', () => {
    const sections = buildMenu(makeCtx({
      activeArea: 'ATLETA',
      athlete: { playerId: 'p1', ctIds: [], isMinor: true },
    }));
    const item = sections[0]?.items.find((i) => i.key === 'financeiro');
    expect(item).toBeUndefined();
  });

  it('exibe Financeiro habilitado para Treinador particular e de clube', () => {
    const particular = buildMenu(makeCtx({ activeArea: 'TREINADOR_AVULSO', coach: { ctIds: [] } }));
    const clube = buildMenu(makeCtx({ activeArea: 'TREINADOR_CLUBE', coach: { ctIds: ['ct-1'] } }));
    expect(particular[0]?.items.find((i) => i.key === 'financeiro')?.href).toBe('/financeiro');
    expect(clube[0]?.items.find((i) => i.key === 'financeiro')?.href).toBe('/financeiro');
  });

  it('exibe Financeiro habilitado para Anotador', () => {
    const sections = buildMenu(makeCtx({ activeArea: 'ANOTADOR', canOperate: true }));
    expect(sections[0]?.items.find((i) => i.key === 'financeiro')?.href).toBe('/financeiro');
  });
});
