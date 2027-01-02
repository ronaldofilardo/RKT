import { describe, it, expect, beforeEach } from '@jest/globals';
import { prisma } from '@/lib/prisma';
import { loadMatchAssignableGuardians } from '../match-assign-guardians.logic';
import { executeGestorMatchAssignPost } from '../match-assign-post.logic';

jest.mock('@/lib/prisma', () => {
  const txMock = {
    match: { update: jest.fn(), updateMany: jest.fn() },
    matchAssignedCoach: { deleteMany: jest.fn(), upsert: jest.fn() },
    auditLog: { create: jest.fn() },
    notification: { create: jest.fn() },
  };
  return {
    prisma: {
      match: { findUnique: jest.fn() },
      membership: { findMany: jest.fn(), findFirst: jest.fn() },
      playerCT: { findMany: jest.fn() },
      guardianLink: { findMany: jest.fn() },
      $transaction: jest.fn((cb: (tx: unknown) => unknown) => cb(txMock)),
      __txMock: txMock,
    },
  };
});

const mockPrisma = prisma as any;
const txMock = mockPrisma.__txMock;
const minorBirthDate = new Date('2015-05-01T00:00:00Z');
const confirmedAt = new Date('2025-01-01T00:00:00Z');
const now = new Date('2027-01-01T00:00:00Z');

describe('match-assign-guardians e D1.B/D2.A/D3.B', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.membership.findMany.mockResolvedValue([]);
    txMock.match.update.mockResolvedValue({ id: 'm-1', assignedCoachId: 'resp-pro' });
  });

  it('D2.A: carrega apenas responsáveis de atletas com PlayerCT ACTIVE no CT do gestor', async () => {
    mockPrisma.playerCT.findMany.mockResolvedValue([{ playerId: 'p-club' }]);
    mockPrisma.guardianLink.findMany.mockResolvedValue([
      {
        playerId: 'p-club', confirmedAt, revokedAt: null,
        player: { id: 'p-club', name: 'Atleta Clube', birthDate: minorBirthDate },
        guardian: { id: 'resp-pro', name: 'Pai Pro', isActive: true, canOperate: true },
      },
      {
        playerId: 'p-club', confirmedAt, revokedAt: null,
        player: { id: 'p-club', name: 'Atleta Clube', birthDate: minorBirthDate },
        guardian: { id: 'resp-basic', name: 'Mãe Básica', isActive: true, canOperate: false },
      },
    ]);

    const result = await loadMatchAssignableGuardians(['p-club', 'p-adv-ext'], 'ct-1', now);
    expect(mockPrisma.playerCT.findMany).toHaveBeenCalledWith({
      where: { ctId: 'ct-1', status: 'ACTIVE', playerId: { in: ['p-club', 'p-adv-ext'] } },
      select: { playerId: true },
    });
    expect(result).toEqual([
      { userId: 'resp-pro', name: 'Pai Pro', playerId: 'p-club', playerName: 'Atleta Clube', eligible: true },
      { userId: 'resp-basic', name: 'Mãe Básica', playerId: 'p-club', playerName: 'Atleta Clube', eligible: false, ineligibleReason: 'BASIC_ACCOUNT' },
    ]);
  });

  it('D1.B: bloqueia gestor não-criador em partida CIRCLE ou PRIVATE', async () => {
    mockPrisma.match.findUnique.mockResolvedValue({
      id: 'm-1', ctId: 'ct-1', createdByUserId: 'coach-1', visibility: 'CIRCLE', eventScope: 'PRIVATE_CLUB',
      player1Id: 'p-club', player2Id: 'p-2',
    });

    await expect(
      executeGestorMatchAssignPost({ matchId: 'm-1', ctId: 'ct-1', targetCoachIds: ['resp-pro'], actorUserId: 'gestor-1', actorName: 'Gestor' }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('D3.B: bloqueia designação de responsável com conta básica (canOperate: false)', async () => {
    mockPrisma.match.findUnique.mockResolvedValue({
      id: 'm-1', ctId: 'ct-1', createdByUserId: 'gestor-1', visibility: 'PRIVATE', eventScope: 'PRIVATE_PERSONAL',
      player1Id: 'p-club', player2Id: 'p-2',
    });
    mockPrisma.playerCT.findMany.mockResolvedValue([{ playerId: 'p-club' }]);
    mockPrisma.guardianLink.findMany.mockResolvedValue([
      {
        playerId: 'p-club', confirmedAt, revokedAt: null,
        player: { id: 'p-club', name: 'Atleta Clube', birthDate: minorBirthDate },
        guardian: { id: 'resp-basic', name: 'Mãe Básica', isActive: true, canOperate: false },
      },
    ]);

    await expect(
      executeGestorMatchAssignPost({ matchId: 'm-1', ctId: 'ct-1', targetCoachIds: ['resp-basic'], actorUserId: 'gestor-1', actorName: 'Gestor' }),
    ).rejects.toMatchObject({ status: 403 });
    expect(txMock.match.update).not.toHaveBeenCalled();
  });

  it('permite gestor criador designar responsável não-básico em partida PRIVATE', async () => {
    mockPrisma.match.findUnique.mockResolvedValue({
      id: 'm-1', ctId: 'ct-1', createdByUserId: 'gestor-1', visibility: 'PRIVATE', eventScope: 'PRIVATE_PERSONAL',
      player1Id: 'p-club', player2Id: 'p-2', player1: { name: 'P1' }, player2: { name: 'P2' },
    });
    mockPrisma.playerCT.findMany.mockResolvedValue([{ playerId: 'p-club' }]);
    mockPrisma.guardianLink.findMany.mockResolvedValue([
      {
        playerId: 'p-club', confirmedAt, revokedAt: null,
        player: { id: 'p-club', name: 'Atleta Clube', birthDate: minorBirthDate },
        guardian: { id: 'resp-pro', name: 'Pai Pro', isActive: true, canOperate: true },
      },
    ]);

    const res = await executeGestorMatchAssignPost({
      matchId: 'm-1', ctId: 'ct-1', targetCoachIds: ['resp-pro'], actorUserId: 'gestor-1', actorName: 'Gestor',
    });
    expect(res).toEqual({ matchId: 'm-1', assignedCoachId: 'resp-pro', assignedCoachIds: ['resp-pro'] });
    expect(txMock.matchAssignedCoach.deleteMany).toHaveBeenCalledWith({
      where: { matchId: 'm-1', coachId: { notIn: ['resp-pro'] } },
    });
  });
});
