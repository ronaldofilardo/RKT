const mockExecuteTenantTransaction = jest.fn(
  async (_ctx: unknown, fn: (tx: unknown) => Promise<unknown>) => fn({ ok: true }),
);

jest.mock('../execute-tenant-transaction', () => ({
  executeTenantTransaction: (...args: unknown[]) => mockExecuteTenantTransaction(...args),
}));

import { buildTenantContextFromActor } from '../actor-tenant-context';
import { withMinorTenantTx } from '../minor-tenant-dal';

describe('actor-tenant-context & minor-tenant-dal', () => {
  beforeEach(() => jest.clearAllMocks());

  it('mapeia ator de plataforma como isPlatform=true', () => {
    const ctx = buildTenantContextFromActor({
      userId: 'u-sup',
      memberships: [{ kind: 'PLATAFORMA', preset: 'SUPORTE', status: 'ACTIVE' }],
      activeContextId: null,
      activeArea: 'SUPORTE',
    });
    expect(ctx).toEqual({ userId: 'u-sup', ctId: null, activeArea: 'SUPORTE', isPlatform: true });
  });

  it('mapeia gestor de CT ignorando PARTICULAR', () => {
    const ctx = buildTenantContextFromActor({
      userId: 'u-gestor',
      memberships: [{ kind: 'GESTOR', status: 'ACTIVE', ctId: 'ct-1' }],
      activeContextId: 'ct-1',
      activeArea: 'GESTOR',
    });
    expect(ctx).toEqual({ userId: 'u-gestor', ctId: 'ct-1', activeArea: 'GESTOR', isPlatform: false });

    const particular = buildTenantContextFromActor({
      userId: 'u-coach',
      memberships: [],
      activeContextId: 'PARTICULAR',
      activeArea: 'TREINADOR_AVULSO',
    });
    expect(particular.ctId).toBeNull();
  });

  it('delega withMinorTenantTx para executeTenantTransaction com o contexto', async () => {
    const res = await withMinorTenantTx({ userId: 'u-1', ctId: 'ct-9' }, async () => 'done');
    expect(res).toBe('done');
    expect(mockExecuteTenantTransaction).toHaveBeenCalledWith(
      { userId: 'u-1', ctId: 'ct-9' },
      expect.any(Function),
      undefined,
    );
  });
});
