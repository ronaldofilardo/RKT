const mockFindFirst = jest.fn();
const mockUpdate = jest.fn();
const mockGetRLSUser = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    matchComment: {
      findFirst: (...args: unknown[]) => mockFindFirst(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
    },
  },
}));
jest.mock('@/lib/rls-context', () => ({ getRLSUser: () => mockGetRLSUser() }));
jest.mock('@/lib/match-events', () => ({ emitMatchEvent: jest.fn() }));
jest.mock('@/lib/logger', () => ({ logger: { log: jest.fn(), error: jest.fn() } }));

import { deleteCommentResponse } from '../comment-delete.logic';

describe('deleteCommentResponse', () => {
  beforeEach(() => jest.clearAllMocks());

  it('grava deletedAt e deletedByUserId ao excluir comentário do autor', async () => {
    mockGetRLSUser.mockReturnValue({ id: 'u-author', role: 'ANNOTATOR' });
    mockFindFirst.mockResolvedValue({ id: 'c-1', authorId: 'u-author' });
    mockUpdate.mockResolvedValue({ id: 'c-1' });

    const res = await deleteCommentResponse({ params: Promise.resolve({ id: 'm-1', commentId: 'c-1' }) });

    expect(res.status).toBe(204);
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: 'c-1' },
      data: expect.objectContaining({ deletedAt: expect.any(Date), deletedByUserId: 'u-author' }),
    });
  });
});
