jest.mock('@/lib/prisma', () => {
  const prismaMock: any = {
    match: {
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    pointLog: {
      deleteMany: jest.fn(),
    },
    matchAnnotationSession: {
      deleteMany: jest.fn(),
    },
    matchScoreEdit: {
      create: jest.fn(),
    },
    $transaction: jest.fn((callback) => callback(prismaMock)),
  };
  return { prisma: prismaMock };
});

import { prisma } from '@/lib/prisma';

const mockPrisma = prisma as any;

describe('finishMatch (errors)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar erro se partida não existe', async () => {
    const { finishMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue(null);

    const result = await finishMatch('nonexistent', {});

    expect(result).toEqual({ error: 'MATCH_NOT_FOUND' });
  });

  it('deve retornar erro se partida já está FINISHED', async () => {
    const { finishMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm1',
      state: 'FINISHED',
    });

    const result = await finishMatch('m1', {});

    expect(result).toEqual({ error: 'ALREADY_FINISHED: Partida já está finalizada' });
  });

  it('deve retornar erro se partida está CANCELLED', async () => {
    const { finishMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm1',
      state: 'CANCELLED',
    });

    const result = await finishMatch('m1', {});

    expect(result).toEqual({
      error: 'CANNOT_FINISH_CANCELLED: Partida cancelada não pode ser finalizada',
    });
  });

  it('deve finalizar partida COMPLETED sem scoreState com erro', async () => {
    const { finishMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm1',
      state: 'IN_PROGRESS',
      format: 'BEST_OF_3',
      player1Id: 'p1',
      player2Id: 'p2',
      initialServerId: 'p1',
    });

    const result = await finishMatch('m1', null, { reason: 'COMPLETED' });

    expect(result).toEqual({
      error: 'CANNOT_FINISH: Partida sem pontuação registrada',
    });
  });
});
