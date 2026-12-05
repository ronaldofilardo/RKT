import {
  CT_ACCESS_CACHE_TTL_MS,
  getCachedCtAccess,
  invalidateCtAccessCache,
  setCachedCtAccess,
} from '../ct-billing-cache.logic';

describe('ct-billing-cache.logic', () => {
  beforeEach(() => {
    invalidateCtAccessCache();
  });

  it('retorna valor em cache dentro do TTL e expira após TTL', () => {
    const t0 = 1_000_000;
    setCachedCtAccess('ct-1', 'FULL', t0);

    expect(getCachedCtAccess('ct-1', t0 + 10_000)).toBe('FULL');
    expect(getCachedCtAccess('ct-1', t0 + CT_ACCESS_CACHE_TTL_MS)).toBeNull();
  });

  it('invalida um CT específico sem apagar os demais', () => {
    const t0 = 1_000_000;
    setCachedCtAccess('ct-1', 'FULL', t0);
    setCachedCtAccess('ct-2', 'READ_ONLY', t0);

    invalidateCtAccessCache('ct-1');

    expect(getCachedCtAccess('ct-1', t0 + 1_000)).toBeNull();
    expect(getCachedCtAccess('ct-2', t0 + 1_000)).toBe('READ_ONLY');
  });

  it('invalida todos os CTs quando chamado sem argumento', () => {
    const t0 = 1_000_000;
    setCachedCtAccess('ct-1', 'FULL', t0);
    setCachedCtAccess('ct-2', 'EXEMPT', t0);

    invalidateCtAccessCache();

    expect(getCachedCtAccess('ct-1', t0 + 1_000)).toBeNull();
    expect(getCachedCtAccess('ct-2', t0 + 1_000)).toBeNull();
  });
});
