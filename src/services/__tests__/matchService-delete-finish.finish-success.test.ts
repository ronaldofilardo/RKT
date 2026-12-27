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

const IN_PROGRESS_MATCH = {
  id: 'm1',
  state: 'IN_PROGRESS',
  format: 'BEST_OF_3',
  player1Id: 'p1',
  player2Id: 'p2',
  initialServerId: 'p1',
};

describe('finishMatch (success & options)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve finalizar partida com reason ABANDONED sem validar scoreState', async () => {
    const { finishMatch } = await import('@/services/matchService');
    mockPrisma.match.findFirst.mockResolvedValue(IN_PROGRESS_MATCH);
    mockPrisma.match.update.mockResolvedValue({ id: 'm1', state: 'FINISHED' });

    const result = await finishMatch('m1', null, { reason: 'ABANDONED' });

    expect(result).toBeTruthy();
    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          state: 'FINISHED',
          finishedAt: expect.any(Date),
          finishReason: 'ABANDONED',
        }),
      }),
    );
  });

  it('deve finalizar partida COMPLETED com scoreState válido', async () => {
    const { finishMatch } = await import('@/services/matchService');
    const { ScoringEngine } = await import('@/core/scoring/engine');
    const mockEngine = {
      isFinished: jest.fn().mockReturnValue(true),
      getWinner: jest.fn().mockReturnValue('player1'),
    };
    jest.spyOn(ScoringEngine, 'fromSerialized').mockReturnValue(mockEngine as any);
    mockPrisma.match.findFirst.mockResolvedValue(IN_PROGRESS_MATCH);
    mockPrisma.match.update.mockResolvedValue({ id: 'm1', state: 'FINISHED' });

    const scoreState = { sets: [{ player1: 6, player2: 4 }], isFinished: true };
    const result = await finishMatch('m1', scoreState, { reason: 'COMPLETED' });

    expect(result).toBeTruthy();
    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          state: 'FINISHED',
          finishedAt: expect.any(Date),
          finishReason: 'COMPLETED',
          scoreState,
        }),
      }),
    );
  });

  it('deve salvar nota opcional ao finalizar', async () => {
    const { finishMatch } = await import('@/services/matchService');
    const { ScoringEngine } = await import('@/core/scoring/engine');
    const mockEngine = {
      isFinished: jest.fn().mockReturnValue(true),
      getWinner: jest.fn().mockReturnValue('player1'),
    };
    jest.spyOn(ScoringEngine, 'fromSerialized').mockReturnValue(mockEngine as any);
    mockPrisma.match.findFirst.mockResolvedValue(IN_PROGRESS_MATCH);
    mockPrisma.match.update.mockResolvedValue({ id: 'm1' });

    await finishMatch('m1', { sets: [], isFinished: true }, {
      reason: 'COMPLETED',
      note: 'Motivo pessoal do encerramento',
    });

    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ finishNote: 'Motivo pessoal do encerramento' }),
      }),
    );
  });

  it('deve salvar winnerId ao finalizar', async () => {
    const { finishMatch } = await import('@/services/matchService');
    const { ScoringEngine } = await import('@/core/scoring/engine');
    const mockEngine = {
      isFinished: jest.fn().mockReturnValue(true),
      getWinner: jest.fn().mockReturnValue('player1'),
    };
    jest.spyOn(ScoringEngine, 'fromSerialized').mockReturnValue(mockEngine as any);
    mockPrisma.match.findFirst.mockResolvedValue(IN_PROGRESS_MATCH);
    mockPrisma.match.update.mockResolvedValue({ id: 'm1' });

    await finishMatch('m1', { sets: [], isFinished: true }, {
      reason: 'COMPLETED',
      winnerId: 'p1',
    });

    expect(mockPrisma.match.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ winnerId: 'p1' }),
      }),
    );
  });
});
