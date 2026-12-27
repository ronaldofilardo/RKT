import { validateUnlinkTarget } from '../club-unlink-guard.logic';

const mockMembershipFindFirst = jest.fn();
const mockPlayerFindUnique = jest.fn();
const mockPlayerCtFindFirst = jest.fn();
const mockUnlinkFindFirst = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    membership: { findFirst: (...a: unknown[]) => mockMembershipFindFirst(...a) },
    player: { findUnique: (...a: unknown[]) => mockPlayerFindUnique(...a) },
    playerCT: { findFirst: (...a: unknown[]) => mockPlayerCtFindFirst(...a) },
    clubUnlinkRequest: { findFirst: (...a: unknown[]) => mockUnlinkFindFirst(...a) },
  },
}));

describe('validateUnlinkTarget', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejeita COACH sem membershipId com 400', async () => {
    const res = await validateUnlinkTarget('u-1', { ctId: 'ct-1', targetType: 'COACH' });
    expect(res?.status).toBe(400);
  });

  it('aprova COACH com vínculo ativo próprio', async () => {
    mockMembershipFindFirst.mockResolvedValue({ id: 'm-1' });
    const res = await validateUnlinkTarget('u-1', { ctId: 'ct-1', targetType: 'COACH', membershipId: 'm-1' });
    expect(res).toBeNull();
  });

  it('bloqueia atleta menor tentando solicitar desvinculação sozinho', async () => {
    mockPlayerFindUnique.mockResolvedValue({
      id: 'p-1',
      userId: 'u-minor',
      birthDate: new Date('2012-06-01T00:00:00.000Z'),
      guardianLinks: [],
    });
    const res = await validateUnlinkTarget('u-minor', { ctId: 'ct-1', targetType: 'ATHLETE', playerId: 'p-1' });
    expect(res?.status).toBe(403);
  });

  it('permite responsável legal ativo solicitar desvinculação de dependente menor', async () => {
    mockPlayerFindUnique.mockResolvedValue({
      id: 'p-1',
      userId: 'u-minor',
      birthDate: new Date('2012-06-01T00:00:00.000Z'),
      guardianLinks: [{ id: 'gl-1' }],
    });
    mockPlayerCtFindFirst.mockResolvedValue({ id: 'pct-1' });
    mockUnlinkFindFirst.mockResolvedValue(null);
    const res = await validateUnlinkTarget('u-parent', { ctId: 'ct-1', targetType: 'ATHLETE', playerId: 'p-1' });
    expect(res).toBeNull();
  });

  it('rejeita com 409 ALREADY_PENDING quando já existe pedido pendente', async () => {
    mockPlayerFindUnique.mockResolvedValue({ id: 'p-1', userId: 'u-adult', birthDate: new Date('1995-01-01'), guardianLinks: [] });
    mockPlayerCtFindFirst.mockResolvedValue({ id: 'pct-1' });
    mockUnlinkFindFirst.mockResolvedValue({ id: 'req-1' });
    const res = await validateUnlinkTarget('u-adult', { ctId: 'ct-1', targetType: 'ATHLETE', playerId: 'p-1' });
    expect(res?.status).toBe(409);
  });
});
