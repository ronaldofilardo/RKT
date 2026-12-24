import { getGuardianDependents } from '../dependents-read.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => {
  const prismaMock = {
    guardianLink: { findMany: jest.fn() },
    consentRecord: { findMany: jest.fn() },
    $executeRaw: jest.fn().mockResolvedValue(1),
    $transaction: jest.fn((cb: (tx: typeof prismaMock) => unknown) => cb(prismaMock)),
  };
  return { prisma: prismaMock };
});

describe('getGuardianDependents', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna lista vazia quando o usuário não possui dependentes', async () => {
    (prisma.guardianLink.findMany as jest.Mock).mockResolvedValue([]);
    const res = await getGuardianDependents('u1');
    expect(res).toEqual([]);
    expect(prisma.consentRecord.findMany).not.toHaveBeenCalled();
  });

  it('retorna dependentes com status de consentimento agrupados', async () => {
    (prisma.guardianLink.findMany as jest.Mock).mockResolvedValue([
      {
        playerId: 'p1',
        relation: 'PAI',
        player: {
          id: 'p1',
          name: 'Eduardo Silva',
          nickname: 'Edu',
          birthDate: new Date('2012-05-10'),
          playerCts: [{ id: 'pct-1', since: new Date('2025-01-01T00:00:00Z'), ct: { id: 'ct1', name: 'CT Tenis Brasil' } }],
        },
      },
    ]);

    (prisma.consentRecord.findMany as jest.Mock).mockResolvedValue([
      { playerId: 'p1', purpose: 'DATA' },
      { playerId: 'p1', purpose: 'STATS' },
    ]);

    const res = await getGuardianDependents('u1');
    expect(res).toHaveLength(1);
    expect(res[0].name).toBe('Eduardo Silva');
    expect(res[0].relation).toBe('PAI');
    expect(res[0].trainingCenterName).toBe('CT Tenis Brasil');
    expect(res[0].consents).toEqual({
      DATA: true,
      BROADCAST: false,
      STATS: true,
    });
  });

  it('filtra CPF sintético (DEP_ e PLACEHOLDER_) e e-mail interno @rkt.local', async () => {
    (prisma.guardianLink.findMany as jest.Mock).mockResolvedValue([
      {
        playerId: 'p2',
        relation: 'MAE',
        player: {
          id: 'p2', name: 'Clara Souza', nickname: null, birthDate: new Date('2013-02-01'),
          cpf: '52998224725', cpfLast2: '25', userId: 'u-dep', email: 'clara@real.com',
          gender: 'FEMALE', dominance: 'RIGHT', backhand: 'TWO_HANDED',
          user: { cpf: 'DEP_12345_abcd', email: 'atleta_p2@rkt.local' },
          playerCts: [],
        },
      },
      {
        playerId: 'p3',
        relation: 'PAI',
        player: {
          id: 'p3', name: 'Lucas Lima', nickname: null, birthDate: new Date('2014-03-01'),
          cpf: 'PLACEHOLDER_123', cpfLast2: '99', userId: null, email: null,
          user: null, playerCts: [],
        },
      },
    ]);
    (prisma.consentRecord.findMany as jest.Mock).mockResolvedValue([]);

    const res = await getGuardianDependents('u1');
    expect(res[0]).toEqual(expect.objectContaining({
      cpf: '52998224725', cpfLast2: '25', hasAccount: true, email: 'clara@real.com',
      gender: 'FEMALE', dominance: 'RIGHT', backhand: 'TWO_HANDED',
    }));
    expect(res[1]).toEqual(expect.objectContaining({
      cpf: null, cpfLast2: '99', hasAccount: false, email: null,
    }));
  });
});
