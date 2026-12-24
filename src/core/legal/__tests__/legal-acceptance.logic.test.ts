import { prisma } from '@/lib/prisma';
import { hashIp } from '@/lib/hash-ip';
import { hashIpAddress, resolveA1LegalRep } from '../legal-acceptance.logic';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    membership: { findFirst: jest.fn() },
    trainingCenter: { findUnique: jest.fn() },
  },
}));

jest.mock('@/lib/hash-ip', () => ({
  hashIp: jest.fn(),
}));

const mockHashIp = hashIp as jest.MockedFunction<typeof hashIp>;
const mockFindMembership = prisma.membership.findFirst as jest.Mock;
const mockFindCt = prisma.trainingCenter.findUnique as jest.Mock;

describe('legal-acceptance.logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('hashIpAddress delega para hashIp preservando hash e null', () => {
    mockHashIp.mockReturnValueOnce('v2:abc').mockReturnValueOnce(null);

    expect(hashIpAddress('127.0.0.1')).toBe('v2:abc');
    expect(hashIpAddress(null)).toBeNull();
    expect(mockHashIp).toHaveBeenNthCalledWith(1, '127.0.0.1');
    expect(mockHashIp).toHaveBeenNthCalledWith(2, null);
  });

  it('resolveA1LegalRep retorna 400 quando ctId não é informado', async () => {
    const result = await resolveA1LegalRep('user-1', undefined);

    expect(result).toEqual({ ok: false, status: 400, error: 'CT_ID_REQUIRED' });
    expect(mockFindMembership).not.toHaveBeenCalled();
  });

  it('resolveA1LegalRep retorna 403 quando usuário não é GESTOR ativo do CT', async () => {
    mockFindMembership.mockResolvedValue(null);

    const result = await resolveA1LegalRep('user-1', 'ct-1');

    expect(result).toEqual({ ok: false, status: 403, error: 'FORBIDDEN_GESTOR_REQUIRED' });
    expect(mockFindCt).not.toHaveBeenCalled();
  });

  it('resolveA1LegalRep retorna 404 quando CT não existe', async () => {
    mockFindMembership.mockResolvedValue({ id: 'mem-1' });
    mockFindCt.mockResolvedValue(null);

    const result = await resolveA1LegalRep('user-1', 'ct-missing');

    expect(result).toEqual({ ok: false, status: 404, error: 'CT_NOT_FOUND' });
  });

  it('resolveA1LegalRep retorna snapshot do representante legal quando encontrado', async () => {
    mockFindMembership.mockResolvedValue({ id: 'mem-1' });
    mockFindCt.mockResolvedValue({ legalRepName: 'Maria Silva', legalRepCpf: '12345678900' });

    const result = await resolveA1LegalRep('user-1', 'ct-1');

    expect(result).toEqual({ ok: true, legalRepName: 'Maria Silva', legalRepCpf: '12345678900' });
  });

  it('resolveA1LegalRep normaliza campos ausentes para null', async () => {
    mockFindMembership.mockResolvedValue({ id: 'mem-1' });
    mockFindCt.mockResolvedValue({ legalRepName: undefined, legalRepCpf: undefined });

    const result = await resolveA1LegalRep('user-1', 'ct-1');

    expect(result).toEqual({ ok: true, legalRepName: null, legalRepCpf: null });
  });
});
