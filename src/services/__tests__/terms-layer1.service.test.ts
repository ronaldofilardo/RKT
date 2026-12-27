const mockFindFirst = jest.fn();
const mockRecord = jest.fn().mockResolvedValue(undefined);

jest.mock('@/lib/prisma', () => ({
  prisma: { termsAcceptance: { findFirst: (...args: unknown[]) => mockFindFirst(...args) } },
}));
jest.mock('../terms-acceptance.service', () => ({
  recordTermsAcceptance: (...args: unknown[]) => mockRecord(...args),
}));

import { hasAcceptedLayer1Terms, recordLayer1TermsAcceptance } from '../terms-layer1.service';

describe('terms-layer1.service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna true quando TERMOS e PRIVACIDADE estão aceitos', async () => {
    mockFindFirst.mockResolvedValueOnce({ id: 't1' }).mockResolvedValueOnce({ id: 'p1' });
    expect(await hasAcceptedLayer1Terms('u1')).toBe(true);
  });

  it('retorna false quando falta PRIVACIDADE', async () => {
    mockFindFirst.mockResolvedValueOnce({ id: 't1' }).mockResolvedValueOnce(null);
    expect(await hasAcceptedLayer1Terms('u1')).toBe(false);
  });

  it('registra TERMOS e PRIVACIDADE juntos via recordTermsAcceptance', async () => {
    await recordLayer1TermsAcceptance({ userId: 'u1', origin: 'INVITE' });
    expect(mockRecord).toHaveBeenNthCalledWith(1, expect.objectContaining({ userId: 'u1', kind: 'TERMOS', origin: 'INVITE' }), undefined);
    expect(mockRecord).toHaveBeenNthCalledWith(2, expect.objectContaining({ userId: 'u1', kind: 'PRIVACIDADE', origin: 'INVITE' }), undefined);
  });
});
