const mockExecuteRaw = jest.fn().mockResolvedValue(1);
const mockTx = { $executeRaw: mockExecuteRaw };

jest.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(async (cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
  },
}));

import { executeTenantTransaction } from '../execute-tenant-transaction';

describe('executeTenantTransaction (RLS Fase 2)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('injeta variáveis locais de sessão via set_config(..., true) dentro de $transaction', async () => {
    const result = await executeTenantTransaction(
      { userId: 'u-1', ctId: 'ct-1', activeArea: 'GESTOR', isPlatform: false },
      async () => 'ok',
    );

    expect(result).toBe('ok');
    expect(mockExecuteRaw).toHaveBeenCalledTimes(4);
    const values = mockExecuteRaw.mock.calls.map((call) => call[1]);
    expect(values).toEqual(['u-1', 'ct-1', 'GESTOR', 'false']);
  });

  it('normaliza ctId e activeArea ausentes como string vazia', async () => {
    await executeTenantTransaction({ userId: 'u-admin', isPlatform: true }, async () => null);
    const values = mockExecuteRaw.mock.calls.map((call) => call[1]);
    expect(values).toEqual(['u-admin', '', '', 'true']);
  });
});
