import { NextRequest } from 'next/server';
import { DELETE } from '@/app/api/matches/[id]/route';
import { prisma } from '@/lib/prisma';
import { createToken } from '@tests/helpers/auth';

jest.mock('@/lib/session-version.logic', () => ({ isSessionCurrent: jest.fn().mockResolvedValue(true), invalidateSessionCache: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        id: 'gestor-1',
        role: 'ANNOTATOR',
        isActive: true,
        canOperate: true,
        memberships: [{ ctId: 'ct-1', kind: 'GESTOR', status: 'ACTIVE' }],
        athleteProfile: null,
        guardianLinks: [],
        coachAthleteLinks: [],
      }),
    },
    match: { findFirst: jest.fn() },
    membership: { findFirst: jest.fn() },
    playerCT: { findFirst: jest.fn() },
  },
}));

jest.mock('@/services/matchService', () => ({
  deleteMatch: jest.fn().mockResolvedValue({ success: true, type: 'soft' }),
  updateMatch: jest.fn(),
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;
const { deleteMatch } = require('@/services/matchService');

describe('DELETE /api/matches/[id] — Gestor do CT', () => {
  beforeEach(() => jest.clearAllMocks());

  it('permite gestor excluir partida de outro criador vinculada ao mesmo CT', async () => {
    const token = await createToken('gestor-1', 'ANNOTATOR');
    mockPrisma.match.findFirst.mockResolvedValue({
      id: 'm-1',
      createdByUserId: 'coach-1',
      ctId: 'ct-1',
      player1Id: 'p1',
      player2Id: 'p2',
      player1PartnerId: null,
      player2PartnerId: null,
      sourceMatch: null,
    } as never);

    const req = new NextRequest('http://localhost:3000/api/matches/m-1?type=soft', {
      method: 'DELETE',
      headers: { authorization: `Bearer ${token}` },
    });
    const res = await DELETE(req, { params: Promise.resolve({ id: 'm-1' }) });

    expect(res.status).toBe(200);
    expect(deleteMatch).toHaveBeenCalledWith('m-1', expect.objectContaining({ type: 'soft', deletedBy: 'gestor-1' }));
  });
});