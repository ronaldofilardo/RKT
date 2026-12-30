import { isNonCtContextId, resolveMatchCtId } from '../match-ct-id.logic';

describe('match-ct-id.logic', () => {
  it.each([
    'PARTICULAR',
    'RESPONSAVEL',
    'ATLETA_PESSOAL',
    'PLATAFORMA',
    'ANOTADOR',
  ])('retorna null e marca %s como contexto não-CT', (sentinel) => {
    expect(isNonCtContextId(sentinel)).toBe(true);
    expect(resolveMatchCtId({ contextId: sentinel }, 'ct-fallback')).toBeNull();
  });

  it('retorna null quando activeArea é pessoal mesmo com fallback ctId', () => {
    expect(resolveMatchCtId({ contextId: null, activeArea: 'RESPONSAVEL' }, 'ct-fallback')).toBeNull();
  });

  it('normaliza ctId real com prefixo ct_ e sufixo ::ROLE', () => {
    expect(isNonCtContextId('ct-123')).toBe(false);
    expect(resolveMatchCtId({ contextId: 'ct_abc123', activeArea: 'GESTOR' })).toBe('abc123');
    expect(resolveMatchCtId({ contextId: 'abc123::GESTOR', activeArea: 'GESTOR' })).toBe('abc123');
    expect(resolveMatchCtId({ contextId: 'abc123', activeArea: 'GESTOR' })).toBe('abc123');
  });

  it('ignora fallback quando fallback é sentinela não-CT', () => {
    expect(resolveMatchCtId({ contextId: null }, 'RESPONSAVEL')).toBeNull();
    expect(resolveMatchCtId({ contextId: null }, 'ct-valid')).toBe('ct-valid');
  });
});
