const mockPointUpdateMany = jest.fn();
const mockMatchUpdate = jest.fn();
const mockEmit = jest.fn();
const mockAudit = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn((cb: (tx: unknown) => unknown) =>
      cb({
        pointLog: { updateMany: (...args: unknown[]) => mockPointUpdateMany(...args) },
        match: { update: (...args: unknown[]) => mockMatchUpdate(...args) },
      }),
    ),
  },
}));
jest.mock('@/lib/match-events', () => ({ emitMatchEvent: (...args: unknown[]) => mockEmit(...args) }));
jest.mock('@/services/match-audit.service', () => ({ recordMatchAudit: (...args: unknown[]) => mockAudit(...args) }));

import { deletePointLog } from '../point-void-delete.logic';

describe('deletePointLog — atômico com incremento de Match.version', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna 404 sem emitir evento quando ponto já foi anulado em corrida', async () => {
    mockPointUpdateMany.mockResolvedValue({ count: 0 });
    const res = await deletePointLog({ params: Promise.resolve({ id: 'm-1', pointId: 'pt-1' }) });
    expect(res.status).toBe(404);
    expect(mockMatchUpdate).not.toHaveBeenCalled();
    expect(mockEmit).not.toHaveBeenCalled();
  });

  it('anula ponto e incrementa Match.version dentro da mesma transação', async () => {
    mockPointUpdateMany.mockResolvedValue({ count: 1 });
    mockMatchUpdate.mockResolvedValue({});
    const res = await deletePointLog({ params: Promise.resolve({ id: 'm-1', pointId: 'pt-1' }) });
    expect(res.status).toBe(200);
    expect(mockMatchUpdate).toHaveBeenCalledWith({ where: { id: 'm-1' }, data: { version: { increment: 1 } } });
    expect(mockEmit).toHaveBeenCalledTimes(1);
  });
});
